import {
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  runTransaction,
  writeBatch,
  deleteField,
} from 'firebase/firestore';
import { db } from '../../config/firebase';
import { COLLECTIONS } from './constants';
import { normalizePhone, normalizeSubscriptionPlanId } from './utils';

export async function savePricingConfig({ commissionPercent, upiId, maxPendingDue, perKm }) {
  const pct = Math.max(0, Math.min(100, Number(commissionPercent)));
  const payload = {
    commissionPercent: pct,
    commission: pct, // Mirrored for Android compatibility
    maxPendingDue: Number(maxPendingDue || 0),
  };
  if (perKm !== undefined) {
    payload.perKm = Number(perKm || 0);
  }
  if (upiId !== undefined) {
    payload.upiId = String(upiId || '').trim();
  }
  await setDoc(doc(db, COLLECTIONS.CONFIG, 'pricing'), payload, { merge: true });
}

export async function saveSubscriptionConfig({ driverSubscriptionRequired, enabled }) {
  await setDoc(
    doc(db, COLLECTIONS.CONFIG, 'subscription'),
    {
      driverSubscriptionRequired: Boolean(driverSubscriptionRequired),
      enabled: Boolean(enabled ?? driverSubscriptionRequired),
    },
    { merge: true }
  );
}

export async function saveSubscriptionPlan(plan) {
  const name = String(plan?.name || '').trim().slice(0, 120);
  if (!name) {
    throw new Error('Plan name is required.');
  }

  const rawPrice = plan?.price;
  const parsedPrice =
    rawPrice === '' || rawPrice === null || rawPrice === undefined
      ? NaN
      : Number(rawPrice);
  if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
    throw new Error('Price must be a valid non-negative number.');
  }

  const id = normalizeSubscriptionPlanId(plan?.id, name);
  const price = parseFloat(parsedPrice.toFixed(4));
  const parsedDays = Number(plan?.durationDays);
  const durationDays = Number.isFinite(parsedDays) && parsedDays > 0 ? Math.round(parsedDays) : 30;
  const parsedSort = Number(plan?.sortOrder);
  const sortOrder = Number.isFinite(parsedSort) && parsedSort >= 0 ? parsedSort : 1;

  const features = Array.isArray(plan?.features)
    ? plan.features.map((f) => String(f || '').trim()).filter(Boolean).slice(0, 30)
    : [];

  const payload = {
    id,
    name,
    description: String(plan?.description || '').trim().slice(0, 1000),
    price,
    durationDays,
    features,
    badge: String(plan?.badge || '').trim().slice(0, 60),
    isPopular: Boolean(plan?.isPopular),
    isActive: Boolean(plan?.isActive ?? true),
    sortOrder,
    isDynamic: true,
  };

  await setDoc(doc(db, COLLECTIONS.SUBSCRIPTION_PLANS, id), payload, { merge: true });
  return payload;
}

export async function deleteSubscriptionPlan(planId) {
  await deleteDoc(doc(db, COLLECTIONS.SUBSCRIPTION_PLANS, planId));
}

export async function grantDriverSubscription({
  driver,
  plan,
  paymentMethod = 'UPI',
  paymentReference = '',
}) {
  const now = Date.now();
  const durationDays = Number(plan.durationDays || 30);
  const amount = Number(plan.price ?? plan.amount ?? 0);
  const expiresAt = now + durationDays * 24 * 60 * 60 * 1000;
  const subId = `sub_${now}`;
  const refCode = paymentReference.trim() || `K3SUB${now}`;

  const batch = writeBatch(db);
  batch.set(doc(db, COLLECTIONS.DRIVER_SUBSCRIPTIONS, subId), {
    subscriptionId: subId,
    driverId: driver.uid,
    driverName: driver.name || driver.driverName || '',
    driverPhone: normalizePhone(driver.phone),
    truckNumber: driver.truckNumber || '',
    planId: plan.id,
    planName: plan.name,
    amount,
    currency: 'INR',
    durationDays,
    paymentMethod,
    paymentMode: 'admin',
    paymentReference: refCode,
    status: 'active',
    startedAt: now,
    expiresAt,
    createdAt: now,
  });

  batch.update(doc(db, COLLECTIONS.USERS, driver.uid), {
    subscriptionStatus: 'active',
    subscriptionPlanId: plan.id,
    subscriptionPlanName: plan.name,
    subscriptionAmount: amount,
    subscriptionDurationDays: durationDays,
    subscriptionStartedAt: now,
    subscriptionExpiresAt: expiresAt,
    until: expiresAt,
    subscriptionPaymentRef: refCode,
    subscriptionPaymentMethod: paymentMethod,
  });

  await batch.commit();
}

export async function revokeDriverSubscription(driverUid) {
  const now = Date.now();
  await updateDoc(doc(db, COLLECTIONS.USERS, driverUid), {
    subscriptionStatus: 'expired',
    subscriptionExpiresAt: now,
    until: now,
  });
}

export async function settleDriverK3Dues({
  driverId,
  amount,
  paymentMethod = 'UPI',
  paymentReference = '',
  upiId = '',
  note = '',
}) {
  const payAmount = Number(amount);
  if (!Number.isFinite(payAmount) || payAmount <= 0) {
    throw new Error('Settlement amount must be greater than 0.');
  }

  const now = Date.now();
  const userRef = doc(db, COLLECTIONS.USERS, driverId);
  const payReceiptId = `k3pay_${now}`;
  const ledgerEntryId = `pay_${now}`;

  return runTransaction(db, async (tx) => {
    const userSnap = await tx.get(userRef);
    if (!userSnap.exists()) throw new Error('Driver record not found.');
    const userData = userSnap.data();

    const pendingBefore = Number(userData.k3PendingAmount ?? userData.balance ?? 0);
    const paidBefore = Number(userData.totalK3Paid ?? 0);

    if (payAmount > pendingBefore) {
      throw new Error(`Amount ₹${payAmount} exceeds pending K3 dues ₹${pendingBefore}.`);
    }

    const pendingAfter = Math.max(0, Math.round((pendingBefore - payAmount) * 100) / 100);
    const newTotalPaid = Math.round((paidBefore + payAmount) * 100) / 100;
    const refCode = paymentReference.trim() || `K3FEE${now}`;
    const driverName = userData.driverName || userData.name || '';
    const driverPhone = normalizePhone(userData.phone);

    tx.set(doc(db, COLLECTIONS.K3_FEE_PAYMENTS, payReceiptId), {
      paymentId: payReceiptId,
      driverId,
      driverName,
      driverPhone,
      amount: payAmount,
      currency: 'INR',
      paymentMethod,
      paymentMode: 'admin',
      paymentReference: refCode,
      upiId: upiId || '',
      pendingBefore,
      pendingAfter,
      status: 'paid',
      createdAt: now,
    });

    tx.set(doc(db, COLLECTIONS.K3_COMMISSION_LEDGER, ledgerEntryId), {
      entryId: ledgerEntryId,
      driverId,
      driverName,
      driverPhone,
      type: 'k3_payment',
      amount: payAmount,
      balanceBefore: pendingBefore,
      balanceAfter: pendingAfter,
      paymentMethod,
      paymentReference: refCode,
      paymentMode: 'admin',
      status: 'paid',
      note: note.trim() || `Admin settled ₹${payAmount} via ${paymentMethod}`,
      createdAt: now,
    });

    tx.update(userRef, {
      k3PendingAmount: pendingAfter,
      balance: pendingAfter,
      totalK3Paid: newTotalPaid,
      lastK3PaymentAt: now,
    });

    return { pendingBefore, pendingAfter, newTotalPaid, payReceiptId };
  });
}

/**
 * Set or clear a driver's custom commission rate on users/{uid}.
 * Pass null/empty to clear the override and fall back to global config/pricing.
 */
export async function updateDriverCommissionRate(uid, rateOrNull) {
  const userRef = doc(db, COLLECTIONS.USERS, uid);
  if (rateOrNull === null || rateOrNull === undefined || String(rateOrNull).trim() === '') {
    await updateDoc(userRef, {
      commissionPercent: deleteField(),
      commission: deleteField(),
      updatedAt: Date.now(),
    });
    return null;
  }

  const parsed = Number(rateOrNull);
  if (!Number.isFinite(parsed) || parsed < 0 || parsed > 100) {
    throw new Error('Commission percentage must be between 0 and 100.');
  }
  const clamped = Math.round(parsed * 100) / 100;
  await updateDoc(userRef, {
    commissionPercent: clamped,
    commission: clamped,
    updatedAt: Date.now(),
  });
  return clamped;
}
