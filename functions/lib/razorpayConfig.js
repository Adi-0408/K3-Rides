const { getApps, initializeApp, getApp } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
const { HttpsError } = require('firebase-functions/v2/https');
const { SecretManagerServiceClient } = require('@google-cloud/secret-manager');
const Razorpay = require('razorpay');

const SETTINGS_COLLECTION = 'settings';
const RAZORPAY_SETTINGS_DOC = 'razorpay';
const RAZORPAY_ORDERS_COLLECTION = 'razorpay_orders';
const RAZORPAY_SECRET_ID = 'razorpay-secret';

const BOOTSTRAP_ADMIN_EMAIL = 'k3transport@26.com';

function ensureAdminApp() {
  return getApps().length ? getApp() : initializeApp();
}

function getDb() {
  ensureAdminApp();
  return getFirestore();
}

function getProjectId() {
  ensureAdminApp();
  return (
    process.env.GCLOUD_PROJECT ||
    process.env.GOOGLE_CLOUD_PROJECT ||
    process.env.GCP_PROJECT ||
    getApp().options.projectId ||
    'k3-transport'
  );
}

const secretManager = new SecretManagerServiceClient();

/**
 * Mask a public Razorpay Key ID so only the prefix and last 4 chars are shown in UI.
 */
function maskKeyId(keyId) {
  if (!keyId || typeof keyId !== 'string') return '';
  const trimmed = keyId.trim();
  if (trimmed.length <= 8) return '••••••••';
  const prefixMatch = trimmed.match(/^(rzp_(?:live|test)_)/);
  const prefix = prefixMatch ? prefixMatch[1] : trimmed.slice(0, 4);
  const tail = trimmed.slice(-4);
  return `${prefix}••••••••${tail}`;
}

/**
 * Verify Firebase Auth caller is a non-anonymous administrator.
 */
async function verifyAdminAuth(auth) {
  if (!auth || !auth.uid) {
    throw new HttpsError('unauthenticated', 'Authentication required.');
  }
  if (auth.token?.firebase?.sign_in_provider === 'anonymous') {
    throw new HttpsError('permission-denied', 'Anonymous accounts cannot manage payment keys.');
  }

  const tokenEmail = String(auth.token?.email || '').toLowerCase();
  const tokenRole = String(auth.token?.role || '');
  if (
    auth.token?.admin === true ||
    tokenRole === 'Admin' ||
    tokenRole === 'admin' ||
    tokenEmail === BOOTSTRAP_ADMIN_EMAIL
  ) {
    return auth;
  }

  const db = getDb();
  const userSnap = await db.collection('users').doc(auth.uid).get();
  if (userSnap.exists) {
    const data = userSnap.data() || {};
    const roles = Array.isArray(data.roles) ? data.roles : [];
    if (
      data.role === 'Admin' ||
      data.role === 'admin' ||
      roles.includes('admin') ||
      roles.includes('Admin')
    ) {
      return auth;
    }
  }

  throw new HttpsError('permission-denied', 'Administrator privileges required.');
}

/**
 * Verify Firebase Auth caller is signed in with a non-anonymous provider.
 */
function verifySignedInNonAnon(auth) {
  if (!auth || !auth.uid) {
    throw new HttpsError('unauthenticated', 'Please sign in to proceed.');
  }
  if (auth.token?.firebase?.sign_in_provider === 'anonymous') {
    throw new HttpsError('permission-denied', 'Please sign in with a registered account.');
  }
  return auth;
}

/**
 * Validate format and perform a live authenticated Razorpay API check before activation.
 */
async function validateRazorpayCredentialPair(rawKeyId, rawKeySecret) {
  const keyId = typeof rawKeyId === 'string' ? rawKeyId.trim() : '';
  const keySecret = typeof rawKeySecret === 'string' ? rawKeySecret.trim() : '';

  if (!/^rzp_(live|test)_[A-Za-z0-9]{6,64}$/.test(keyId)) {
    throw new HttpsError(
      'invalid-argument',
      'Invalid Razorpay Key ID format. Expected rzp_live_... or rzp_test_...'
    );
  }
  if (keySecret.length < 8 || keySecret.length > 128 || /\s/.test(keySecret)) {
    throw new HttpsError('invalid-argument', 'Invalid Razorpay Key Secret format.');
  }

  try {
    const client = new Razorpay({ key_id: keyId, key_secret: keySecret });
    await client.orders.all({ count: 1 });
  } catch (err) {
    const statusCode = err?.statusCode || err?.status;
    if (statusCode === 401 || statusCode === 403) {
      throw new HttpsError(
        'invalid-argument',
        'Razorpay rejected the Key ID / Key Secret pair. Previous keys remain active.'
      );
    }
    throw new HttpsError(
      'unavailable',
      'Unable to validate credentials with Razorpay right now. Previous keys remain active.'
    );
  }

  return { keyId, keySecret };
}

/**
 * Persist Key Secret to Google Cloud Secret Manager as a new version and return its version resource name.
 */
async function saveSecretVersion(keySecret) {
  const projectId = getProjectId();
  const parent = `projects/${projectId}`;
  const secretName = `${parent}/secrets/${RAZORPAY_SECRET_ID}`;

  try {
    await secretManager.getSecret({ name: secretName });
  } catch (err) {
    if (err?.code === 5 || String(err?.message || '').includes('NOT_FOUND')) {
      await secretManager.createSecret({
        parent,
        secretId: RAZORPAY_SECRET_ID,
        secret: {
          replication: { automatic: {} },
        },
      });
    } else {
      throw err;
    }
  }

  const [version] = await secretManager.addSecretVersion({
    parent: secretName,
    payload: {
      data: Buffer.from(keySecret, 'utf8'),
    },
  });

  if (!version?.name) {
    throw new Error('Secret Manager did not return a secret version reference.');
  }
  return version.name;
}

/**
 * Validate credentials against Razorpay, store secret in Secret Manager, and update settings/razorpay.
 */
async function updateRazorpayCredentials({ keyId: rawKeyId, keySecret: rawKeySecret }) {
  const { keyId, keySecret } = await validateRazorpayCredentialPair(rawKeyId, rawKeySecret);
  const secretVersionRef = await saveSecretVersion(keySecret);

  const db = getDb();
  await db.collection(SETTINGS_COLLECTION).doc(RAZORPAY_SETTINGS_DOC).set({
    keyId,
    secretVersionRef,
    updatedAt: FieldValue.serverTimestamp(),
  });

  return {
    keyIdMasked: maskKeyId(keyId),
    secretVersionRef,
  };
}

/**
 * Fetch active credentials (or a specific order's stored credential version) at runtime from Secret Manager.
 */
async function getRazorpayInstance(secretVersionRefOverride = null, keyIdOverride = null) {
  let activeKeyId = keyIdOverride;
  let versionRef = secretVersionRefOverride;

  if (!activeKeyId || !versionRef) {
    const db = getDb();
    const snap = await db.collection(SETTINGS_COLLECTION).doc(RAZORPAY_SETTINGS_DOC).get();
    const config = snap.exists ? snap.data() || {} : {};
    activeKeyId = activeKeyId || config.keyId;
    versionRef = versionRef || config.secretVersionRef;
  }

  if (!activeKeyId || !versionRef) {
    throw new HttpsError('failed-precondition', 'Razorpay is not configured.');
  }

  const [version] = await secretManager.accessSecretVersion({
    name: versionRef,
  });

  const keySecret = version?.payload?.data ? version.payload.data.toString('utf8') : '';
  if (!keySecret) {
    throw new HttpsError('failed-precondition', 'Razorpay secret payload is unavailable.');
  }

  return {
    razorpay: new Razorpay({ key_id: activeKeyId, key_secret: keySecret }),
    keyId: activeKeyId,
    keySecret,
    secretVersionRef: versionRef,
  };
}

module.exports = {
  SETTINGS_COLLECTION,
  RAZORPAY_SETTINGS_DOC,
  RAZORPAY_ORDERS_COLLECTION,
  ensureAdminApp,
  getDb,
  getProjectId,
  maskKeyId,
  verifyAdminAuth,
  verifySignedInNonAnon,
  validateRazorpayCredentialPair,
  saveSecretVersion,
  updateRazorpayCredentials,
  getRazorpayInstance,
};
