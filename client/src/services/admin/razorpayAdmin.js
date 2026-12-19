import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { COLLECTIONS } from './constants';
import { toMillis } from './utils';

export function maskRazorpayKeyId(keyId) {
  if (!keyId || typeof keyId !== 'string') return '';
  const trimmed = keyId.trim();
  if (trimmed.length <= 8) return '••••••••';
  const prefixMatch = trimmed.match(/^(rzp_(?:live|test)_)/);
  const prefix = prefixMatch ? prefixMatch[1] : trimmed.slice(0, 4);
  const tail = trimmed.slice(-4);
  return `${prefix}••••••••${tail}`;
}

export async function fetchMaskedRazorpayKeyId() {
  try {
    const snap = await getDoc(doc(db, COLLECTIONS.SETTINGS, 'razorpay'));
    if (snap.exists() && snap.data()?.keyId) {
      const d = snap.data();
      return {
        configured: true,
        keyIdMasked: maskRazorpayKeyId(d.keyId),
        updatedAt: toMillis(d.updatedAt),
      };
    }
  } catch {
    // Ignore if settings/razorpay does not exist or rules are not deployed yet
  }
  return { configured: false, keyIdMasked: null, updatedAt: null };
}

/**
 * Save only the public Razorpay Key ID directly to Firestore `settings/razorpay`.
 * Key Secret is intentionally never written to client-accessible Firestore.
 */
export async function saveRazorpayKeyToFirestore({ keyId, keySecret } = {}) {
  const trimmedId = String(keyId || '').trim();
  const trimmedSecret = String(keySecret || '').trim();

  if (!/^rzp_(live|test)_[A-Za-z0-9]{6,64}$/.test(trimmedId)) {
    throw new Error('Enter a valid Razorpay Key ID (e.g. rzp_live_... or rzp_test_...).');
  }
  if (trimmedSecret && (trimmedSecret.length < 8 || /\s/.test(trimmedSecret))) {
    throw new Error('Invalid Key Secret format (leave blank or enter a valid secret without spaces).');
  }

  const payload = {
    keyId: trimmedId,
    updatedAt: Date.now(),
  };

  await setDoc(doc(db, COLLECTIONS.SETTINGS, 'razorpay'), payload);

  return {
    success: true,
    keyIdMasked: maskRazorpayKeyId(trimmedId),
    secretIgnoredForSecurity: Boolean(trimmedSecret),
  };
}

export async function updateRazorpayKeysViaBackend(params) {
  return saveRazorpayKeyToFirestore(params);
}
