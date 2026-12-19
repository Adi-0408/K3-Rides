import { initializeApp, getApps } from 'firebase/app';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  query,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, firebaseConfig } from '../../config/firebase';
import {
  SEED_TRUCKS,
  SEED_REVIEWS,
  buildSeedSharedRoutes,
} from '../firebaseSeed';
import { DEFAULT_VEHICLE_TYPES, mergeVehicleTypes } from '../../constants/vehicles';
import { COLS } from './constants';

// Secondary Auth instance so admin creating users doesn't sign out the current admin
export function getSecondaryAuth() {
  const name = 'k3-secondary-auth';
  const existing = getApps().find((a) => a.name === name);
  const secApp = existing || initializeApp(firebaseConfig, name);
  return getAuth(secApp);
}

// Wait briefly for Firebase Auth initial hydration on page refresh
let authInitialized = false;
export function waitForAuthReady() {
  if (auth.currentUser || authInitialized) {
    return Promise.resolve(auth.currentUser);
  }
  return new Promise((resolve) => {
    const unsub = onAuthStateChanged(auth, (u) => {
      authInitialized = true;
      unsub();
      resolve(u);
    });
  });
}

export function normalizeValue(val) {
  if (val === null || val === undefined) return val;
  if (typeof val === 'object' && typeof val.toDate === 'function') {
    return val.toDate().toISOString();
  }
  if (Array.isArray(val)) {
    return val.map(normalizeValue);
  }
  if (typeof val === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(val)) {
      out[k] = normalizeValue(v);
    }
    return out;
  }
  return val;
}

export function normalizeDoc(snap) {
  if (!snap || !snap.exists()) return null;
  const data = normalizeValue(snap.data());
  return {
    id: snap.id,
    _id: snap.id,
    ...data,
  };
}

export function formatUserResponse(uid, data) {
  return {
    id: uid,
    _id: uid,
    uid,
    name: data.name || '',
    email: data.email || '',
    phone: data.phone || '',
    role: data.role || 'Customer',
    driverId: data.driverId || '',
    truckType: data.truckType || '',
    totalCapacity: data.totalCapacity || '',
    rcNumber: data.rcNumber || '',
    address: data.address || { street: '', city: '', state: '', pincode: '' },
    avatar: data.avatar || '',
  };
}

export function mapFirebaseAuthError(err) {
  const code = err?.code || '';
  if (code === 'auth/email-already-in-use') return 'An account with this email already exists';
  if (code === 'auth/invalid-email') return 'Please enter a valid email address';
  if (code === 'auth/weak-password') return 'Password must be at least 6 characters';
  if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
    return 'Invalid credentials. Incorrect email or password.';
  }
  if (code === 'auth/user-not-found') return 'Invalid credentials. User not found.';
  if (code === 'auth/too-many-requests') return 'Too many login attempts. Please try again later.';
  if (code === 'auth/operation-not-allowed') {
    return 'Email/Password sign-in is disabled in Firebase Console. Enable it in Authentication -> Sign-in method.';
  }
  return err?.message || 'Authentication error. Please try again.';
}

const USER_CACHE_TTL_MS = 60 * 1000;
const CATALOG_CACHE_TTL_MS = 5 * 60 * 1000;
const REVIEWS_CACHE_TTL_MS = 60 * 1000;

let userCache = null; // { uid, data, fetchedAt }
let inFlightUserRead = null; // { uid, promise }
let trucksCache = null; // { items, fetchedAt }
let inFlightTrucksRead = null;
let reviewsCache = null; // { items, fetchedAt }
let inFlightReviewsRead = null;
let inFlightSharedRoutesRead = null;
let vehicleTypesCache = null; // { items, fetchedAt }
let inFlightVehicleTypesRead = null;

export function clearUserRecordCache() {
  userCache = null;
  inFlightUserRead = null;
}

export function setCachedUserRecord(uid, data) {
  if (!uid || !data) return;
  userCache = { uid, data, fetchedAt: Date.now() };
}

export function invalidateReviewsCache() {
  reviewsCache = null;
}

export function invalidateVehicleTypesCache() {
  vehicleTypesCache = null;
}

export async function requireAuthenticatedUser() {
  const fbUser = await waitForAuthReady();
  if (!fbUser || fbUser.isAnonymous) {
    throw new Error('Not authorized. Please log in to continue.');
  }
  return { uid: fbUser.uid, fbUser };
}

export async function getAuthenticatedUserRecord({ forceRefresh = false } = {}) {
  const { uid, fbUser } = await requireAuthenticatedUser();
  const now = Date.now();

  if (
    !forceRefresh &&
    userCache &&
    userCache.uid === uid &&
    now - userCache.fetchedAt < USER_CACHE_TTL_MS
  ) {
    return { uid, fbUser, data: userCache.data };
  }

  if (!forceRefresh && inFlightUserRead && inFlightUserRead.uid === uid) {
    const data = await inFlightUserRead.promise;
    return { uid, fbUser, data };
  }

  const readPromise = (async () => {
    const snap = await getDoc(doc(db, COLS.USERS, uid));
    if (snap.exists()) {
      const data = normalizeValue(snap.data());
      setCachedUserRecord(uid, data);
      return data;
    }
    const fallback = {
      uid,
      name: fbUser.displayName || fbUser.email?.split('@')[0] || 'K3 Customer',
      email: fbUser.email || '',
      phone: '',
      role: 'Customer',
      address: { street: '', city: '', state: '', pincode: '' },
      avatar: '',
      createdAt: new Date().toISOString(),
    };
    await setDoc(doc(db, COLS.USERS, uid), fallback, { merge: true });
    setCachedUserRecord(uid, fallback);
    return fallback;
  })();

  inFlightUserRead = { uid, promise: readPromise };
  try {
    const data = await readPromise;
    return { uid, fbUser, data };
  } finally {
    if (inFlightUserRead?.promise === readPromise) {
      inFlightUserRead = null;
    }
  }
}

export async function createNotificationDoc({ userId, title, message, type = 'general', bookingId = '' }) {
  if (!userId) return null;
  const payload = {
    userId,
    title,
    message,
    type,
    bookingId,
    read: false,
    createdAt: new Date().toISOString(),
  };
  const ref = await addDoc(collection(db, COLS.NOTIFICATIONS), payload);
  return { id: ref.id, _id: ref.id, ...payload };
}

export async function ensureFleetTrucksSeeded({ forceRefresh = false } = {}) {
  const now = Date.now();
  if (!forceRefresh && trucksCache && now - trucksCache.fetchedAt < CATALOG_CACHE_TTL_MS) {
    return trucksCache.items;
  }
  if (!forceRefresh && inFlightTrucksRead) {
    return inFlightTrucksRead;
  }

  const readPromise = (async () => {
    const snap = await getDocs(collection(db, COLS.TRUCKS));
    if (!snap.empty) {
      const items = snap.docs.map(normalizeDoc);
      trucksCache = { items, fetchedAt: Date.now() };
      return items;
    }
    try {
      const batch = writeBatch(db);
      for (const t of SEED_TRUCKS) {
        batch.set(doc(db, COLS.TRUCKS, t.id), { ...t, createdAt: new Date().toISOString() });
      }
      await batch.commit();
    } catch {}
    const seeded = SEED_TRUCKS.map((t) => ({ ...t, _id: t.id }));
    trucksCache = { items: seeded, fetchedAt: Date.now() };
    return seeded;
  })();

  inFlightTrucksRead = readPromise;
  try {
    return await readPromise;
  } finally {
    if (inFlightTrucksRead === readPromise) {
      inFlightTrucksRead = null;
    }
  }
}

export async function ensureReviewsSeeded({ forceRefresh = false } = {}) {
  const now = Date.now();
  if (!forceRefresh && reviewsCache && now - reviewsCache.fetchedAt < REVIEWS_CACHE_TTL_MS) {
    return reviewsCache.items;
  }
  if (!forceRefresh && inFlightReviewsRead) {
    return inFlightReviewsRead;
  }

  const readPromise = (async () => {
    const snap = await getDocs(collection(db, COLS.REVIEWS));
    if (!snap.empty) {
      const items = snap.docs.map(normalizeDoc);
      reviewsCache = { items, fetchedAt: Date.now() };
      return items;
    }
    try {
      const batch = writeBatch(db);
      for (const r of SEED_REVIEWS) {
        batch.set(doc(db, COLS.REVIEWS, r.id), r);
      }
      await batch.commit();
    } catch {}
    const seeded = SEED_REVIEWS.map((r) => ({ ...r, _id: r.id }));
    reviewsCache = { items: seeded, fetchedAt: Date.now() };
    return seeded;
  })();

  inFlightReviewsRead = readPromise;
  try {
    return await readPromise;
  } finally {
    if (inFlightReviewsRead === readPromise) {
      inFlightReviewsRead = null;
    }
  }
}

export async function ensureSharedRoutesSeeded() {
  if (inFlightSharedRoutesRead) {
    return inFlightSharedRoutesRead;
  }

  const readPromise = (async () => {
    const snap = await getDocs(collection(db, COLS.SHARED_ROUTES));
    if (!snap.empty) {
      return snap.docs.map(normalizeDoc);
    }
    const initialRoutes = buildSeedSharedRoutes();
    try {
      const batch = writeBatch(db);
      for (const r of initialRoutes) {
        batch.set(doc(db, COLS.SHARED_ROUTES, r.id), r);
      }
      await batch.commit();
    } catch {}
    return initialRoutes.map((r) => ({ ...r, _id: r.id }));
  })();

  inFlightSharedRoutesRead = readPromise;
  try {
    return await readPromise;
  } finally {
    if (inFlightSharedRoutesRead === readPromise) {
      inFlightSharedRoutesRead = null;
    }
  }
}

export async function getMergedVehicleTypes({ activeOnly = true, forceRefresh = false } = {}) {
  const now = Date.now();
  let allMerged = null;

  if (!forceRefresh && vehicleTypesCache && now - vehicleTypesCache.fetchedAt < CATALOG_CACHE_TTL_MS) {
    allMerged = vehicleTypesCache.items;
  } else if (!forceRefresh && inFlightVehicleTypesRead) {
    allMerged = await inFlightVehicleTypesRead;
  } else {
    const readPromise = (async () => {
      try {
        const snap = await getDocs(collection(db, COLS.VEHICLES));
        const remote = snap.empty ? [] : snap.docs.map(normalizeDoc);
        const merged = mergeVehicleTypes(remote);
        vehicleTypesCache = { items: merged, fetchedAt: Date.now() };
        return merged;
      } catch (err) {
        console.warn('Using built-in vehicle catalog fallback:', err?.message || err);
        return mergeVehicleTypes([]);
      }
    })();

    inFlightVehicleTypesRead = readPromise;
    try {
      allMerged = await readPromise;
    } finally {
      if (inFlightVehicleTypesRead === readPromise) {
        inFlightVehicleTypesRead = null;
      }
    }
  }

  const source = Array.isArray(allMerged) ? allMerged : DEFAULT_VEHICLE_TYPES;
  return activeOnly ? source.filter((v) => v.isActive !== false) : source;
}

export async function seedDemoAccountData(uid) {
  const existingBookings = await getDocs(query(collection(db, COLS.BOOKINGS), where('userId', '==', uid)));
  if (!existingBookings.empty) return;

  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const sampleBookings = [
    {
      bookingId: 'K3-2026-8812',
      userId: uid,
      customerName: 'Aakash Verma',
      mobileNumber: '9876512345',
      truckId: 'truck-tata-ace',
      truckType: 'Tata Ace',
      truckName: 'Tata Ace Gold Petrol / CNG',
      truckRegNo: 'MH-12-TA-4491',
      truckImage: 'https://images.unsplash.com/photo-1519003722824-194d4455a60c?auto=format&fit=crop&w=1920&q=85',
      pickupLocation: 'Mumbai',
      deliveryLocation: 'Pune',
      pickupAddress: 'Plot 42, Andheri East Industrial Area, Mumbai',
      deliveryAddress: 'Hinjewadi Phase 2, Pune',
      pickupCoords: { lat: 19.0760, lng: 72.8777 },
      deliveryCoords: { lat: 18.5204, lng: 73.8567 },
      goodsType: 'Industrial Equipment',
      goodsDescription: 'Factory components and spare machinery',
      totalWeight: 650,
      pickupDate: yesterday,
      estimatedDistanceKm: 150,
      baseFare: 3650,
      handlingCharges: 180,
      gstTax: 190,
      totalPrice: 4020,
      paymentStatus: 'Paid',
      bookingStatus: 'In Transit',
      driver: {
        name: 'Ramesh Pawar',
        phone: '+91 98230 45671',
        rating: 4.9,
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=85',
      },
      currentLocation: {
        lat: 18.8,
        lng: 73.3,
        address: 'Mumbai-Pune Expressway, Khalapur',
        lastUpdated: yesterday,
      },
      estimatedDeliveryTime: 'Within 4 Hours',
      remainingDistance: '45 km remaining',
      timeline: [
        { status: 'Booking Confirmed', title: 'Booking Confirmed & Order Created', description: 'Booking #K3-2026-8812 confirmed. Transport vehicle assigned.', timestamp: yesterday, completed: true, locationName: 'Mumbai' },
        { status: 'Truck Assigned', title: 'Truck & Verified Driver Assigned', description: 'Tata Ace Gold Petrol / CNG (MH-12-TA-4491) assigned with driver Ramesh Pawar.', timestamp: yesterday, completed: true, locationName: 'Mumbai' },
        { status: 'Goods Picked Up', title: 'Consignment Loading & Pickup', description: 'Goods picked up from Andheri East, Mumbai.', timestamp: yesterday, completed: true, locationName: 'Mumbai' },
        { status: 'In Transit', title: 'Shipment Dispatched on Route', description: 'Truck en-route via Mumbai-Pune Expressway.', timestamp: yesterday, completed: true, locationName: 'Mumbai-Pune Expressway' },
        { status: 'Reached Destination', title: 'Vehicle Arrived at Destination Hub', description: 'Arriving at Pune hub.', timestamp: yesterday, completed: false, locationName: 'Pune' },
        { status: 'Delivered Successfully', title: 'Consignment Delivered & POD Verified', description: 'Final delivery at Hinjewadi Phase 2, Pune.', timestamp: yesterday, completed: false, locationName: 'Pune' },
      ],
      hasReviewed: false,
      createdAt: yesterday,
    },
    {
      bookingId: 'K3-2026-8815',
      userId: uid,
      customerName: 'Aakash Verma',
      mobileNumber: '9876512345',
      truckId: 'truck-dost-strong',
      truckType: 'Mini Truck',
      truckName: 'Ashok Leyland Dost Strong',
      truckRegNo: 'MH-14-AL-5510',
      truckImage: '/images/mini-truck.jpg',
      pickupLocation: 'Thane',
      deliveryLocation: 'Nashik',
      pickupAddress: 'Thane West Logistics Hub, MH',
      deliveryAddress: 'Ambad MIDC, Nashik, MH',
      pickupCoords: { lat: 19.2183, lng: 72.9781 },
      deliveryCoords: { lat: 19.9975, lng: 73.7898 },
      goodsType: 'Industrial Materials',
      goodsDescription: 'Hardware components and heavy packaging cartons',
      totalWeight: 1200,
      pickupDate: yesterday,
      estimatedDistanceKm: 165,
      baseFare: 5400,
      handlingCharges: 270,
      gstTax: 285,
      totalPrice: 5955,
      paymentStatus: 'Pending',
      bookingStatus: 'Booking Confirmed',
      driver: {
        name: 'Anil Jadhav',
        phone: '+91 97654 32189',
        rating: 4.7,
        avatar: '/images/drivers/driver-ashok-leyland.jpg',
      },
      currentLocation: {
        lat: 19.2183,
        lng: 72.9781,
        address: 'Thane West Logistics Hub, MH',
        lastUpdated: yesterday,
      },
      estimatedDeliveryTime: 'Within 24 Hours of Dispatch',
      remainingDistance: '165 km remaining',
      timeline: [
        { status: 'Booking Confirmed', title: 'Booking Confirmed & Order Created', description: 'Booking #K3-2026-8815 confirmed.', timestamp: yesterday, completed: true, locationName: 'Thane' },
        { status: 'Truck Assigned', title: 'Truck & Verified Driver Assigned', description: 'Ashok Leyland Dost Strong assigned.', timestamp: yesterday, completed: true, locationName: 'Thane' },
        { status: 'Goods Picked Up', title: 'Consignment Loading & Pickup', description: 'Scheduled pickup at Thane West Logistics Hub.', timestamp: yesterday, completed: false, locationName: 'Thane' },
        { status: 'In Transit', title: 'Shipment Dispatched on Route', description: 'En-route to Nashik.', timestamp: yesterday, completed: false, locationName: 'NH-160' },
        { status: 'Reached Destination', title: 'Vehicle Arrived at Destination Hub', description: 'Arrival at Nashik.', timestamp: yesterday, completed: false, locationName: 'Nashik' },
        { status: 'Delivered Successfully', title: 'Consignment Delivered & POD Verified', description: 'Delivery at Ambad MIDC, Nashik.', timestamp: yesterday, completed: false, locationName: 'Nashik' },
      ],
      hasReviewed: false,
      createdAt: yesterday,
    },
  ];

  for (const b of sampleBookings) {
    await setDoc(doc(db, COLS.BOOKINGS, b.bookingId), b);
  }
}

export async function resolveBookingDoc(idOrBookingId, userId = null) {
  const clean = String(idOrBookingId || '').trim();
  if (!clean) return null;

  for (const candidateId of [clean, clean.toUpperCase()]) {
    const directSnap = await getDoc(doc(db, COLS.BOOKINGS, candidateId));
    if (directSnap.exists()) {
      const b = normalizeDoc(directSnap);
      if (!userId || b.userId === userId) return b;
    }
  }

  if (userId) {
    const q = query(
      collection(db, COLS.BOOKINGS),
      where('userId', '==', userId),
      where('bookingId', '==', clean.toUpperCase())
    );
    const snap = await getDocs(q);
    if (!snap.empty) {
      return normalizeDoc(snap.docs[0]);
    }
  }
  return null;
}

export function formatAdminDate(d) {
  if (!d) return 'Yesterday';
  const dateObj = new Date(d);
  if (isNaN(dateObj.getTime())) return 'Yesterday';
  return dateObj.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatAdminTime(d) {
  if (!d) return '10:30 AM';
  const dateObj = new Date(d);
  if (isNaN(dateObj.getTime())) return '10:30 AM';
  return dateObj.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
}

export function getBookingBadge(status) {
  if (status === 'Delivered') return 'bg-emerald-50 text-emerald-600 border border-emerald-200';
  if (status === 'In Transit') return 'bg-blue-50 text-blue-600 border border-blue-200';
  if (status === 'Cancelled') return 'bg-red-50 text-red-600 border border-red-200';
  return 'bg-amber-50 text-amber-600 border border-amber-200';
}

export function mapBookingToAdminFormat(b) {
  const status =
    b.bookingStatus === 'Delivered Successfully'
      ? 'Delivered'
      : b.bookingStatus === 'Booking Confirmed'
      ? 'Booked'
      : b.bookingStatus;

  return {
    id: b.bookingId || b.id,
    rawId: b.id,
    customer: b.customerName || 'Customer',
    customerPhone: String(b.mobileNumber || '').replace(/\D/g, ''),
    truckType: b.truckType || '',
    truckModel: b.truckName || b.truckType || '',
    route: `${b.pickupLocation || 'Mumbai'} → ${b.deliveryLocation || 'Pune'}`,
    fromCity: b.pickupLocation || 'Mumbai',
    toCity: b.deliveryLocation || 'Pune',
    date: formatAdminDate(b.createdAt || b.pickupDate),
    time: formatAdminTime(b.createdAt),
    fare: `₹${(b.totalPrice || 0).toLocaleString('en-IN')}`,
    totalPrice: b.totalPrice || 0,
    status,
    badgeClass: getBookingBadge(status),
    paymentStatus:
      b.paymentStatus === 'Paid'
        ? 'Paid (Online)'
        : b.paymentStatus === 'Pending'
        ? 'Pending (Cash)'
        : b.paymentStatus || 'Pending (Cash)',
  };
}
