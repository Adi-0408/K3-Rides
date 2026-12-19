import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
} from 'firebase/firestore';
import { auth, db } from '../../config/firebase';
import { COLS, ADMIN_ID, ADMIN_PASSWORD } from './constants';
import {
  getSecondaryAuth,
  normalizeDoc,
  createNotificationDoc,
  resolveBookingDoc,
  formatAdminDate,
  mapBookingToAdminFormat,
} from './helpers';

export const adminService = {
  adminLogin: async ({ email, id, password } = {}) => {
    const adminId = (email || id || '').trim().toLowerCase();
    const providedPass = password || '';

    if (!adminId || !providedPass) {
      throw new Error('Please provide Admin ID and Password');
    }

    if (adminId !== ADMIN_ID.toLowerCase() || providedPass !== ADMIN_PASSWORD) {
      throw new Error('Invalid Admin ID or Password');
    }

    let token = 'k3_admin_token_' + Date.now();
    try {
      const cred = await signInWithEmailAndPassword(auth, adminId, providedPass);
      token = await cred.user.getIdToken();
    } catch (err) {
      if (err?.code === 'auth/user-not-found' || err?.code === 'auth/invalid-credential') {
        try {
          const cred = await createUserWithEmailAndPassword(auth, adminId, providedPass);
          token = await cred.user.getIdToken();
        } catch {}
      }
    }

    return {
      success: true,
      message: 'Admin login successful',
      token,
      admin: {
        id: 'admin_k3_master',
        name: 'Admin',
        email: ADMIN_ID,
        role: 'admin',
      },
    };
  },

  verifyAdminToken: async () => ({
    success: true,
    admin: { role: 'admin', email: ADMIN_ID },
  }),

  getAdminDashboardData: async () => {
    const [trucksSnap, bookingsSnap, usersSnap] = await Promise.all([
      getDocs(collection(db, COLS.TRUCKS)),
      getDocs(collection(db, COLS.BOOKINGS)),
      getDocs(collection(db, COLS.USERS)),
    ]);

    const trucks = trucksSnap.docs.map(normalizeDoc);
    const allBookings = bookingsSnap.docs
      .map(normalizeDoc)
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

    const trucksCount = trucks.length;
    const bookingsCount = allBookings.length;
    const usersCount = usersSnap.size;
    const totalRevenueNum = allBookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0);

    const miniCount = trucks.filter((t) => t.categoryTier === 'Small Truck').length;
    const medCount = trucks.filter((t) => t.categoryTier === 'Medium Truck').length;
    const heavyCount = trucks.filter((t) => t.categoryTier === 'Large Truck').length;
    const totalFleet = trucksCount || 1;

    return {
      success: true,
      stats: {
        totalTrucks: trucksCount || 8,
        trucksChange: '+0%',
        totalBookings: bookingsCount,
        bookingsChange: bookingsCount > 0 ? '+100%' : '0%',
        totalUsers: usersCount,
        usersChange: usersCount > 0 ? '+100%' : '0%',
        totalRevenue: `₹${totalRevenueNum.toLocaleString('en-IN')}`,
        revenueChange: '+15%',
        databaseSync: {
          dbTrucks: trucksCount,
          dbBookings: bookingsCount,
          dbUsers: usersCount,
        },
      },
      bookingsChart: [
        { month: 'Jun', value: 0 },
        { month: 'Jul', value: 0 },
        { month: 'Aug', value: 0 },
        { month: 'Sep', value: 0 },
        { month: 'Oct', value: 0 },
        { month: 'Nov', value: bookingsCount },
      ],
      truckDistribution: [
        { name: 'Mini Truck', percentage: Math.round((miniCount / totalFleet) * 100) || 40, count: miniCount, color: '#3b82f6' },
        { name: 'Medium Truck', percentage: Math.round((medCount / totalFleet) * 100) || 35, count: medCount, color: '#f97316' },
        { name: 'Heavy Truck', percentage: Math.round((heavyCount / totalFleet) * 100) || 25, count: heavyCount, color: '#10b981' },
      ],
      recentBookings: allBookings.slice(0, 10).map(mapBookingToAdminFormat),
    };
  },

  sendAdminNotification: async ({ uid, phone, recipientType, message } = {}) => {
    const normalizedPhone = String(phone || '').replace(/\D/g, '');
    const trimmedMessage = typeof message === 'string' ? message.trim() : '';

    if (!['Customer', 'Driver'].includes(recipientType)) {
      throw new Error('Recipient type must be Customer or Driver.');
    }
    if (!uid && (normalizedPhone.length < 10 || normalizedPhone.length > 15)) {
      throw new Error('Please provide a valid recipient phone number.');
    }
    if (!trimmedMessage || trimmedMessage.length > 1000) {
      throw new Error('Message must contain 1 to 1000 characters.');
    }

    if (uid) {
      await createNotificationDoc({
        userId: uid,
        title: 'Message from K3 Transport Admin',
        message: trimmedMessage,
        type: 'general',
      });
      return {
        success: true,
        message: 'Notification sent successfully.',
      };
    }

    const last10 = normalizedPhone.slice(-10);
    const phoneVariants = Array.from(
      new Set([normalizedPhone, last10, `+91${last10}`, `91${last10}`, `0${last10}`].filter(Boolean))
    );
    const usersSnap = await getDocs(
      query(collection(db, COLS.USERS), where('phone', 'in', phoneVariants.slice(0, 10)))
    );
    const matches = usersSnap.docs
      .map(normalizeDoc)
      .filter((u) => {
        const uRole = String(u.role || u.userType || '').toLowerCase();
        const roles = Array.isArray(u.roles) ? u.roles.map((r) => String(r).toLowerCase()) : [];
        const uPhone = String(u.phone || '').replace(/\D/g, '').slice(-10);
        const roleMatch =
          uRole === recipientType.toLowerCase() || roles.includes(recipientType.toLowerCase());
        return roleMatch && uPhone === last10;
      });

    if (matches.length === 0) {
      throw new Error(`No registered ${recipientType.toLowerCase()} matches that phone number.`);
    }
    if (matches.length > 1) {
      throw new Error('More than one registered recipient matches that phone number.');
    }

    await createNotificationDoc({
      userId: matches[0].uid || matches[0].id,
      title: 'Message from K3 Transport Admin',
      message: trimmedMessage,
      type: 'general',
    });

    return {
      success: true,
      message: `Notification sent to ${matches[0].name}.`,
    };
  },

  getAdminUsers: async () => {
    const [usersSnap, bookingsSnap] = await Promise.all([
      getDocs(collection(db, COLS.USERS)),
      getDocs(collection(db, COLS.BOOKINGS)),
    ]);

    const allBookings = bookingsSnap.docs.map(normalizeDoc);
    const formattedUsers = usersSnap.docs.map((d) => {
      const u = normalizeDoc(d);
      const uId = u.uid || u.id;
      const cleanPhone = String(u.phone || '').replace(/\D/g, '');
      const bookingsCount = allBookings.filter(
        (b) =>
          b.userId === uId ||
          (cleanPhone && String(b.mobileNumber || '').replace(/\D/g, '') === cleanPhone) ||
          (u.name && b.customerName && b.customerName.toLowerCase() === u.name.toLowerCase())
      ).length;

      return {
        id: `USR-${String(uId).slice(-4).toUpperCase()}`,
        rawId: uId,
        name: u.name || 'User',
        email: u.email || '',
        phone: cleanPhone,
        role: u.role || 'Customer',
        bookingsCount: Math.max(bookingsCount, u.bookingsCount || 0),
        status: u.status || 'Active',
        joined: formatAdminDate(u.createdAt),
      };
    });

    return { success: true, count: formattedUsers.length, users: formattedUsers };
  },

  createAdminUser: async ({ name, email, phone, role } = {}) => {
    if (!name || !email || !phone) {
      throw new Error('Name, email, and phone are required');
    }
    const cleanPhone = String(phone).replace(/\D/g, '');
    const emailNorm = email.toLowerCase().trim();

    const phoneSnap = await getDocs(query(collection(db, COLS.USERS), where('phone', '==', cleanPhone)));
    if (!phoneSnap.empty) {
      throw new Error('A user with this email or mobile number already exists');
    }

    let uid = `usr_${Date.now()}`;
    try {
      const secAuth = getSecondaryAuth();
      const cred = await createUserWithEmailAndPassword(secAuth, emailNorm, 'password123');
      uid = cred.user.uid;
      await signOut(secAuth);
    } catch (err) {
      if (err?.code === 'auth/email-already-in-use') {
        throw new Error('A user with this email or mobile number already exists');
      }
    }

    const nowIso = new Date().toISOString();
    const userRole = role || 'Customer';
    const userDoc = {
      uid,
      name: name.trim(),
      email: emailNorm,
      phone: cleanPhone,
      role: userRole,
      roles: [userRole.toLowerCase()],
      status: 'Active',
      createdAt: nowIso,
    };

    await setDoc(doc(db, COLS.USERS, uid), userDoc, { merge: true });

    return {
      success: true,
      message: 'User created successfully',
      user: {
        id: `USR-${uid.slice(-4).toUpperCase()}`,
        rawId: uid,
        name: userDoc.name,
        email: userDoc.email,
        phone: userDoc.phone,
        role: userRole,
        bookingsCount: 0,
        status: 'Active',
        joined: formatAdminDate(nowIso),
      },
    };
  },

  updateAdminUser: async (id, { name, email, phone } = {}) => {
    let targetDoc = null;
    const direct = await getDoc(doc(db, COLS.USERS, id));
    if (direct.exists()) {
      targetDoc = normalizeDoc(direct);
    } else {
      const allSnap = await getDocs(collection(db, COLS.USERS));
      targetDoc = allSnap.docs
        .map(normalizeDoc)
        .find((u) => `USR-${String(u.id).slice(-4).toUpperCase()}` === id);
    }
    if (!targetDoc) throw new Error('User not found');

    const updates = {};
    if (name) updates.name = name.trim();
    if (email) updates.email = email.toLowerCase().trim();
    if (phone) updates.phone = String(phone).replace(/\D/g, '');

    await updateDoc(doc(db, COLS.USERS, targetDoc.id), updates);
    const merged = { ...targetDoc, ...updates };

    return {
      success: true,
      message: 'User updated successfully',
      user: {
        id: `USR-${String(targetDoc.id).slice(-4).toUpperCase()}`,
        rawId: targetDoc.id,
        name: merged.name,
        email: merged.email,
        phone: merged.phone,
        role: merged.role || 'Customer',
        status: merged.status || 'Active',
        joined: formatAdminDate(merged.createdAt),
      },
    };
  },

  deleteAdminUser: async (id) => {
    const direct = await getDoc(doc(db, COLS.USERS, id));
    if (direct.exists()) {
      await deleteDoc(direct.ref);
    } else {
      const allSnap = await getDocs(collection(db, COLS.USERS));
      const matched = allSnap.docs
        .map(normalizeDoc)
        .find((u) => `USR-${String(u.id).slice(-4).toUpperCase()}` === id);
      if (matched) {
        await deleteDoc(doc(db, COLS.USERS, matched.id));
      }
    }
    return { success: true, message: 'User deleted successfully' };
  },

  getAdminBookings: async () => {
    const snap = await getDocs(collection(db, COLS.BOOKINGS));
    const bookings = snap.docs
      .map(normalizeDoc)
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      .map(mapBookingToAdminFormat);

    return { success: true, count: bookings.length, bookings };
  },

  updateAdminBooking: async (id, { customer, route, status, fare, paymentStatus } = {}) => {
    const booking = await resolveBookingDoc(id);
    if (!booking) throw new Error('Booking not found');

    const updates = {};
    if (customer) updates.customerName = customer;
    if (route && route.includes('→')) {
      const parts = route.split('→').map((p) => p.trim());
      updates.pickupLocation = parts[0];
      updates.deliveryLocation = parts[1];
    }
    if (status) {
      if (status === 'Booked') updates.bookingStatus = 'Booking Confirmed';
      else if (status === 'Delivered') updates.bookingStatus = 'Delivered Successfully';
      else updates.bookingStatus = status;
    }
    if (fare) {
      const numFare = parseInt(String(fare).replace(/\D/g, ''), 10);
      if (!isNaN(numFare)) updates.totalPrice = numFare;
    }
    if (paymentStatus) {
      if (paymentStatus.toLowerCase().includes('paid')) updates.paymentStatus = 'Paid';
      else if (paymentStatus.toLowerCase().includes('pending')) updates.paymentStatus = 'Pending';
    }

    await updateDoc(doc(db, COLS.BOOKINGS, booking.id), updates);
    return {
      success: true,
      message: 'Booking updated successfully',
      booking: mapBookingToAdminFormat({ ...booking, ...updates }),
    };
  },

  deleteAdminBooking: async (id) => {
    const booking = await resolveBookingDoc(id);
    if (booking) {
      await deleteDoc(doc(db, COLS.BOOKINGS, booking.id));
    }
    return { success: true, message: 'Booking deleted successfully' };
  },
};
