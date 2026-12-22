const crypto = require('crypto');
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { FieldValue } = require('firebase-admin/firestore');
const {
  SETTINGS_COLLECTION,
  RAZORPAY_SETTINGS_DOC,
  RAZORPAY_ORDERS_COLLECTION,
  ensureAdminApp,
  getDb,
  maskKeyId,
  verifyAdminAuth,
  verifySignedInNonAnon,
  updateRazorpayCredentials,
  getRazorpayInstance,
} = require('./lib/razorpayConfig');

ensureAdminApp();

/**
 * Admin-only callable: validate a new Razorpay Key ID / Key Secret pair,
 * save the secret into Google Cloud Secret Manager, and update settings/razorpay.
 */
exports.updateRazorpayKeys = onCall({ cors: true }, async (request) => {
  await verifyAdminAuth(request.auth);

  const keyId = request.data?.keyId;
  const keySecret = request.data?.keySecret;
  const result = await updateRazorpayCredentials({ keyId, keySecret });

  return {
    success: true,
    keyIdMasked: result.keyIdMasked,
    updatedAt: Date.now(),
  };
});

/**
 * Authenticated callable: returns the active public Key ID (or masked Key ID) without exposing secrets.
 */
exports.getRazorpayKeyId = onCall({ cors: true }, async (request) => {
  verifySignedInNonAnon(request.auth);

  const db = getDb();
  const snap = await db.collection(SETTINGS_COLLECTION).doc(RAZORPAY_SETTINGS_DOC).get();
  if (!snap.exists || !snap.data()?.keyId) {
    return {
      configured: false,
      keyId: null,
      keyIdMasked: null,
      updatedAt: null,
    };
  }

  const data = snap.data();
  return {
    configured: true,
    keyId: data.keyId,
    keyIdMasked: maskKeyId(data.keyId),
    updatedAt: data.updatedAt?.toMillis ? data.updatedAt.toMillis() : null,
  };
});

/**
 * Authenticated customer callable: create a Razorpay Order using the active dynamic credential pair
 * and store the credential version ref alongside the order for safe in-flight verification.
 */
exports.createRazorpayOrder = onCall({ cors: true }, async (request) => {
  const caller = verifySignedInNonAnon(request.auth);
  const uid = caller.uid;

  const bookingId = String(request.data?.bookingId || '').trim();
  const requestedCollection = String(request.data?.bookingCollection || 'bookings').trim();
  const bookingCollection =
    requestedCollection === 'booking_requests' ? 'booking_requests' : 'bookings';

  if (!bookingId) {
    throw new HttpsError('invalid-argument', 'bookingId is required.');
  }

  const db = getDb();
  let bookingRef = db.collection(bookingCollection).doc(bookingId);
  let bookingSnap = await bookingRef.get();

  if (!bookingSnap.exists && bookingCollection === 'bookings') {
    const querySnap = await db
      .collection('bookings')
      .where('bookingId', '==', bookingId)
      .limit(1)
      .get();
    if (!querySnap.empty) {
      bookingSnap = querySnap.docs[0];
      bookingRef = bookingSnap.ref;
    }
  }

  if (!bookingSnap.exists) {
    throw new HttpsError('not-found', 'Booking not found.');
  }

  const booking = bookingSnap.data() || {};
  const ownerId = booking.userId || booking.customerId;
  if (ownerId !== uid) {
    throw new HttpsError('permission-denied', 'You are not authorized to pay for this booking.');
  }

  const payStatus = String(booking.paymentStatus || '').toLowerCase();
  if (payStatus === 'paid') {
    throw new HttpsError('failed-precondition', 'This booking has already been paid.');
  }

  const amountInr = Number(booking.totalPrice ?? booking.price ?? 0);
  if (!Number.isFinite(amountInr) || amountInr <= 0) {
    throw new HttpsError('failed-precondition', 'Booking amount must be greater than zero.');
  }

  const amountPaise = Math.round(amountInr * 100);
  const { razorpay, keyId, secretVersionRef } = await getRazorpayInstance();

  let order;
  try {
    order = await razorpay.orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt: String(booking.bookingId || bookingRef.id).slice(0, 40),
      notes: {
        bookingDocId: bookingRef.id,
        bookingCollection,
        userId: uid,
      },
    });
  } catch (err) {
    throw new HttpsError('unavailable', 'Failed to create Razorpay order. Please verify Razorpay configuration.');
  }

  await db.collection(RAZORPAY_ORDERS_COLLECTION).doc(order.id).set({
    orderId: order.id,
    bookingId: bookingRef.id,
    bookingNumber: String(booking.bookingId || bookingRef.id),
    bookingCollection,
    userId: uid,
    amountInr,
    amountPaise,
    currency: 'INR',
    keyId,
    secretVersionRef,
    status: 'created',
    createdAt: FieldValue.serverTimestamp(),
  });

  return {
    success: true,
    orderId: order.id,
    keyId,
    amount: amountPaise,
    amountInr,
    currency: 'INR',
  };
});

/**
 * Authenticated customer callable: verify Razorpay payment signature and payment status
 * using the secret version associated with the order, then update booking & payment records.
 */
exports.verifyRazorpayPayment = onCall({ cors: true }, async (request) => {
  const caller = verifySignedInNonAnon(request.auth);
  const uid = caller.uid;

  const orderId = String(request.data?.razorpay_order_id || '').trim();
  const paymentId = String(request.data?.razorpay_payment_id || '').trim();
  const signature = String(request.data?.razorpay_signature || '').trim();
  const paymentMethodLabel = String(request.data?.paymentMethod || 'Razorpay').trim().slice(0, 60);

  if (!orderId || !paymentId || !signature) {
    throw new HttpsError(
      'invalid-argument',
      'razorpay_order_id, razorpay_payment_id, and razorpay_signature are required.'
    );
  }

  const db = getDb();
  const orderRef = db.collection(RAZORPAY_ORDERS_COLLECTION).doc(orderId);
  const orderSnap = await orderRef.get();

  if (!orderSnap.exists) {
    throw new HttpsError('not-found', 'Razorpay order record not found.');
  }

  const orderData = orderSnap.data() || {};
  if (orderData.userId !== uid) {
    throw new HttpsError('permission-denied', 'Unauthorized payment verification request.');
  }

  if (orderData.status === 'paid') {
    return {
      success: true,
      alreadyVerified: true,
      transactionId: orderData.paymentId || paymentId,
      orderId,
      method: orderData.paymentMethod || paymentMethodLabel,
    };
  }

  const { razorpay, keySecret } = await getRazorpayInstance(
    orderData.secretVersionRef,
    orderData.keyId
  );

  // Timing-safe HMAC SHA-256 signature verification
  const expectedSignature = crypto
    .createHmac('sha256', keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  const expectedBuf = Buffer.from(expectedSignature, 'utf8');
  const receivedBuf = Buffer.from(signature, 'utf8');
  if (
    expectedBuf.length !== receivedBuf.length ||
    !crypto.timingSafeEqual(expectedBuf, receivedBuf)
  ) {
    throw new HttpsError('permission-denied', 'Invalid Razorpay payment signature.');
  }

  // Server-side Razorpay API payment verification
  let rzpPayment;
  try {
    rzpPayment = await razorpay.payments.fetch(paymentId);
  } catch {
    throw new HttpsError('unavailable', 'Unable to verify payment status with Razorpay.');
  }

  if (
    !rzpPayment ||
    rzpPayment.order_id !== orderId ||
    Number(rzpPayment.amount) !== Number(orderData.amountPaise) ||
    !['captured', 'authorized'].includes(String(rzpPayment.status || '').toLowerCase())
  ) {
    throw new HttpsError('failed-precondition', 'Payment verification checks failed.');
  }

  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  const resolvedMethod = String(
    rzpPayment.method ? `Razorpay (${rzpPayment.method.toUpperCase()})` : paymentMethodLabel
  ).slice(0, 60);

  const bookingCollection =
    orderData.bookingCollection === 'booking_requests' ? 'booking_requests' : 'bookings';
  const bookingRef = db.collection(bookingCollection).doc(orderData.bookingId);

  if (bookingCollection === 'bookings') {
    const paymentRef = db.collection('payments').doc(paymentId);
    const notifRef = db.collection('notifications').doc();

    await db.runTransaction(async (tx) => {
      const freshOrder = await tx.get(orderRef);
      if (freshOrder.data()?.status === 'paid') return;

      const freshBooking = await tx.get(bookingRef);
      const bookingData = freshBooking.exists ? freshBooking.data() : {};

      tx.update(orderRef, {
        status: 'paid',
        paymentId,
        paymentMethod: resolvedMethod,
        verifiedAt: FieldValue.serverTimestamp(),
      });

      tx.set(paymentRef, {
        transactionId: paymentId,
        bookingId: orderData.bookingId,
        bookingNumber: orderData.bookingNumber || orderData.bookingId,
        userId: uid,
        amount: orderData.amountInr,
        currency: 'INR',
        status: 'Success',
        paymentMethod: resolvedMethod,
        paymentGateway: 'Razorpay',
        paidAt: nowIso,
        createdAt: nowIso,
      });

      if (freshBooking.exists) {
        tx.update(bookingRef, {
          paymentStatus: 'Paid',
          paymentDetails: {
            transactionId: paymentId,
            orderId,
            method: resolvedMethod,
            paidAt: nowIso,
          },
        });
      }

      tx.set(notifRef, {
        userId: uid,
        title: 'Payment Successful',
        message: `Payment of ₹${Number(orderData.amountInr || 0).toLocaleString('en-IN')} for Booking #${bookingData?.bookingId || orderData.bookingNumber || orderData.bookingId} verified via Razorpay. Transaction ID: ${paymentId}`,
        type: 'payment',
        bookingId: String(bookingData?.bookingId || orderData.bookingNumber || orderData.bookingId).slice(0, 64),
        read: false,
        createdAt: nowIso,
      });
    });
  } else {
    // Android booking_requests flow: mark paid and atomically split commission into Admin & Driver wallets
    await db.runTransaction(async (tx) => {
      const freshOrder = await tx.get(orderRef);
      if (freshOrder.data()?.status === 'paid') return;

      const [freshBooking, pricingSnap, adminWalletSnap] = await Promise.all([
        tx.get(bookingRef),
        tx.get(db.collection('config').doc('pricing')),
        tx.get(db.collection('admin_wallet').doc('main')),
      ]);

      const booking = freshBooking.exists ? freshBooking.data() || {} : {};
      const driverId = booking.driverId || '';
      const driverUserRef = driverId ? db.collection('users').doc(driverId) : null;
      const driverWalletRef = driverId ? db.collection('driver_wallets').doc(driverId) : null;

      const [driverSnap, driverWalletSnap] = driverId
        ? await Promise.all([tx.get(driverUserRef), tx.get(driverWalletRef)])
        : [null, null];

      tx.update(orderRef, {
        status: 'paid',
        paymentId,
        paymentMethod: resolvedMethod,
        verifiedAt: FieldValue.serverTimestamp(),
      });

      if (!freshBooking.exists) return;

      if (driverId && booking.walletCredited !== true) {
        const driverData = driverSnap?.exists ? driverSnap.data() || {} : {};
        const driverWallet = driverWalletSnap?.exists ? driverWalletSnap.data() || {} : {};
        const pricingData = pricingSnap.exists ? pricingSnap.data() || {} : {};
        const adminWallet = adminWalletSnap.exists ? adminWalletSnap.data() || {} : {};

        const rawPct = Number(
          driverData.commissionPercent ??
            driverData.commission ??
            pricingData.commissionPercent ??
            pricingData.commission ??
            10
        );
        const pct = Math.max(0, Math.min(100, Math.round(rawPct * 100) / 100));
        const fare = Math.round(Number(orderData.amountInr || booking.price || 0) * 100) / 100;
        const commissionAmount = Math.round(fare * (pct / 100) * 100) / 100;
        const driverNetAmount = Math.round(Math.max(0, fare - commissionAmount) * 100) / 100;

        const adminBefore = Math.round(Number(adminWallet.balance || 0) * 100) / 100;
        const adminAfter = Math.round((adminBefore + commissionAmount) * 100) / 100;
        const drvBefore = Math.round(
          Number(driverWallet.balance ?? driverData.walletBalance ?? 0) * 100
        ) / 100;
        const drvAfter = Math.round((drvBefore + driverNetAmount) * 100) / 100;
        const drvEarnedAfter = Math.round(
          (Number(driverWallet.totalEarned ?? driverData.totalEarnings ?? 0) + driverNetAmount) *
            100
        ) / 100;
        const drvCommAfter = Math.round(
          (Number(driverWallet.totalCommissionCut ?? driverData.totalCommissionDeducted ?? 0) +
            commissionAmount) *
            100
        ) / 100;

        tx.set(db.collection('admin_wallet').doc('main'), {
          walletId: 'main',
          balance: adminAfter,
          totalCommissionEarned:
            Math.round((Number(adminWallet.totalCommissionEarned || 0) + commissionAmount) * 100) /
            100,
          totalPayoutsProcessed: Number(adminWallet.totalPayoutsProcessed || 0),
          totalOrdersSettled: Number(adminWallet.totalOrdersSettled || 0) + 1,
          currency: 'INR',
          updatedAt: nowMs,
        });

        tx.set(driverWalletRef, {
          driverId,
          driverName: String(booking.driverName || driverData.driverName || driverData.name || 'Driver').slice(0, 120),
          driverPhone: String(booking.driverPhone || driverData.phone || '').slice(0, 30),
          truckNumber: String(booking.truckNumber || driverData.truckNumber || '').slice(0, 40),
          balance: drvAfter,
          totalEarned: drvEarnedAfter,
          totalGrossVolume:
            Math.round((Number(driverWallet.totalGrossVolume || 0) + fare) * 100) / 100,
          totalCommissionCut: drvCommAfter,
          totalWithdrawn: Number(driverWallet.totalWithdrawn ?? driverData.totalWithdrawn ?? 0),
          currency: 'INR',
          updatedAt: nowMs,
        });

        if (driverSnap?.exists) {
          tx.update(driverUserRef, {
            walletBalance: drvAfter,
            totalEarnings: drvEarnedAfter,
            totalCommissionDeducted: drvCommAfter,
            lastWalletCreditAt: nowMs,
            updatedAt: nowMs,
          });
        }

        tx.update(bookingRef, {
          paymentStatus: 'paid',
          paymentMethod: resolvedMethod,
          paidAt: nowMs,
          commissionPercent: pct,
          commissionAmount,
          driverNetAmount,
          commissionApplied: true,
          commissionAppliedAt: nowMs,
          walletCredited: true,
          walletCreditedAt: nowMs,
          updatedAt: nowMs,
        });

        const fromAddr =
          typeof booking.pickupLocation === 'string'
            ? booking.pickupLocation
            : booking.pickupLocation?.address || '';
        const toAddr =
          typeof booking.dropLocation === 'string'
            ? booking.dropLocation
            : booking.dropLocation?.address || '';
        const tripRoute = fromAddr && toAddr ? `${fromAddr} → ${toAddr}`.slice(0, 300) : '';

        const ledgerId = `comm_${orderData.bookingId}`;
        tx.set(db.collection('k3_commission_ledger').doc(ledgerId), {
          entryId: ledgerId,
          driverId,
          driverName: String(booking.driverName || driverData.driverName || 'Driver').slice(0, 120),
          driverPhone: String(booking.driverPhone || driverData.phone || '').slice(0, 30),
          type: 'wallet_split',
          bookingId: orderData.bookingId,
          tripRoute,
          tripFare: fare,
          commissionPercent: pct,
          amount: commissionAmount,
          driverNetAmount,
          balanceBefore: drvBefore,
          balanceAfter: drvAfter,
          adminWalletBefore: adminBefore,
          adminWalletAfter: adminAfter,
          paymentMethod: resolvedMethod,
          paymentReference: paymentId,
          paymentMode: 'razorpay',
          status: 'paid',
          note: `${pct}% commission (₹${commissionAmount}) → Admin Wallet; ₹${driverNetAmount} → Driver Wallet`,
          createdAt: nowMs,
        });

        tx.set(db.collection('wallet_transactions').doc(`tx_adm_${orderData.bookingId}`), {
          txId: `tx_adm_${orderData.bookingId}`,
          walletType: 'admin',
          ownerId: 'admin',
          driverId,
          driverName: String(booking.driverName || driverData.driverName || 'Driver').slice(0, 120),
          direction: 'credit',
          category: 'commission_credit',
          bookingId: orderData.bookingId,
          grossAmount: fare,
          commissionPercent: pct,
          commissionAmount,
          amount: commissionAmount,
          balanceBefore: adminBefore,
          balanceAfter: adminAfter,
          paymentMethod: resolvedMethod,
          paymentReference: paymentId,
          note: `${pct}% commission from order ${orderData.bookingId}`,
          createdAt: nowMs,
        });

        tx.set(db.collection('wallet_transactions').doc(`tx_drv_${orderData.bookingId}`), {
          txId: `tx_drv_${orderData.bookingId}`,
          walletType: 'driver',
          ownerId: driverId,
          driverId,
          driverName: String(booking.driverName || driverData.driverName || 'Driver').slice(0, 120),
          direction: 'credit',
          category: 'order_earning',
          bookingId: orderData.bookingId,
          grossAmount: fare,
          commissionPercent: pct,
          commissionAmount,
          amount: driverNetAmount,
          balanceBefore: drvBefore,
          balanceAfter: drvAfter,
          paymentMethod: resolvedMethod,
          paymentReference: paymentId,
          note: `Net payout ₹${fare} - ${pct}% commission (₹${commissionAmount})`,
          createdAt: nowMs,
        });
      } else {
        tx.update(bookingRef, {
          paymentStatus: 'paid',
          paymentMethod: resolvedMethod,
          paidAt: nowMs,
          updatedAt: nowMs,
        });
      }
    });
  }

  return {
    success: true,
    transactionId: paymentId,
    orderId,
    method: resolvedMethod,
  };
});
