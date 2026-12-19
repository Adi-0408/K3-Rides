/**
 * Safely convert number, Firestore Timestamp, or ISO string to epoch milliseconds.
 */
export function toMillis(val) {
  if (val === null || val === undefined || val === '') return null;
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'object' && typeof val.toMillis === 'function') {
    return val.toMillis();
  }
  if (typeof val === 'object' && typeof val.seconds === 'number') {
    return val.seconds * 1000;
  }
  if (typeof val === 'string') {
    const parsedNum = Number(val);
    if (Number.isFinite(parsedNum) && val.trim() !== '') return parsedNum;
    const parsedDate = Date.parse(val);
    return Number.isFinite(parsedDate) ? parsedDate : null;
  }
  return null;
}

export function formatEpochDate(val, fallback = '—') {
  const ms = toMillis(val);
  if (!ms) return fallback;
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ms));
  } catch {
    return fallback;
  }
}

export function formatRelativeTime(val) {
  const ms = toMillis(val);
  if (!ms) return '—';
  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} min${diffMin === 1 ? '' : 's'} ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} hr${diffHr === 1 ? '' : 's'} ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 7) return `${diffDays} day${diffDays === 1 ? '' : 's'} ago`;
  return formatEpochDate(ms);
}

/**
 * Normalize Indian phone numbers to 10 digits only.
 */
export function normalizePhone(phone) {
  if (!phone) return '';
  const digits = String(phone).replace(/\D/g, '');
  if (digits.length === 10) return digits;
  if (digits.length > 10 && digits.startsWith('91')) {
    return digits.slice(-10);
  }
  if (digits.length > 10 && digits.startsWith('0')) {
    return digits.slice(-10);
  }
  return digits.slice(-10);
}

export function maskAadhaar(aadhaar) {
  if (!aadhaar) return 'Not Provided';
  const str = String(aadhaar).trim();
  if (str.toUpperCase().includes('XXXX')) return str;
  const digits = str.replace(/\D/g, '');
  if (digits.length >= 4) {
    return `XXXX XXXX ${digits.slice(-4)}`;
  }
  return str;
}

export function isValidImageSrc(val) {
  if (!val || typeof val !== 'string') return false;
  const trimmed = val.trim();
  return (
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/')
  );
}

export function isDriverUser(u) {
  if (!u) return false;
  return (
    u.role === 'driver' ||
    u.userType === 'driver' ||
    (Array.isArray(u.roles) && u.roles.includes('driver'))
  );
}

export function isCustomerUser(u) {
  if (!u) return false;
  return (
    u.role === 'customer' ||
    u.userType === 'customer' ||
    (Array.isArray(u.roles) && u.roles.includes('customer'))
  );
}

export function isSubscriptionActive(u, now = Date.now()) {
  if (!u) return false;
  const exp = toMillis(u.subscriptionExpiresAt ?? u.until);
  const status = (u.subscriptionStatus || '').toLowerCase();
  return Boolean(exp && exp > now && (!status || status === 'active'));
}

export function isRoutePostActive(post, now = Date.now()) {
  if (!post) return false;
  const created = toMillis(post.createdAt) ?? 0;
  const expiresAt = toMillis(post.expiresAt) ?? (created ? created + 24 * 60 * 60 * 1000 : 0);
  return post.status === 'open' && now < expiresAt;
}

export function isLocalTripActive(trip, now = Date.now()) {
  if (!trip) return false;
  const created = toMillis(trip.createdAt) ?? 0;
  const expiresAt = toMillis(trip.expiresAt) ?? (created ? created + 12 * 60 * 60 * 1000 : 0);
  return trip.isActive === true && now < expiresAt;
}

/**
 * Format an INR currency float cleanly (no decimals for whole numbers, up to 4 decimals for floats).
 */
export function formatInrPrice(val) {
  const num = Number(val);
  if (!Number.isFinite(num) || num < 0) return '0';
  const normalized = Number(num.toFixed(4));
  return normalized.toLocaleString('en-IN', {
    minimumFractionDigits: Number.isInteger(normalized) ? 0 : 2,
    maximumFractionDigits: 4,
  });
}

/**
 * Normalize a subscription plan document ID into a Firestore-safe slug (1..80 chars).
 */
export function normalizeSubscriptionPlanId(rawId, fallbackName = '') {
  const source = String(rawId || fallbackName || '').trim().toLowerCase();
  const slug = source
    .replace(/[^a-z0-9_-]+/g, '_')
    .replace(/^[_-]+|[_-]+$/g, '')
    .slice(0, 80);
  return slug || `plan_${Date.now()}`;
}

export function roundMoney(val) {
  const n = Number(val);
  if (!Number.isFinite(n)) return 0;
  return Math.round(n * 100) / 100;
}

/**
 * Convert a string or structured address map (e.g., Aadhaar or user address) into a readable single-line string.
 */
export function formatAddressValue(val) {
  if (!val) return '';
  if (typeof val === 'string') return val.trim();
  if (typeof val !== 'object' || Array.isArray(val)) return '';

  const orderedKeys = [
    'house',
    'street',
    'landmark',
    'loc',
    'po',
    'subdist',
    'vtc',
    'city',
    'dist',
    'district',
    'state',
    'country',
    'pin',
    'pincode',
    'zip',
  ];
  const seen = new Set();
  const parts = [];
  for (const k of orderedKeys) {
    if (val[k] !== undefined && val[k] !== null && String(val[k]).trim() !== '') {
      parts.push(String(val[k]).trim());
      seen.add(k);
    }
  }
  for (const [k, v] of Object.entries(val)) {
    if (
      !seen.has(k) &&
      v !== undefined &&
      v !== null &&
      typeof v !== 'object' &&
      String(v).trim() !== ''
    ) {
      parts.push(String(v).trim());
    }
  }
  return parts.join(', ');
}

const FIRESTORE_FIELD_LABELS = {
  rcNumber: 'RC Number',
  rcStatus: 'RC Status',
  rtoLocation: 'RTO Location',
  registeredAt: 'Registered At',
  registrationDate: 'Registration Date',
  manufacturingDate: 'Manufacturing Date',
  fitnessUpto: 'Fitness Upto',
  fitUpto: 'Fitness Upto',
  insuranceCompany: 'Insurance Company',
  insurancePolicyNumber: 'Insurance Policy No',
  insuranceUpto: 'Insurance Upto',
  pucUpto: 'PUC Upto',
  puccUpto: 'PUCC Upto',
  puccNumber: 'PUCC Number',
  taxUpto: 'Tax Upto',
  taxPaidUpto: 'Tax Paid Upto',
  permitType: 'Permit Type',
  permitNumber: 'Permit Number',
  permitValidUpto: 'Permit Valid Upto',
  ownerName: 'Owner Name',
  fatherName: 'Father Name',
  careOf: 'Care Of',
  co: 'Care Of',
  vehicleCategory: 'Vehicle Category',
  vehicleClass: 'Vehicle Class',
  makerModel: 'Maker / Model',
  makerDescription: 'Maker Description',
  fuelType: 'Fuel Type',
  normsType: 'Norms Type',
  chassisNumber: 'Chassis Number',
  engineNumber: 'Engine Number',
  grossWeight: 'Gross Weight',
  unladenWeight: 'Unladen Weight',
  seatingCapacity: 'Seating Capacity',
  cubicCapacity: 'Cubic Capacity',
  maskedAadhaar: 'Masked Aadhaar',
  aadhaarNumber: 'Aadhaar Number',
  fullName: 'Full Name',
  dob: 'DOB',
  uid: 'UID',
  vtc: 'VTC / City',
  dist: 'District',
  subdist: 'Sub-District',
  po: 'Post Office',
  loc: 'Locality',
  verifiedAt: 'Verified At',
  referenceId: 'Reference ID',
  driverId: 'Driver ID',
  driverName: 'Driver Name',
  driverPhone: 'Driver Phone',
  customerId: 'Customer ID',
  customerName: 'Customer Name',
  customerPhone: 'Customer Phone',
  truckId: 'Truck ID',
  truckNumber: 'Truck Number',
  vehicleNumber: 'Vehicle Number',
  truckType: 'Truck Type',
  vehicleType: 'Vehicle Type',
  pickupLocation: 'Pickup Location',
  destinationLocation: 'Destination Location',
  dropLocation: 'Drop Location',
  pickupCity: 'Pickup City',
  destinationCity: 'Destination City',
  selectedRouteSummary: 'Route Summary',
  bhada: 'Bhada (Freight)',
  tonCapacity: 'Capacity (Tonnes)',
  availableCapacity: 'Available Capacity',
  hourlyRate: 'Hourly Rate',
  minimumHours: 'Minimum Hours',
  goodsType: 'Goods Type',
  paymentMethod: 'Payment Method',
  paymentStatus: 'Payment Status',
  paidAt: 'Paid At',
  commissionPercent: 'Commission %',
  commissionAmount: 'Commission Amount',
  commissionApplied: 'Commission Applied',
  commissionAppliedAt: 'Commission Applied At',
  driverNetAmount: 'Driver Net Amount',
  walletCredited: 'Wallet Credited',
  walletCreditedAt: 'Wallet Credited At',
  isActive: 'Is Active',
  createdAt: 'Created At',
  expiresAt: 'Expires At',
  updatedAt: 'Updated At',
};

/**
 * Format a camelCase or snake_case Firestore field name into a human-readable label.
 */
export function formatFirestoreFieldLabel(key) {
  if (FIRESTORE_FIELD_LABELS[key]) return FIRESTORE_FIELD_LABELS[key];
  return String(key || '')
    .replace(/_/g, ' ')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .replace(/\b(Rc|Rto|Puc|Pucc|Uid|Dob|Id)\b/g, (m) => m.toUpperCase());
}

/**
 * Format any Firestore field value (scalar, timestamp, array, or map) into readable text.
 */
export function formatFirestoreFieldValue(key, val) {
  if (val === null || val === undefined || val === '') return '';
  if (typeof val === 'boolean') return val ? 'Yes' : 'No';
  if (typeof val === 'number') {
    if (/At$|Date$|Timestamp|Time$|^until$/i.test(key) && val > 1e11) {
      return formatEpochDate(val);
    }
    return String(val);
  }
  if (typeof val === 'object') {
    if (typeof val.toMillis === 'function' || typeof val.seconds === 'number') {
      return formatEpochDate(val);
    }
    if (Array.isArray(val)) {
      return val
        .map((item) => formatFirestoreFieldValue(key, item))
        .filter(Boolean)
        .join(', ');
    }
    if (typeof val.address === 'string' && val.address.trim()) {
      return val.address.trim();
    }
    const addrFormatted = formatAddressValue(val);
    if (addrFormatted) return addrFormatted;
    return Object.entries(val)
      .map(([k, v]) => {
        const s = formatFirestoreFieldValue(k, v);
        return s ? `${formatFirestoreFieldLabel(k)}: ${s}` : '';
      })
      .filter(Boolean)
      .join(' · ');
  }
  const str = String(val).trim();
  if (!str) return '';
  if (str.length > 600 && !str.includes(' ')) {
    return `${str.slice(0, 120)}...`;
  }
  return str;
}

export function toMoneyNumber(val) {
  if (val === null || val === undefined || val === '') return null;
  if (typeof val === 'number') return Number.isFinite(val) ? val : null;
  const cleaned = String(val).replace(/[₹,\s]/g, '');
  if (!cleaned) return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

export function extractUserWalletFields(u = {}) {
  const walletMap = u && typeof u.wallet === 'object' && !Array.isArray(u.wallet) ? u.wallet : null;
  const walletScalar = typeof u?.wallet === 'number' || typeof u?.wallet === 'string' ? u.wallet : undefined;

  const balance =
    toMoneyNumber(
      u.walletBalance ??
        u.wallet_balance ??
        u.driverWalletBalance ??
        u.driver_wallet_balance ??
        u.walletAmount ??
        u.wallet_amount ??
        u.availableBalance ??
        walletMap?.balance ??
        walletMap?.amount ??
        walletScalar
    ) ?? 0;

  const totalEarned =
    toMoneyNumber(
      u.totalEarnings ??
        u.total_earnings ??
        u.totalEarned ??
        u.total_earned ??
        u.earnings ??
        walletMap?.totalEarned ??
        walletMap?.totalEarnings
    ) ?? 0;

  const totalCommissionCut =
    toMoneyNumber(
      u.totalCommissionDeducted ??
        u.total_commission_deducted ??
        u.totalCommissionCut ??
        u.total_commission_cut ??
        walletMap?.totalCommissionCut
    ) ?? 0;

  const totalWithdrawn =
    toMoneyNumber(
      u.totalWithdrawn ??
        u.total_withdrawn ??
        walletMap?.totalWithdrawn
    ) ?? 0;

  return {
    walletBalance: balance,
    totalEarnings: totalEarned,
    totalCommissionDeducted: totalCommissionCut,
    totalWithdrawn,
  };
}

export function buildDriverWalletIndex(driverWallets = []) {
  const index = new Map();
  (Array.isArray(driverWallets) ? driverWallets : []).forEach((w) => {
    if (!w) return;
    [w.id, w.driverId, w.uid].forEach((k) => {
      const clean = k ? String(k).trim() : '';
      if (clean && !index.has(clean)) index.set(clean, w);
    });
    const np = normalizePhone(w.driverPhone || w.phone || '');
    if (np && !index.has(`phone:${np}`)) {
      index.set(`phone:${np}`, w);
    }
  });
  return index;
}

export function resolveDriverWallet(driver, walletIndex) {
  let w = null;
  if (walletIndex instanceof Map && driver) {
    const candidates = [driver.uid, driver.id, driver.driverId].filter(Boolean);
    for (const key of candidates) {
      const found = walletIndex.get(String(key).trim());
      if (found) {
        w = found;
        break;
      }
    }
    if (!w) {
      const np = normalizePhone(driver.driverPhone || driver.phone || '');
      if (np) w = walletIndex.get(`phone:${np}`) || null;
    }
  }

  return {
    walletDoc: w,
    balance: toMoneyNumber(w?.balance ?? w?.walletBalance ?? w?.amount ?? driver?.walletBalance) ?? 0,
    totalEarned: toMoneyNumber(w?.totalEarned ?? w?.totalEarnings ?? driver?.totalEarnings) ?? 0,
    totalGrossVolume: toMoneyNumber(w?.totalGrossVolume ?? 0) ?? 0,
    totalCommissionCut:
      toMoneyNumber(w?.totalCommissionCut ?? w?.totalCommissionDeducted ?? driver?.totalCommissionDeducted) ?? 0,
    totalWithdrawn: toMoneyNumber(w?.totalWithdrawn ?? driver?.totalWithdrawn) ?? 0,
    updatedAt: w?.updatedAt || driver?.lastWalletCreditAt || null,
  };
}
