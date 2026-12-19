import React from 'react';
import {
  X,
  Edit3,
  Trash2,
  Truck,
  User,
  Calendar,
  Navigation,
  CreditCard,
  FileText,
} from 'lucide-react';
import {
  COLLECTIONS,
  BOOKING_STATUS_OPTIONS,
  formatEpochDate,
  formatFirestoreFieldLabel,
  formatFirestoreFieldValue,
  formatInrPrice,
  normalizePhone,
  updateBookingRequest,
  updateRoutePost,
  updateLocalTrip,
} from '../../../services/adminFirestore';
import { ADMIN_THEME as T } from '../adminTheme';

const formatHumanStatus = (rawStatus, fallbackStatus) => {
  const s = String(rawStatus || fallbackStatus || '').trim();
  if (!s) return '—';
  const map = {
    open: 'Open',
    closed: 'Closed',
    pending: 'Pending',
    accepted: 'Accepted',
    arrived_pickup: 'Arrived at Pickup',
    in_transit: 'In Transit',
    arrived_drop: 'Arrived at Drop',
    completed: 'Completed',
    rejected: 'Rejected',
    cancelled: 'Cancelled',
  };
  return map[s.toLowerCase()] || s;
};

const getTripTypeTitle = (sourceCollection, type) => {
  if (sourceCollection === COLLECTIONS.ROUTE_POSTS) return 'Route Post Details';
  if (sourceCollection === COLLECTIONS.LOCAL_TRIPS) return 'Local Trip Details';
  if (sourceCollection === COLLECTIONS.BOOKING_REQUESTS) return 'Booking Details';
  return `${type || 'Trip'} Details`;
};

const getTripTypeBadge = (sourceCollection, type) => {
  if (sourceCollection === COLLECTIONS.ROUTE_POSTS) return 'Route Post';
  if (sourceCollection === COLLECTIONS.LOCAL_TRIPS) return 'Local Trip';
  if (sourceCollection === COLLECTIONS.BOOKING_REQUESTS) return 'Customer Booking';
  return type || 'Trip';
};

// Keys already displayed in dedicated UI blocks or internal/technical fields not meant for admins
const IGNORED_TRIP_RAW_KEYS = new Set([
  'id',
  'uid',
  'from',
  'to',
  'pickupLocation',
  'destinationLocation',
  'dropLocation',
  'pickupCity',
  'destinationCity',
  'city',
  'selectedRouteSummary',
  'selectedRoutePolyline',
  'routePolyline',
  'polyline',
  'overviewPolyline',
  'encodedPolyline',
  'geohash',
  'fcmToken',
  'distance',
  'status',
  'isActive',
  'createdAt',
  'timestamp',
  'expiresAt',
  'updatedAt',
  'vehicleNumber',
  'truckNumber',
  'truckId',
  'vehicleType',
  'truckType',
  'tonCapacity',
  'capacity',
  'availableCapacity',
  'goodsType',
  'bhada',
  'price',
  'hourlyRate',
  'minimumHours',
  'notes',
  'description',
  'driverName',
  'driverPhone',
  'driverId',
  'customerName',
  'customerPhone',
  'customerEmail',
  'customerId',
  'paymentMethod',
  'paymentStatus',
  'paidAt',
  'commissionPercent',
  'commissionAmount',
  'driverNetAmount',
  'walletCredited',
  'walletCreditedAt',
  'commissionApplied',
  'commissionAppliedAt',
]);

const isTechnicalKeyOrValue = (key, value) => {
  if (/polyline|geohash|token|points|coords|latitude|longitude|(^|_)(id|uid)$|Id$/i.test(key)) {
    return true;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    // Skip long encoded strings (e.g. polylines/base64) with no whitespace
    if (trimmed.length > 80 && !trimmed.includes(' ')) return true;
  }
  return false;
};

const getTripViewData = (trip, customers = []) => {
  if (!trip) return null;
  const raw = trip.rawData && typeof trip.rawData === 'object' ? trip.rawData : {};
  const isBooking = trip.sourceCollection === COLLECTIONS.BOOKING_REQUESTS;
  const isLocal = trip.sourceCollection === COLLECTIONS.LOCAL_TRIPS;

  const routeSummary = formatFirestoreFieldValue('selectedRouteSummary', raw.selectedRouteSummary);
  const vehicleType = trip.vehicleType || raw.vehicleType || raw.truckType || trip.type || 'Truck';
  const capacityVal = raw.tonCapacity ?? raw.capacity ?? trip.tonCapacity;
  const hasCapacity = capacityVal != null && capacityVal !== '';
  const availCap = raw.availableCapacity;

  let fareDisplay = '—';
  let fareLabel = 'Fare / Price';
  if (raw.bhada != null) {
    fareLabel = 'Bhada (Freight)';
    fareDisplay = `₹${formatInrPrice(raw.bhada)}`;
  } else if (raw.hourlyRate != null) {
    fareLabel = 'Hourly Rate';
    fareDisplay = `₹${formatInrPrice(raw.hourlyRate)}/hr`;
  } else if (raw.price != null) {
    fareDisplay = `₹${formatInrPrice(raw.price)}`;
  } else if (trip.price > 0) {
    fareDisplay = `₹${formatInrPrice(trip.price)}`;
  }

  let capacityDisplay = '—';
  let capacityLabel = 'Load Capacity';
  if (hasCapacity) {
    capacityDisplay = `${capacityVal} Tonnes`;
    if (availCap != null && Number(availCap) !== Number(capacityVal)) {
      capacityDisplay = `${availCap} / ${capacityVal} Tonnes left`;
    }
  } else if (raw.distance != null && Number(raw.distance) > 0) {
    capacityLabel = 'Trip Distance';
    capacityDisplay = `${Number(raw.distance)} km`;
  } else if (raw.minimumHours != null) {
    capacityLabel = 'Min Booking';
    capacityDisplay = `${raw.minimumHours} hr(s)`;
  }

  const scheduleRows = [
    ['Status', formatHumanStatus(trip.rawStatus, trip.status)],
    ['Posted / Booked', trip.createdAt || '—'],
    ...((trip.expiresAt || raw.expiresAt)
      ? [['Valid Until', formatEpochDate(trip.expiresAt ?? raw.expiresAt)]]
      : []),
    ...((trip.updatedAt || raw.updatedAt)
      ? [['Last Updated', formatEpochDate(trip.updatedAt ?? raw.updatedAt)]]
      : []),
    ...(isLocal && (raw.city || trip.city) ? [['Operating City', raw.city || trip.city]] : []),
    ...(raw.pickupCity ? [['Pickup City', raw.pickupCity]] : []),
    ...(raw.destinationCity ? [['Destination City', raw.destinationCity]] : []),
    ...(raw.distance != null && Number(raw.distance) > 0
      ? [['Distance', `${Number(raw.distance)} km`]]
      : []),
    ...(raw.goodsType ? [['Goods Type', raw.goodsType]] : []),
    ...(raw.minimumHours != null ? [['Minimum Hours', `${raw.minimumHours} hr(s)`]] : []),
    ...(raw.bhada != null && raw.price != null && Number(raw.price) !== Number(raw.bhada)
      ? [['Listed Price', `₹${formatInrPrice(raw.price)}`]]
      : []),
    ...(raw.hourlyRate != null && raw.price != null
      ? [['Base Price', `₹${formatInrPrice(raw.price)}`]]
      : []),
  ];

  const driverRows = [
    ['Driver Name', trip.driver || '—'],
    ['Driver Phone', trip.driverPhone || '—'],
  ];

  const rawCustomerId = String(raw.customerId || trip.customerId || '').trim();
  const rawCustomerPhone = normalizePhone(trip.customerPhone || raw.customerPhone || '');
  const matchedCustomer = Array.isArray(customers)
    ? customers.find((c) => {
        if (rawCustomerId && (c.uid === rawCustomerId || c.id === rawCustomerId)) return true;
        if (rawCustomerPhone && normalizePhone(c.phone) === rawCustomerPhone) return true;
        return false;
      }) || null
    : null;

  const resolvedCustomerName =
    raw.customerName ||
    (trip.customerName && trip.customerName !== '—' ? trip.customerName : '') ||
    matchedCustomer?.name ||
    '';
  const resolvedCustomerPhone =
    rawCustomerPhone ||
    (matchedCustomer?.phone && matchedCustomer.phone !== '—' ? matchedCustomer.phone : '');
  const resolvedCustomerEmail =
    raw.customerEmail ||
    (matchedCustomer?.email && matchedCustomer.email !== '—' ? matchedCustomer.email : '');
  const resolvedCustomerId = matchedCustomer?.uid || rawCustomerId;

  const hasCustomerSection =
    isBooking ||
    Boolean(resolvedCustomerName || resolvedCustomerPhone || resolvedCustomerEmail || resolvedCustomerId);

  const customerRows = hasCustomerSection
    ? [
        ['Customer Name', resolvedCustomerName || '—'],
        ['Customer Phone', resolvedCustomerPhone || '—'],
        ...(resolvedCustomerEmail ? [['Email', resolvedCustomerEmail]] : []),
        ...(resolvedCustomerId ? [['Customer ID', resolvedCustomerId]] : []),
        ...(matchedCustomer?.bookingCount != null
          ? [['Total Bookings', String(matchedCustomer.bookingCount)]]
          : []),
        ...(matchedCustomer?.joined && matchedCustomer.joined !== '—'
          ? [['Joined', matchedCustomer.joined]]
          : []),
      ]
    : [];

  const customerStatus = matchedCustomer?.status || '';

  const hasPaymentOrComm =
    isBooking ||
    raw.paymentMethod ||
    raw.paymentStatus ||
    raw.commissionApplied ||
    raw.commissionAmount != null ||
    raw.walletCredited;

  const paymentRows = hasPaymentOrComm
    ? [
        ['Payment Method', raw.paymentMethod || trip.paymentMethod || '—'],
        [
          'Payment Status',
          String(raw.paymentStatus || trip.paymentStatus || 'unpaid').toUpperCase(),
        ],
        ...(raw.paidAt ? [['Paid On', formatEpochDate(raw.paidAt)]] : []),
        ...(raw.commissionPercent != null || raw.commissionAmount != null
          ? [
              [
                'K3 Commission',
                `${raw.commissionPercent != null ? `${raw.commissionPercent}% · ` : ''}₹${formatInrPrice(
                  raw.commissionAmount || 0
                )}`,
              ],
            ]
          : []),
        ...(raw.driverNetAmount != null
          ? [['Driver Net Earning', `₹${formatInrPrice(raw.driverNetAmount)}`]]
          : []),
        ['Wallet Settled', raw.walletCredited ? 'Yes' : 'No'],
      ]
    : [];

  const extraRows = Object.entries(raw)
    .filter(
      ([k, v]) =>
        !IGNORED_TRIP_RAW_KEYS.has(k) &&
        v !== null &&
        v !== undefined &&
        v !== '' &&
        !isTechnicalKeyOrValue(k, v)
    )
    .map(([k, v]) => [formatFirestoreFieldLabel(k), formatFirestoreFieldValue(k, v)])
    .filter(([, val]) => Boolean(val));

  return {
    isBooking,
    routeSummary,
    vehicleType,
    fareLabel,
    fareDisplay,
    capacityLabel,
    capacityDisplay,
    notes: raw.notes || raw.description || '',
    scheduleRows,
    driverRows,
    hasCustomerSection,
    customerRows,
    customerStatus,
    paymentRows,
    extraRows,
  };
};

/**
 * Trip / booking inspection, edit, and delete confirmation modals.
 */
const TripModals = ({
  selectedTrip,
  setSelectedTrip,
  deletePostConfirm,
  setDeletePostConfirm,
  editTrip,
  setEditTrip,
  customers = [],
  onDeletePost,
  onToast,
}) => {
  const handleEditTripSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editTrip.sourceCollection === COLLECTIONS.BOOKING_REQUESTS) {
        await updateBookingRequest(editTrip.id, {
          status: editTrip.rawStatus || 'pending',
          truckNumber: editTrip.vehicleNo,
          driverName: editTrip.driver,
        });
      } else if (editTrip.sourceCollection === COLLECTIONS.ROUTE_POSTS) {
        await updateRoutePost(editTrip.id, {
          status: editTrip.rawStatus === 'closed' ? 'closed' : 'open',
          vehicleNumber: editTrip.vehicleNo,
          driverName: editTrip.driver,
          ...(editTrip.extend24h ? { expiresAt: Date.now() + 24 * 60 * 60 * 1000 } : {}),
        });
      } else if (editTrip.sourceCollection === COLLECTIONS.LOCAL_TRIPS) {
        await updateLocalTrip(editTrip.id, {
          isActive: editTrip.rawStatus !== 'closed',
          vehicleNumber: editTrip.vehicleNo,
          driverName: editTrip.driver,
          ...(editTrip.extend24h ? { expiresAt: Date.now() + 12 * 60 * 60 * 1000 } : {}),
        });
      }
      if (selectedTrip?.id === editTrip.id) setSelectedTrip(null);
      onToast(`Trip "${editTrip.id}" updated in Firestore.`);
      setEditTrip(null);
    } catch (err) {
      onToast(`Failed to update trip: ${err.message}`);
    }
  };

  const view = getTripViewData(selectedTrip, customers);

  return (
    <>
      {selectedTrip && view && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            style={{ background: T.card, border: `1px solid ${T.border}` }}
            className="rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden p-5 sm:p-6 relative animate-fadeIn text-sm"
          >
            <button
              onClick={() => setSelectedTrip(null)}
              aria-label="Close trip details"
              style={{ color: T.textSec }}
              className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Modal Header */}
            <div
              style={{ borderBottom: `1px solid ${T.border}` }}
              className="shrink-0 pb-3.5 mb-3.5 pr-8"
            >
              <div className="flex items-center gap-2 flex-wrap">
                <h3 style={{ color: T.text }} className="text-lg sm:text-xl font-bold font-['Outfit']">
                  {getTripTypeTitle(selectedTrip.sourceCollection, selectedTrip.type)}
                </h3>
                <span className="text-xs font-bold px-3 py-0.5 rounded-full border border-blue-200 bg-blue-50 text-blue-700">
                  {getTripTypeBadge(selectedTrip.sourceCollection, selectedTrip.type)}
                </span>
                <span
                  className={`text-xs font-bold px-3 py-0.5 rounded-full border ${
                    selectedTrip.status === 'Active' || selectedTrip.status === 'Completed'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      : selectedTrip.status === 'Pending'
                      ? 'border-amber-200 bg-amber-50 text-amber-700'
                      : 'border-slate-200 bg-slate-100 text-slate-700'
                  }`}
                >
                  {selectedTrip.status}
                </span>
              </div>
              <p style={{ color: T.textSec }} className="mt-1 font-mono text-xs sm:text-sm break-all">
                Trip ID: {selectedTrip.id}
              </p>
            </div>

            {/* Scrollable Body */}
            <div className="min-h-0 flex-1 overflow-y-auto pr-1 space-y-3.5 mb-4">
              {/* Visual Route Card */}
              <div
                style={{ background: T.bg, border: `1px solid ${T.border}` }}
                className="p-4 rounded-xl space-y-3"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span
                    style={{ color: T.textSec }}
                    className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5"
                  >
                    <Navigation className="w-4 h-4 text-blue-600" />
                    Route Overview
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-4 ring-emerald-500/15 shrink-0" />
                    <div className="min-w-0">
                      <span style={{ color: T.textSec }} className="text-xs font-bold uppercase block">
                        Pickup / Origin
                      </span>
                      <span style={{ color: T.text }} className="font-bold text-sm sm:text-base break-words">
                        {selectedTrip.from || '—'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-2.5 w-2.5 rounded-full bg-rose-500 ring-4 ring-rose-500/15 shrink-0" />
                    <div className="min-w-0">
                      <span style={{ color: T.textSec }} className="text-xs font-bold uppercase block">
                        Destination / Drop
                      </span>
                      <span style={{ color: T.text }} className="font-bold text-sm sm:text-base break-words">
                        {selectedTrip.to || '—'}
                      </span>
                    </div>
                  </div>
                </div>

                {view.routeSummary && (
                  <div
                    style={{ borderTop: `1px solid ${T.border}` }}
                    className="pt-2.5 text-xs sm:text-sm flex items-start gap-1.5"
                  >
                    <span style={{ color: T.textSec }} className="font-semibold shrink-0">
                      Via / Route:
                    </span>
                    <span style={{ color: T.text }} className="font-bold break-words">
                      {view.routeSummary}
                    </span>
                  </div>
                )}
              </div>

              {/* 3 Quick Highlight Tiles */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200/80">
                  <span className="text-xs font-bold uppercase text-blue-700 flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5" /> Vehicle
                  </span>
                  <strong style={{ color: T.text }} className="text-base sm:text-lg font-extrabold block mt-1 truncate">
                    {selectedTrip.vehicleNo || '—'}
                  </strong>
                  <span style={{ color: T.textSec }} className="text-xs block truncate">
                    {view.vehicleType}
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-xs font-bold uppercase text-slate-600 block">
                    {view.capacityLabel}
                  </span>
                  <strong style={{ color: T.text }} className="text-base sm:text-lg font-extrabold block mt-1">
                    {view.capacityDisplay}
                  </strong>
                  <span style={{ color: T.textSec }} className="text-xs block">
                    {view.isBooking ? 'Order spec' : 'Truck load'}
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200/80">
                  <span className="text-xs font-bold uppercase text-emerald-700 block">
                    {view.fareLabel}
                  </span>
                  <strong className="text-base sm:text-lg font-extrabold text-emerald-800 block mt-1">
                    {view.fareDisplay}
                  </strong>
                  <span className="text-xs text-emerald-700 block">
                    {view.isBooking ? 'Order value' : 'Quoted rate'}
                  </span>
                </div>
              </div>

              {/* Driver, Customer & Schedule Cards */}
              {view.hasCustomerSection ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div
                      style={{ background: T.bg, border: `1px solid ${T.border}` }}
                      className="p-4 rounded-xl space-y-2.5"
                    >
                      <h4
                        style={{ color: T.textSec, borderBottom: `1px solid ${T.border}` }}
                        className="text-xs font-bold uppercase tracking-wider pb-2 flex items-center gap-1.5"
                      >
                        <Truck className="w-4 h-4 text-blue-600" />
                        <span>Driver Details</span>
                      </h4>
                      <div className="space-y-2">
                        {view.driverRows.map(([k, v]) => (
                          <div key={k} className="flex items-start justify-between gap-2">
                            <span style={{ color: T.textSec }} className="shrink-0">
                              {k}:
                            </span>
                            <span style={{ color: T.text }} className="font-bold text-right break-words min-w-0">
                              {v}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div
                      style={{ background: T.bg, border: `1px solid ${T.border}` }}
                      className="p-4 rounded-xl space-y-2.5"
                    >
                      <h4
                        style={{ color: T.textSec, borderBottom: `1px solid ${T.border}` }}
                        className="text-xs font-bold uppercase tracking-wider pb-2 flex items-center justify-between gap-1.5"
                      >
                        <span className="flex items-center gap-1.5">
                          <User className="w-4 h-4 text-emerald-600" />
                          <span>Customer Details</span>
                        </span>
                        {view.customerStatus && (
                          <span
                            className={`text-xs font-bold px-2.5 py-0.5 rounded-full border normal-case tracking-normal ${
                              view.customerStatus === 'Blocked'
                                ? 'border-rose-200 bg-rose-50 text-rose-700'
                                : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            }`}
                          >
                            {view.customerStatus}
                          </span>
                        )}
                      </h4>
                      <div className="space-y-2">
                        {view.customerRows.map(([k, v]) => (
                          <div key={k} className="flex items-start justify-between gap-2">
                            <span style={{ color: T.textSec }} className="shrink-0">
                              {k}:
                            </span>
                            <span
                              style={{ color: T.text }}
                              className={`font-bold text-right break-words min-w-0 ${
                                k === 'Customer ID' ? 'font-mono text-xs break-all' : ''
                              }`}
                            >
                              {v}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div
                    style={{ background: T.bg, border: `1px solid ${T.border}` }}
                    className="p-4 rounded-xl space-y-2.5"
                  >
                    <h4
                      style={{ color: T.textSec, borderBottom: `1px solid ${T.border}` }}
                      className="text-xs font-bold uppercase tracking-wider pb-2 flex items-center gap-1.5"
                    >
                      <Calendar className="w-4 h-4 text-blue-600" />
                      <span>Schedule &amp; Status</span>
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-2">
                      {view.scheduleRows.map(([k, v]) => (
                        <div key={k} className="flex items-start justify-between gap-2">
                          <span style={{ color: T.textSec }} className="shrink-0">
                            {k}:
                          </span>
                          <span style={{ color: T.text }} className="font-bold text-right break-words min-w-0">
                            {v}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div
                    style={{ background: T.bg, border: `1px solid ${T.border}` }}
                    className="p-4 rounded-xl space-y-2.5"
                  >
                    <h4
                      style={{ color: T.textSec, borderBottom: `1px solid ${T.border}` }}
                      className="text-xs font-bold uppercase tracking-wider pb-2 flex items-center gap-1.5"
                    >
                      <User className="w-4 h-4 text-blue-600" />
                      <span>Driver Info</span>
                    </h4>
                    <div className="space-y-2">
                      {view.driverRows.map(([k, v]) => (
                        <div key={k} className="flex items-start justify-between gap-2">
                          <span style={{ color: T.textSec }} className="shrink-0">
                            {k}:
                          </span>
                          <span style={{ color: T.text }} className="font-bold text-right break-words min-w-0">
                            {v}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div
                    style={{ background: T.bg, border: `1px solid ${T.border}` }}
                    className="p-4 rounded-xl space-y-2.5"
                  >
                    <h4
                      style={{ color: T.textSec, borderBottom: `1px solid ${T.border}` }}
                      className="text-xs font-bold uppercase tracking-wider pb-2 flex items-center gap-1.5"
                    >
                      <Calendar className="w-4 h-4 text-blue-600" />
                      <span>Schedule &amp; Status</span>
                    </h4>
                    <div className="space-y-2">
                      {view.scheduleRows.map(([k, v]) => (
                        <div key={k} className="flex items-start justify-between gap-2">
                          <span style={{ color: T.textSec }} className="shrink-0">
                            {k}:
                          </span>
                          <span style={{ color: T.text }} className="font-bold text-right break-words min-w-0">
                            {v}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Payment & Commission (Bookings) */}
              {view.paymentRows.length > 0 && (
                <div
                  style={{ background: T.bg, border: `1px solid ${T.border}` }}
                  className="p-4 rounded-xl space-y-2.5"
                >
                  <h4
                    style={{ color: T.textSec, borderBottom: `1px solid ${T.border}` }}
                    className="text-xs font-bold uppercase tracking-wider pb-2 flex items-center gap-1.5"
                  >
                    <CreditCard className="w-4 h-4 text-blue-600" />
                    <span>Payment &amp; Commission</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-2">
                    {view.paymentRows.map(([k, v]) => (
                      <div key={k} className="flex items-start justify-between gap-2">
                        <span style={{ color: T.textSec }} className="shrink-0">
                          {k}:
                        </span>
                        <span style={{ color: T.text }} className="font-bold text-right break-words min-w-0">
                          {v}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Notes & Readable Extra Info */}
              {(view.notes || view.extraRows.length > 0) && (
                <div
                  style={{ background: T.bg, border: `1px solid ${T.border}` }}
                  className="p-4 rounded-xl space-y-2.5"
                >
                  <h4
                    style={{ color: T.textSec, borderBottom: `1px solid ${T.border}` }}
                    className="text-xs font-bold uppercase tracking-wider pb-2 flex items-center gap-1.5"
                  >
                    <FileText className="w-4 h-4 text-blue-600" />
                    <span>Notes &amp; Additional Info</span>
                  </h4>
                  {view.notes && (
                    <p style={{ color: T.text }} className="font-medium leading-relaxed break-words">
                      {view.notes}
                    </p>
                  )}
                  {view.extraRows.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-2">
                      {view.extraRows.map(([k, v]) => (
                        <div key={k} className="flex items-start justify-between gap-2">
                          <span style={{ color: T.textSec }} className="shrink-0">
                            {k}:
                          </span>
                          <span style={{ color: T.text }} className="font-bold text-right break-words min-w-0">
                            {v}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="shrink-0 flex items-center gap-2">
              <button
                type="button"
                title="Edit trip"
                aria-label={`Edit trip ${selectedTrip.id}`}
                onClick={() => setEditTrip({ ...selectedTrip })}
                style={{ background: T.bg, color: T.textSec, border: `1px solid ${T.border}` }}
                className="w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer hover:text-slate-900 hover:bg-slate-200 transition-colors"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                type="button"
                title="Delete trip"
                aria-label={`Delete trip ${selectedTrip.id}`}
                onClick={() => setDeletePostConfirm(selectedTrip)}
                className="w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 hover:border-red-300 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setSelectedTrip(null)}
                style={{ background: T.bg, color: T.text, border: `1px solid ${T.border}` }}
                className="flex-1 py-2.5 font-bold rounded-xl cursor-pointer hover:bg-slate-200 transition-all"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {deletePostConfirm && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            style={{ background: T.card, border: `1px solid ${T.border}` }}
            className="rounded-2xl shadow-2xl w-full max-w-sm p-6 text-sm text-center animate-fadeIn"
          >
            <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-3">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 style={{ color: T.text }} className="text-lg font-bold font-['Outfit']">
              Delete Trip Post?
            </h3>
            <p style={{ color: T.textSec }} className="mt-1.5 leading-relaxed">
              Are you sure you want to permanently delete post{' '}
              <strong style={{ color: T.text }}>{deletePostConfirm.id}</strong>?
            </p>
            <div className="flex gap-2.5 pt-4">
              <button
                onClick={() => onDeletePost(deletePostConfirm)}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer"
              >
                Yes, Delete
              </button>
              <button
                onClick={() => setDeletePostConfirm(null)}
                style={{ background: T.bg, color: T.text, border: `1px solid ${T.border}` }}
                className="flex-1 py-2.5 font-bold rounded-xl cursor-pointer hover:bg-slate-200 transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {editTrip && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleEditTripSubmit}
            style={{ background: T.card, border: `1px solid ${T.border}` }}
            className="rounded-2xl shadow-2xl w-full max-w-sm p-6 text-sm animate-fadeIn"
          >
            <h3 style={{ color: T.text }} className="text-lg font-bold mb-4 font-['Outfit']">
              Edit Trip / Booking
            </h3>
            <div className="space-y-3.5">
              <div>
                <label style={{ color: T.text }} className="block font-bold mb-1.5">
                  Status
                </label>
                {editTrip.sourceCollection === COLLECTIONS.BOOKING_REQUESTS ? (
                  <select
                    value={editTrip.rawStatus || 'pending'}
                    onChange={(e) => setEditTrip((prev) => ({ ...prev, rawStatus: e.target.value }))}
                    style={{ background: T.bg, border: `1px solid ${T.border}`, color: T.text }}
                    className="w-full px-3.5 py-2.5 rounded-xl outline-none focus:border-blue-500"
                  >
                    {BOOKING_STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                ) : (
                  <select
                    value={editTrip.rawStatus === 'closed' ? 'closed' : 'open'}
                    onChange={(e) => setEditTrip((prev) => ({ ...prev, rawStatus: e.target.value }))}
                    style={{ background: T.bg, border: `1px solid ${T.border}`, color: T.text }}
                    className="w-full px-3.5 py-2.5 rounded-xl outline-none focus:border-blue-500"
                  >
                    <option value="open">Open / Active</option>
                    <option value="closed">Closed / Inactive</option>
                  </select>
                )}
              </div>
              {[
                ['vehicleNo', 'Vehicle Number'],
                ['driver', 'Driver'],
              ].map(([field, label]) => (
                <div key={field}>
                  <label style={{ color: T.text }} className="block font-bold mb-1.5">
                    {label}
                  </label>
                  <input
                    value={editTrip[field] || ''}
                    onChange={(e) => setEditTrip((prev) => ({ ...prev, [field]: e.target.value }))}
                    style={{ background: T.bg, border: `1px solid ${T.border}`, color: T.text }}
                    className="w-full px-3.5 py-2.5 rounded-xl outline-none focus:border-blue-500"
                  />
                </div>
              ))}
              {editTrip.sourceCollection !== COLLECTIONS.BOOKING_REQUESTS && (
                <label
                  className="flex items-center gap-2 font-semibold cursor-pointer pt-1"
                  style={{ color: T.text }}
                >
                  <input
                    type="checkbox"
                    checked={Boolean(editTrip.extend24h)}
                    onChange={(e) => setEditTrip((prev) => ({ ...prev, extend24h: e.target.checked }))}
                  />
                  <span>
                    Extend validity (
                    {editTrip.sourceCollection === COLLECTIONS.LOCAL_TRIPS ? '+12h' : '+24h'})
                  </span>
                </label>
              )}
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
                onClick={() => setEditTrip(null)}
                style={{ background: T.bg, color: T.text, border: `1px solid ${T.border}` }}
                className="flex-1 py-2.5 font-bold rounded-xl cursor-pointer hover:bg-slate-200 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
};

export default TripModals;
