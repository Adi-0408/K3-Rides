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

/**
 * Compute consistent Admin Wallet totals by combining admin_wallet/main with
 * any paid k3_payment / fee_payment ledger entries not yet recorded in wallet_transactions.
 */
export function computeAdminWalletSummary(adminWallet = null, ledger = [], walletTransactions = []) {
  const safeLedger = Array.isArray(ledger) ? ledger : [];
  const safeTxs = Array.isArray(walletTransactions) ? walletTransactions : [];

  const splitEntries = safeLedger.filter((e) => e.type === 'wallet_split' && e.status !== 'void');
  const splitLedgerCommission = roundMoney(
    splitEntries.reduce((sum, e) => sum + Number(e.amount || 0), 0)
  );

  const paidFeeEntries = safeLedger.filter(
    (e) =>
      (e.type === 'k3_payment' || e.type === 'fee_payment') &&
      !['void', 'failed', 'rejected', 'pending'].includes(String(e.status || '').toLowerCase())
  );

  const creditedFeeRefs = new Set(
    safeTxs
      .filter((tx) => tx.walletType === 'admin' && tx.direction === 'credit')
      .flatMap((tx) => [tx.paymentReference, tx.bookingId, tx.txId, tx.id].filter(Boolean))
  );

  const uncreditedFeeEntries = paidFeeEntries.filter(
    (e) =>
      e.adminWalletCredited !== true &&
      !creditedFeeRefs.has(e.entryId) &&
      !creditedFeeRefs.has(e.id) &&
      (!e.paymentReference || !creditedFeeRefs.has(e.paymentReference))
  );

  const uncreditedFeeTotal = roundMoney(
    uncreditedFeeEntries.reduce((sum, e) => sum + Number(e.amount || 0), 0)
  );

  const adminPayoutsProcessed = roundMoney(adminWallet?.totalPayoutsProcessed ?? 0);
  const baseBalance = roundMoney(
    adminWallet ? adminWallet.balance ?? 0 : splitLedgerCommission - adminPayoutsProcessed
  );
  const baseEarned = roundMoney(
    adminWallet ? adminWallet.totalCommissionEarned ?? 0 : splitLedgerCommission
  );

  return {
    adminBalance: roundMoney(Math.max(0, baseBalance + uncreditedFeeTotal)),
    totalCommissionEarned: roundMoney(baseEarned + uncreditedFeeTotal),
    totalOrdersSettled: Number(
      adminWallet ? adminWallet.totalOrdersSettled ?? 0 : splitEntries.length
    ),
    totalFeePaymentsCount: paidFeeEntries.length,
    uncreditedFeeTotal,
    adminPayoutsProcessed,
  };
}

/**
 * Build unified per-driver wallet rows combining:
 * - driver_wallets / users.walletBalance (withdrawable Admin-held wallet balance)
 * - k3_commission_ledger commission_due entries & unsplit completed+paid booking_requests
 * - users.k3PendingAmount / users.totalK3Paid & k3_payment ledger entries
 * Avoids double-counting bookings already credited via wallet_split.
 */
export function buildDriverWalletRows({
  drivers = [],
  driverWallets = [],
  ledger = [],
  bookings = [],
} = {}) {
  const safeDrivers = Array.isArray(drivers) ? drivers : [];
  const safeWallets = Array.isArray(driverWallets) ? driverWallets : [];
  const safeLedger = Array.isArray(ledger) ? ledger : [];
  const safeBookings = Array.isArray(bookings) ? bookings : [];

  const walletIndex = buildDriverWalletIndex(safeWallets);
  const rowsById = new Map();
  const keyToRowId = new Map();

  const registerRowKeys = (row) => {
    [row.driverId, row.uid, row.altDriverId].forEach((k) => {
      const clean = k ? String(k).trim() : '';
      if (clean && !keyToRowId.has(clean)) keyToRowId.set(clean, row.driverId);
    });
    const np = normalizePhone(row.driverPhone);
    if (np && !keyToRowId.has(`phone:${np}`)) {
      keyToRowId.set(`phone:${np}`, row.driverId);
    }
  };

  const findRow = (driverId, phone) => {
    const cleanId = driverId ? String(driverId).trim() : '';
    if (cleanId && keyToRowId.has(cleanId)) {
      return rowsById.get(keyToRowId.get(cleanId)) || null;
    }
    const np = normalizePhone(phone);
    if (np && keyToRowId.has(`phone:${np}`)) {
      return rowsById.get(keyToRowId.get(np)) || null;
    }
    return null;
  };

  const matchedWallets = new Set();

  // 1. Seed rows from driver user docs
  safeDrivers.forEach((d) => {
    const uid = String(d.uid || d.id || '').trim();
    if (!uid) return;
    const resolved = resolveDriverWallet(d, walletIndex);
    const w = resolved.walletDoc || {};
    if (resolved.walletDoc) matchedWallets.add(resolved.walletDoc);

    const row = {
      driverId: uid,
      uid,
      altDriverId: d.driverId || '',
      driverName: w.driverName || d.driverName || d.name || 'Unnamed Driver',
      driverPhone: w.driverPhone || d.driverPhone || d.phone || '—',
      truckNumber: w.truckNumber || d.truckNo || d.truckNumber || 'Not Assigned',
      commissionPercent: d.commissionPercent ?? null,
      balance: roundMoney(resolved.balance),
      splitGrossVolume: roundMoney(resolved.totalGrossVolume),
      splitCommissionCut: roundMoney(resolved.totalCommissionCut),
      splitEarned: roundMoney(resolved.totalEarned),
      totalWithdrawn: roundMoney(resolved.totalWithdrawn),
      unsplitGrossVolume: 0,
      unsplitCommissionCut: 0,
      unsplitEarned: 0,
      unsplitOrdersCount: 0,
      totalGrossVolume: roundMoney(resolved.totalGrossVolume),
      totalCommissionCut: roundMoney(resolved.totalCommissionCut),
      totalEarned: roundMoney(resolved.totalEarned),
      k3PendingAmount: roundMoney(d.k3PendingAmount ?? d.balance ?? 0),
      totalK3Paid: roundMoney(d.totalK3Paid ?? 0),
      ledgerK3Paid: 0,
      hasWalletDoc: Boolean(resolved.walletDoc),
      updatedAt: resolved.updatedAt || null,
      _splitBookingIds: new Set(),
      _dueOrders: new Map(),
      _syncedCodOrders: new Map(),
    };
    rowsById.set(uid, row);
    registerRowKeys(row);
  });

  // 2. Include any driver_wallets docs with no matching driver user doc
  safeWallets.forEach((w) => {
    if (!w || matchedWallets.has(w)) return;
    const uid = String(w.driverId || w.id || '').trim();
    if (!uid) return;
    const existing = findRow(uid, w.driverPhone || w.phone);
    if (existing) {
      existing.hasWalletDoc = true;
      return;
    }
    const bal = roundMoney(w.balance ?? w.walletBalance ?? w.amount ?? 0);
    const gross = roundMoney(w.totalGrossVolume ?? 0);
    const comm = roundMoney(w.totalCommissionCut ?? w.totalCommissionDeducted ?? 0);
    const earned = roundMoney(w.totalEarned ?? w.totalEarnings ?? 0);
    const row = {
      driverId: uid,
      uid,
      altDriverId: '',
      driverName: w.driverName || 'Driver',
      driverPhone: w.driverPhone || w.phone || '—',
      truckNumber: w.truckNumber || 'Not Assigned',
      commissionPercent: null,
      balance: bal,
      splitGrossVolume: gross,
      splitCommissionCut: comm,
      splitEarned: earned,
      totalWithdrawn: roundMoney(w.totalWithdrawn ?? 0),
      unsplitGrossVolume: 0,
      unsplitCommissionCut: 0,
      unsplitEarned: 0,
      unsplitOrdersCount: 0,
      totalGrossVolume: gross,
      totalCommissionCut: comm,
      totalEarned: earned,
      k3PendingAmount: 0,
      totalK3Paid: 0,
      ledgerK3Paid: 0,
      hasWalletDoc: true,
      updatedAt: w.updatedAt || null,
      _splitBookingIds: new Set(),
      _dueOrders: new Map(),
      _syncedCodOrders: new Map(),
    };
    rowsById.set(uid, row);
    registerRowKeys(row);
  });

  const ensureRow = (driverId, driverName, driverPhone, truckNumber) => {
    const existing = findRow(driverId, driverPhone);
    if (existing) return existing;
    const cleanId = String(driverId || normalizePhone(driverPhone) || '').trim();
    if (!cleanId) return null;
    const row = {
      driverId: cleanId,
      uid: cleanId,
      altDriverId: '',
      driverName: driverName || 'Driver',
      driverPhone: driverPhone || '—',
      truckNumber: truckNumber || 'Not Assigned',
      commissionPercent: null,
      balance: 0,
      splitGrossVolume: 0,
      splitCommissionCut: 0,
      splitEarned: 0,
      totalWithdrawn: 0,
      unsplitGrossVolume: 0,
      unsplitCommissionCut: 0,
      unsplitEarned: 0,
      unsplitOrdersCount: 0,
      totalGrossVolume: 0,
      totalCommissionCut: 0,
      totalEarned: 0,
      k3PendingAmount: 0,
      totalK3Paid: 0,
      ledgerK3Paid: 0,
      hasWalletDoc: false,
      updatedAt: null,
      _splitBookingIds: new Set(),
      _dueOrders: new Map(),
      _syncedCodOrders: new Map(),
    };
    rowsById.set(cleanId, row);
    registerRowKeys(row);
    return row;
  };

  // 3. Collect split booking IDs and mark wallet-credited orders
  safeLedger.forEach((e) => {
    if (!e || e.status === 'void' || e.type !== 'wallet_split') return;
    const row = ensureRow(e.driverId, e.driverName, e.driverPhone, e.truckNumber);
    if (row && e.bookingId) {
      row._splitBookingIds.add(String(e.bookingId).trim());
    }
  });

  safeBookings.forEach((b) => {
    if (!b || b.walletCredited !== true) return;
    const row = ensureRow(b.driverId, b.driverName, b.driverPhone, b.truckNumber);
    if (row && b.id) {
      row._splitBookingIds.add(String(b.id).trim());
    }
  });

  // 4. Add unsplit commission_due & k3_payment ledger entries (deduped by bookingId)
  safeLedger.forEach((e) => {
    if (!e) return;
    const statusLower = String(e.status || '').toLowerCase();
    if (['void', 'failed', 'rejected'].includes(statusLower)) return;

    const row = ensureRow(e.driverId, e.driverName, e.driverPhone, e.truckNumber);
    if (!row) return;

    if (e.type === 'commission_due') {
      const bookingKey = String(e.bookingId || e.entryId || e.id || '').trim();
      if (
        !bookingKey ||
        row._splitBookingIds.has(bookingKey) ||
        row._dueOrders.has(bookingKey) ||
        row._syncedCodOrders.has(bookingKey)
      ) {
        return;
      }
      const fare = roundMoney(e.tripFare ?? 0);
      const comm = roundMoney(e.amount ?? 0);
      const net =
        e.driverNetAmount != null
          ? roundMoney(e.driverNetAmount)
          : roundMoney(Math.max(0, fare - comm));
      if (e.driverWalletSynced === true) {
        row._syncedCodOrders.set(bookingKey, { fare, comm, net });
      } else {
        row._dueOrders.set(bookingKey, { fare, comm, net });
      }
      if (!row.updatedAt || (toMillis(e.createdAt) ?? 0) > (toMillis(row.updatedAt) ?? 0)) {
        row.updatedAt = e.createdAt || row.updatedAt;
      }
    } else if (
      (e.type === 'k3_payment' || e.type === 'fee_payment') &&
      statusLower !== 'pending'
    ) {
      row.ledgerK3Paid = roundMoney(row.ledgerK3Paid + Number(e.amount || 0));
    }
  });

  // 5. Fallback for any completed + paid booking missing from both wallet_split & commission_due
  safeBookings.forEach((b) => {
    if (!b || b.walletCredited === true) return;
    const statusLower = String(b.status || '').toLowerCase();
    const payStatusLower = String(b.paymentStatus || '').toLowerCase();
    if (statusLower !== 'completed' || payStatusLower !== 'paid') return;
    const bookingKey = String(b.id || '').trim();
    if (!bookingKey) return;

    const row = ensureRow(b.driverId, b.driverName, b.driverPhone, b.truckNumber);
    if (
      !row ||
      row._splitBookingIds.has(bookingKey) ||
      row._dueOrders.has(bookingKey) ||
      row._syncedCodOrders.has(bookingKey)
    ) {
      return;
    }

    const fare = roundMoney(b.price ?? 0);
    if (fare <= 0) return;
    const comm = roundMoney(b.commissionAmount ?? 0);
    const net =
      b.driverNetAmount != null
        ? roundMoney(b.driverNetAmount)
        : roundMoney(Math.max(0, fare - comm));
    row._dueOrders.set(bookingKey, { fare, comm, net });
  });

  // 6. Finalize totals and sort active wallets to the top
  const rows = Array.from(rowsById.values()).map((row) => {
    let unsyncedGross = 0;
    let unsyncedComm = 0;
    let unsyncedNet = 0;
    row._dueOrders.forEach((o) => {
      unsyncedGross += o.fare;
      unsyncedComm += o.comm;
      unsyncedNet += o.net;
    });

    let syncedCodGross = 0;
    let syncedCodComm = 0;
    let syncedCodNet = 0;
    row._syncedCodOrders.forEach((o) => {
      syncedCodGross += o.fare;
      syncedCodComm += o.comm;
      syncedCodNet += o.net;
    });

    const totalGross = roundMoney(row.splitGrossVolume + unsyncedGross);
    const totalComm = roundMoney(row.splitCommissionCut + unsyncedComm);
    const totalEarned = roundMoney(row.splitEarned + unsyncedNet);
    const totalK3Paid = roundMoney(Math.max(row.totalK3Paid, row.ledgerK3Paid));

    const finalized = {
      driverId: row.driverId,
      uid: row.uid,
      driverName: row.driverName,
      driverPhone: row.driverPhone,
      truckNumber: row.truckNumber,
      commissionPercent: row.commissionPercent,
      balance: roundMoney(row.balance),
      splitGrossVolume: roundMoney(Math.max(0, row.splitGrossVolume - syncedCodGross)),
      splitCommissionCut: roundMoney(Math.max(0, row.splitCommissionCut - syncedCodComm)),
      splitEarned: roundMoney(Math.max(0, row.splitEarned - syncedCodNet)),
      totalWithdrawn: roundMoney(row.totalWithdrawn),
      unsplitGrossVolume: roundMoney(unsyncedGross + syncedCodGross),
      unsplitCommissionCut: roundMoney(unsyncedComm + syncedCodComm),
      unsplitEarned: roundMoney(unsyncedNet + syncedCodNet),
      unsplitOrdersCount: row._dueOrders.size + row._syncedCodOrders.size,
      totalGrossVolume: totalGross,
      totalCommissionCut: totalComm,
      totalEarned,
      k3PendingAmount: roundMoney(row.k3PendingAmount),
      totalK3Paid,
      hasWalletDoc: row.hasWalletDoc,
      hasActivity:
        row.balance > 0 ||
        totalEarned > 0 ||
        row.totalWithdrawn > 0 ||
        row.k3PendingAmount > 0 ||
        totalK3Paid > 0,
      updatedAt: row.updatedAt,
    };
    return finalized;
  });

  rows.sort((a, b) => {
    if (b.balance !== a.balance) return b.balance - a.balance;
    if (b.totalEarned !== a.totalEarned) return b.totalEarned - a.totalEarned;
    if (b.k3PendingAmount !== a.k3PendingAmount) return b.k3PendingAmount - a.k3PendingAmount;
    if (b.totalK3Paid !== a.totalK3Paid) return b.totalK3Paid - a.totalK3Paid;
    const aUnnamed = a.driverName === 'Unnamed Driver' ? 1 : 0;
    const bUnnamed = b.driverName === 'Unnamed Driver' ? 1 : 0;
    if (aUnnamed !== bUnnamed) return aUnnamed - bUnnamed;
    return a.driverName.localeCompare(b.driverName);
  });

  const summaryByKey = new Map();
  rows.forEach((row) => {
    summaryByKey.set(row.driverId, row);
    const mappedKeys = [];
    keyToRowId.forEach((targetId, k) => {
      if (targetId === row.driverId) mappedKeys.push(k);
    });
    mappedKeys.forEach((k) => {
      if (!summaryByKey.has(k)) summaryByKey.set(k, row);
    });
  });

  return { rows, summaryByKey };
}
