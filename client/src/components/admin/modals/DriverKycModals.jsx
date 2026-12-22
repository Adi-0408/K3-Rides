import React, { useEffect, useState } from 'react';
import {
  User,
  X,
  FileText,
  ShieldCheck,
  CheckCircle2,
  Truck,
  Ban,
  Edit3,
  MessageCircle,
  Trash2,
  Send,
  Info,
  Camera,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Phone,
  MapPin,
  Wallet,
  Calendar,
} from 'lucide-react';
import {
  formatAddressValue,
  formatEpochDate,
  formatFirestoreFieldLabel,
  formatFirestoreFieldValue,
  formatInrPrice,
  isValidImageSrc,
} from '../../../services/adminFirestore';
import { ADMIN_THEME as T } from '../adminTheme';

const DRIVER_EDIT_FIELDS = [
  ['driverName', 'Driver Name'],
  ['driverPhone', 'Phone Number'],
  ['truckNo', 'Assigned Truck'],
  ['truckType', 'Truck Type'],
  ['route', 'Route'],
  ['status', 'Status'],
  ['capacity', 'Capacity'],
  ['experience', 'Experience'],
  ['licenseNo', 'Driving License Number'],
  ['licenseClass', 'License Class'],
  ['licenseStatus', 'License Status'],
  ['licenseVerification', 'License Verification'],
  ['currentLocation', 'Current Location'],
  ['speed', 'Speed'],
  ['kycStatus', 'KYC Status'],
  ['aadhaarNo', 'Aadhaar Number'],
  ['aadhaarStatus', 'Aadhaar Status'],
  ['biometricMatch', 'Biometric Match'],
  ['linkedMobileStatus', 'Linked Mobile Verification'],
  ['policeVerification', 'Police Verification'],
  ['policeClearanceStatus', 'Police Clearance Status'],
  ['policeBackground', 'Police Background'],
  ['policeAuthority', 'Police Authority'],
  ['fitnessStatus', 'Fitness Status'],
  ['medicalFitness', 'Medical Fitness'],
  ['insuranceValid', 'Insurance Valid Until'],
  ['nationalPermit', 'National Permit'],
  ['issuedDate', 'License Issued Date'],
  ['commissionInput', 'Custom Commission % (blank = global)'],
];

const DRIVER_SELECT_OPTIONS = {
  status: ['Active', 'On Trip', 'Inactive'],
  kycStatus: ['Verified', 'Under Review'],
  licenseStatus: ['Active', 'Expired', 'Under Review'],
  aadhaarStatus: ['Verified', 'Pending', 'Failed'],
  policeClearanceStatus: ['Cleared', 'In Review', 'Rejected'],
  fitnessStatus: ['Valid', 'Expired', 'Pending'],
};

const normalizeImageCandidate = (key, rawValue) => {
  if (typeof rawValue !== 'string') return null;
  const trimmed = rawValue.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('data:image/')) return trimmed;

  const keyLooksLikeImage = /photo|image|pic|avatar|front|back|doc/i.test(key);
  const urlLooksLikeImage =
    /^(https?:\/\/|\/)/i.test(trimmed) &&
    (keyLooksLikeImage || /\.(png|jpe?g|webp|gif)(\?.*)?$/i.test(trimmed));
  if (urlLooksLikeImage && isValidImageSrc(trimmed)) return trimmed;

  if (keyLooksLikeImage) {
    const compact = trimmed.replace(/\s+/g, '');
    if (/^[A-Za-z0-9+/=]{100,}$/.test(compact)) {
      if (compact.startsWith('/9j/')) return `data:image/jpeg;base64,${compact}`;
      if (compact.startsWith('iVBOR')) return `data:image/png;base64,${compact}`;
      if (compact.startsWith('UklGR')) return `data:image/webp;base64,${compact}`;
    }
  }
  return null;
};

const extractExtraDetailItems = (detailsMap, skipKeys = []) => {
  if (!detailsMap || typeof detailsMap !== 'object' || Array.isArray(detailsMap)) {
    return [];
  }
  const skipSet = new Set(skipKeys);
  const items = [];

  for (const [key, rawVal] of Object.entries(detailsMap)) {
    if (skipSet.has(key) || rawVal === null || rawVal === undefined || rawVal === '') continue;

    const imageSrc = normalizeImageCandidate(key, rawVal);
    if (imageSrc) {
      items.push({
        label: formatFirestoreFieldLabel(key),
        value: imageSrc,
        kind: 'image',
      });
      continue;
    }

    if (typeof rawVal === 'string' && /^https?:\/\//i.test(rawVal.trim())) {
      items.push({
        label: formatFirestoreFieldLabel(key),
        value: rawVal.trim(),
        kind: 'link',
      });
      continue;
    }

    const formatted = formatFirestoreFieldValue(key, rawVal);
    if (formatted) {
      items.push({
        label: formatFirestoreFieldLabel(key),
        value: formatted,
        kind: 'text',
      });
    }
  }
  return items;
};

const humanizeDateOrValue = (value) => {
  if (value === null || value === undefined || value === '') return '—';
  return String(value);
};

const FieldCell = ({ label, value, full = false, mono = false, highlight = '' }) => (
  <div className={full ? 'col-span-full' : 'min-w-0'}>
    <dt className="text-xs font-bold uppercase tracking-wider text-slate-500">
      {label}
    </dt>
    <dd
      className={`mt-1 break-words text-sm font-semibold leading-snug ${
        highlight || 'text-[#102a67]'
      } ${mono ? 'font-mono' : ''}`}
    >
      {humanizeDateOrValue(value)}
    </dd>
  </div>
);

/**
 * Splits a driver's RC, Aadhaar, dues, and subscription data into
 * clean user-facing sections and collapsible technical metadata.
 */
const buildDriverProfileView = (driver, fsPricingConfig) => {
  const rc = driver.rcDetails && typeof driver.rcDetails === 'object' ? driver.rcDetails : {};
  const aadhaar =
    driver.aadhaarKycDetails && typeof driver.aadhaarKycDetails === 'object'
      ? driver.aadhaarKycDetails
      : {};

  const licenseStatus = rc.rcStatus || driver.licenseStatus || 'Pending';
  const isLicenseActive = String(licenseStatus).toLowerCase() === 'active';
  const aadhaarStatus = driver.aadhaarStatus || 'Pending';
  const isAadhaarVerified = Boolean(driver.aadhaarVerified || aadhaarStatus === 'Verified');

  const rcNumber = rc.rcNumber || driver.rcNumber || driver.licenseNo || '—';
  const capacityNum = Number(driver.capacityTon);
  const truckTypeLabel =
    driver.truckType && Number.isFinite(capacityNum) && capacityNum > 0
      ? `${driver.truckType} (${capacityNum} Tonnes)`
      : driver.truckType || '—';

  const rcPrimaryFields = [
    { label: 'RC / Vehicle No.', value: rcNumber, mono: true },
    { label: 'Vehicle Type', value: truckTypeLabel },
    ...(rc.ownerName ? [{ label: 'Owner Name', value: rc.ownerName }] : []),
    ...(rc.vehicleClass ? [{ label: 'Vehicle Class', value: rc.vehicleClass }] : []),
    { label: 'RTO Location', value: rc.rtoLocation || driver.city || '—' },
    ...(rc.fuelType ? [{ label: 'Fuel Type', value: rc.fuelType }] : []),
    ...(rc.registrationDate ? [{ label: 'Registration Date', value: rc.registrationDate }] : []),
    ...(rc.fitnessUpto ? [{ label: 'Fitness Valid Until', value: rc.fitnessUpto }] : []),
    ...(rc.insuranceUpto ? [{ label: 'Insurance Valid Until', value: rc.insuranceUpto }] : []),
    ...(rc.fuelNorms && rc.fuelNorms !== 'Not Available'
      ? [{ label: 'Fuel Norms', value: rc.fuelNorms }]
      : []),
    ...(rc.makerModel ? [{ label: 'Maker / Model', value: rc.makerModel, full: true }] : []),
  ];

  const rcDocImage = normalizeImageCandidate('rcDocument', driver.rcDocument);
  const rcDocItem = driver.rcDocument
    ? rcDocImage
      ? { label: 'RC Document', value: rcDocImage, kind: 'image' }
      : /^https?:\/\//i.test(String(driver.rcDocument).trim())
      ? { label: 'RC Document', value: String(driver.rcDocument).trim(), kind: 'link' }
      : { label: 'RC Document', value: String(driver.rcDocument).trim(), kind: 'text' }
    : null;

  const aadhaarAddress =
    formatAddressValue(aadhaar.address) ||
    formatAddressValue(aadhaar.fullAddress) ||
    formatAddressValue(driver.address) ||
    '';

  const aadhaarPrimaryFields = [
    { label: 'Aadhaar Number', value: driver.aadhaarNo || 'Not Provided', mono: true },
    {
      label: 'Full Name',
      value: aadhaar.fullName || aadhaar.name || driver.driverName || '—',
    },
    ...(aadhaar.dob ? [{ label: 'Date of Birth', value: aadhaar.dob }] : []),
    ...(aadhaar.gender ? [{ label: 'Gender', value: aadhaar.gender }] : []),
    ...(aadhaar.pincode ? [{ label: 'Pincode', value: String(aadhaar.pincode), mono: true }] : []),
  ];

  const hasPlan = Boolean(driver.subscriptionPlanName && driver.subscriptionPlanName !== 'None');
  const planMetaParts = [];
  if (driver.subscriptionAmount != null && Number.isFinite(Number(driver.subscriptionAmount))) {
    planMetaParts.push(`₹${formatInrPrice(driver.subscriptionAmount)}`);
  }
  if (driver.subscriptionDurationDays != null && Number(driver.subscriptionDurationDays) > 0) {
    planMetaParts.push(`${driver.subscriptionDurationDays} days`);
  }
  const subBadge = driver.subscriptionActive
    ? '✓ Active'
    : hasPlan || driver.subscriptionExpiresAt
    ? 'Expired'
    : 'None';
  const subBadgeClass = driver.subscriptionActive
    ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
    : hasPlan || driver.subscriptionExpiresAt
    ? 'bg-amber-100 text-amber-800 border-amber-200'
    : 'bg-slate-100 text-slate-600 border-slate-200';

  const handledRcKeys = new Set([
    'rcNumber',
    'rtoLocation',
    'ownerName',
    'vehicleClass',
    'fuelType',
    'registrationDate',
    'fitnessUpto',
    'insuranceUpto',
    'fuelNorms',
    'makerModel',
  ]);
  const handledAadhaarKeys = new Set([
    'maskedAadhaar',
    'fullName',
    'name',
    'dob',
    'gender',
    'address',
    'fullAddress',
    'splitAddress',
    'pincode',
  ]);

  const techItems = [
    { label: 'User ID (UID)', value: driver.uid || driver.id, kind: 'text' },
    { label: 'Profile Saved', value: driver.profileSaved ? 'Yes' : 'No', kind: 'text' },
    { label: 'RC Verified', value: driver.rcVerified ? 'Yes' : 'No', kind: 'text' },
    { label: 'Aadhaar Verified', value: driver.aadhaarVerified ? 'Yes' : 'No', kind: 'text' },
    ...extractExtraDetailItems(rc, [...handledRcKeys]).map((item) => ({
      ...item,
      label: `RC · ${item.label}`,
    })),
    ...extractExtraDetailItems(aadhaar, [...handledAadhaarKeys]).map((item) => ({
      ...item,
      label: `Aadhaar · ${item.label}`,
    })),
  ].filter((item) => {
    // Keep technical metadata tidy and skip duplicate noisy entries
    if (item.kind === 'text' && !item.value) return false;
    return true;
  });

  return {
    rcSection: {
      licenseStatus,
      isLicenseActive,
      fields: rcPrimaryFields,
      docItem: rcDocItem,
    },
    aadhaarSection: {
      aadhaarStatus,
      isAadhaarVerified,
      fields: aadhaarPrimaryFields,
      address: aadhaarAddress,
    },
    subscriptionSection: {
      hasPlan,
      planName: hasPlan ? driver.subscriptionPlanName : 'No Active Plan',
      planMeta: planMetaParts.join(' · '),
      subBadge,
      subBadgeClass,
      startedAt: driver.subscriptionStartedAt ? formatEpochDate(driver.subscriptionStartedAt) : '—',
      expiresAt: driver.subscriptionExpiresAt ? formatEpochDate(driver.subscriptionExpiresAt) : '—',
      paidVia: driver.subscriptionPaymentMethod
        ? `${driver.subscriptionPaymentMethod}${
            driver.subscriptionPaymentMode ? ` (${driver.subscriptionPaymentMode})` : ''
          }`
        : '—',
      gpsLabel: driver.isSharingLocation
        ? `Live · ${driver.currentLocation || 'Tracking'}`
        : 'Offline',
      isLiveGps: Boolean(driver.isSharingLocation),
    },
    duesSection: {
      pendingDue: Number(driver.k3PendingAmount || 0),
      totalPaid: Number(driver.totalK3Paid || 0),
      commission:
        driver.commissionPercent != null
          ? `${driver.commissionPercent}% (Custom)`
          : `${fsPricingConfig.commissionPercent ?? 10}% (Global)`,
    },
    techItems,
  };
};

/**
 * Driver KYC profile inspection, edit, block/delete confirmation, and SMS modals.
 */
const DriverKycModals = ({
  selectedKycModal,
  setSelectedKycModal,
  editDriver,
  setEditDriver,
  blockDriverConfirm,
  setBlockDriverConfirm,
  deleteDriverConfirm,
  setDeleteDriverConfirm,
  messageTarget,
  setMessageTarget,
  messageDraft,
  setMessageDraft,
  messageSending,
  fsPricingConfig,
  vehicleTypeOptions = [],
  onToggleKycApproval,
  onOpenSettleDues,
  onOpenGrantSub,
  onOpenMessageForm,
  onSendProfileMessage,
  onSaveDriver,
  onBlockDriver,
  onDeleteDriver,
}) => {
  const [photoLightbox, setPhotoLightbox] = useState(null);

  useEffect(() => {
    setPhotoLightbox(null);
  }, [selectedKycModal?.uid, selectedKycModal?.id]);

  const profileView = selectedKycModal
    ? buildDriverProfileView(selectedKycModal, fsPricingConfig)
    : null;

  const vehiclePhotos = (
    Array.isArray(selectedKycModal?.truckPhotoUrls) ? selectedKycModal.truckPhotoUrls : []
  ).filter((src) => isValidImageSrc(src));

  const openLightbox = (images, index = 0) => {
    if (!Array.isArray(images) || images.length === 0) return;
    setPhotoLightbox({ images, index });
  };

  return (
  <>
    {selectedKycModal && profileView && !editDriver && messageTarget?.type !== 'Driver' && (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
        style={{
          background: 'rgba(15,23,42,.68)',
          backdropFilter: 'blur(6px)',
        }}
      >
        <div
          style={{
            background: '#f8fafc',
            border: '1px solid rgba(148,163,184,.35)',
            boxShadow: '0 24px 55px rgba(15,23,42,.28)',
            width: 'min(860px, calc(100vw - 24px))',
            maxWidth: '860px',
            maxHeight: 'calc(100vh - 24px)',
          }}
          className="relative flex min-h-0 flex-col overflow-hidden rounded-3xl text-slate-900"
        >
          {/* Header */}
          <div className="flex shrink-0 items-center gap-3 border-b border-slate-200 bg-white px-5 py-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 text-white shadow-sm">
              <User className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-lg sm:text-xl font-extrabold tracking-tight text-[#0f295c]">
                Driver Profile
              </h3>
              <p className="text-xs sm:text-sm text-slate-500">
                Verification documents, vehicle details, dues & subscription
              </p>
            </div>
            <button
              type="button"
              aria-label="Close driver profile"
              onClick={() => setSelectedKycModal(null)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-800 cursor-pointer transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-5 space-y-4">
            {/* Hero Profile Summary */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                {isValidImageSrc(selectedKycModal.profilePhotoUrl) ? (
                  <button
                    type="button"
                    onClick={() =>
                      openLightbox([
                        {
                          src: selectedKycModal.profilePhotoUrl,
                          title: `${selectedKycModal.driverName} — Profile Photo`,
                        },
                      ])
                    }
                    title="View full profile photo"
                    className="shrink-0 self-start rounded-full cursor-pointer hover:opacity-90 transition-opacity"
                  >
                    <img
                      src={selectedKycModal.profilePhotoUrl}
                      alt={selectedKycModal.driverName}
                      className="h-16 w-16 rounded-full object-cover shadow-sm ring-2 ring-blue-100"
                    />
                  </button>
                ) : (
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-blue-700 text-xl font-bold text-white shadow-sm">
                    {(selectedKycModal.driverName || 'D').charAt(0).toUpperCase()}
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-lg sm:text-xl font-extrabold tracking-tight text-[#0f295c]">
                      {selectedKycModal.driverName}
                    </h4>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold ${
                        selectedKycModal.kycStatus === 'Verified'
                          ? 'border-blue-200 bg-blue-50 text-blue-700'
                          : selectedKycModal.kycStatus === 'New User'
                          ? 'border-sky-200 bg-sky-50 text-sky-700'
                          : 'border-amber-200 bg-amber-50 text-amber-700'
                      }`}
                    >
                      {selectedKycModal.kycStatus === 'Verified'
                        ? '✓ Verified Partner'
                        : selectedKycModal.kycStatus === 'New User'
                        ? 'New User'
                        : '⧖ Under Review'}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold ${profileView.subscriptionSection.subBadgeClass}`}
                    >
                      {profileView.subscriptionSection.hasPlan
                        ? `Plan: ${profileView.subscriptionSection.planName}`
                        : 'No Subscription'}
                    </span>
                    {selectedKycModal.blocked && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-bold text-rose-700">
                        Blocked
                      </span>
                    )}
                  </div>

                  {/* Quick Key Info Strip */}
                  <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 border border-slate-200/80 px-3 py-2.5">
                      <Truck className="h-4 w-4 shrink-0 text-blue-600" />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Vehicle
                        </div>
                        <div className="truncate font-mono text-sm font-bold text-[#0f295c]">
                          {selectedKycModal.truckNo || '—'}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 border border-slate-200/80 px-3 py-2.5">
                      <Phone className="h-4 w-4 shrink-0 text-blue-600" />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Phone
                        </div>
                        <div className="truncate font-mono text-sm font-bold text-[#0f295c]">
                          {selectedKycModal.driverPhone || '—'}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 border border-slate-200/80 px-3 py-2.5">
                      <Wallet
                        className={`h-4 w-4 shrink-0 ${
                          profileView.duesSection.pendingDue > 0
                            ? 'text-amber-600'
                            : 'text-emerald-600'
                        }`}
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                          K3 Pending
                        </div>
                        <div
                          className={`truncate text-sm font-bold ${
                            profileView.duesSection.pendingDue > 0
                              ? 'text-amber-700'
                              : 'text-emerald-700'
                          }`}
                        >
                          ₹{profileView.duesSection.pendingDue}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 border border-slate-200/80 px-3 py-2.5">
                      <MapPin
                        className={`h-4 w-4 shrink-0 ${
                          profileView.subscriptionSection.isLiveGps
                            ? 'text-emerald-600'
                            : 'text-slate-400'
                        }`}
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Live GPS
                        </div>
                        <div
                          className={`truncate text-sm font-bold ${
                            profileView.subscriptionSection.isLiveGps
                              ? 'text-emerald-700'
                              : 'text-slate-600'
                          }`}
                        >
                          {profileView.subscriptionSection.isLiveGps ? 'Online' : 'Offline'}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Dues & Subscription Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* K3 Dues & Commission */}
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs flex flex-col">
                <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                  <span className="flex items-center gap-2 text-sm font-extrabold text-[#0f295c]">
                    <CheckCircle2 className="h-4 w-4 text-blue-600" />
                    K3 Dues & Commission
                  </span>
                  <span
                    className={`rounded-full px-3 py-0.5 text-xs font-bold border ${
                      profileView.duesSection.pendingDue > 0
                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                        : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    }`}
                  >
                    Due ₹{profileView.duesSection.pendingDue}
                  </span>
                </div>
                <dl className="mt-3 grid grid-cols-1 min-[380px]:grid-cols-3 gap-3">
                  <FieldCell
                    label="Pending"
                    value={`₹${profileView.duesSection.pendingDue}`}
                    highlight={
                      profileView.duesSection.pendingDue > 0
                        ? 'text-amber-700 text-base font-extrabold'
                        : 'text-emerald-700 text-base font-extrabold'
                    }
                  />
                  <FieldCell
                    label="Total Paid"
                    value={`₹${profileView.duesSection.totalPaid}`}
                  />
                  <FieldCell
                    label="Commission"
                    value={profileView.duesSection.commission}
                  />
                </dl>
              </div>

              {/* Subscription */}
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs flex flex-col">
                <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                  <span className="flex items-center gap-2 text-sm font-extrabold text-[#0f295c]">
                    <Calendar className="h-4 w-4 text-blue-600" />
                    Subscription Plan
                  </span>
                  <span
                    className={`rounded-full px-3 py-0.5 text-xs font-bold border ${profileView.subscriptionSection.subBadgeClass}`}
                  >
                    {profileView.subscriptionSection.subBadge}
                  </span>
                </div>
                <dl className="mt-3 grid grid-cols-1 min-[380px]:grid-cols-2 gap-x-4 gap-y-2.5">
                  <FieldCell
                    label="Plan"
                    value={
                      profileView.subscriptionSection.planMeta
                        ? `${profileView.subscriptionSection.planName} (${profileView.subscriptionSection.planMeta})`
                        : profileView.subscriptionSection.planName
                    }
                  />
                  <FieldCell label="Paid Via" value={profileView.subscriptionSection.paidVia} />
                  <FieldCell label="Started" value={profileView.subscriptionSection.startedAt} />
                  <FieldCell label="Expires" value={profileView.subscriptionSection.expiresAt} />
                </dl>
              </div>
            </div>

            {/* RC / Vehicle Details */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                <span className="flex items-center gap-2 text-sm font-extrabold text-[#0f295c]">
                  <FileText className="h-4 w-4 text-blue-600" />
                  Vehicle & RC Details
                </span>
                <span
                  className={`rounded-full px-3 py-0.5 text-xs font-bold border ${
                    profileView.rcSection.isLicenseActive
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-amber-50 text-amber-700 border-amber-200'
                  }`}
                >
                  {profileView.rcSection.isLicenseActive ? '✓' : '⧖'}{' '}
                  {profileView.rcSection.licenseStatus}
                </span>
              </div>
              <dl className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-3">
                {profileView.rcSection.fields.map((field) => (
                  <FieldCell key={field.label} {...field} />
                ))}
              </dl>

              {profileView.rcSection.docItem && (
                <div className="mt-3 pt-3 border-t border-slate-100">
                  {profileView.rcSection.docItem.kind === 'image' ? (
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          openLightbox([
                            {
                              src: profileView.rcSection.docItem.value,
                              title: 'RC Document',
                            },
                          ])
                        }
                        className="group overflow-hidden rounded-lg border border-slate-200 bg-slate-50 cursor-pointer"
                      >
                        <img
                          src={profileView.rcSection.docItem.value}
                          alt="RC Document"
                          className="h-14 w-20 object-cover group-hover:scale-105 transition-transform"
                        />
                      </button>
                      <span className="text-sm font-semibold text-slate-600">
                        Uploaded RC Document (click to enlarge)
                      </span>
                    </div>
                  ) : profileView.rcSection.docItem.kind === 'link' ? (
                    <a
                      href={profileView.rcSection.docItem.value}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-700 hover:text-blue-900 underline"
                    >
                      View RC Document <ExternalLink className="h-4 w-4" />
                    </a>
                  ) : (
                    <FieldCell
                      label="RC Document"
                      value={profileView.rcSection.docItem.value}
                    />
                  )}
                </div>
              )}
            </div>

            {/* Aadhaar Identity */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                <span className="flex items-center gap-2 text-sm font-extrabold text-[#0f295c]">
                  <ShieldCheck className="h-4 w-4 text-blue-600" />
                  Aadhaar Identity
                </span>
                <span
                  className={`rounded-full px-3 py-0.5 text-xs font-bold border ${
                    profileView.aadhaarSection.isAadhaarVerified
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-amber-50 text-amber-700 border-amber-200'
                  }`}
                >
                  {profileView.aadhaarSection.isAadhaarVerified ? '✓' : '⧖'}{' '}
                  {profileView.aadhaarSection.aadhaarStatus}
                </span>
              </div>
              <dl className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-3">
                {profileView.aadhaarSection.fields.map((field) => (
                  <FieldCell key={field.label} {...field} />
                ))}
              </dl>
              {profileView.aadhaarSection.address && (
                <div className="mt-3 rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Address
                  </div>
                  <p className="mt-0.5 text-sm font-medium leading-relaxed text-[#0f295c]">
                    {profileView.aadhaarSection.address}
                  </p>
                </div>
              )}
            </div>

            {/* Vehicle Photos */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                <span className="flex items-center gap-2 text-sm font-extrabold text-[#0f295c]">
                  <Camera className="h-4 w-4 text-blue-600" />
                  Vehicle Photos
                </span>
                <span
                  className={`rounded-full px-3 py-0.5 text-xs font-bold border ${
                    vehiclePhotos.length > 0
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-slate-100 text-slate-600 border-slate-200'
                  }`}
                >
                  {vehiclePhotos.length} {vehiclePhotos.length === 1 ? 'Photo' : 'Photos'}
                </span>
              </div>

              {vehiclePhotos.length > 0 ? (
                <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {vehiclePhotos.map((src, idx) => (
                    <button
                      key={`${src}-${idx}`}
                      type="button"
                      onClick={() =>
                        openLightbox(
                          vehiclePhotos.map((photoSrc, i) => ({
                            src: photoSrc,
                            title: `${selectedKycModal.truckNo || 'Vehicle'} — Photo ${i + 1}`,
                          })),
                          idx
                        )
                      }
                      className="group relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50 text-left cursor-pointer hover:border-blue-400 hover:shadow-sm transition-all"
                    >
                      <img
                        src={src}
                        alt={`Vehicle ${idx + 1}`}
                        className="h-28 w-full object-cover group-hover:scale-105 transition-transform duration-200"
                      />
                      <span className="block px-3 py-1.5 text-xs font-bold text-[#0f295c] bg-white border-t border-slate-100">
                        Photo {idx + 1}
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="mt-2.5 text-sm text-slate-500">
                  No vehicle photos uploaded by driver yet.
                </p>
              )}
            </div>

          </div>

          {/* Footer Actions */}
          <div className="shrink-0 border-t border-slate-200 bg-white px-4 py-3.5 sm:px-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => onToggleKycApproval(selectedKycModal)}
                  className={`flex h-10 items-center gap-1.5 rounded-full border px-3.5 text-xs sm:text-sm font-bold cursor-pointer transition-colors ${
                    selectedKycModal.kycApproved
                      ? 'border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100'
                      : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                  }`}
                >
                  <ShieldCheck className="h-4 w-4" />
                  {selectedKycModal.kycApproved ? 'Revoke KYC' : 'Approve KYC'}
                </button>
                <button
                  type="button"
                  onClick={() => onOpenSettleDues(selectedKycModal)}
                  disabled={!selectedKycModal.k3PendingAmount || selectedKycModal.k3PendingAmount <= 0}
                  className="flex h-10 items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-3.5 text-xs sm:text-sm font-bold text-blue-700 hover:bg-blue-100 cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Settle Dues
                </button>
                <button
                  type="button"
                  onClick={() => onOpenGrantSub(selectedKycModal)}
                  className="flex h-10 items-center gap-1 rounded-full border border-purple-200 bg-purple-50 px-3.5 text-xs sm:text-sm font-bold text-purple-700 hover:bg-purple-100 cursor-pointer transition-colors"
                >
                  Grant Sub
                </button>
                <button
                  type="button"
                  onClick={() => setBlockDriverConfirm(selectedKycModal)}
                  className="flex h-10 items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3.5 text-xs sm:text-sm font-bold text-rose-600 hover:bg-rose-100 cursor-pointer transition-colors"
                >
                  <Ban className="h-4 w-4" /> {selectedKycModal.blocked ? 'Unblock' : 'Block'}
                </button>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  title="Edit driver"
                  aria-label="Edit driver"
                  onClick={() =>
                    setEditDriver({
                      ...selectedKycModal,
                      commissionInput:
                        selectedKycModal.commissionPercent != null
                          ? String(selectedKycModal.commissionPercent)
                          : '',
                      clearCommission: false,
                    })
                  }
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 cursor-pointer transition-colors"
                >
                  <Edit3 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  title="Send SMS"
                  aria-label={`Send SMS to ${selectedKycModal.driverName}`}
                  onClick={() =>
                    onOpenMessageForm({
                      uid: selectedKycModal.uid || selectedKycModal.id,
                      name: selectedKycModal.driverName,
                      phone: selectedKycModal.driverPhone,
                      type: 'Driver',
                    })
                  }
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 cursor-pointer transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  title="Delete driver"
                  aria-label="Delete driver"
                  onClick={() => setDeleteDriverConfirm(selectedKycModal)}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedKycModal(null)}
                  className="ml-1 h-10 rounded-full border border-slate-200 bg-slate-100 px-4 text-xs sm:text-sm font-bold text-[#0f295c] hover:bg-slate-200 cursor-pointer transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    )}

    {editDriver && (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{ background: 'rgba(0,0,0,.68)', backdropFilter: 'blur(6px)' }}
      >
        <form
          onSubmit={onSaveDriver}
          style={{
            background: T.card,
            border: `1px solid ${T.border}`,
            height: 'min(90vh, calc(100vh - 32px))',
            maxHeight: 'calc(100vh - 32px)',
          }}
          className="flex w-full max-w-3xl flex-col overflow-hidden rounded-2xl p-6 text-sm shadow-2xl animate-fadeIn"
        >
          <h3 style={{ color: T.text }} className="text-lg font-bold mb-4 font-['Outfit']">
            Edit Driver Profile
          </h3>
          <div className="grid min-h-0 flex-1 grid-cols-1 gap-3.5 overflow-y-auto pr-1 sm:grid-cols-2">
            {DRIVER_EDIT_FIELDS.map(([field, label]) => {
              const selectOpts =
                field === 'truckType' && vehicleTypeOptions.length > 0
                  ? editDriver[field] && !vehicleTypeOptions.includes(editDriver[field])
                    ? [editDriver[field], ...vehicleTypeOptions]
                    : vehicleTypeOptions
                  : DRIVER_SELECT_OPTIONS[field];
              return (
              <div key={field}>
                <label style={{ color: T.text }} className="block font-bold mb-1.5">
                  {label}
                </label>
                {selectOpts ? (
                  <select
                    value={editDriver[field] || ''}
                    onChange={(e) => setEditDriver((prev) => ({ ...prev, [field]: e.target.value }))}
                    style={{ background: T.bg, border: `1px solid ${T.border}`, color: T.text }}
                    className="w-full rounded-xl px-3.5 py-2.5 outline-none focus:border-blue-500"
                  >
                    {selectOpts.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type={field === 'driverPhone' ? 'tel' : 'text'}
                    value={editDriver[field] || ''}
                    required={field === 'driverName' || field === 'driverPhone'}
                    onChange={(e) => setEditDriver((prev) => ({ ...prev, [field]: e.target.value }))}
                    style={{ background: T.bg, border: `1px solid ${T.border}`, color: T.text }}
                    className="w-full rounded-xl px-3.5 py-2.5 outline-none focus:border-blue-500"
                  />
                )}
              </div>
              );
            })}
          </div>
          <div className="flex gap-2.5 pt-5">
            <button
              type="submit"
              className="flex-1 py-2.5 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold rounded-xl cursor-pointer transition-colors"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => setEditDriver(null)}
              style={{ background: T.bg, color: T.text, border: `1px solid ${T.border}` }}
              className="flex-1 py-2.5 font-bold rounded-xl cursor-pointer hover:bg-slate-200 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    )}

    {blockDriverConfirm && (
      <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
        <div
          style={{ background: T.card, border: `1px solid ${T.border}` }}
          className="rounded-2xl shadow-2xl w-full max-w-sm p-6 text-sm text-center animate-fadeIn"
        >
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3 ${
              blockDriverConfirm.blocked
                ? 'bg-emerald-100 text-emerald-600'
                : 'bg-red-100 text-red-600'
            }`}
          >
            <Ban className="w-6 h-6" />
          </div>
          <h3 style={{ color: T.text }} className="text-lg font-bold font-['Outfit']">
            {blockDriverConfirm.blocked ? 'Unblock' : 'Block'} Driver?
          </h3>
          <p style={{ color: T.textSec }} className="mt-1.5 leading-relaxed">
            Are you sure you want to {blockDriverConfirm.blocked ? 'unblock' : 'block'}{' '}
            <strong style={{ color: T.text }}>{blockDriverConfirm.driverName}</strong>?
          </p>
          <div className="flex gap-2.5 pt-4">
            <button
              onClick={() => onBlockDriver(blockDriverConfirm)}
              className={`flex-1 py-2.5 text-white font-bold rounded-xl shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer ${
                blockDriverConfirm.blocked
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-red-600 hover:bg-red-700'
              }`}
            >
              Yes, {blockDriverConfirm.blocked ? 'Unblock' : 'Block'}
            </button>
            <button
              onClick={() => setBlockDriverConfirm(null)}
              style={{ background: T.bg, color: T.text, border: `1px solid ${T.border}` }}
              className="flex-1 py-2.5 font-bold rounded-xl cursor-pointer hover:bg-slate-200 transition-all"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    )}

    {deleteDriverConfirm && (
      <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
        <div
          style={{ background: T.card, border: `1px solid ${T.border}` }}
          className="rounded-2xl shadow-2xl w-full max-w-sm p-6 text-sm text-center animate-fadeIn"
        >
          <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-3">
            <Trash2 className="w-6 h-6" />
          </div>
          <h3 style={{ color: T.text }} className="text-lg font-bold font-['Outfit']">
            Delete Driver?
          </h3>
          <p style={{ color: T.textSec }} className="mt-1.5 leading-relaxed">
            Permanently delete{' '}
            <strong style={{ color: T.text }}>{deleteDriverConfirm.driverName}</strong>?
          </p>
          <div className="flex gap-2.5 pt-4">
            <button
              onClick={() => onDeleteDriver(deleteDriverConfirm)}
              className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl cursor-pointer"
            >
              Delete
            </button>
            <button
              onClick={() => setDeleteDriverConfirm(null)}
              style={{ background: T.bg, color: T.text, border: `1px solid ${T.border}` }}
              className="flex-1 py-2.5 font-bold rounded-xl cursor-pointer hover:bg-slate-200 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    )}

    {messageTarget?.type === 'Driver' && (
      <div
        className="fixed inset-0 z-[60] flex items-center justify-center p-4"
        style={{
          background: 'rgba(0,0,0,.68)',
          backdropFilter: 'blur(6px)',
        }}
      >
        <form
          onSubmit={onSendProfileMessage}
          style={{
            background: 'linear-gradient(145deg, rgba(255,255,255,.99), rgba(239,246,255,.97))',
            border: '2px solid rgba(59,130,246,.35)',
            boxShadow: '0 20px 45px rgba(30,64,175,.22)',
          }}
          className="relative flex w-full max-w-md flex-col overflow-hidden rounded-2xl p-5 sm:p-6 text-slate-900 animate-fadeIn space-y-3.5"
        >
          <div className="flex items-center gap-3 border-b border-blue-200/80 pb-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-blue-700 text-white shadow-md">
              <Send className="h-4 w-4 -rotate-12" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-base sm:text-lg font-extrabold tracking-tight text-[#102a67]">
                Send Message
              </h3>
              <div className="mt-0.5 h-[2px] w-16 rounded-full bg-gradient-to-r from-blue-700 via-blue-400 to-transparent" />
            </div>
            <button
              type="button"
              aria-label="Close message form"
              onClick={() => setMessageTarget(null)}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#102a67] hover:bg-blue-100 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-3">
            <p className="text-xs sm:text-sm text-[#102a67]">
              <span className="font-bold">To</span> {messageTarget.name}{' '}
              <span className="px-1">·</span> {messageTarget.phone}
            </p>
            <div className="relative">
              <MessageCircle className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-blue-600" />
              <textarea
                autoFocus
                maxLength={160}
                rows={4}
                value={messageDraft}
                onChange={(e) => setMessageDraft(e.target.value)}
                placeholder="Write your message..."
                required
                className="w-full resize-none rounded-xl border-2 border-blue-200 bg-white/80 py-2.5 pl-9 pr-3 text-sm text-[#102a67] outline-none placeholder:text-slate-500 focus:border-blue-500"
              />
            </div>
            <p className="-mt-1 text-right text-xs font-semibold text-[#163675]">
              {messageDraft.length} / 160
            </p>
            <div className="flex items-center gap-2 rounded-xl bg-blue-100/80 px-3 py-2 text-xs sm:text-sm text-blue-800">
              <Info className="h-4 w-4 shrink-0 fill-blue-700 text-white" />
              <span>The recipient will receive this in their notifications.</span>
            </div>
            <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setMessageTarget(null)}
                className="flex h-10 items-center justify-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 text-xs sm:text-sm font-bold text-[#102a67] hover:bg-blue-100 cursor-pointer"
              >
                <X className="h-4 w-4" /> Cancel
              </button>
              <button
                type="submit"
                disabled={messageSending || !messageDraft.trim()}
                className="flex h-10 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-blue-600 to-blue-800 text-xs sm:text-sm font-bold text-white shadow-md hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
              >
                <Send className="h-4 w-4 -rotate-12" />
                {messageSending ? 'Sending...' : 'Send Notification'}
              </button>
            </div>
          </div>
        </form>
      </div>
    )}
    {photoLightbox && photoLightbox.images[photoLightbox.index] && (
      <div
        onClick={() => setPhotoLightbox(null)}
        className="fixed inset-0 z-[70] bg-black/85 backdrop-blur-xs flex items-center justify-center p-4"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative max-w-3xl w-full bg-slate-950 border border-slate-700 rounded-2xl overflow-hidden shadow-2xl animate-fadeIn"
        >
          <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-800 text-white text-sm">
            <span className="font-bold truncate">
              {photoLightbox.images[photoLightbox.index].title}
              {photoLightbox.images.length > 1 &&
                ` (${photoLightbox.index + 1} / ${photoLightbox.images.length})`}
            </span>
            <div className="flex items-center gap-2 shrink-0">
              {/^https?:\/\//i.test(photoLightbox.images[photoLightbox.index].src) && (
                <a
                  href={photoLightbox.images[photoLightbox.index].src}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold"
                >
                  Open <ExternalLink className="h-3 w-3" />
                </a>
              )}
              <button
                type="button"
                aria-label="Close image preview"
                onClick={() => setPhotoLightbox(null)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="relative flex items-center justify-center bg-black p-3 min-h-[260px] max-h-[75vh]">
            {photoLightbox.images.length > 1 && (
              <button
                type="button"
                aria-label="Previous photo"
                onClick={() =>
                  setPhotoLightbox((prev) => ({
                    ...prev,
                    index: (prev.index - 1 + prev.images.length) % prev.images.length,
                  }))
                }
                className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/70 hover:bg-black text-white border border-white/20 cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            <img
              src={photoLightbox.images[photoLightbox.index].src}
              alt={photoLightbox.images[photoLightbox.index].title}
              className="max-h-[70vh] max-w-full object-contain rounded-lg"
            />

            {photoLightbox.images.length > 1 && (
              <button
                type="button"
                aria-label="Next photo"
                onClick={() =>
                  setPhotoLightbox((prev) => ({
                    ...prev,
                    index: (prev.index + 1) % prev.images.length,
                  }))
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/70 hover:bg-black text-white border border-white/20 cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>
      </div>
    )}
  </>
  );
};

export default DriverKycModals;
