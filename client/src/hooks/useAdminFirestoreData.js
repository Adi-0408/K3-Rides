import { useState, useEffect, useMemo, useRef } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../config/firebase';
import {
  COLLECTIONS,
  toMillis,
  formatEpochDate,
  formatRelativeTime,
  normalizePhone,
  maskAadhaar,
  formatAddressValue,
  formatFirestoreFieldValue,
  isDriverUser,
  isCustomerUser,
  isSubscriptionActive,
  isRoutePostActive,
  isLocalTripActive,
  subscribeCollection,
  subscribeDocument,
  subscribeRcadharSummary,
  subscribeRcadharLogs,
  subscribePartLoads,
  sortAdvertiseBanners,
  extractUserWalletFields,
} from '../services/adminFirestore';
import { sortVehicles } from '../constants/vehicles';

/**
 * Subscribe to all live admin Firestore collections and derive normalized datasets.
 */
export function useAdminFirestoreData({ activeTab } = {}) {
  const [fsLoading, setFsLoading] = useState(true);
  const [fsError, setFsError] = useState('');
  const [fsWalletError, setFsWalletError] = useState('');
  const [authUid, setAuthUid] = useState(() => auth.currentUser?.uid || null);
  const [walletVisited, setWalletVisited] = useState(
    () => activeTab === undefined || activeTab === 'wallet' || activeTab === 'commission'
  );
  const [kycUsageVisited, setKycUsageVisited] = useState(
    () => activeTab === undefined || activeTab === 'kyc-usage'
  );
  const [fsRcadharError, setFsRcadharError] = useState('');
  const [fsRcadharLoading, setFsRcadharLoading] = useState(false);
  const [fsRcadharSummary, setFsRcadharSummary] = useState(null);
  const [fsRcadharLogs, setFsRcadharLogs] = useState([]);
  const [fsUsers, setFsUsers] = useState([]);
  const [fsTrucks, setFsTrucks] = useState([]);
  const [fsRoutePosts, setFsRoutePosts] = useState([]);
  const [fsLocalTrips, setFsLocalTrips] = useState([]);
  const [fsBookings, setFsBookings] = useState([]);
  const [fsDriverLocations, setFsDriverLocations] = useState([]);
  const [fsPlans, setFsPlans] = useState([]);
  const [fsDriverSubs, setFsDriverSubs] = useState([]);
  const [fsLedger, setFsLedger] = useState([]);
  const [fsFeePayments, setFsFeePayments] = useState([]);
  const [fsAdminWallet, setFsAdminWallet] = useState(null);
  const [fsDriverWallets, setFsDriverWallets] = useState([]);
  const [fsWalletTransactions, setFsWalletTransactions] = useState([]);
  const [fsPricingConfig, setFsPricingConfig] = useState({
    commissionPercent: 10,
    upiId: 'k3transport@upi',
    maxPendingDue: 5000,
  });
  const [fsVehicleDocs, setFsVehicleDocs] = useState([]);
  const [fsAdvertiseBannerDocs, setFsAdvertiseBannerDocs] = useState([]);
  const [fsPartLoads, setFsPartLoads] = useState([]);

  useEffect(() => {
    if (activeTab === undefined || activeTab === 'wallet' || activeTab === 'commission') {
      setWalletVisited(true);
    }
    if (activeTab === undefined || activeTab === 'kyc-usage') {
      setKycUsageVisited(true);
    }
  }, [activeTab]);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (fbUser) => {
      if (!fbUser) {
        setAuthUid(null);
        setFsError(
          'Firestore permission denied (request.auth == null). Enable Email/Password or Anonymous sign-in in Firebase Console → k3-transport → Authentication → Sign-in method.'
        );
        setFsLoading(false);
        return;
      }
      setAuthUid((prev) => (prev === fbUser.uid ? prev : fbUser.uid));
    });

    return () => unsubAuth();
  }, []);

  useEffect(() => {
    if (!authUid) return;

    setFsLoading(true);
    setFsError('');

    const onErr = (err) => {
      if (err?.code === 'permission-denied') {
        setFsError(
          'Firestore permission denied (request.auth == null). Enable Email/Password or Anonymous sign-in in Firebase Console → k3-transport → Authentication → Sign-in method.'
        );
      } else {
        setFsError(err?.message || 'Firestore permission or connection error.');
      }
      setFsLoading(false);
    };

    const onWalletErr = (err) => {
      console.warn('[Firestore] Wallet collection sync notice:', err?.message || err);
      const code = err?.code || '';
      const message = err?.message || String(err || 'Unable to sync driver wallets.');
      setFsWalletError(
        code === 'permission-denied' || message.toLowerCase().includes('missing or insufficient permissions')
          ? 'Firestore permission denied while reading driver_wallets/admin_wallet. Publish updated firestore.rules and ensure your account has admin claims/role.'
          : `Wallet sync error: ${message}`
      );
    };

    const unsubs = [
      subscribeCollection(
        COLLECTIONS.USERS,
        (items) => {
          setFsUsers(items);
          setFsLoading(false);
        },
        onErr
      ),
      subscribeCollection(COLLECTIONS.TRUCKS, setFsTrucks, onErr),
      subscribeCollection(COLLECTIONS.ROUTE_POSTS, setFsRoutePosts, onErr),
      subscribeCollection(COLLECTIONS.LOCAL_TRIPS, setFsLocalTrips, onErr),
      subscribeCollection(
        COLLECTIONS.BOOKING_REQUESTS,
        (items) => {
          const sorted = [...items].sort(
            (a, b) => (toMillis(b.timestamp) ?? 0) - (toMillis(a.timestamp) ?? 0)
          );
          setFsBookings(sorted);
        },
        onErr
      ),
      subscribeCollection(COLLECTIONS.DRIVER_LOCATIONS, setFsDriverLocations, onErr),
      subscribeCollection(
        COLLECTIONS.SUBSCRIPTION_PLANS,
        (items) => {
          setFsPlans(
            [...items].sort((a, b) => Number(a.sortOrder || 0) - Number(b.sortOrder || 0))
          );
        },
        onErr
      ),
      subscribeCollection(COLLECTIONS.DRIVER_SUBSCRIPTIONS, setFsDriverSubs, onErr),
      subscribeCollection(COLLECTIONS.K3_COMMISSION_LEDGER, setFsLedger, onErr),
      subscribeCollection(COLLECTIONS.K3_FEE_PAYMENTS, setFsFeePayments, onErr),
      subscribeDocument(COLLECTIONS.ADMIN_WALLET, 'main', setFsAdminWallet, onWalletErr),
      subscribeDocument(
        COLLECTIONS.CONFIG,
        'pricing',
        (data) => {
          if (data) setFsPricingConfig(data);
        },
        onErr
      ),
      subscribeCollection(
        COLLECTIONS.VEHICLES,
        setFsVehicleDocs,
        (err) => {
          console.warn('[Firestore] Vehicles sync notice:', err?.message || err);
        }
      ),
      subscribeCollection(
        COLLECTIONS.ADVERTISE_BANNERS,
        setFsAdvertiseBannerDocs,
        (err) => {
          console.warn('[Firestore] Advertise banners sync notice:', err?.message || err);
        }
      ),
      subscribePartLoads(
        setFsPartLoads,
        (err) => {
          console.warn('[Firestore] Part loads sync notice:', err?.message || err);
        }
      ),
    ];

    return () => {
      unsubs.forEach((u) => u && u());
    };
  }, [authUid]);

  useEffect(() => {
    if (!authUid) {
      setFsWalletError('');
      return;
    }
    if (!walletVisited) return;

    const onWalletErr = (err) => {
      console.warn('[Firestore] Wallet collection sync notice:', err?.message || err);
      const code = err?.code || '';
      const message = err?.message || String(err || 'Unable to sync driver wallets.');
      setFsWalletError(
        code === 'permission-denied' || message.toLowerCase().includes('missing or insufficient permissions')
          ? 'Firestore permission denied while reading driver_wallets/admin_wallet. Publish updated firestore.rules and ensure your account has admin claims/role.'
          : `Wallet sync error: ${message}`
      );
    };

    const walletUnsubs = [
      subscribeCollection(
        COLLECTIONS.DRIVER_WALLETS,
        (docs) => {
          setFsWalletError('');
          setFsDriverWallets(docs);
        },
        onWalletErr
      ),
      subscribeCollection(COLLECTIONS.WALLET_TRANSACTIONS, setFsWalletTransactions, onWalletErr),
    ];

    return () => {
      walletUnsubs.forEach((u) => u && u());
    };
  }, [authUid, walletVisited]);

  useEffect(() => {
    if (!authUid) {
      setFsRcadharError('');
      setFsRcadharLoading(false);
      return;
    }
    if (!kycUsageVisited) return;

    setFsRcadharLoading(true);
    setFsRcadharError('');

    const onRcadharErr = (err) => {
      console.warn('[Firestore] KYC usage (rcadhar) sync notice:', err?.message || err);
      const code = err?.code || '';
      const message = err?.message || String(err || 'Unable to sync KYC usage logs.');
      setFsRcadharError(
        code === 'permission-denied' ||
          message.toLowerCase().includes('missing or insufficient permissions')
          ? 'Firestore permission denied while reading the rcadhar collection. Ensure updated firestore.rules are deployed and your account has admin privileges.'
          : `KYC usage sync error: ${message}`
      );
      setFsRcadharLoading(false);
    };

    const rcadharUnsubs = [
      subscribeRcadharSummary(
        (docData) => {
          setFsRcadharError('');
          setFsRcadharSummary(docData);
        },
        onRcadharErr
      ),
      subscribeRcadharLogs(
        (logs) => {
          setFsRcadharError('');
          setFsRcadharLogs(logs);
          setFsRcadharLoading(false);
        },
        onRcadharErr
      ),
    ];

    return () => {
      rcadharUnsubs.forEach((u) => u && u());
    };
  }, [authUid, kycUsageVisited]);

  const vehicleTypes = useMemo(() => sortVehicles(fsVehicleDocs), [fsVehicleDocs]);
  const advertiseBanners = useMemo(
    () => sortAdvertiseBanners(fsAdvertiseBannerDocs),
    [fsAdvertiseBannerDocs]
  );

  const { trucksByDriverId, trucksListByDriverId } = useMemo(() => {
    const firstMap = {};
    const listMap = {};
    fsTrucks.forEach((t) => {
      if (!t.driverId) return;
      if (!firstMap[t.driverId]) firstMap[t.driverId] = t;
      if (!listMap[t.driverId]) listMap[t.driverId] = [];
      listMap[t.driverId].push(t);
    });
    return { trucksByDriverId: firstMap, trucksListByDriverId: listMap };
  }, [fsTrucks]);

  const locationsByDriverId = useMemo(() => {
    const map = {};
    fsDriverLocations.forEach((loc) => {
      map[loc.driverId || loc.id] = loc;
    });
    return map;
  }, [fsDriverLocations]);

  const plansById = useMemo(() => {
    const map = {};
    fsPlans.forEach((p) => {
      if (p.id) map[p.id] = p;
    });
    return map;
  }, [fsPlans]);

  const latestSubByDriverId = useMemo(() => {
    const map = {};
    fsDriverSubs.forEach((sub) => {
      const driverId = sub.driverId;
      if (!driverId) return;
      const startMs = toMillis(sub.startedAt ?? sub.createdAt) ?? 0;
      const expMs = toMillis(sub.expiresAt) ?? 0;
      const prev = map[driverId];
      if (
        !prev ||
        startMs > prev._startMs ||
        (startMs === prev._startMs && expMs > prev._expMs)
      ) {
        map[driverId] = { ...sub, _startMs: startMs, _expMs: expMs };
      }
    });
    return map;
  }, [fsDriverSubs]);

  const kycDrivers = useMemo(() => {
    const now = Date.now();
    return fsUsers
      .filter((u) => isDriverUser(u))
      .map((u) => {
        const truck = trucksByDriverId[u.uid] || {};
        const driverTrucks = trucksListByDriverId[u.uid] || [];
        const mergedTruckPhotoUrls = Array.from(
          new Set(
            [
              ...(Array.isArray(u.truckPhotoUrls) ? u.truckPhotoUrls : []),
              ...driverTrucks.flatMap((t) =>
                Array.isArray(t.truckPhotoUrls) ? t.truckPhotoUrls : []
              ),
            ]
              .map((item) => (typeof item === 'string' ? item : item?.url || item?.imageUrl || ''))
              .map((s) => s.trim())
              .filter(Boolean)
          )
        );
        const loc = locationsByDriverId[u.uid] || {};
        const latestSub = latestSubByDriverId[u.uid] || null;
        const rawUserSubStatus = String(u.subscriptionStatus || '').toLowerCase();
        const subActive =
          isSubscriptionActive(u, now) ||
          Boolean(
            !u.subscriptionExpiresAt &&
              !u.until &&
              !['expired', 'cancelled'].includes(rawUserSubStatus) &&
              latestSub &&
              (toMillis(latestSub.expiresAt) ?? 0) > now &&
              String(latestSub.status || 'active').toLowerCase() === 'active'
          );
        const subPlanId = u.subscriptionPlanId || latestSub?.planId || '';
        const matchedPlan =
          plansById[subPlanId] ||
          fsPlans.find(
            (p) =>
              p.name &&
              (u.subscriptionPlanName || latestSub?.planName) &&
              p.name.trim().toLowerCase() ===
                String(u.subscriptionPlanName || latestSub?.planName)
                  .trim()
                  .toLowerCase()
          ) ||
          null;
        const subPlanName =
          u.subscriptionPlanName ||
          latestSub?.planName ||
          matchedPlan?.name ||
          (subActive ? 'Active Plan' : 'None');
        const subAmount = u.subscriptionAmount ?? latestSub?.amount ?? matchedPlan?.price ?? null;
        const subDurationDays =
          u.subscriptionDurationDays ?? latestSub?.durationDays ?? matchedPlan?.durationDays ?? null;
        const subStartedAt = toMillis(
          u.subscriptionStartedAt ?? latestSub?.startedAt ?? latestSub?.createdAt
        );
        const subExpiresAt = toMillis(u.subscriptionExpiresAt ?? u.until ?? latestSub?.expiresAt);
        const subPaymentMethod = u.subscriptionPaymentMethod || latestSub?.paymentMethod || '';
        const subPaymentMode = latestSub?.paymentMode || '';
        const isNonEmpty = (v) => v !== null && v !== undefined && String(v).trim() !== '';
        const rcObj = u.rcDetails && typeof u.rcDetails === 'object' ? u.rcDetails : {};
        const aadhaarObj =
          u.aadhaarKycDetails && typeof u.aadhaarKycDetails === 'object'
            ? u.aadhaarKycDetails
            : {};

        const hasCompleteRcDetails = [
          rcObj.rcNumber || u.rcNumber,
          rcObj.ownerName,
          rcObj.vehicleClass,
          rcObj.rtoLocation,
          rcObj.fuelType,
          rcObj.registrationDate,
          rcObj.fitnessUpto,
          rcObj.insuranceUpto,
          rcObj.makerModel,
        ].every(isNonEmpty);

        const hasCompleteAadhaarDetails = [
          u.aadhaarNumber || aadhaarObj.maskedAadhaar,
          aadhaarObj.fullName || aadhaarObj.name,
          aadhaarObj.dob,
          aadhaarObj.gender,
          aadhaarObj.pincode,
          aadhaarObj.address || aadhaarObj.fullAddress || formatAddressValue(u.address),
        ].every(isNonEmpty);

        const hasAadhaarVerified = Boolean(u.aadhaarVerified) && hasCompleteAadhaarDetails;
        const hasRcVerified = Boolean(u.rcVerified) && hasCompleteRcDetails;
        const hasAnyVerification = hasCompleteRcDetails || hasCompleteAadhaarDetails;
        const kycOk = hasAadhaarVerified && hasRcVerified;
        const badgeLabel = subActive ? 'SUBSCRIBED' : kycOk ? 'VERIFIED' : 'NEW USER';
        const badgeColor = subActive
          ? 'bg-blue-500/20 text-blue-400 border border-blue-500/40'
          : kycOk
          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
          : 'bg-sky-500/20 text-sky-400 border border-sky-500/40';

        const pendingDue = Number(u.k3PendingAmount ?? u.balance ?? 0);
        const totalPaid = Number(u.totalK3Paid ?? 0);
        const truckNo = u.truckNumber || u.truck || truck.truckNumber || 'Not Assigned';
        const truckType = u.truckType || truck.truckType || 'Container';
        const capacityTon = u.truckCapacityTon ?? truck.capacityTon ?? 10;
        const userWalletFields = extractUserWalletFields(u);

        return {
          id: u.uid,
          uid: u.uid,
          driverId: u.driverId || '',
          truckDocId: truck.id || null,
          name: u.driverName || u.name || 'Unnamed Driver',
          email: u.driverEmail || u.email || '',
          city:
            formatAddressValue(loc.address) ||
            formatAddressValue(u.address) ||
            u.rcDetails?.rtoLocation ||
            'India',
          address: u.address || null,
          joined: formatEpochDate(u.createdAt || u.profileSavedAt),
          createdAtMs: toMillis(u.createdAt) ?? 0,
          status: truck.status || (loc.isSharing ? 'Live' : 'Active'),
          phone: normalizePhone(u.phone) || u.phone || '—',
          vehicleNo: truckNo,
          truckNo,
          truckType,
          capacity: `${capacityTon} Tonnes`,
          capacityTon,
          driverName: u.driverName || u.name || 'Unnamed Driver',
          driverPhone: normalizePhone(u.phone) || u.phone || '—',
          profilePhotoUrl: u.profilePhotoUrl || '',
          truckPhotoUrls: mergedTruckPhotoUrls,
          kycVerified: badgeLabel,
          kycColor: badgeColor,
          kycApproved: kycOk,
          kycStatus: kycOk ? 'Verified' : 'New User',
          hasAnyVerification,
          aadhaarNumber: u.aadhaarNumber || '',
          aadhaarNo: maskAadhaar(u.aadhaarNumber || u.aadhaarKycDetails?.maskedAadhaar),
          aadhaarVerified: hasAadhaarVerified,
          aadhaarStatus: hasAadhaarVerified ? 'Verified' : 'Pending',
          aadhaarKycDetails: u.aadhaarKycDetails || null,
          rcVerified: hasRcVerified,
          rcNumber: u.rcNumber || u.rcDetails?.rcNumber || truck.rcNumber || '',
          rcDocument: u.rcDocument || '',
          rcDetails: u.rcDetails || null,
          licenseNo: u.rcDetails?.rcNumber || u.rcNumber || truck.rcNumber || truckNo,
          licenseStatus: u.rcDetails?.rcStatus || (hasRcVerified ? 'Active' : 'Pending'),
          policeVerification: kycOk ? 'Approved by K3 Compliance' : 'Pending Admin Review',
          medicalFitness: u.rcDetails?.fitnessUpto
            ? `Fitness Upto ${u.rcDetails.fitnessUpto}`
            : 'Standard Commercial',
          insuranceValid: u.rcDetails?.rcStatus || 'ACTIVE',
          currentLocation:
            formatAddressValue(loc.address) || formatAddressValue(u.address) || 'Offline',
          isSharingLocation: Boolean(loc.isSharing),
          locationUpdatedAt: formatEpochDate(loc.updatedAt),
          speed: loc.isSharing ? 'Live GPS' : '0 km/h',
          blocked: Boolean(u.blocked),
          subscriptionActive: subActive,
          subscriptionStatus: u.subscriptionStatus || (subActive ? 'active' : 'expired'),
          subscriptionPlanId: subPlanId,
          subscriptionPlanName: subPlanName,
          subscriptionAmount: subAmount,
          subscriptionDurationDays: subDurationDays,
          subscriptionStartedAt: subStartedAt,
          subscriptionExpiresAt: subExpiresAt,
          subscriptionPaymentMethod: subPaymentMethod,
          subscriptionPaymentMode: subPaymentMode,
          k3PendingAmount: pendingDue,
          totalK3Paid: totalPaid,
          ...userWalletFields,
          lastWalletCreditAt: toMillis(u.lastWalletCreditAt),
          commissionPercent: u.commissionPercent ?? u.commission ?? null,
          profileSaved: Boolean(u.profileSaved),
        };
      })
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  }, [fsUsers, trucksByDriverId, trucksListByDriverId, locationsByDriverId, latestSubByDriverId, plansById, fsPlans]);

  const customers = useMemo(() => {
    const bookingsByCustomerId = {};
    const bookingsByPhone = {};
    fsBookings.forEach((b, idx) => {
      const bookingKey = b.id || `bk_${idx}`;
      if (b.customerId) {
        if (!bookingsByCustomerId[b.customerId]) bookingsByCustomerId[b.customerId] = new Set();
        bookingsByCustomerId[b.customerId].add(bookingKey);
      }
      const np = normalizePhone(b.customerPhone);
      if (np) {
        if (!bookingsByPhone[np]) bookingsByPhone[np] = new Set();
        bookingsByPhone[np].add(bookingKey);
      }
    });

    return fsUsers
      .filter((u) => isCustomerUser(u))
      .map((u) => {
        const phone = normalizePhone(u.phone) || u.phone || '—';
        const matchedIds = new Set();
        if (bookingsByCustomerId[u.uid]) {
          bookingsByCustomerId[u.uid].forEach((k) => matchedIds.add(k));
        }
        if (phone && phone !== '—' && bookingsByPhone[phone]) {
          bookingsByPhone[phone].forEach((k) => matchedIds.add(k));
        }
        const count = matchedIds.size;
        return {
          id: u.uid,
          uid: u.uid,
          name: u.customerName || u.name || 'Unnamed Customer',
          email: u.customerEmail || u.email || u.address || '—',
          joined: formatEpochDate(u.createdAt),
          createdAtMs: toMillis(u.createdAt) ?? 0,
          phone,
          profilePhotoUrl: u.profilePhotoUrl || '',
          status: u.blocked ? 'Blocked' : 'Active',
          suspension: u.blocked ? u.suspension || 'Admin Block' : '—',
          blocked: Boolean(u.blocked),
          bookingCount: count,
        };
      })
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  }, [fsUsers, fsBookings]);

  const bookingRequests = useMemo(() => {
    return fsBookings.map((b) => {
      const rawStatus = b.status || 'pending';
      const normalizedStatus =
        rawStatus === 'completed'
          ? 'Completed'
          : rawStatus === 'pending'
          ? 'Pending'
          : rawStatus === 'rejected' || rawStatus === 'cancelled'
          ? 'Cancelled'
          : 'Active';
      return {
        id: b.id,
        sourceCollection: COLLECTIONS.BOOKING_REQUESTS,
        from:
          (typeof b.pickupLocation === 'string'
            ? b.pickupLocation
            : b.pickupLocation?.address) || '—',
        to:
          (typeof b.dropLocation === 'string' ? b.dropLocation : b.dropLocation?.address) ||
          '—',
        vehicleNo: b.truckNumber || b.truckId || '—',
        type: b.truckType || 'Booking',
        vehicleType: b.truckType || 'Booking',
        truckId: b.truckId || '',
        driver: b.driverName || 'Unassigned',
        driverId: b.driverId || '',
        driverPhone: normalizePhone(b.driverPhone) || b.driverPhone || '',
        driverLocation: b.customerName ? `Customer: ${b.customerName}` : '',
        customerId: b.customerId || '',
        customerName: b.customerName || '—',
        customerPhone: normalizePhone(b.customerPhone) || '',
        price: Number(b.price || 0),
        distance: Number(b.distance || 0),
        goodsType: b.goodsType || 'General Goods',
        paymentMethod: b.paymentMethod || '—',
        paymentStatus: b.paymentStatus || '',
        paidAt: toMillis(b.paidAt),
        rawStatus,
        status: normalizedStatus,
        commissionPercent: b.commissionPercent ?? null,
        commissionApplied: Boolean(b.commissionApplied),
        commissionAmount: Number(b.commissionAmount || 0),
        driverNetAmount: b.driverNetAmount ?? null,
        walletCredited: Boolean(b.walletCredited),
        updatedAt: toMillis(b.updatedAt),
        createdAt: formatEpochDate(b.timestamp ?? b.createdAt),
        createdAtMs: toMillis(b.timestamp ?? b.createdAt) ?? 0,
        rawData: b,
      };
    });
  }, [fsBookings]);

  const postedTrips = useMemo(() => {
    const now = Date.now();
    const routes = fsRoutePosts.map((rp) => {
      const active = isRoutePostActive(rp, now);
      const summaryText =
        typeof rp.selectedRouteSummary === 'string'
          ? rp.selectedRouteSummary
          : formatFirestoreFieldValue('selectedRouteSummary', rp.selectedRouteSummary);
      return {
        id: rp.id,
        sourceCollection: COLLECTIONS.ROUTE_POSTS,
        from:
          (typeof rp.from === 'string' ? rp.from : rp.from?.address) ||
          rp.pickupLocation ||
          rp.pickupCity ||
          '—',
        to:
          (typeof rp.to === 'string' ? rp.to : rp.to?.address) ||
          rp.destinationLocation ||
          rp.destinationCity ||
          '—',
        vehicleNo: rp.vehicleNumber || rp.truckNumber || '—',
        type: 'Route',
        vehicleType: rp.vehicleType || rp.truckType || 'Container',
        driver: rp.driverName || '—',
        driverId: rp.driverId || '',
        driverPhone: normalizePhone(rp.driverPhone) || rp.driverPhone || '',
        driverLocation: summaryText || `${rp.tonCapacity || ''}T · ₹${rp.bhada || rp.price || 0}`,
        bhada: Number(rp.bhada ?? rp.price ?? 0),
        price:
          rp.price != null
            ? Number(rp.price)
            : rp.bhada != null
            ? Number(rp.bhada)
            : null,
        tonCapacity: rp.tonCapacity ?? rp.capacity ?? null,
        availableCapacity: rp.availableCapacity ?? null,
        notes: rp.notes || rp.description || '',
        rawStatus: rp.status || 'open',
        status: active ? 'Active' : 'Closed',
        expiresAt: toMillis(rp.expiresAt),
        updatedAt: toMillis(rp.updatedAt),
        createdAt: formatEpochDate(rp.createdAt),
        createdAtMs: toMillis(rp.createdAt) ?? 0,
        rawData: rp,
      };
    });

    const locals = fsLocalTrips.map((lt) => {
      const active = isLocalTripActive(lt, now);
      return {
        id: lt.id,
        sourceCollection: COLLECTIONS.LOCAL_TRIPS,
        from:
          (typeof lt.pickupLocation === 'string'
            ? lt.pickupLocation
            : lt.pickupLocation?.address) ||
          lt.city ||
          'Local City',
        to:
          (typeof lt.dropLocation === 'string'
            ? lt.dropLocation
            : lt.dropLocation?.address) ||
          `₹${lt.hourlyRate || 0}/hr (min ${lt.minimumHours || 1}h)`,
        vehicleNo: lt.vehicleNumber || lt.truckNumber || '—',
        type: 'Local',
        vehicleType: lt.truckType || 'Tata Ace',
        driver: lt.driverName || '—',
        driverId: lt.driverId || '',
        driverPhone: normalizePhone(lt.driverPhone) || lt.driverPhone || '',
        driverLocation: lt.city || '',
        city: lt.city || '',
        hourlyRate: lt.hourlyRate != null ? Number(lt.hourlyRate) : null,
        minimumHours: lt.minimumHours != null ? Number(lt.minimumHours) : null,
        price: lt.price != null ? Number(lt.price) : null,
        rawStatus: lt.isActive ? 'open' : 'closed',
        status: active ? 'Active' : 'Closed',
        expiresAt: toMillis(lt.expiresAt),
        updatedAt: toMillis(lt.updatedAt),
        createdAt: formatEpochDate(lt.createdAt),
        createdAtMs: toMillis(lt.createdAt) ?? 0,
        rawData: lt,
      };
    });

    return [...routes, ...locals].sort((a, b) => b.createdAtMs - a.createdAtMs);
  }, [fsRoutePosts, fsLocalTrips]);

  const activityLogs = useMemo(() => {
    const logs = [];
    fsLedger.forEach((entry) => {
      const ts = toMillis(entry.createdAt) ?? 0;
      logs.push({
        id: `ledger_${entry.id}`,
        ts,
        time: formatRelativeTime(ts),
        category: 'Trips & Bookings',
        action:
          entry.type === 'k3_payment'
            ? `K3 Dues Settled (₹${entry.amount})`
            : `Trip Commission Recorded (₹${entry.amount})`,
        description: entry.note || `${entry.driverName || 'Driver'} (${entry.driverPhone || ''})`,
        actor: entry.driverName || 'System',
        badge: entry.type === 'k3_payment' ? 'Paid' : 'Commission',
        badgeColor:
          entry.type === 'k3_payment'
            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
            : 'bg-amber-100 text-amber-800 border border-amber-200',
        ip: entry.paymentReference || entry.bookingId || 'Firestore Ledger',
      });
    });
    fsDriverSubs.forEach((sub) => {
      const ts = toMillis(sub.createdAt) ?? 0;
      logs.push({
        id: `sub_${sub.id}`,
        ts,
        time: formatRelativeTime(ts),
        category: 'Driver KYC',
        action: `Subscription: ${sub.planName || sub.planId} (₹${sub.amount})`,
        description: `${sub.driverName || 'Driver'} · Truck ${sub.truckNumber || '—'} · ${sub.durationDays} days`,
        actor: sub.paymentMode === 'admin' ? 'Admin' : sub.driverName || 'Driver',
        badge: (sub.status || 'active').toUpperCase(),
        badgeColor: 'bg-blue-100 text-blue-800 border border-blue-200',
        ip: sub.paymentReference || 'Subscriptions',
      });
    });
    fsBookings.slice(0, 20).forEach((b) => {
      const ts = toMillis(b.updatedAt ?? b.timestamp) ?? 0;
      logs.push({
        id: `bk_${b.id}`,
        ts,
        time: formatRelativeTime(ts),
        category: 'Trips & Bookings',
        action: `Booking ${b.status || 'pending'} · ${b.truckNumber || 'Truck'}`,
        description: `${b.pickupLocation?.address || 'Pickup'} → ${b.dropLocation?.address || 'Drop'} (₹${b.price || 0})`,
        actor: b.customerName || b.driverName || 'App User',
        badge: String(b.status || 'pending').toUpperCase(),
        badgeColor:
          b.status === 'completed'
            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
            : 'bg-purple-100 text-purple-800 border border-purple-200',
        ip: b.id,
      });
    });
    return logs.sort((a, b) => b.ts - a.ts).slice(0, 50);
  }, [fsLedger, fsDriverSubs, fsBookings]);

  const dashboardStats = useMemo(() => {
    const pendingKycCount = kycDrivers.filter((d) => !d.kycApproved).length;
    const activeCustomersCount = customers.filter((c) => !c.blocked).length;
    const activePostedCount = postedTrips.filter((t) => t.status === 'Active').length;
    const activeBookingsCount = bookingRequests.filter(
      (b) => b.status === 'Active' || b.status === 'Pending'
    ).length;
    const blockedCount = fsUsers.filter((u) => u.blocked).length;
    const totalPendingDues = kycDrivers.reduce(
      (sum, d) => sum + Number(d.k3PendingAmount || 0),
      0
    );
    const totalFeesCollected = fsFeePayments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
    const subscriptionRevenue = Number(
      fsDriverSubs.reduce((sum, s) => sum + Number(s.amount || 0), 0).toFixed(4)
    );
    const liveDriversCount = fsDriverLocations.filter((l) => l.isSharing === true).length;

    return {
      totalDrivers: kycDrivers.length,
      pendingKycCount,
      activeCustomersCount,
      activeTripsCount: activePostedCount + activeBookingsCount,
      blockedCount,
      totalPendingDues,
      totalFeesCollected,
      subscriptionRevenue,
      liveDriversCount,
    };
  }, [
    kycDrivers,
    customers,
    postedTrips,
    bookingRequests,
    fsUsers,
    fsFeePayments,
    fsDriverSubs,
    fsDriverLocations,
  ]);

  return {
    fsLoading,
    fsError,
    fsWalletError,
    fsRcadharLoading,
    fsRcadharError,
    fsRcadharSummary,
    fsRcadharLogs,
    fsBookings,
    fsPartLoads,
    fsPlans,
    fsDriverSubs,
    fsLedger,
    fsAdminWallet,
    fsDriverWallets,
    fsWalletTransactions,
    fsPricingConfig,
    vehicleTypes,
    advertiseBanners,
    kycDrivers,
    customers,
    bookingRequests,
    postedTrips,
    activityLogs,
    dashboardStats,
  };
}
