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
  runTransaction,
  writeBatch,
  deleteField,
} from 'firebase/firestore';
import { db } from '../../config/firebase';
import { COLLECTIONS } from './constants';
import { normalizePhone } from './utils';

export async function updateDriverProfileAndTruck({
  uid,
  driverUpdates,
  truckId,
  truckUpdates,
  commissionOverride, // undefined = untouched, null = clear (deleteField), number = set 0..100
}) {
  const userRef = doc(db, COLLECTIONS.USERS, uid);
  const userSnap = await getDoc(userRef);
  const existing = userSnap.exists() ? userSnap.data() : {};

  const roles = Array.isArray(existing.roles) ? [...existing.roles] : [];
  if (!roles.includes('driver')) roles.push('driver');

  const normalizedPhone = driverUpdates.phone
    ? normalizePhone(driverUpdates.phone)
    : existing.phone || '';
  const truckNumberUpper = driverUpdates.truckNumber
    ? String(driverUpdates.truckNumber).trim().toUpperCase()
    : existing.truckNumber || '';

  const payload = {
    ...driverUpdates,
    phone: normalizedPhone,
    roles,
  };

  if (driverUpdates.name !== undefined) {
    payload.driverName = driverUpdates.name;
  }
  if (driverUpdates.email !== undefined) {
    payload.driverEmail = driverUpdates.email;
  }
  if (truckNumberUpper) {
    payload.truckNumber = truckNumberUpper;
    payload.truck = truckNumberUpper;
    payload.truckId = truckNumberUpper;
  }

  if (commissionOverride === null) {
    payload.commissionPercent = deleteField();
    payload.commission = deleteField();
  } else if (typeof commissionOverride === 'number' && Number.isFinite(commissionOverride)) {
    const clamped = Math.max(0, Math.min(100, commissionOverride));
    payload.commissionPercent = clamped;
    payload.commission = clamped;
  }

  await updateDoc(userRef, payload);

  // Mirror to trucks collection
  if (truckUpdates && (truckId || truckNumberUpper)) {
    if (truckId) {
      const tRef = doc(db, COLLECTIONS.TRUCKS, truckId);
      await updateDoc(tRef, {
        ...truckUpdates,
        ...(truckNumberUpper ? { truckNumber: truckNumberUpper } : {}),
      });
    } else {
      const q = query(collection(db, COLLECTIONS.TRUCKS), where('driverId', '==', uid));
      const snap = await getDocs(q);
      if (!snap.empty) {
        const batch = writeBatch(db);
        snap.docs.forEach((d) => {
          batch.update(d.ref, {
            ...truckUpdates,
            ...(truckNumberUpper ? { truckNumber: truckNumberUpper } : {}),
          });
        });
        await batch.commit();
      } else if (truckNumberUpper) {
        const newTruckId = `trk_${Date.now()}`;
        await setDoc(doc(db, COLLECTIONS.TRUCKS, newTruckId), {
          driverId: uid,
          truckNumber: truckNumberUpper,
          truckType: truckUpdates.truckType || existing.truckType || 'Container',
          capacityTon: Number(truckUpdates.capacityTon ?? existing.truckCapacityTon ?? 10),
          capacityUnit: 'ton',
          status: truckUpdates.status || 'available',
          truckPhotoUrls: existing.truckPhotoUrls || [],
          verified: Boolean(truckUpdates.verified ?? existing.rcVerified ?? existing.kycApproved),
        });
      }
    }
  }
}

export async function toggleUserBlock(uid, blocked, reason = '') {
  const userRef = doc(db, COLLECTIONS.USERS, uid);
  await updateDoc(userRef, {
    blocked: Boolean(blocked),
    status: blocked ? 'Blocked' : 'Active',
    suspension: blocked ? (reason || 'Admin Block') : '—',
  });
}

export async function updateCustomerProfile(uid, updates) {
  const userRef = doc(db, COLLECTIONS.USERS, uid);
  const userSnap = await getDoc(userRef);
  const existing = userSnap.exists() ? userSnap.data() : {};

  const roles = Array.isArray(existing.roles) ? [...existing.roles] : [];
  if (!roles.includes('customer')) roles.push('customer');

  const payload = {
    ...updates,
    roles,
  };
  if (updates.name !== undefined) payload.customerName = updates.name;
  if (updates.email !== undefined) payload.customerEmail = updates.email;
  if (updates.phone !== undefined) payload.phone = normalizePhone(updates.phone);

  await updateDoc(userRef, payload);
}

export async function updateTruckDoc(truckId, updates, syncDriverId = null) {
  const truckRef = doc(db, COLLECTIONS.TRUCKS, truckId);
  const cleanUpdates = { ...updates };
  if (cleanUpdates.truckNumber) {
    cleanUpdates.truckNumber = String(cleanUpdates.truckNumber).trim().toUpperCase();
  }
  await updateDoc(truckRef, cleanUpdates);

  if (syncDriverId) {
    const userRef = doc(db, COLLECTIONS.USERS, syncDriverId);
    const userPayload = {};
    if (cleanUpdates.truckNumber) {
      userPayload.truckNumber = cleanUpdates.truckNumber;
      userPayload.truck = cleanUpdates.truckNumber;
      userPayload.truckId = cleanUpdates.truckNumber;
    }
    if (cleanUpdates.truckType !== undefined) userPayload.truckType = cleanUpdates.truckType;
    if (cleanUpdates.capacityTon !== undefined) userPayload.truckCapacityTon = Number(cleanUpdates.capacityTon);
    if (cleanUpdates.verified !== undefined) userPayload.rcVerified = Boolean(cleanUpdates.verified);
    if (Object.keys(userPayload).length > 0) {
      await updateDoc(userRef, userPayload);
    }
  }
}

export async function updateRoutePost(id, updates) {
  const ref = doc(db, COLLECTIONS.ROUTE_POSTS, id);
  await updateDoc(ref, updates);
}

export async function deleteRoutePost(id) {
  await deleteDoc(doc(db, COLLECTIONS.ROUTE_POSTS, id));
}

export async function updateLocalTrip(id, updates) {
  const ref = doc(db, COLLECTIONS.LOCAL_TRIPS, id);
  await updateDoc(ref, updates);
}

export async function deleteLocalTrip(id) {
  await deleteDoc(doc(db, COLLECTIONS.LOCAL_TRIPS, id));
}

export async function updateBookingRequest(id, updates) {
  const now = Date.now();
  const bookingRef = doc(db, COLLECTIONS.BOOKING_REQUESTS, id);

  if (updates.status === 'completed') {
    await runTransaction(db, async (tx) => {
      const bookingSnap = await tx.get(bookingRef);
      if (!bookingSnap.exists()) throw new Error('Booking request not found');
      const booking = bookingSnap.data();

      if (booking.commissionApplied === true || !booking.driverId) {
        tx.update(bookingRef, { ...updates, updatedAt: now });
        return;
      }

      const driverRef = doc(db, COLLECTIONS.USERS, booking.driverId);
      const pricingRef = doc(db, COLLECTIONS.CONFIG, 'pricing');

      const [driverSnap, pricingSnap] = await Promise.all([
        tx.get(driverRef),
        tx.get(pricingRef),
      ]);

      const driverData = driverSnap.exists() ? driverSnap.data() : {};
      const pricingData = pricingSnap.exists() ? pricingSnap.data() : {};

      const pct = Number(
        driverData.commissionPercent ??
          driverData.commission ??
          pricingData.commissionPercent ??
          pricingData.commission ??
          10
      );
      const fare = Number(booking.price || 0);
      const commAmount = Math.round(fare * (pct / 100) * 100) / 100;
      const pendingBefore = Number(driverData.k3PendingAmount ?? driverData.balance ?? 0);
      const pendingAfter = Math.round((pendingBefore + commAmount) * 100) / 100;

      const ledgerId = `comm_${id}`;
      const ledgerRef = doc(db, COLLECTIONS.K3_COMMISSION_LEDGER, ledgerId);
      const fromAddr = booking.pickupLocation?.address || '';
      const toAddr = booking.dropLocation?.address || '';
      const tripRoute = fromAddr && toAddr ? `${fromAddr} → ${toAddr}` : '';

      tx.set(ledgerRef, {
        entryId: ledgerId,
        driverId: booking.driverId,
        driverName: booking.driverName || driverData.name || '',
        driverPhone: normalizePhone(booking.driverPhone || driverData.phone || ''),
        type: 'commission_due',
        bookingId: id,
        tripRoute,
        tripFare: fare,
        commissionPercent: pct,
        amount: commAmount,
        balanceBefore: pendingBefore,
        balanceAfter: pendingAfter,
        status: 'recorded',
        note: `${pct}% K3 fee on ₹${fare} trip`,
        createdAt: now,
      });

      tx.update(bookingRef, {
        ...updates,
        status: 'completed',
        updatedAt: now,
        commissionPercent: pct,
        commissionAmount: commAmount,
        commissionApplied: true,
        commissionAppliedAt: now,
      });

      if (driverSnap.exists()) {
        tx.update(driverRef, {
          k3PendingAmount: pendingAfter,
          balance: pendingAfter,
        });
      }
    });
    return;
  }

  await updateDoc(bookingRef, {
    ...updates,
    updatedAt: now,
  });
}

export async function deleteBookingRequest(id) {
  await deleteDoc(doc(db, COLLECTIONS.BOOKING_REQUESTS, id));
}

export async function deleteUserCascade(uid) {
  const targets = [
    [COLLECTIONS.TRUCKS, 'driverId'],
    [COLLECTIONS.ROUTE_POSTS, 'driverId'],
    [COLLECTIONS.LOCAL_TRIPS, 'driverId'],
    [COLLECTIONS.BOOKING_REQUESTS, 'driverId'],
    [COLLECTIONS.BOOKING_REQUESTS, 'customerId'],
    [COLLECTIONS.DRIVER_SUBSCRIPTIONS, 'driverId'],
    [COLLECTIONS.K3_COMMISSION_LEDGER, 'driverId'],
    [COLLECTIONS.K3_FEE_PAYMENTS, 'driverId'],
  ];

  const refsToDelete = [
    doc(db, COLLECTIONS.USERS, uid),
    doc(db, COLLECTIONS.DRIVER_LOCATIONS, uid),
    doc(db, COLLECTIONS.DRIVER_WALLETS, uid),
  ];

  for (const [colName, fieldName] of targets) {
    const q = query(collection(db, colName), where(fieldName, '==', uid));
    const snap = await getDocs(q);
    snap.docs.forEach((d) => refsToDelete.push(d.ref));
  }

  try {
    const wq = query(collection(db, COLLECTIONS.WALLET_TRANSACTIONS), where('driverId', '==', uid));
    const wSnap = await getDocs(wq);
    wSnap.docs.forEach((d) => refsToDelete.push(d.ref));
  } catch {
    // Ignore if wallet_transactions rules are not deployed yet
  }

  // Commit in chunks of 450 (Firestore batch limit is 500)
  for (let i = 0; i < refsToDelete.length; i += 450) {
    const batch = writeBatch(db);
    refsToDelete.slice(i, i + 450).forEach((r) => batch.delete(r));
    await batch.commit();
  }
}
