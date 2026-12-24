import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react';
import { auth } from '../../config/firebase';
import { api } from '../../services/api';
import {
  COLLECTIONS,
  updateDriverProfileAndTruck,
  toggleUserBlock,
  updateCustomerProfile,
  deleteRoutePost,
  deleteLocalTrip,
  deleteBookingRequest,
  grantDriverSubscription,
  settleDriverK3Dues,
  deleteUserCascade,
} from '../../services/adminFirestore';
import { useAdminFirestoreData } from '../../hooks/useAdminFirestoreData';
import { mergeVehicleTypes } from '../../constants/vehicles';
import { ADMIN_THEME as T, INITIAL_GOODS_RECEIPTS } from '../../components/admin/adminTheme';
import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminHeader from '../../components/admin/AdminHeader';
import DashboardOverviewTab from '../../components/admin/DashboardOverviewTab';
import DriverKycTab from '../../components/admin/DriverKycTab';
import KycUsageTab from '../../components/admin/KycUsageTab';
import CustomersTab from '../../components/admin/CustomersTab';
import TripsBookingsTab from '../../components/admin/TripsBookingsTab';
import PartLoadsTab from '../../components/admin/PartLoadsTab';
import GoodsReceiptTab from '../../components/admin/GoodsReceiptTab';
import ActivityLogsTab from '../../components/admin/ActivityLogsTab';
import SubscriptionsTab from '../../components/admin/SubscriptionsTab';
import CommissionTab from '../../components/admin/CommissionTab';
import WalletTab from '../../components/admin/WalletTab';
import SettingsTab from '../../components/admin/SettingsTab';
import VehiclesTab from '../../components/admin/VehiclesTab';
import AdvertiseBannersTab from '../../components/admin/AdvertiseBannersTab';
import DriverKycModals from '../../components/admin/modals/DriverKycModals';
import CustomerModals from '../../components/admin/modals/CustomerModals';
import TripModals from '../../components/admin/modals/TripModals';
import GoodsReceiptModals from '../../components/admin/modals/GoodsReceiptModals';
import BillingActionModals from '../../components/admin/modals/BillingActionModals';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(
    () => new URLSearchParams(location.search).get('tab') || 'dashboard'
  );
  const [backLogoutConfirmOpen, setBackLogoutConfirmOpen] = useState(false);

  const [notificationOpen, setNotificationOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(3);
  const [toastMsg, setToastMsg] = useState('');

  // Modal States
  const [selectedKycModal, setSelectedKycModal] = useState(null);
  const [selectedGrModal, setSelectedGrModal] = useState(null);
  const [newGrModalOpen, setNewGrModalOpen] = useState(false);
  const [addDriverModalOpen, setAddDriverModalOpen] = useState(false);
  const [goodsReceipts, setGoodsReceipts] = useState(INITIAL_GOODS_RECEIPTS);

  // Customer / Driver Modal States
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [editCustomer, setEditCustomer] = useState(null);
  const [blockCustomerConfirm, setBlockCustomerConfirm] = useState(null);
  const [deleteCustomerConfirm, setDeleteCustomerConfirm] = useState(null);
  const [blockDriverConfirm, setBlockDriverConfirm] = useState(null);
  const [deleteDriverConfirm, setDeleteDriverConfirm] = useState(null);
  const [editDriver, setEditDriver] = useState(null);
  const [messageTarget, setMessageTarget] = useState(null);
  const [messageDraft, setMessageDraft] = useState('');
  const [messageSending, setMessageSending] = useState(false);

  // Trips Modal & Filter States
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [deletePostConfirm, setDeletePostConfirm] = useState(null);
  const [editTrip, setEditTrip] = useState(null);
  const [tripsActiveSubTab, setTripsActiveSubTab] = useState('posted');
  const [tripsStatusFilter, setTripsStatusFilter] = useState('Active');
  const [customerBookingFilter, setCustomerBookingFilter] = useState(null);

  // Search & Filter States
  const [kycSearchTerm, setKycSearchTerm] = useState('');
  const [kycStatusFilter, setKycStatusFilter] = useState('All Drivers');
  const [kycUsageSearchTerm, setKycUsageSearchTerm] = useState('');
  const [grSearchTerm, setGrSearchTerm] = useState('');
  const [grStatusFilter, setGrStatusFilter] = useState('All');
  const [activityFilter, setActivityFilter] = useState('All');
  const [customerSearchTerm, setCustomerSearchTerm] = useState('');
  const [customerFilter, setCustomerFilter] = useState('All Customers');
  const [tripsSearchTerm, setTripsSearchTerm] = useState('');
  const [partLoadSearchTerm, setPartLoadSearchTerm] = useState('');
  const [subSearchTerm, setSubSearchTerm] = useState('');
  const [commSearchTerm, setCommSearchTerm] = useState('');
  const [walletSearchTerm, setWalletSearchTerm] = useState('');
  const [vehicleSearchTerm, setVehicleSearchTerm] = useState('');
  const [bannerSearchTerm, setBannerSearchTerm] = useState('');

  // Dues Settlement & Subscription Grant Modal States
  const [settleDuesTarget, setSettleDuesTarget] = useState(null);
  const [settleAmount, setSettleAmount] = useState('');
  const [settleMethod, setSettleMethod] = useState('UPI');
  const [settleRef, setSettleRef] = useState('');
  const [settleNote, setSettleNote] = useState('');
  const [settleSubmitting, setSettleSubmitting] = useState(false);

  const [grantSubTarget, setGrantSubTarget] = useState(null);
  const [grantDriverId, setGrantDriverId] = useState('');
  const [grantPlanId, setGrantPlanId] = useState('');
  const [grantMethod, setGrantMethod] = useState('UPI');
  const [grantRef, setGrantRef] = useState('');
  const [grantSubmitting, setGrantSubmitting] = useState(false);

  // Refs
  const notificationRef = useRef(null);
  const userDropdownRef = useRef(null);
  const currentRouteTab = new URLSearchParams(location.search).get('tab') || 'dashboard';
  const lastHistoryIdxRef = useRef(
    typeof window !== 'undefined' && typeof window.history.state?.idx === 'number'
      ? window.history.state.idx
      : 0
  );
  const currentRouteTabRef = useRef(currentRouteTab);
  currentRouteTabRef.current = currentRouteTab;

  // Live Firestore Data
  const {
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
  } = useAdminFirestoreData({ activeTab });

  useEffect(() => {
    setSelectedKycModal((prev) => {
      if (!prev) return null;
      const targetId = prev.uid || prev.id;
      const fresh = kycDrivers.find((d) => (d.uid || d.id) === targetId);
      return fresh && fresh !== prev ? fresh : prev;
    });
  }, [kycDrivers]);

  useEffect(() => {
    setSelectedTrip((prev) => {
      if (!prev) return null;
      const sourceList =
        prev.sourceCollection === COLLECTIONS.BOOKING_REQUESTS ? bookingRequests : postedTrips;
      const fresh = sourceList.find((t) => t.id === prev.id);
      return fresh && fresh !== prev ? fresh : prev;
    });
  }, [postedTrips, bookingRequests]);

  useEffect(() => {
    setActiveTab(currentRouteTab);

    if (location.pathname === '/admin/dashboard' && currentRouteTab === 'dashboard') {
      const usr = window.history.state?.usr;
      if (!usr?.k3DashboardGuard && !usr?.k3DashboardBase) {
        navigate('/admin/dashboard', { replace: true, state: { k3DashboardBase: true } });
        navigate('/admin/dashboard', { state: { k3DashboardGuard: true } });
      }
    }

    if (typeof window.history.state?.idx === 'number') {
      lastHistoryIdxRef.current = window.history.state.idx;
    }
  }, [location.pathname, location.search, currentRouteTab, navigate]);

  useEffect(() => {
    const handlePopState = (event) => {
      const state = event.state || window.history.state;
      const nextIdx = typeof state?.idx === 'number' ? state.idx : null;
      const isBackNavigation = nextIdx !== null && nextIdx < lastHistoryIdxRef.current;

      if (window.location.pathname === '/admin/dashboard') {
        const popTab = new URLSearchParams(window.location.search).get('tab') || 'dashboard';

        if (popTab === 'dashboard' && state?.usr?.k3DashboardBase && isBackNavigation) {
          setBackLogoutConfirmOpen(true);
          lastHistoryIdxRef.current = nextIdx;
          return;
        }
      } else if (currentRouteTabRef.current === 'dashboard') {
        setBackLogoutConfirmOpen(true);
        navigate('/admin/dashboard', { replace: true, state: { k3DashboardBase: true } });
        if (typeof window.history.state?.idx === 'number') {
          lastHistoryIdxRef.current = window.history.state.idx;
        }
        return;
      }

      if (nextIdx !== null) {
        lastHistoryIdxRef.current = nextIdx;
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [navigate]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setNotificationOpen(false);
      }
      if (userDropdownRef.current && !userDropdownRef.current.contains(event.target)) {
        setUserDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navigateToTab = (tab) => {
    if (tab === activeTab) return;
    setActiveTab(tab);
    navigate({
      pathname: '/admin/dashboard',
      search: tab === 'dashboard' ? '' : `?tab=${encodeURIComponent(tab)}`,
    });
  };

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 4000);
  };

  const clearAdminSession = async (redirectTo) => {
    try {
      await signOut(auth);
    } catch {
      // Ignore signOut error when local token is already invalidated
    }
    localStorage.removeItem('k3_admin_token');
    localStorage.removeItem('k3_admin_user');
    navigate(redirectTo, { replace: true });
  };

  const cancelBackLogout = () => {
    setBackLogoutConfirmOpen(false);
    if (
      location.pathname === '/admin/dashboard' &&
      currentRouteTab === 'dashboard' &&
      !window.history.state?.usr?.k3DashboardGuard
    ) {
      navigate('/admin/dashboard', { state: { k3DashboardGuard: true } });
      if (typeof window.history.state?.idx === 'number') {
        lastHistoryIdxRef.current = window.history.state.idx;
      }
    }
  };

  const openMessageForm = (target) => {
    setMessageTarget(target);
    setMessageDraft('');
  };

  const handleSendProfileMessage = async (e) => {
    e.preventDefault();
    const message = messageDraft.trim();
    if (!messageTarget || !message) {
      showToast('Please enter a message before sending.');
      return;
    }

    setMessageSending(true);
    try {
      const result = await api.sendAdminNotification({
        uid: messageTarget.uid,
        phone: messageTarget.phone,
        recipientType: messageTarget.type,
        message,
      });
      showToast(result.message || `Notification sent to ${messageTarget.name}.`);
      setMessageTarget(null);
      setMessageDraft('');
    } catch (error) {
      showToast(`Unable to send notification: ${error.message}`);
    } finally {
      setMessageSending(false);
    }
  };

  const openSettleDuesModal = (driver) => {
    setSettleDuesTarget(driver);
    setSettleAmount(String(driver.k3PendingAmount || ''));
  };

  const openGrantSubModal = (driver = null, preferredPlanId = '') => {
    const resolvedDriver = driver || kycDrivers[0] || null;
    setGrantSubTarget(driver || { selectDriver: true });
    setGrantDriverId(resolvedDriver ? resolvedDriver.uid || resolvedDriver.id : '');
    setGrantPlanId(preferredPlanId || fsPlans[0]?.id || '');
    setGrantRef('');
  };

  const handleViewCustomerBookings = (customer) => {
    if (!customer) return;
    setSelectedCustomer(null);
    if (messageTarget?.type === 'Customer') setMessageTarget(null);
    setCustomerBookingFilter({
      id: customer.id,
      uid: customer.uid || customer.id,
      name: customer.name,
      phone: customer.phone,
    });
    setTripsActiveSubTab('requests');
    setTripsStatusFilter('All');
    setTripsSearchTerm('');
    navigateToTab('trips-bookings');
  };

  const handleBlockCustomer = async (cust) => {
    try {
      const nextBlocked = !cust.blocked;
      await toggleUserBlock(cust.uid || cust.id, nextBlocked, nextBlocked ? 'Admin Block' : '');
      if (selectedCustomer?.id === cust.id) {
        setSelectedCustomer({
          ...cust,
          blocked: nextBlocked,
          status: nextBlocked ? 'Blocked' : 'Active',
          suspension: nextBlocked ? 'Admin Block' : '—',
        });
      }
      showToast(`Customer "${cust.name}" has been ${nextBlocked ? 'blocked' : 'unblocked'}.`);
    } catch (err) {
      showToast(`Error updating customer: ${err.message}`);
    } finally {
      setBlockCustomerConfirm(null);
    }
  };

  const handleBlockDriver = async (driver) => {
    try {
      const nextBlocked = !driver.blocked;
      await toggleUserBlock(driver.uid || driver.id, nextBlocked, nextBlocked ? 'Admin Block' : '');
      setSelectedKycModal((prev) =>
        prev && prev.id === driver.id ? { ...prev, blocked: nextBlocked } : prev
      );
      showToast(`Driver "${driver.driverName}" has been ${nextBlocked ? 'blocked' : 'unblocked'}.`);
    } catch (err) {
      showToast(`Error updating driver: ${err.message}`);
    } finally {
      setBlockDriverConfirm(null);
    }
  };

  const handleToggleKycApproval = async (driver) => {
    try {
      const nextApproved = !driver.kycApproved;
      await updateDriverProfileAndTruck({
        uid: driver.uid || driver.id,
        driverUpdates: {
          kycApproved: nextApproved,
          aadhaarVerified: nextApproved,
          rcVerified: nextApproved,
        },
        truckId: driver.truckDocId,
        truckUpdates: { verified: nextApproved },
      });
      setSelectedKycModal((prev) =>
        prev && prev.id === driver.id
          ? {
              ...prev,
              kycApproved: nextApproved,
              aadhaarVerified: nextApproved,
              rcVerified: nextApproved,
              kycStatus: nextApproved ? 'Verified' : 'Under Review',
            }
          : prev
      );
      showToast(`KYC ${nextApproved ? 'approved' : 'revoked'} for "${driver.driverName}".`);
    } catch (err) {
      showToast(`Failed to update KYC: ${err.message}`);
    }
  };

  const handleDeleteDriver = async (driver) => {
    try {
      await deleteUserCascade(driver.uid || driver.id);
      setSelectedKycModal(null);
      showToast(`Driver profile "${driver.driverName}" and related records deleted.`);
    } catch (err) {
      showToast(`Failed to delete driver: ${err.message}`);
    } finally {
      setDeleteDriverConfirm(null);
    }
  };

  const handleDeletePost = async (trip) => {
    try {
      const deleters = {
        [COLLECTIONS.ROUTE_POSTS]: deleteRoutePost,
        [COLLECTIONS.LOCAL_TRIPS]: deleteLocalTrip,
      };
      const deleteFn = deleters[trip.sourceCollection] || deleteBookingRequest;
      await deleteFn(trip.id);
      if (selectedTrip?.id === trip.id) setSelectedTrip(null);
      showToast(`Post "${trip.id}" deleted from Firestore.`);
    } catch (err) {
      showToast(`Failed to delete post: ${err.message}`);
    } finally {
      setDeletePostConfirm(null);
    }
  };

  const handleDeleteCustomer = async (cust) => {
    try {
      await deleteUserCascade(cust.uid || cust.id);
      if (selectedCustomer?.id === cust.id) setSelectedCustomer(null);
      showToast(`Customer "${cust.name}" deleted from Firestore.`);
    } catch (err) {
      showToast(`Failed to delete customer: ${err.message}`);
    } finally {
      setDeleteCustomerConfirm(null);
    }
  };

  const handleSaveCustomer = async (event) => {
    event.preventDefault();
    try {
      const isBlocked = editCustomer.status === 'Blocked';
      await updateCustomerProfile(editCustomer.uid || editCustomer.id, {
        name: editCustomer.name,
        phone: editCustomer.phone,
        email: editCustomer.email,
        blocked: isBlocked,
        status: editCustomer.status,
        suspension: isBlocked ? editCustomer.suspension || 'Admin Block' : '—',
      });
      if (selectedCustomer?.id === editCustomer.id) {
        setSelectedCustomer({ ...editCustomer, blocked: isBlocked });
      }
      showToast(`Customer "${editCustomer.name}" updated in Firestore.`);
      setEditCustomer(null);
    } catch (err) {
      showToast(`Failed to update customer: ${err.message}`);
    }
  };

  const handleSaveDriver = async (event) => {
    event.preventDefault();
    try {
      const isKycOk = editDriver.kycStatus === 'Verified';
      const capNum = parseFloat(String(editDriver.capacity || '10').replace(/[^\d.]/g, '')) || 10;
      let commissionOverride;
      if (editDriver.commissionInput === '' || editDriver.commissionInput === undefined) {
        commissionOverride = editDriver.commissionPercent != null ? null : undefined;
      } else {
        const parsed = Number(editDriver.commissionInput);
        commissionOverride = Number.isFinite(parsed) ? parsed : undefined;
      }

      await updateDriverProfileAndTruck({
        uid: editDriver.uid || editDriver.id,
        driverUpdates: {
          name: editDriver.driverName,
          phone: editDriver.driverPhone,
          truckNumber: editDriver.truckNo,
          truckType: editDriver.truckType,
          truckCapacityTon: capNum,
          kycApproved: isKycOk,
          aadhaarVerified: editDriver.aadhaarStatus === 'Verified',
          rcVerified: isKycOk,
        },
        truckId: editDriver.truckDocId,
        truckUpdates: {
          truckNumber: editDriver.truckNo,
          truckType: editDriver.truckType,
          capacityTon: capNum,
          verified: isKycOk,
        },
        commissionOverride,
      });
      setSelectedKycModal((prev) =>
        prev && prev.id === editDriver.id ? { ...prev, ...editDriver } : prev
      );
      showToast(`Driver "${editDriver.driverName}" updated in Firestore.`);
      setEditDriver(null);
    } catch (err) {
      showToast(`Failed to update driver: ${err.message}`);
    }
  };

  const handleSettleDuesSubmit = async (e) => {
    e.preventDefault();
    if (!settleDuesTarget) return;
    setSettleSubmitting(true);
    try {
      const res = await settleDriverK3Dues({
        driverId: settleDuesTarget.uid || settleDuesTarget.id,
        amount: Number(settleAmount),
        paymentMethod: settleMethod,
        paymentReference: settleRef,
        upiId: fsPricingConfig.upiId || 'k3transport@upi',
        note: settleNote,
      });
      showToast(
        `Settled ₹${settleAmount} for ${settleDuesTarget.driverName}. Remaining due: ₹${res.pendingAfter}`
      );
      setSelectedKycModal((prev) =>
        prev && prev.id === settleDuesTarget.id
          ? { ...prev, k3PendingAmount: res.pendingAfter, totalK3Paid: res.newTotalPaid }
          : prev
      );
      setSettleDuesTarget(null);
      setSettleAmount('');
      setSettleRef('');
      setSettleNote('');
    } catch (err) {
      showToast(`Settlement failed: ${err.message}`);
    } finally {
      setSettleSubmitting(false);
    }
  };

  const handleGrantSubSubmit = async (e) => {
    e.preventDefault();
    if (!grantSubTarget) return;
    const targetDriver = grantSubTarget.selectDriver
      ? kycDrivers.find((d) => (d.uid || d.id) === grantDriverId) || kycDrivers[0]
      : grantSubTarget;
    if (!targetDriver) {
      showToast('No driver selected.');
      return;
    }
    const plan = fsPlans.find((p) => p.id === grantPlanId) || fsPlans[0];
    if (!plan) {
      showToast('Please create at least one subscription plan in Subscriptions first.');
      return;
    }
    setGrantSubmitting(true);
    try {
      await grantDriverSubscription({
        driver: targetDriver,
        plan,
        paymentMethod: grantMethod,
        paymentReference: grantRef,
      });
      showToast(
        `Granted "${plan.name}" (${plan.durationDays} days) to ${targetDriver.driverName}.`
      );
      setGrantSubTarget(null);
      setGrantRef('');
    } catch (err) {
      showToast(`Failed to grant subscription: ${err.message}`);
    } finally {
      setGrantSubmitting(false);
    }
  };

  // Derived filters for active tabs
  const filteredKycDrivers = kycDrivers.filter((d) => {
    const matchFilter =
      kycStatusFilter === 'All Drivers' || d.kycVerified === kycStatusFilter.toUpperCase();
    const matchSearch =
      !kycSearchTerm ||
      d.name.toLowerCase().includes(kycSearchTerm.toLowerCase()) ||
      d.phone.includes(kycSearchTerm) ||
      d.vehicleNo.toLowerCase().includes(kycSearchTerm.toLowerCase()) ||
      d.city.toLowerCase().includes(kycSearchTerm.toLowerCase());
    return matchFilter && matchSearch;
  });

  const filteredCustomers = customers.filter((c) => {
    const matchFilter =
      customerFilter === 'All Customers' ||
      (customerFilter === 'Active' && c.status === 'Active' && !c.blocked) ||
      (customerFilter === 'Blocked' && c.blocked);
    const matchSearch =
      !customerSearchTerm ||
      c.name.toLowerCase().includes(customerSearchTerm.toLowerCase()) ||
      c.phone.includes(customerSearchTerm) ||
      c.email.toLowerCase().includes(customerSearchTerm.toLowerCase());
    return matchFilter && matchSearch;
  });

  const currentTripsList = tripsActiveSubTab === 'posted' ? postedTrips : bookingRequests;
  const filteredTrips = currentTripsList.filter((t) => {
    const matchCustomer =
      tripsActiveSubTab !== 'requests' ||
      !customerBookingFilter ||
      (customerBookingFilter.uid && t.customerId === customerBookingFilter.uid) ||
      (customerBookingFilter.phone &&
        customerBookingFilter.phone !== '—' &&
        t.customerPhone === customerBookingFilter.phone);
    const matchStatus = tripsStatusFilter === 'All' || t.status === tripsStatusFilter;
    const matchSearch =
      !tripsSearchTerm ||
      t.id.toLowerCase().includes(tripsSearchTerm.toLowerCase()) ||
      t.from.toLowerCase().includes(tripsSearchTerm.toLowerCase()) ||
      t.to.toLowerCase().includes(tripsSearchTerm.toLowerCase()) ||
      t.vehicleNo.toLowerCase().includes(tripsSearchTerm.toLowerCase()) ||
      (t.driver && t.driver.toLowerCase().includes(tripsSearchTerm.toLowerCase())) ||
      (t.customerName && t.customerName.toLowerCase().includes(tripsSearchTerm.toLowerCase())) ||
      (t.customerPhone && t.customerPhone.includes(tripsSearchTerm));
    return matchCustomer && matchStatus && matchSearch;
  });

  const headerSearchBindings = {
    'driver-kyc': [kycSearchTerm, setKycSearchTerm],
    'kyc-usage': [kycUsageSearchTerm, setKycUsageSearchTerm],
    vehicles: [vehicleSearchTerm, setVehicleSearchTerm],
    banners: [bannerSearchTerm, setBannerSearchTerm],
    customers: [customerSearchTerm, setCustomerSearchTerm],
    'trips-bookings': [tripsSearchTerm, setTripsSearchTerm],
    'part-loads': [partLoadSearchTerm, setPartLoadSearchTerm],
    subscriptions: [subSearchTerm, setSubSearchTerm],
    commission: [commSearchTerm, setCommSearchTerm],
    wallet: [walletSearchTerm, setWalletSearchTerm],
  };
  const [searchValue, onSearchChange] = headerSearchBindings[activeTab] || [
    kycSearchTerm,
    setKycSearchTerm,
  ];

  return (
    <div
      style={{ background: T.bg, color: T.text }}
      className="admin-panel h-[100dvh] w-full flex overflow-hidden antialiased font-sans"
    >
      <div className="flex flex-1 h-[100dvh] w-full relative overflow-hidden">
        <AdminSidebar
          activeTab={activeTab}
          navigateToTab={navigateToTab}
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          onRequestLogout={() => setBackLogoutConfirmOpen(true)}
        />

        <div
          style={{ background: T.bg }}
          className="flex-1 h-[100dvh] overflow-y-auto overscroll-contain flex flex-col min-w-0"
        >
          <AdminHeader
            activeTab={activeTab}
            setSidebarOpen={setSidebarOpen}
            searchValue={searchValue}
            onSearchChange={onSearchChange}
            unreadCount={unreadCount}
            setUnreadCount={setUnreadCount}
            notificationOpen={notificationOpen}
            setNotificationOpen={setNotificationOpen}
            userDropdownOpen={userDropdownOpen}
            setUserDropdownOpen={setUserDropdownOpen}
            notificationRef={notificationRef}
            userDropdownRef={userDropdownRef}
            activityLogs={activityLogs}
            navigateToTab={navigateToTab}
            onLogout={() => clearAdminSession('/admin/login')}
          />

          <main className="p-4 sm:p-6 lg:p-8 space-y-6 flex-1 min-w-0">
            {fsError && (
              <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm font-bold flex items-center justify-between shadow-xs">
                <span className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" /> {fsError}
                </span>
                <button
                  onClick={() => navigate('/admin/login')}
                  className="px-3.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-bold cursor-pointer"
                >
                  Re-Login
                </button>
              </div>
            )}

            {fsLoading && !fsError && (
              <div className="p-3.5 rounded-2xl bg-blue-50 border border-blue-200 text-blue-700 text-sm font-bold flex items-center gap-2">
                <RefreshCw className="w-4 h-4 animate-spin" /> Syncing live Firestore data from
                k3-transport...
              </div>
            )}

            {toastMsg && (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-bold flex items-center justify-between shadow-xs animate-fadeIn">
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> {toastMsg}
                </span>
                <button onClick={() => setToastMsg('')} className="font-black text-emerald-700 hover:text-emerald-900 cursor-pointer">
                  ✕
                </button>
              </div>
            )}

            {activeTab === 'dashboard' && (
              <DashboardOverviewTab
                dashboardStats={dashboardStats}
                fsAdminWallet={fsAdminWallet}
                fsLedger={fsLedger}
                fsWalletTransactions={fsWalletTransactions}
                fsPricingConfig={fsPricingConfig}
                navigateToTab={navigateToTab}
              />
            )}

            {activeTab === 'driver-kyc' && (
              <DriverKycTab
                kycStatusFilter={kycStatusFilter}
                setKycStatusFilter={setKycStatusFilter}
                filteredKycDrivers={filteredKycDrivers}
                onSelectDriver={setSelectedKycModal}
              />
            )}

            {activeTab === 'kyc-usage' && (
              <KycUsageTab
                summaryDoc={fsRcadharSummary}
                logs={fsRcadharLogs}
                drivers={kycDrivers}
                loading={fsRcadharLoading}
                error={fsRcadharError}
                searchTerm={kycUsageSearchTerm}
                onSearchChange={setKycUsageSearchTerm}
                onToast={showToast}
              />
            )}

            {activeTab === 'vehicles' && (
              <VehiclesTab
                vehicles={vehicleTypes}
                searchTerm={vehicleSearchTerm}
                onToast={showToast}
              />
            )}

            {activeTab === 'banners' && (
              <AdvertiseBannersTab
                banners={advertiseBanners}
                searchTerm={bannerSearchTerm}
                onToast={showToast}
              />
            )}

            {activeTab === 'customers' && (
              <CustomersTab
                customerFilter={customerFilter}
                setCustomerFilter={setCustomerFilter}
                filteredCustomers={filteredCustomers}
                onViewCustomer={setSelectedCustomer}
                onEditCustomer={(c) => setEditCustomer({ ...c })}
                onDeleteCustomer={setDeleteCustomerConfirm}
                onBlockCustomer={setBlockCustomerConfirm}
              />
            )}

            {activeTab === 'trips-bookings' && (
              <TripsBookingsTab
                tripsActiveSubTab={tripsActiveSubTab}
                setTripsActiveSubTab={setTripsActiveSubTab}
                tripsStatusFilter={tripsStatusFilter}
                setTripsStatusFilter={setTripsStatusFilter}
                postedTripsCount={postedTrips.length}
                filteredTrips={filteredTrips}
                onSelectTrip={setSelectedTrip}
                onDeletePost={setDeletePostConfirm}
                customerBookingFilter={customerBookingFilter}
                onClearCustomerBookingFilter={() => setCustomerBookingFilter(null)}
              />
            )}

            {activeTab === 'part-loads' && (
              <PartLoadsTab
                partLoads={fsPartLoads}
                bookings={fsBookings}
                drivers={kycDrivers}
                vehicles={vehicleTypes}
                searchTerm={partLoadSearchTerm}
                onSearchChange={setPartLoadSearchTerm}
                onToast={showToast}
              />
            )}

            {activeTab === 'goods-receipt' && (
              <GoodsReceiptTab
                goodsReceipts={goodsReceipts}
                grSearchTerm={grSearchTerm}
                setGrSearchTerm={setGrSearchTerm}
                grStatusFilter={grStatusFilter}
                setGrStatusFilter={setGrStatusFilter}
                onOpenNewGr={() => setNewGrModalOpen(true)}
                onViewGr={setSelectedGrModal}
              />
            )}

            {activeTab === 'activity-logs' && (
              <ActivityLogsTab
                activityLogs={activityLogs}
                activityFilter={activityFilter}
                setActivityFilter={setActivityFilter}
                onExport={() => showToast('Activity logs exported to CSV successfully.')}
              />
            )}

            {activeTab === 'subscriptions' && (
              <SubscriptionsTab
                plans={fsPlans}
                driverSubs={fsDriverSubs}
                drivers={kycDrivers}
                searchTerm={subSearchTerm}
                onSearchChange={setSubSearchTerm}
                onOpenGrantModal={openGrantSubModal}
                onToast={showToast}
              />
            )}

            {activeTab === 'commission' && (
              <CommissionTab
                pricingConfig={fsPricingConfig}
                drivers={kycDrivers}
                driverWallets={fsDriverWallets}
                bookings={fsBookings}
                adminWallet={fsAdminWallet}
                ledger={fsLedger}
                walletTransactions={fsWalletTransactions}
                walletError={fsWalletError}
                searchTerm={commSearchTerm}
                onSearchChange={setCommSearchTerm}
                onOpenWallet={() => navigateToTab('wallet')}
                onToast={showToast}
              />
            )}

            {activeTab === 'wallet' && (
              <WalletTab
                adminWallet={fsAdminWallet}
                driverWallets={fsDriverWallets}
                drivers={kycDrivers}
                ledger={fsLedger}
                bookings={fsBookings}
                walletTransactions={fsWalletTransactions}
                walletError={fsWalletError}
                searchTerm={walletSearchTerm}
                onSearchChange={setWalletSearchTerm}
                onToast={showToast}
              />
            )}

            {activeTab === 'settings' && (
              <div
                style={{ background: T.card, border: `1px solid ${T.border}` }}
                className="rounded-2xl p-5 sm:p-6 shadow-xs"
              >
                <div className="pb-4 mb-4" style={{ borderBottom: `1px solid ${T.border}` }}>
                  <h2 style={{ color: T.text }} className="text-xl font-bold">
                    Platform Settings
                  </h2>
                  <p style={{ color: T.textSec }} className="text-sm mt-0.5">
                    Manage administrator credentials, system security, and backup configurations.
                  </p>
                </div>
                <SettingsTab pricingConfig={fsPricingConfig} plans={fsPlans} />
              </div>
            )}
          </main>
        </div>
      </div>

      <DriverKycModals
        selectedKycModal={selectedKycModal}
        setSelectedKycModal={setSelectedKycModal}
        editDriver={editDriver}
        setEditDriver={setEditDriver}
        blockDriverConfirm={blockDriverConfirm}
        setBlockDriverConfirm={setBlockDriverConfirm}
        deleteDriverConfirm={deleteDriverConfirm}
        setDeleteDriverConfirm={setDeleteDriverConfirm}
        messageTarget={messageTarget}
        setMessageTarget={setMessageTarget}
        messageDraft={messageDraft}
        setMessageDraft={setMessageDraft}
        messageSending={messageSending}
        fsPricingConfig={fsPricingConfig}
        vehicleTypeOptions={mergeVehicleTypes(vehicleTypes)
          .filter((v) => v.isActive !== false)
          .map((v) => v.name)}
        onToggleKycApproval={handleToggleKycApproval}
        onOpenSettleDues={openSettleDuesModal}
        onOpenGrantSub={(driver) => openGrantSubModal(driver)}
        onOpenMessageForm={openMessageForm}
        onSendProfileMessage={handleSendProfileMessage}
        onSaveDriver={handleSaveDriver}
        onBlockDriver={handleBlockDriver}
        onDeleteDriver={handleDeleteDriver}
      />

      <CustomerModals
        selectedCustomer={selectedCustomer}
        setSelectedCustomer={setSelectedCustomer}
        editCustomer={editCustomer}
        setEditCustomer={setEditCustomer}
        blockCustomerConfirm={blockCustomerConfirm}
        setBlockCustomerConfirm={setBlockCustomerConfirm}
        deleteCustomerConfirm={deleteCustomerConfirm}
        setDeleteCustomerConfirm={setDeleteCustomerConfirm}
        messageTarget={messageTarget}
        setMessageTarget={setMessageTarget}
        messageDraft={messageDraft}
        setMessageDraft={setMessageDraft}
        messageSending={messageSending}
        onOpenMessageForm={openMessageForm}
        onSendProfileMessage={handleSendProfileMessage}
        onSaveCustomer={handleSaveCustomer}
        onBlockCustomer={handleBlockCustomer}
        onDeleteCustomer={handleDeleteCustomer}
        onViewCustomerBookings={handleViewCustomerBookings}
      />

      <TripModals
        selectedTrip={selectedTrip}
        setSelectedTrip={setSelectedTrip}
        deletePostConfirm={deletePostConfirm}
        setDeletePostConfirm={setDeletePostConfirm}
        editTrip={editTrip}
        setEditTrip={setEditTrip}
        customers={customers}
        onDeletePost={handleDeletePost}
        onToast={showToast}
      />

      <GoodsReceiptModals
        selectedGrModal={selectedGrModal}
        setSelectedGrModal={setSelectedGrModal}
        newGrModalOpen={newGrModalOpen}
        setNewGrModalOpen={setNewGrModalOpen}
        goodsReceipts={goodsReceipts}
        setGoodsReceipts={setGoodsReceipts}
        onToast={showToast}
      />

      <BillingActionModals
        addDriverModalOpen={addDriverModalOpen}
        setAddDriverModalOpen={setAddDriverModalOpen}
        settleDuesTarget={settleDuesTarget}
        setSettleDuesTarget={setSettleDuesTarget}
        settleAmount={settleAmount}
        setSettleAmount={setSettleAmount}
        settleMethod={settleMethod}
        setSettleMethod={setSettleMethod}
        settleRef={settleRef}
        setSettleRef={setSettleRef}
        settleNote={settleNote}
        setSettleNote={setSettleNote}
        settleSubmitting={settleSubmitting}
        onSettleDuesSubmit={handleSettleDuesSubmit}
        grantSubTarget={grantSubTarget}
        setGrantSubTarget={setGrantSubTarget}
        grantDriverId={grantDriverId}
        setGrantDriverId={setGrantDriverId}
        grantPlanId={grantPlanId}
        setGrantPlanId={setGrantPlanId}
        grantMethod={grantMethod}
        setGrantMethod={setGrantMethod}
        grantRef={grantRef}
        setGrantRef={setGrantRef}
        grantSubmitting={grantSubmitting}
        onGrantSubSubmit={handleGrantSubSubmit}
        kycDrivers={kycDrivers}
        fsPlans={fsPlans}
        backLogoutConfirmOpen={backLogoutConfirmOpen}
        onCancelBackLogout={cancelBackLogout}
        onConfirmBackLogout={() => {
          setBackLogoutConfirmOpen(false);
          clearAdminSession('/');
        }}
        onToast={showToast}
      />
    </div>
  );
};

export default AdminDashboard;
