import {
  collection,
  doc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  query,
  where,
  writeBatch,
  onSnapshot,
} from 'firebase/firestore';
import { db } from '../../config/firebase';
import { FAQS } from '../firebaseSeed';
import { COLS } from './constants';
import {
  normalizeDoc,
  requireAuthenticatedUser,
  getAuthenticatedUserRecord,
  ensureReviewsSeeded,
  invalidateReviewsCache,
  resolveBookingDoc,
} from './helpers';

export const engagementService = {
  getNotifications: async () => {
    const { uid } = await requireAuthenticatedUser();
    const snap = await getDocs(query(collection(db, COLS.NOTIFICATIONS), where('userId', '==', uid)));
    const notifications = snap.docs.map(normalizeDoc);
    notifications.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    const unreadCount = notifications.filter((n) => !n.read).length;
    return { success: true, unreadCount, notifications };
  },

  subscribeNotifications: (uid, onNext, onError) => {
    if (!uid) return () => {};
    const q = query(collection(db, COLS.NOTIFICATIONS), where('userId', '==', uid));
    return onSnapshot(
      q,
      (snap) => {
        const notifications = snap.docs.map(normalizeDoc);
        notifications.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
        const unreadCount = notifications.filter((n) => !n.read).length;
        onNext({ notifications, unreadCount });
      },
      (err) => {
        if (onError) onError(err);
      }
    );
  },

  markNotificationRead: async (id) => {
    await requireAuthenticatedUser();
    const ref = doc(db, COLS.NOTIFICATIONS, id);
    await updateDoc(ref, { read: true });
    return { success: true, notification: { id, _id: id, read: true } };
  },

  markAllNotificationsRead: async () => {
    const { uid } = await requireAuthenticatedUser();
    const snap = await getDocs(query(collection(db, COLS.NOTIFICATIONS), where('userId', '==', uid)));
    const unreadDocs = snap.docs.filter((d) => !d.data().read);
    if (unreadDocs.length > 0) {
      for (let i = 0; i < unreadDocs.length; i += 450) {
        const batch = writeBatch(db);
        unreadDocs.slice(i, i + 450).forEach((d) => batch.update(d.ref, { read: true }));
        await batch.commit();
      }
    }
    return { success: true, message: 'All notifications marked as read' };
  },

  getReviews: async () => {
    const reviews = await ensureReviewsSeeded();
    reviews.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    return { success: true, count: reviews.length, reviews: reviews.slice(0, 20) };
  },

  submitReview: async ({ bookingId, serviceRating, driverRating, comment } = {}) => {
    const { uid, data: userData } = await getAuthenticatedUserRecord();
    if (!bookingId || !serviceRating || !driverRating || !comment) {
      throw new Error('Please provide ratings and comments');
    }

    const booking = await resolveBookingDoc(bookingId, uid);
    if (!booking) throw new Error('Booking not found');
    if (booking.bookingStatus !== 'Delivered Successfully') {
      throw new Error('Feedback and reviews can only be submitted for completed/delivered bookings.');
    }

    const existingSnap = await getDocs(
      query(collection(db, COLS.REVIEWS), where('bookingNumber', '==', booking.bookingId))
    );
    if (!existingSnap.empty) {
      throw new Error('You have already submitted a review for this booking');
    }

    const reviewData = {
      userId: uid,
      userName: userData.name || 'Verified Shipper',
      userAvatar: userData.avatar || '',
      bookingId: booking.id,
      bookingNumber: booking.bookingId,
      serviceRating: Number(serviceRating),
      driverRating: Number(driverRating),
      comment: comment.trim(),
      truckType: booking.truckType,
      route: `${booking.pickupLocation} to ${booking.deliveryLocation}`,
      createdAt: new Date().toISOString(),
    };

    const ref = await addDoc(collection(db, COLS.REVIEWS), reviewData);
    await updateDoc(doc(db, COLS.BOOKINGS, booking.id), { hasReviewed: true });
    invalidateReviewsCache();

    return {
      success: true,
      message: 'Thank you for your valuable feedback!',
      review: { id: ref.id, _id: ref.id, ...reviewData },
    };
  },

  submitSupportTicket: async ({ subject, category, message, bookingId, phone } = {}) => {
    const { uid, data: userData } = await getAuthenticatedUserRecord();
    if (!subject || !category || !message) {
      throw new Error('Please provide subject, category, and message');
    }

    const ticketId = `SUP-${Math.floor(1000 + Math.random() * 9000)}`;
    const nowIso = new Date().toISOString();
    const ticketData = {
      ticketId,
      userId: uid,
      name: userData.name || 'Customer',
      email: userData.email || '',
      phone: phone || userData.phone || '',
      bookingId: bookingId || '',
      subject,
      category,
      message,
      status: 'Open',
      replies: [
        {
          sender: 'K3 Automated Helpdesk',
          message: `Ticket #${ticketId} created. A dedicated logistics support officer will review your request and get back within 2-4 business hours.`,
          timestamp: nowIso,
        },
      ],
      createdAt: nowIso,
    };

    await setDoc(doc(db, COLS.SUPPORT, ticketId), ticketData);
    return {
      success: true,
      message: `Support ticket #${ticketId} created successfully`,
      supportRequest: { id: ticketId, _id: ticketId, ...ticketData },
    };
  },

  getSupportHistory: async () => {
    const { uid } = await requireAuthenticatedUser();
    const snap = await getDocs(query(collection(db, COLS.SUPPORT), where('userId', '==', uid)));
    const requests = snap.docs.map(normalizeDoc);
    requests.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    return { success: true, count: requests.length, requests };
  },

  getFaqs: async () => ({ success: true, faqs: FAQS }),

  subscribeAdvertiseBanners: (onNext, onError, { audience = 'all', activeOnly = true } = {}) => {
    const parseCreatedTime = (val) => {
      if (typeof val === 'number' && Number.isFinite(val)) return val;
      if (typeof val === 'string' && val.trim()) {
        const ms = Date.parse(val);
        return Number.isFinite(ms) ? ms : 0;
      }
      return 0;
    };

    return onSnapshot(
      collection(db, COLS.ADVERTISE_BANNERS),
      (snap) => {
        const items = snap.empty ? [] : snap.docs.map(normalizeDoc);
        const filtered = items
          .filter((b) => {
            if (activeOnly && b.isActive === false) return false;
            if (audience === 'driver') return b.visibleToDriver === true;
            if (audience === 'customer') return b.visibleToCustomer === true;
            return true;
          })
          .sort((a, b) => {
            const orderDiff = Number(a.sortOrder ?? 1) - Number(b.sortOrder ?? 1);
            if (orderDiff !== 0) return orderDiff;
            return parseCreatedTime(b.createdAt) - parseCreatedTime(a.createdAt);
          });

        if (onNext) onNext(filtered);
      },
      (err) => {
        console.warn('Could not subscribe to advertise banners:', err?.message || err);
        if (onError) onError(err);
        if (onNext) onNext([]);
      }
    );
  },
};
