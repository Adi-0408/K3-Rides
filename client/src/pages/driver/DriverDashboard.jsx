import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { useVehicleTypes } from '../../hooks/useVehicleTypes';
import DriverHeader from '../../components/driver/DriverHeader';
import DriverSidebar from '../../components/driver/DriverSidebar';
import PostTruckTab from '../../components/driver/PostTruckTab';
import BookingRequestsTab from '../../components/driver/BookingRequestsTab';
import MyPostsTab from '../../components/driver/MyPostsTab';
import DriverOverviewTab from '../../components/driver/DriverOverviewTab';
import DriverSettingsTab from '../../components/driver/DriverSettingsTab';
import AdvertiseBannerStrip from '../../components/common/AdvertiseBannerStrip';

const DriverDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { vehicles: availableVehicles } = useVehicleTypes({ enabled: true, activeOnly: true });

  const [activeTab, setActiveTab] = useState('post');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const driverName = user?.name || 'Rohit Patil';
  const driverId = user?.driverId || 'DRV00124';
  const driverPhone = user?.phone || '+91 98765 43210';
  const driverAvatar = user?.avatar || '/images/driver-avatar.png';

  const [formData, setFormData] = useState({
    truckNumber: user?.rcNumber || 'MH 12 AB 1234',
    truckType: user?.truckType || 'Mini Truck',
    totalCapacity: '500',
    capacityUnit: 'KG',
    alreadyLoadedGoods: '300',
    loadedGoodsUnit: 'KG',
    pickupLocation: 'Sangli',
    destinationLocation: 'Satara',
    journeyDate: new Date().toISOString().split('T')[0],
    goodsDetails: '',
  });

  const [formErrors, setFormErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successBanner, setSuccessBanner] = useState('');

  const [myRoutes, setMyRoutes] = useState([]);
  const [bookingRequests, setBookingRequests] = useState([]);
  const [loadingRoutes, setLoadingRoutes] = useState(false);
  const [actionInProgress, setActionInProgress] = useState(null);

  const totalCapNum = parseFloat(formData.totalCapacity) || 0;
  const loadedGoodsNum = parseFloat(formData.alreadyLoadedGoods) || 0;
  const calculatedAvailableCapacity = Math.max(0, totalCapNum - loadedGoodsNum);

  const fetchDriverData = useCallback(async () => {
    setLoadingRoutes(true);
    try {
      const res = await api.getMyPostedRoutes();
      if (res.success && res.routes) {
        setMyRoutes(res.routes);

        const allBookings = [];
        res.routes.forEach((route) => {
          if (route.bookings && Array.isArray(route.bookings)) {
            route.bookings.forEach((b) => {
              allBookings.push({ ...b, routeInfo: route });
            });
          }
        });
        setBookingRequests(allBookings);
      }
    } catch (err) {
      console.warn('Could not fetch driver routes:', err.message);
    } finally {
      setLoadingRoutes(false);
    }
  }, []);

  useEffect(() => {
    fetchDriverData();
  }, [fetchDriverData]);

  const pendingRequestsCount = bookingRequests.filter(
    (b) => b.bookingStatus === 'Pending'
  ).length;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'truckNumber' ? value.toUpperCase() : value,
    }));

    if (formErrors[name]) {
      setFormErrors((prev) => {
        const copy = { ...prev };
        delete copy[name];
        return copy;
      });
    }
  };

  const handleReset = () => {
    setFormData({
      truckNumber: 'MH 12 AB 1234',
      truckType: 'Mini Truck',
      totalCapacity: '500',
      capacityUnit: 'KG',
      alreadyLoadedGoods: '300',
      loadedGoodsUnit: 'KG',
      pickupLocation: 'Sangli',
      destinationLocation: 'Satara',
      journeyDate: new Date().toISOString().split('T')[0],
      goodsDetails: '',
    });
    setFormErrors({});
    setSuccessBanner('');
  };

  const handleSubmitPost = async (e) => {
    e.preventDefault();
    setSuccessBanner('');
    const errors = {};

    if (!formData.truckNumber.trim()) {
      errors.truckNumber = 'Truck number is required';
    }
    if (!formData.truckType || formData.truckType === 'Select Truck Type') {
      errors.truckType = 'Please select a truck type';
    }
    if (!formData.totalCapacity || totalCapNum <= 0) {
      errors.totalCapacity = 'Enter a valid total capacity';
    }
    if (loadedGoodsNum < 0) {
      errors.alreadyLoadedGoods = 'Loaded goods cannot be negative';
    }
    if (loadedGoodsNum > totalCapNum) {
      errors.alreadyLoadedGoods = `Loaded goods (${loadedGoodsNum}) cannot exceed total capacity (${totalCapNum})`;
    }
    if (!formData.pickupLocation || formData.pickupLocation === 'Select Pickup City') {
      errors.pickupLocation = 'Select pickup city';
    }
    if (!formData.destinationLocation || formData.destinationLocation === 'Select Destination City') {
      errors.destinationLocation = 'Select destination city';
    }
    if (!formData.journeyDate) {
      errors.journeyDate = 'Select journey date';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        pickupLocation: formData.pickupLocation,
        pickupCity: formData.pickupLocation,
        destinationLocation: formData.destinationLocation,
        destinationCity: formData.destinationLocation,
        journeyDate: formData.journeyDate,
        travelDate: formData.journeyDate,
        truckNumber: formData.truckNumber.trim().toUpperCase(),
        truckType: formData.truckType,
        totalCapacity: totalCapNum,
        loadedGoods: loadedGoodsNum,
        availableCapacity: calculatedAvailableCapacity,
        capacityUnit: formData.capacityUnit,
        goodsDetails: formData.goodsDetails.trim(),
        driverName,
        driverPhone,
        driverId,
      };

      const res = await api.postSharedRoute(payload);
      if (res.success) {
        setSuccessBanner(
          `Truck ${payload.truckNumber} posted successfully! Route: ${payload.pickupLocation} → ${payload.destinationLocation} (${calculatedAvailableCapacity} ${payload.capacityUnit} available). Shippers can now book space.`
        );
        fetchDriverData();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        throw new Error(res.message || 'Failed to post truck');
      }
    } catch (err) {
      setFormErrors({ form: err.message || 'Error posting truck. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBookingAction = async (bookingId, action) => {
    setActionInProgress(bookingId);
    try {
      const res = await api.updatePartLoadStatus(bookingId, {
        action,
        reason: action === 'reject' ? 'Driver declined booking request' : undefined,
      });

      if (res.success) {
        setSuccessBanner(
          action === 'accept'
            ? `Booking #${bookingId} accepted! Truck space updated: ${res.route?.availableCapacity ?? '0'} ${res.route?.capacityUnit || 'KG'} remaining.`
            : `Booking #${bookingId} rejected.`
        );
        fetchDriverData();
      } else {
        alert(res.message || `Failed to ${action} booking.`);
      }
    } catch (err) {
      alert(err.message || 'Error updating booking.');
    } finally {
      setActionInProgress(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F5FA] font-['Plus_Jakarta_Sans',sans-serif] text-slate-800 flex flex-col antialiased">
      <DriverHeader
        driverName={driverName}
        driverAvatar={driverAvatar}
        pendingRequestsCount={pendingRequestsCount}
        bookingRequests={bookingRequests}
        notificationsOpen={notificationsOpen}
        setNotificationsOpen={setNotificationsOpen}
        setSidebarOpen={setSidebarOpen}
        setActiveTab={setActiveTab}
      />

      <div className="flex-1 flex max-w-[1440px] w-full mx-auto p-3 sm:p-5 lg:p-6 gap-5">
        <DriverSidebar
          driverName={driverName}
          driverId={driverId}
          driverAvatar={driverAvatar}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          myRoutesCount={myRoutes.length}
          pendingRequestsCount={pendingRequestsCount}
          onLogout={() => {
            logout?.();
            navigate('/login');
          }}
        />

        <main className="flex-1 flex flex-col gap-5 min-w-0">
          <AdvertiseBannerStrip audience="driver" />

          {successBanner && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs sm:text-sm font-semibold flex items-start justify-between gap-3 animate-in fade-in duration-200">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>{successBanner}</span>
              </div>
              <button
                type="button"
                onClick={() => setSuccessBanner('')}
                className="text-emerald-500 hover:text-emerald-700 text-sm font-bold"
              >
                ✕
              </button>
            </div>
          )}

          {activeTab === 'post' && (
            <PostTruckTab
              formData={formData}
              setFormData={setFormData}
              formErrors={formErrors}
              calculatedAvailableCapacity={calculatedAvailableCapacity}
              isSubmitting={isSubmitting}
              vehicleTypes={availableVehicles}
              onInputChange={handleInputChange}
              onSubmit={handleSubmitPost}
              onReset={handleReset}
            />
          )}

          {activeTab === 'requests' && (
            <BookingRequestsTab
              bookingRequests={bookingRequests}
              loadingRoutes={loadingRoutes}
              actionInProgress={actionInProgress}
              onRefresh={fetchDriverData}
              onBookingAction={handleBookingAction}
              onGoToPost={() => setActiveTab('post')}
            />
          )}

          {activeTab === 'my-posts' && (
            <MyPostsTab
              myRoutes={myRoutes}
              onGoToPost={() => setActiveTab('post')}
              onGoToRequests={() => setActiveTab('requests')}
            />
          )}

          {activeTab === 'dashboard' && (
            <DriverOverviewTab
              driverName={driverName}
              myRoutes={myRoutes}
              pendingRequestsCount={pendingRequestsCount}
              onGoToPost={() => setActiveTab('post')}
            />
          )}

          {activeTab === 'settings' && (
            <DriverSettingsTab
              driverName={driverName}
              driverId={driverId}
              driverPhone={driverPhone}
              driverAvatar={driverAvatar}
              truckNumber={formData.truckNumber}
              truckType={formData.truckType}
              onGoToPost={() => setActiveTab('post')}
            />
          )}
        </main>
      </div>
    </div>
  );
};

export default DriverDashboard;
