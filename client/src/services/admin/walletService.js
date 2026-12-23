import { doc, runTransaction } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { COLLECTIONS } from './constants';
import { normalizePhone, roundMoney } from './utils';

/**
 * Atomically split a paid order between Admin Wallet (commission cut) and Driver Wallet (net payout),
 * and record entries in k3_commission_ledger and wallet_transactions.
 */
export async function processOrderPaymentSplit({
  bookingId = '',
  customerId = '',
  customerName = 'Customer',
  customerPhone = '',
  driverId,
  driverName = '',
  driverPhone = '',
  truckNumber = '',
  pickupAddress = '',
  dropAddress = '',
  grossAmount,
  paymentMethod = 'UPI',
  commissionPercentOverride = null,
}) {
  if (!driverId) {
    throw new Error('Driver is required to split order payment.');
  }

  const now = Date.now();
  const isExistingBooking = Boolean(bookingId && String(bookingId).trim());
  const resolvedBookingId = isExistingBooking ? String(bookingId).trim() : `ord_${now}`;

  const bookingRef = doc(db, COLLECTIONS.BOOKING_REQUESTS, resolvedBookingId);
  const driverUserRef = doc(db, COLLECTIONS.USERS, driverId);
  const pricingRef = doc(db, COLLECTIONS.CONFIG, 'pricing');
  const adminWalletRef = doc(db, COLLECTIONS.ADMIN_WALLET, 'main');
  const driverWalletRef = doc(db, COLLECTIONS.DRIVER_WALLETS, driverId);
  const ledgerId = `comm_${resolvedBookingId}`;
  const ledgerRef = doc(db, COLLECTIONS.K3_COMMISSION_LEDGER, ledgerId);

  return runTransaction(db, async (tx) => {
    const [bookingSnap, driverSnap, pricingSnap, adminWalletSnap, driverWalletSnap, ledgerSnap] =
      await Promise.all([
        isExistingBooking ? tx.get(bookingRef) : Promise.resolve(null),
        tx.get(driverUserRef),
        tx.get(pricingRef),
        tx.get(adminWalletRef),
        tx.get(driverWalletRef),
        tx.get(ledgerRef),
      ]);

    const existingLedger = ledgerSnap && ledgerSnap.exists() ? ledgerSnap.data() : {};

    const existingBooking = bookingSnap && bookingSnap.exists() ? bookingSnap.data() : {};
    if (existingBooking.walletCredited === true) {
      throw new Error('Wallets have already been credited for this order.');
    }

    const driverData = driverSnap.exists() ? driverSnap.data() : {};
    const pricingData = pricingSnap.exists() ? pricingSnap.data() : {};
    const adminWallet = adminWalletSnap.exists() ? adminWalletSnap.data() : {};
    const driverWallet = driverWalletSnap.exists() ? driverWalletSnap.data() : {};

    const fare = roundMoney(grossAmount ?? existingBooking.price ?? 0);
    if (!Number.isFinite(fare) || fare <= 0) {
      throw new Error('Order amount must be greater than 0.');
    }

    const overrideNum =
      commissionPercentOverride === null ||
      commissionPercentOverride === undefined ||
      String(commissionPercentOverride).trim() === ''
        ? null
        : Number(commissionPercentOverride);

    const rawPct =
      overrideNum !== null && Number.isFinite(overrideNum)
        ? overrideNum
        : Number(
            driverData.commissionPercent ??
              driverData.commission ??
              pricingData.commissionPercent ??
              pricingData.commission ??
              10
          );

    const pct = Math.max(0, Math.min(100, Math.round(rawPct * 100) / 100));
    const commissionAmount = roundMoney(fare * (pct / 100));
    const driverNetAmount = roundMoney(Math.max(0, fare - commissionAmount));

    const adminBefore = roundMoney(adminWallet.balance ?? 0);
    const adminAfter = roundMoney(adminBefore + commissionAmount);
    const adminEarnedAfter = roundMoney((adminWallet.totalCommissionEarned ?? 0) + commissionAmount);
    const adminPayouts = roundMoney(adminWallet.totalPayoutsProcessed ?? 0);
    const adminOrdersAfter = Number(adminWallet.totalOrdersSettled ?? 0) + 1;

    const drvBefore = roundMoney(driverWallet.balance ?? driverData.walletBalance ?? 0);
    const drvAfter = roundMoney(drvBefore + driverNetAmount);
    const alreadySyncedCod = existingLedger.driverWalletSynced === true;
    const drvEarnedAfter = roundMoney(
      (driverWallet.totalEarned ?? driverData.totalEarnings ?? 0) +
        (alreadySyncedCod ? 0 : driverNetAmount)
    );
    const drvGrossAfter = roundMoney(
      (driverWallet.totalGrossVolume ?? 0) + (alreadySyncedCod ? 0 : fare)
    );
    const drvCommAfter = roundMoney(
      (driverWallet.totalCommissionCut ?? driverData.totalCommissionDeducted ?? 0) +
        (alreadySyncedCod ? 0 : commissionAmount)
    );
    const drvWithdrawn = roundMoney(driverWallet.totalWithdrawn ?? driverData.totalWithdrawn ?? 0);

    const resolvedDriverName =
      driverName || existingBooking.driverName || driverData.driverName || driverData.name || 'Driver';
    const resolvedDriverPhone = normalizePhone(
      driverPhone || existingBooking.driverPhone || driverData.phone || ''
    );
    const resolvedTruckNo =
      truckNumber || existingBooking.truckNumber || driverData.truckNumber || driverData.truck || '';

    const fromAddr =
      pickupAddress ||
      (typeof existingBooking.pickupLocation === 'string'
        ? existingBooking.pickupLocation
        : existingBooking.pickupLocation?.address) ||
      'Pickup';
    const toAddr =
      dropAddress ||
      (typeof existingBooking.dropLocation === 'string'
        ? existingBooking.dropLocation
        : existingBooking.dropLocation?.address) ||
      'Drop';
    const tripRoute = `${fromAddr} → ${toAddr}`;

    tx.set(adminWalletRef, {
      walletId: 'main',
      balance: adminAfter,
      totalCommissionEarned: adminEarnedAfter,
      totalPayoutsProcessed: adminPayouts,
      totalOrdersSettled: adminOrdersAfter,
      currency: 'INR',
      updatedAt: now,
    });

    tx.set(driverWalletRef, {
      driverId,
      driverName: resolvedDriverName,
      driverPhone: resolvedDriverPhone,
      truckNumber: resolvedTruckNo,
      balance: drvAfter,
      totalEarned: drvEarnedAfter,
      totalGrossVolume: drvGrossAfter,
      totalCommissionCut: drvCommAfter,
      totalWithdrawn: drvWithdrawn,
      currency: 'INR',
      updatedAt: now,
    });

    if (driverSnap.exists()) {
      tx.update(driverUserRef, {
        walletBalance: drvAfter,
        totalEarnings: drvEarnedAfter,
        totalCommissionDeducted: drvCommAfter,
        lastWalletCreditAt: now,
        updatedAt: now,
      });
    }

    if (isExistingBooking && bookingSnap?.exists()) {
      tx.update(bookingRef, {
        price: fare,
        paymentMethod: String(paymentMethod || existingBooking.paymentMethod || 'UPI').slice(0, 60),
        paymentStatus: 'paid',
        paidAt: existingBooking.paidAt || now,
        status: 'completed',
        commissionPercent: pct,
        commissionAmount,
        driverNetAmount,
        commissionApplied: true,
        commissionAppliedAt: now,
        walletCredited: true,
        walletCreditedAt: now,
        updatedAt: now,
      });
    } else {
      tx.set(bookingRef, {
        customerId: String(customerId || 'k3_walkin_customer').slice(0, 128),
        customerName: String(customerName || 'Customer').slice(0, 120),
        customerPhone: normalizePhone(customerPhone || ''),
        driverId,
        driverName: resolvedDriverName.slice(0, 120),
        driverPhone: resolvedDriverPhone,
        truckNumber: String(resolvedTruckNo).slice(0, 40),
        pickupLocation: { address: String(fromAddr).slice(0, 200) },
        dropLocation: { address: String(toAddr).slice(0, 200) },
        price: fare,
        paymentMethod: String(paymentMethod || 'UPI').slice(0, 60),
        paymentStatus: 'paid',
        paidAt: now,
        status: 'completed',
        commissionPercent: pct,
        commissionAmount,
        driverNetAmount,
        commissionApplied: true,
        commissionAppliedAt: now,
        walletCredited: true,
        walletCreditedAt: now,
        createdAt: now,
        timestamp: now,
        updatedAt: now,
      });
    }

    tx.set(ledgerRef, {
      entryId: ledgerId,
      driverId,
      driverName: resolvedDriverName.slice(0, 120),
      driverPhone: resolvedDriverPhone,
      type: 'wallet_split',
      bookingId: resolvedBookingId,
      tripRoute: tripRoute.slice(0, 300),
      tripFare: fare,
      commissionPercent: pct,
      amount: commissionAmount,
      driverNetAmount,
      balanceBefore: drvBefore,
      balanceAfter: drvAfter,
      adminWalletBefore: adminBefore,
      adminWalletAfter: adminAfter,
      paymentMethod: String(paymentMethod || 'UPI').slice(0, 60),
      paymentReference: resolvedBookingId,
      paymentMode: 'wallet_split',
      status: 'paid',
      note: `${pct}% commission (₹${commissionAmount}) → Admin Wallet; ₹${driverNetAmount} → Driver Wallet`,
      createdAt: now,
    });

    const admTxId = `tx_adm_${resolvedBookingId}`;
    tx.set(doc(db, COLLECTIONS.WALLET_TRANSACTIONS, admTxId), {
      txId: admTxId,
      walletType: 'admin',
      ownerId: 'admin',
      driverId,
      driverName: resolvedDriverName.slice(0, 120),
      direction: 'credit',
      category: 'commission_credit',
      bookingId: resolvedBookingId,
      grossAmount: fare,
      commissionPercent: pct,
      commissionAmount,
      amount: commissionAmount,
      balanceBefore: adminBefore,
      balanceAfter: adminAfter,
      paymentMethod: String(paymentMethod || 'UPI').slice(0, 60),
      paymentReference: resolvedBookingId,
      note: `${pct}% commission from order ${resolvedBookingId} (₹${fare})`,
      createdAt: now,
    });

    const drvTxId = `tx_drv_${resolvedBookingId}`;
    tx.set(doc(db, COLLECTIONS.WALLET_TRANSACTIONS, drvTxId), {
      txId: drvTxId,
      walletType: 'driver',
      ownerId: driverId,
      driverId,
      driverName: resolvedDriverName.slice(0, 120),
      direction: 'credit',
      category: 'order_earning',
      bookingId: resolvedBookingId,
      grossAmount: fare,
      commissionPercent: pct,
      commissionAmount,
      amount: driverNetAmount,
      balanceBefore: drvBefore,
      balanceAfter: drvAfter,
      paymentMethod: String(paymentMethod || 'UPI').slice(0, 60),
      paymentReference: resolvedBookingId,
      note: `Net order payout ₹${fare} - ${pct}% commission (₹${commissionAmount})`,
      createdAt: now,
    });

    return {
      bookingId: resolvedBookingId,
      fare,
      commissionPercent: pct,
      commissionAmount,
      driverNetAmount,
      adminBalanceAfter: adminAfter,
      driverBalanceAfter: drvAfter,
    };
  });
}

/**
 * Record a payout / withdrawal from a driver's wallet to their bank/UPI.
 */
export async function payoutDriverWallet({
  driverId,
  amount,
  paymentMethod = 'UPI',
  paymentReference = '',
  note = '',
}) {
  const payAmount = roundMoney(amount);
  if (!Number.isFinite(payAmount) || payAmount <= 0) {
    throw new Error('Payout amount must be greater than 0.');
  }

  const now = Date.now();
  const driverUserRef = doc(db, COLLECTIONS.USERS, driverId);
  const driverWalletRef = doc(db, COLLECTIONS.DRIVER_WALLETS, driverId);

  return runTransaction(db, async (tx) => {
    const [driverSnap, walletSnap] = await Promise.all([
      tx.get(driverUserRef),
      tx.get(driverWalletRef),
    ]);

    const driverData = driverSnap.exists() ? driverSnap.data() : {};
    const walletData = walletSnap.exists() ? walletSnap.data() : {};
    const before = roundMoney(walletData.balance ?? driverData.walletBalance ?? 0);

    if (payAmount > before) {
      throw new Error(`Payout ₹${payAmount} exceeds driver wallet balance ₹${before}.`);
    }

    const after = roundMoney(Math.max(0, before - payAmount));
    const withdrawnAfter = roundMoney(
      (walletData.totalWithdrawn ?? driverData.totalWithdrawn ?? 0) + payAmount
    );
    const driverName = walletData.driverName || driverData.driverName || driverData.name || 'Driver';
    const driverPhone = normalizePhone(walletData.driverPhone || driverData.phone || '');
    const truckNumber = walletData.truckNumber || driverData.truckNumber || '';
    const refCode = paymentReference.trim() || `K3PAYOUT${now}`;

    tx.set(driverWalletRef, {
      driverId,
      driverName: String(driverName).slice(0, 120),
      driverPhone,
      truckNumber: String(truckNumber).slice(0, 40),
      balance: after,
      totalEarned: roundMoney(walletData.totalEarned ?? driverData.totalEarnings ?? 0),
      totalGrossVolume: roundMoney(walletData.totalGrossVolume ?? 0),
      totalCommissionCut: roundMoney(
        walletData.totalCommissionCut ?? driverData.totalCommissionDeducted ?? 0
      ),
      totalWithdrawn: withdrawnAfter,
      currency: 'INR',
      updatedAt: now,
    });

    if (driverSnap.exists()) {
      tx.update(driverUserRef, {
        walletBalance: after,
        totalWithdrawn: withdrawnAfter,
        updatedAt: now,
      });
    }

    const ledgerId = `payout_${now}`;
    tx.set(doc(db, COLLECTIONS.K3_COMMISSION_LEDGER, ledgerId), {
      entryId: ledgerId,
      driverId,
      driverName: String(driverName).slice(0, 120),
      driverPhone,
      type: 'driver_payout',
      amount: payAmount,
      driverNetAmount: payAmount,
      balanceBefore: before,
      balanceAfter: after,
      paymentMethod: String(paymentMethod || 'UPI').slice(0, 60),
      paymentReference: refCode,
      paymentMode: 'admin_payout',
      status: 'paid',
      note: note.trim() || `Driver wallet payout ₹${payAmount} via ${paymentMethod}`,
      createdAt: now,
    });

    const txId = `tx_payout_${now}`;
    tx.set(doc(db, COLLECTIONS.WALLET_TRANSACTIONS, txId), {
      txId,
      walletType: 'driver',
      ownerId: driverId,
      driverId,
      driverName: String(driverName).slice(0, 120),
      direction: 'debit',
      category: 'driver_payout',
      amount: payAmount,
      balanceBefore: before,
      balanceAfter: after,
      paymentMethod: String(paymentMethod || 'UPI').slice(0, 60),
      paymentReference: refCode,
      note: note.trim() || `Wallet payout via ${paymentMethod}`,
      createdAt: now,
    });

    return { before, after, withdrawnAfter, txId };
  });
}

/**
 * Record a withdrawal from the Admin Wallet.
 */
export async function withdrawAdminWallet({
  amount,
  paymentMethod = 'Bank Transfer',
  paymentReference = '',
  note = '',
}) {
  const withdrawAmount = roundMoney(amount);
  if (!Number.isFinite(withdrawAmount) || withdrawAmount <= 0) {
    throw new Error('Withdrawal amount must be greater than 0.');
  }

  const now = Date.now();
  const adminWalletRef = doc(db, COLLECTIONS.ADMIN_WALLET, 'main');

  return runTransaction(db, async (tx) => {
    const snap = await tx.get(adminWalletRef);
    const data = snap.exists() ? snap.data() : {};
    const before = roundMoney(data.balance ?? 0);

    if (withdrawAmount > before) {
      throw new Error(`Amount ₹${withdrawAmount} exceeds Admin Wallet balance ₹${before}.`);
    }

    const after = roundMoney(Math.max(0, before - withdrawAmount));
    const payoutsAfter = roundMoney((data.totalPayoutsProcessed ?? 0) + withdrawAmount);
    const refCode = paymentReference.trim() || `K3ADMWD${now}`;

    tx.set(adminWalletRef, {
      walletId: 'main',
      balance: after,
      totalCommissionEarned: roundMoney(data.totalCommissionEarned ?? 0),
      totalPayoutsProcessed: payoutsAfter,
      totalOrdersSettled: Number(data.totalOrdersSettled ?? 0),
      currency: 'INR',
      updatedAt: now,
    });

    const txId = `tx_adm_wd_${now}`;
    tx.set(doc(db, COLLECTIONS.WALLET_TRANSACTIONS, txId), {
      txId,
      walletType: 'admin',
      ownerId: 'admin',
      direction: 'debit',
      category: 'admin_withdrawal',
      amount: withdrawAmount,
      balanceBefore: before,
      balanceAfter: after,
      paymentMethod: String(paymentMethod || 'Bank Transfer').slice(0, 60),
      paymentReference: refCode,
      note: note.trim() || `Admin Wallet withdrawal via ${paymentMethod}`,
      createdAt: now,
    });

    return { before, after, payoutsAfter, txId };
  });
}
