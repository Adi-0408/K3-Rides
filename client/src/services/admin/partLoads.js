import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  runTransaction,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../../config/firebase';
import { COLLECTIONS } from './constants';
import { normalizePhone, roundMoney, toMillis } from './utils';

const DAY_MS = 24 * 60 * 60 * 1000;

export function calculatePartLoadFare(partLoad = {}, loadWeight = 0) {
  const rate = Number(partLoad.rate || 0);
  const minFare = Number(partLoad.minFare || 0);
  if (partLoad.pricingType === 'fixed') {
    return roundMoney(Math.max(0, rate));
  }
  const wt = Number(loadWeight || 0);
  if (!Number.isFinite(wt) || wt <= 0) return 0;
  return roundMoney(Math.max(minFare, wt * rate));
}

export function formatPartLoadPrice(partLoad = {}) {
  const rate = Number(partLoad.rate || 0).toLocaleString('en-IN');
  if (partLoad.pricingType === 'fixed') return `₹${rate} Fixed`;
  if (partLoad.pricingType === 'per_ton') return `₹${rate}/ton`;
  return `₹${rate}/kg`;
}

export function isPartLoadActive(pl, now = Date.now()) {
  if (!pl) return false;
  if (pl.status !== 'open') return false;
  if (Number(pl.remainingWeight ?? 0) <= 0) return false;
  const exp = toMillis(pl.expiresAt);
  if (exp && exp <= now) return false;
  return true;
}

export function subscribePartLoads(onData, onError) {
  const colRef = collection(db, COLLECTIONS.PART_LOADS);
  return onSnapshot(
    colRef,
    (snap) => {
      const items = snap.docs
        .map((d) => ({ id: d.id, postId: d.id, ...d.data() }))
        .sort((a, b) => (toMillis(b.createdAt) ?? 0) - (toMillis(a.createdAt) ?? 0));
      onData(items);
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}

function normalizeLocationMap(loc = {}) {
  const address = typeof loc === 'string' ? loc.trim() : String(loc?.address || '').trim();
  const latitude = Number(loc?.latitude ?? 0);
  const longitude = Number(loc?.longitude ?? 0);
  return {
    address,
    latitude: Number.isFinite(latitude) ? latitude : 0,
    longitude: Number.isFinite(longitude) ? longitude : 0,
  };
}

function buildPartLoadPayload(data = {}, { isCreate = false, existing = null } = {}) {
  const now = Date.now();
  const totalWeight = roundMoney(Math.max(0.01, Number(data.totalAvailableWeight || 0)));
  const remainingWeight = isCreate
    ? totalWeight
    : roundMoney(
        Math.min(
          totalWeight,
          Math.max(0, Number(data.remainingWeight ?? existing?.remainingWeight ?? totalWeight))
        )
      );
  const createdAt = isCreate ? now : Number(existing?.createdAt || now);
  const expiresAt = isCreate
    ? now + DAY_MS
    : Number(data.expiresAt ?? existing?.expiresAt ?? createdAt + DAY_MS);

  const viaCities = Array.isArray(data.viaCities)
    ? data.viaCities.map((c) => String(c || '').trim()).filter(Boolean)
    : String(data.viaCities || '')
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean);

  const weightUnit = data.weightUnit === 'ton' ? 'ton' : 'kg';
  const pricingType = ['per_kg', 'per_ton', 'fixed'].includes(data.pricingType)
    ? data.pricingType
    : 'per_kg';
  const availableSpacePercent = [25, 50, 75].includes(Number(data.availableSpacePercent))
    ? Number(data.availableSpacePercent)
    : 50;

  const status =
    remainingWeight <= 0
      ? 'closed'
      : data.status === 'closed'
      ? 'closed'
      : 'open';

  const payload = {
    driverId: String(data.driverId || existing?.driverId || '').trim(),
    driverName: String(data.driverName || existing?.driverName || 'Driver').trim().slice(0, 120),
    driverPhone: normalizePhone(data.driverPhone || existing?.driverPhone || ''),
    vehicleNumber: String(data.vehicleNumber || existing?.vehicleNumber || '')
      .trim()
      .toUpperCase()
      .slice(0, 30),
    vehicleType: String(data.vehicleType || existing?.vehicleType || '').trim().slice(0, 80),
    totalCapacityTon: String(data.totalCapacityTon ?? existing?.totalCapacityTon ?? '').trim(),
    from: normalizeLocationMap(data.from),
    to: normalizeLocationMap(data.to),
    viaCities,
    totalAvailableWeight: totalWeight,
    remainingWeight,
    weightUnit,
    availableSpacePercent,
    spaceDimensions: String(data.spaceDimensions || '').trim().slice(0, 80),
    pricingType,
    rate: roundMoney(Math.max(0, Number(data.rate || 0))),
    minFare: roundMoney(Math.max(0, Number(data.minFare || 0))),
    acceptedGoods: String(data.acceptedGoods || '').trim().slice(0, 200),
    departureLabel: String(data.departureLabel || '').trim().slice(0, 80),
    doorPickupAvailable: data.doorPickupAvailable !== false,
    notes: String(data.notes || '').trim().slice(0, 500),
    status,
    driverRating: Number(data.driverRating ?? existing?.driverRating ?? 0),
    vehiclePhotos: Array.isArray(data.vehiclePhotos)
      ? data.vehiclePhotos.filter(Boolean).slice(0, 10)
      : Array.isArray(existing?.vehiclePhotos)
      ? existing.vehiclePhotos
      : [],
    createdAt,
    expiresAt,
    updatedAt: now,
  };

  if (data.selectedRoutePolyline) {
    payload.selectedRoutePolyline = String(data.selectedRoutePolyline);
  } else if (existing?.selectedRoutePolyline) {
    payload.selectedRoutePolyline = existing.selectedRoutePolyline;
  }
  if (data.selectedRouteSummary) {
    payload.selectedRouteSummary = String(data.selectedRouteSummary).slice(0, 200);
  } else if (existing?.selectedRouteSummary) {
    payload.selectedRouteSummary = existing.selectedRouteSummary;
  }
  if (data.selectedRouteDistanceKm !== '' && data.selectedRouteDistanceKm != null) {
    const dist = Number(data.selectedRouteDistanceKm);
    if (Number.isFinite(dist) && dist >= 0) payload.selectedRouteDistanceKm = roundMoney(dist);
  }
  if (data.selectedRouteDurationMin !== '' && data.selectedRouteDurationMin != null) {
    const dur = Number(data.selectedRouteDurationMin);
    if (Number.isFinite(dur) && dur >= 0) payload.selectedRouteDurationMin = Math.round(dur);
  }

  return payload;
}

export async function createPartLoad(data) {
  if (!data?.driverId) throw new Error('Please select a driver.');
  if (!data?.from?.address?.trim()) throw new Error('Pickup location is required.');
  if (!data?.to?.address?.trim()) throw new Error('Drop location is required.');
  if (!Number(data?.totalAvailableWeight) || Number(data.totalAvailableWeight) <= 0) {
    throw new Error('Total available weight must be greater than 0.');
  }

  const postId = `pl_${Date.now()}`;
  const payload = {
    postId,
    ...buildPartLoadPayload(data, { isCreate: true }),
  };
  await setDoc(doc(db, COLLECTIONS.PART_LOADS, postId), payload);
  return { id: postId, ...payload };
}

export async function updatePartLoad(postId, data, existing = null) {
  if (!postId) throw new Error('Part load ID is required.');
  const payload = buildPartLoadPayload(data, { isCreate: false, existing });
  await updateDoc(doc(db, COLLECTIONS.PART_LOADS, postId), payload);
  return { id: postId, ...payload };
}

export async function togglePartLoadStatus(postId, currentStatus, remainingWeight = 1) {
  const nextStatus = currentStatus === 'open' ? 'closed' : 'open';
  if (nextStatus === 'open' && Number(remainingWeight) <= 0) {
    throw new Error('Cannot reopen a part load with 0 remaining weight. Increase weight first.');
  }
  await updateDoc(doc(db, COLLECTIONS.PART_LOADS, postId), {
    status: nextStatus,
    updatedAt: Date.now(),
  });
  return nextStatus;
}

export async function deletePartLoad(postId) {
  if (!postId) throw new Error('Part load ID is required.');
  await deleteDoc(doc(db, COLLECTIONS.PART_LOADS, postId));
}

/**
 * Create a part-load booking in `booking_requests` matching Flutter APK schema.
 */
export async function createPartLoadBooking({
  partLoad,
  customerId,
  customerName,
  customerPhone,
  pickupAddress,
  dropAddress,
  loadWeight,
  packageCount = 1,
  goodsType = 'General Freight',
  notes = '',
}) {
  if (!partLoad?.id && !partLoad?.postId) throw new Error('Invalid part load.');
  const partLoadId = partLoad.postId || partLoad.id;
  const weight = roundMoney(Number(loadWeight || 0));
  const remaining = roundMoney(Number(partLoad.remainingWeight ?? 0));
  if (!Number.isFinite(weight) || weight <= 0) {
    throw new Error('Load weight must be greater than 0.');
  }
  if (weight > remaining) {
    throw new Error(`Load weight exceeds available ${remaining} ${partLoad.weightUnit || 'kg'}.`);
  }

  const now = Date.now();
  const bookingId = `br_${now}${Math.floor(Math.random() * 900 + 100)}`;
  const price = calculatePartLoadFare(partLoad, weight);

  const payload = {
    bookingType: 'part_load',
    partLoadId,
    loadWeight: weight,
    loadWeightUnit: partLoad.weightUnit || 'kg',
    packageCount: Math.max(1, Math.round(Number(packageCount || 1))),
    price,
    status: 'pending',
    paymentStatus: 'unpaid',
    paymentMethod: 'Cash on Delivery',
    customerId: String(customerId || '').trim(),
    customerName: String(customerName || 'Customer').trim().slice(0, 120),
    customerPhone: normalizePhone(customerPhone || ''),
    driverId: String(partLoad.driverId || '').trim(),
    driverName: String(partLoad.driverName || 'Driver').trim().slice(0, 120),
    driverPhone: normalizePhone(partLoad.driverPhone || ''),
    truckId: String(partLoad.vehicleNumber || '').trim().toUpperCase(),
    truckNumber: String(partLoad.vehicleNumber || '').trim().toUpperCase(),
    truckType: String(partLoad.vehicleType || '').trim(),
    pickupLocation: {
      address: String(pickupAddress || partLoad.from?.address || '').trim(),
      latitude: Number(partLoad.from?.latitude ?? 0),
      longitude: Number(partLoad.from?.longitude ?? 0),
    },
    dropLocation: {
      address: String(dropAddress || partLoad.to?.address || '').trim(),
      latitude: Number(partLoad.to?.latitude ?? 0),
      longitude: Number(partLoad.to?.longitude ?? 0),
    },
    goodsType: String(goodsType || 'General Freight').trim().slice(0, 120),
    notes: String(notes || '').trim().slice(0, 500),
    timestamp: now,
    updatedAt: now,
  };

  await setDoc(doc(db, COLLECTIONS.BOOKING_REQUESTS, bookingId), payload);
  return { id: bookingId, ...payload };
}

/**
 * Atomically accept a part-load booking and deduct loadWeight from `part_loads/{partLoadId}`.
 * Automatically closes the part load when `remainingWeight <= 0`.
 */
export async function acceptPartLoadBooking(bookingId) {
  if (!bookingId) throw new Error('Booking ID is required.');
  const bookingRef = doc(db, COLLECTIONS.BOOKING_REQUESTS, bookingId);
  const now = Date.now();

  return runTransaction(db, async (tx) => {
    const bookingSnap = await tx.get(bookingRef);
    if (!bookingSnap.exists()) throw new Error('Booking not found.');
    const booking = bookingSnap.data() || {};
    if (booking.status !== 'pending') {
      throw new Error(`Booking is already ${booking.status}.`);
    }

    const partLoadId = String(booking.partLoadId || '').trim();
    const loadWeight = roundMoney(Number(booking.loadWeight || 0));

    let nextRemaining = null;
    let nextPartLoadStatus = null;

    if (booking.bookingType === 'part_load' && partLoadId) {
      const partLoadRef = doc(db, COLLECTIONS.PART_LOADS, partLoadId);
      const partLoadSnap = await tx.get(partLoadRef);
      if (!partLoadSnap.exists()) {
        throw new Error('Linked part load post not found.');
      }
      const partLoad = partLoadSnap.data() || {};
      const currentRemaining = roundMoney(Number(partLoad.remainingWeight ?? 0));
      if (loadWeight > currentRemaining && currentRemaining > 0) {
        throw new Error(
          `Only ${currentRemaining} ${partLoad.weightUnit || 'kg'} remaining on this part load.`
        );
      }
      nextRemaining = roundMoney(Math.max(0, currentRemaining - loadWeight));
      nextPartLoadStatus = nextRemaining <= 0 ? 'closed' : partLoad.status || 'open';

      tx.update(partLoadRef, {
        remainingWeight: nextRemaining,
        status: nextPartLoadStatus,
        updatedAt: now,
      });
    }

    tx.update(bookingRef, {
      status: 'accepted',
      updatedAt: now,
    });

    return { bookingId, partLoadId, nextRemaining, nextPartLoadStatus };
  });
}

export async function rejectPartLoadBooking(bookingId) {
  if (!bookingId) throw new Error('Booking ID is required.');
  await updateDoc(doc(db, COLLECTIONS.BOOKING_REQUESTS, bookingId), {
    status: 'rejected',
    updatedAt: Date.now(),
  });
}
