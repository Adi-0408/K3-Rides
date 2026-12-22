import { collection, doc, onSnapshot, orderBy, query } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { COLLECTIONS } from './constants';
import { formatEpochDate, toMillis } from './utils';

export const KYC_TYPE_META = {
  aadhaar_otp_send: {
    label: 'Aadhaar OTP Send',
    badgeClass: 'bg-blue-50 text-[#1D4ED8] border-blue-200',
  },
  aadhaar_otp_verify: {
    label: 'Aadhaar OTP Verify',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  rc_verify: {
    label: 'Vehicle RC Verify',
    badgeClass: 'bg-purple-50 text-purple-700 border-purple-200',
  },
};

export const KYC_PROVIDER_META = {
  quickekyc: {
    label: 'QuicKeKYC',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
  },
  unifers_ai: {
    label: 'Unifers AI',
    badgeClass: 'bg-cyan-50 text-cyan-800 border-cyan-200',
  },
  sandbox: {
    label: 'Sandbox',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  },
};

export function getKycTypeMeta(type) {
  return (
    KYC_TYPE_META[type] || {
      label: type || 'Unknown',
      badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    }
  );
}

export function getKycProviderMeta(provider) {
  return (
    KYC_PROVIDER_META[provider] || {
      label: provider || 'Unknown',
      badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    }
  );
}

/**
 * Subscribe live to the rcadhar/_summary counters document.
 */
export function subscribeRcadharSummary(callback, onError) {
  const ref = doc(db, COLLECTIONS.RCADHAR, '_summary');
  return onSnapshot(
    ref,
    (snap) => {
      callback(snap.exists() ? { id: snap.id, ...snap.data() } : null);
    },
    (err) => {
      console.error('[Firestore] Error subscribing to rcadhar/_summary:', err);
      if (onError) onError(err);
    }
  );
}

/**
 * Subscribe live to individual rcadhar/{docId} logs ordered by createdAt desc (excluding _summary).
 */
export function subscribeRcadharLogs(callback, onError) {
  const q = query(collection(db, COLLECTIONS.RCADHAR), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .filter((d) => d.id !== '_summary')
        .map((d) => {
          const data = d.data() || {};
          const createdMs = toMillis(data.createdAt) ?? toMillis(data.createdAtIso) ?? 0;
          return {
            id: d.id,
            ...data,
            createdMs,
            creditsUsed: Number(data.creditsUsed ?? (data.isLive ? 1 : 0)),
          };
        })
        .sort((a, b) => b.createdMs - a.createdMs);
      callback(items);
    },
    (err) => {
      console.error('[Firestore] Error subscribing to rcadhar logs:', err);
      if (onError) onError(err);
    }
  );
}

/**
 * Normalize rcadhar/_summary totals with a safe fallback when _summary has not been created yet.
 */
export function normalizeRcadharSummary(summaryDoc, logs = []) {
  if (summaryDoc) {
    return {
      hasSummaryDoc: true,
      totalCalls: Number(summaryDoc.totalCalls ?? 0),
      totalLiveCreditsUsed: Number(summaryDoc.totalLiveCreditsUsed ?? 0),
      totalSuccess: Number(summaryDoc.totalSuccess ?? 0),
      totalFailed: Number(summaryDoc.totalFailed ?? 0),
      totalAadhaarOtpSend: Number(summaryDoc.totalAadhaarOtpSend ?? 0),
      totalAadhaarVerify: Number(summaryDoc.totalAadhaarVerify ?? 0),
      totalRcVerify: Number(summaryDoc.totalRcVerify ?? 0),
      updatedAt: summaryDoc.updatedAt ?? null,
    };
  }

  let totalLiveCreditsUsed = 0;
  let totalSuccess = 0;
  let totalFailed = 0;
  let totalAadhaarOtpSend = 0;
  let totalAadhaarVerify = 0;
  let totalRcVerify = 0;

  logs.forEach((log) => {
    totalLiveCreditsUsed += Number(log.creditsUsed ?? (log.isLive ? 1 : 0));
    if (log.status === 'success') totalSuccess += 1;
    else if (log.status === 'failed') totalFailed += 1;
    if (log.type === 'aadhaar_otp_send') totalAadhaarOtpSend += 1;
    else if (log.type === 'aadhaar_otp_verify') totalAadhaarVerify += 1;
    else if (log.type === 'rc_verify') totalRcVerify += 1;
  });

  return {
    hasSummaryDoc: false,
    totalCalls: logs.length,
    totalLiveCreditsUsed,
    totalSuccess,
    totalFailed,
    totalAadhaarOtpSend,
    totalAadhaarVerify,
    totalRcVerify,
    updatedAt: logs[0]?.createdAt ?? logs[0]?.createdAtIso ?? null,
  };
}

function sanitizeCsvCell(val) {
  const str = String(val ?? '');
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function buildRcadharCsv(logs = [], driverById = {}) {
  const headers = [
    'Doc ID',
    'Created At',
    'Created At (ISO)',
    'Type',
    'Provider',
    'Mode',
    'Credits Used',
    'Status',
    'Driver Name',
    'Driver UID',
    'Driver Phone',
    'Document Number',
    'Verified Name',
    'Vehicle Class',
    'RC Status',
    'Request ID',
    'Error Message',
  ];

  const rows = logs.map((log) => {
    const driver = driverById[log.driverId];
    return [
      log.id,
      formatEpochDate(log.createdAt ?? log.createdAtIso),
      log.createdAtIso || '',
      log.type || '',
      log.provider || '',
      log.isLive ? 'live' : 'sandbox',
      Number(log.creditsUsed ?? 0),
      log.status || '',
      driver?.driverName || driver?.name || '',
      log.driverId || '',
      log.driverPhone || '',
      log.documentNumber || '',
      log.verifiedName || '',
      log.vehicleClass || '',
      log.rcStatus || '',
      log.requestId || '',
      log.errorMessage || '',
    ];
  });

  return [headers, ...rows].map((row) => row.map(sanitizeCsvCell).join(',')).join('\n');
}
