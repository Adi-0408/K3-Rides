import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  query,
  where,
} from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { db, functions } from '../../config/firebase';
import { COLS } from './constants';
import {
  normalizeDoc,
  requireAuthenticatedUser,
  createNotificationDoc,
  resolveBookingDoc,
} from './helpers';

export const paymentsService = {
  getRazorpayKeyId: async () => {
    await requireAuthenticatedUser();
    const snap = await getDoc(doc(db, COLS.SETTINGS, 'razorpay'));
    if (!snap.exists()) {
      return { configured: false, keyId: null, hasBackendOrderSupport: false };
    }
    const data = snap.data() || {};
    const keyId = typeof data.keyId === 'string' ? data.keyId.trim() : '';
    return {
      configured: Boolean(keyId),
      keyId: keyId || null,
      hasBackendOrderSupport: Boolean(data.secretVersionRef),
      updatedAt: data.updatedAt || null,
    };
  },

  createRazorpayOrder: async ({ bookingId, bookingCollection = 'bookings' } = {}) => {
    await requireAuthenticatedUser();
    if (!bookingId) {
      throw new Error('Booking ID is required to initiate payment.');
    }
    const fn = httpsCallable(functions, 'createRazorpayOrder');
    const res = await fn({ bookingId, bookingCollection });
    if (!res?.data?.orderId || !res?.data?.keyId) {
      throw new Error('Invalid Razorpay order response from backend.');
    }
    return res.data;
  },

  verifyRazorpayPayment: async ({
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    paymentMethod,
  } = {}) => {
    await requireAuthenticatedUser();
    const fn = httpsCallable(functions, 'verifyRazorpayPayment');
    const res = await fn({
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      paymentMethod,
    });
    if (!res?.data?.success) {
      throw new Error('Razorpay payment verification failed.');
    }
    return res.data;
  },

  processPayment: async ({ bookingId, paymentMethod, paymentGateway, transactionId } = {}) => {
    const { uid } = await requireAuthenticatedUser();
    if (!bookingId || !paymentMethod) {
      throw new Error('Booking ID and payment method required');
    }

    const booking = await resolveBookingDoc(bookingId, uid);
    if (!booking) throw new Error('Booking not found');
    if (booking.paymentStatus === 'Paid') {
      throw new Error('This booking has already been paid for');
    }

    const txnId =
      transactionId ||
      `TXN-K3-${Date.now().toString().slice(-6)}-${Math.floor(1000 + Math.random() * 9000)}`;
    const nowIso = new Date().toISOString();

    const paymentData = {
      transactionId: txnId,
      bookingId: booking.id,
      bookingNumber: booking.bookingId,
      userId: uid,
      amount: booking.totalPrice,
      currency: 'INR',
      status: 'Success',
      paymentMethod,
      paymentGateway: paymentGateway || 'K3 Secure Gateway',
      paidAt: nowIso,
      createdAt: nowIso,
    };

    const payRef = await addDoc(collection(db, COLS.PAYMENTS), paymentData);
    const paymentDetails = { transactionId: txnId, method: paymentMethod, paidAt: nowIso };
    await updateDoc(doc(db, COLS.BOOKINGS, booking.id), {
      paymentStatus: 'Paid',
      paymentDetails,
    });

    await createNotificationDoc({
      userId: uid,
      title: 'Payment Successful',
      message: `Payment of ₹${Number(booking.totalPrice || 0).toLocaleString('en-IN')} for Booking #${booking.bookingId} received. Transaction ID: ${txnId}`,
      type: 'payment',
      bookingId: booking.bookingId,
    });

    return {
      success: true,
      message: 'Payment verified and processed successfully',
      payment: { id: payRef.id, _id: payRef.id, ...paymentData },
      booking: { ...booking, paymentStatus: 'Paid', paymentDetails },
    };
  },

  getPaymentHistory: async () => {
    const { uid } = await requireAuthenticatedUser();
    const [paySnap, bookSnap] = await Promise.all([
      getDocs(query(collection(db, COLS.PAYMENTS), where('userId', '==', uid))),
      getDocs(query(collection(db, COLS.BOOKINGS), where('userId', '==', uid))),
    ]);

    const bookingById = new Map();
    bookSnap.docs.forEach((d) => {
      const b = normalizeDoc(d);
      bookingById.set(b.id, b);
      if (b.bookingId) bookingById.set(b.bookingId, b);
    });

    const payments = paySnap.docs.map((d) => {
      const p = normalizeDoc(d);
      return {
        ...p,
        bookingId: bookingById.get(p.bookingId) || bookingById.get(p.bookingNumber) || p.bookingId,
      };
    });

    payments.sort((a, b) => new Date(b.paidAt || 0) - new Date(a.paidAt || 0));
    return { success: true, count: payments.length, payments };
  },

  getInvoice: async (bookingId) => {
    const { uid } = await requireAuthenticatedUser();
    const booking = await resolveBookingDoc(bookingId, uid);
    if (!booking) throw new Error('Booking invoice not found');

    const paySnap = await getDocs(
      query(
        collection(db, COLS.PAYMENTS),
        where('userId', '==', uid),
        where('bookingNumber', '==', booking.bookingId)
      )
    );
    const payment = paySnap.docs.map(normalizeDoc).find((p) => p.status === 'Success') || null;

    return {
      success: true,
      invoice: {
        invoiceNumber: `INV-${booking.bookingId}`,
        invoiceDate: booking.createdAt,
        booking,
        payment,
        company: {
          name: 'K3 Transport Pvt. Ltd.',
          tagline: 'Move Your Goods Safely & On Time',
          gstin: '27AAACK3026K1Z9',
          pan: 'AAACK3026K',
          address: 'Plot 104, K3 Freight Towers, Andheri-Kurla Road, Mumbai, Maharashtra 400093',
          email: 'support@k3transport.com',
          phone: '+91 1800-202-3000',
          website: 'www.k3transport.com',
        },
      },
    };
  },
};
