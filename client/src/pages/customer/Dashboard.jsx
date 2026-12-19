import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../../config/firebase';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { api } from '../../services/api';
import TiltCard from '../../components/common/TiltCard';
import AdvertiseBannerStrip from '../../components/common/AdvertiseBannerStrip';
import {
  CalendarDays,
  Truck,
  Radio,
  CheckCircle2,
  PlusCircle,
  Navigation,
  ArrowRight,
  Clock,
  Eye,
  Receipt,
  AlertCircle,
  TrendingUp,
  MapPin,
  Phone
} from 'lucide-react';

const Dashboard = () => {
  const { user, updateUser } = useAuth();
  const { unreadCount } = useNotifications();
  const [bookings, setBookings] = useState([]);
  const [trucksCount, setTrucksCount] = useState(8);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const loadDashboardMeta = useCallback(async () => {
    try {
      const [trucksRes, meRes] = await Promise.all([
        api.getTrucks({ availability: 'Available' }),
        api.getMe().catch(() => null),
      ]);

      if (trucksRes.success) setTrucksCount(trucksRes.count || 8);
      if (meRes?.success && meRes.user && updateUser) {
        updateUser(meRes.user);
      }
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    }
  }, [updateUser]);

  useEffect(() => {
    let unsubBookings = () => {};
    let activeUid = null;

    loadDashboardMeta();

    const unsubAuth = onAuthStateChanged(auth, (fbUser) => {
      if (!fbUser || fbUser.isAnonymous) {
        unsubBookings();
        unsubBookings = () => {};
        activeUid = null;
        setLoading(false);
        return;
      }

      if (activeUid === fbUser.uid) return;
      unsubBookings();
      activeUid = fbUser.uid;

      unsubBookings = api.subscribeBookings(
        fbUser.uid,
        (nextBookings) => {
          setBookings(nextBookings);
          setLoading(false);
        },
        (err) => {
          console.error('Error subscribing to bookings:', err);
          setLoading(false);
        }
      );
    });

    const handleUpdate = () => loadDashboardMeta();
    window.addEventListener('focus', handleUpdate);
    window.addEventListener('storage', handleUpdate);
    window.addEventListener('k3_data_updated', handleUpdate);

    return () => {
      unsubAuth();
      unsubBookings();
      window.removeEventListener('focus', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
      window.removeEventListener('k3_data_updated', handleUpdate);
    };
  }, [loadDashboardMeta]);

  // Compute stat counters
  const totalBookings = bookings.length;
  const inTransitCount = bookings.filter((b) =>
    ['Goods Picked Up', 'In Transit', 'Reached Destination'].includes(b.bookingStatus)
  ).length;
  const deliveredCount = bookings.filter((b) => b.bookingStatus === 'Delivered Successfully').length;
  const recentBookings = bookings.slice(0, 5);
  const upcomingDeliveries = bookings.filter((b) =>
    ['Booking Confirmed', 'Truck Assigned', 'Goods Picked Up', 'In Transit'].includes(b.bookingStatus)
  ).slice(0, 3);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Delivered Successfully':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'In Transit':
      case 'Goods Picked Up':
      case 'Reached Destination':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-[#D60000] text-[#D60000] border-[#D60000]';
    }
  };

  return (
    <div className="space-y-8 pb-10 page-enter">
      {/* Welcome Banner */}
      <div className="bg-[#CFE8FF] border border-[#B8DCFF] rounded-3xl p-6 sm:p-8 text-black shadow-soft relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4 sm:gap-5">
            {user?.avatar && !user.avatar.includes('images.unsplash.com') ? (
              <img
                src={user.avatar}
                alt={user?.name}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover ring-4 ring-white/60 shadow-md"
              />
            ) : (
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-black text-[#D60000] font-black text-2xl sm:text-3xl flex items-center justify-center ring-4 ring-white/60 shadow-md uppercase font-['Outfit'] select-none">
                {(user?.name || 'Customer').trim().charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#9A5B08] bg-[#FEE2E2] px-3 py-1 rounded-full border border-[#D60000]/30">
                K3 Transport Shipper Workspace
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold font-['Outfit'] mt-1 text-black">
                Welcome back, {user?.name}!
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                Manage your truck bookings, monitor live GPS transit, and download tax invoices.
              </p>
              {(user?.phone || user?.address?.city || user?.address?.street) && (
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  {user?.phone && (
                    <span className="inline-flex items-center gap-1.5 bg-white/80 px-2.5 py-0.5 rounded-full text-[11px] font-medium text-slate-700 border border-[#B8DCFF]">
                      <Phone className="w-3 h-3 text-[#D60000]" />
                      <span>+91 {user.phone.replace(/\D/g, '')}</span>
                    </span>
                  )}
                  {(user?.address?.city || user?.address?.street) && (
                    <span className="inline-flex items-center gap-1.5 bg-white/80 px-2.5 py-0.5 rounded-full text-[11px] font-medium text-slate-700 border border-[#B8DCFF]">
                      <MapPin className="w-3 h-3 text-[#D60000]" />
                      <span>{user.address.street ? `${user.address.street}, ` : ''}{user.address.city || ''}</span>
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Quick Buttons */}
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/#truck-routes"
              className="btn-shimmer inline-flex items-center gap-2 bg-gradient-to-r from-[#D60000] to-secondary hover:brightness-110 text-white text-xs font-bold px-4 py-3 rounded-xl shadow-md transition-all"
            >
              <Truck className="w-4 h-4 text-white" />
              <span>Truck Routes & Corridors</span>
            </Link>

            <Link
              to="/#for-customers"
              className="btn-shimmer inline-flex items-center gap-2 bg-secondary hover:bg-secondary-hover text-white text-xs font-bold px-4 py-3 rounded-xl shadow-md hover:shadow-orange-glow transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Find Verified Trucks</span>
            </Link>

            <Link
              to="/#trust-verification"
              className="btn-shimmer inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-4 py-3 rounded-xl border border-white/20 transition-all"
            >
              <Navigation className="w-4 h-4 text-secondary" />
              <span>Trust & Verification</span>
            </Link>
          </div>
        </div>

        {/* Decorative background shape */}
        <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-secondary/10 rounded-full blur-2xl" />
      </div>

      {/* Customer Advertise Banners (image only) */}
      <AdvertiseBannerStrip audience="customer" />

      {/* 4 Stat Cards with 3D Tilt */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <TiltCard className="bg-white p-5 rounded-2xl border border-softBlue shadow-soft hover:border-secondary transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase">Total Bookings</span>
            <div className="w-9 h-9 rounded-xl bg-lightBlue text-secondary flex items-center justify-center">
              <CalendarDays className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-darkNavy font-['Outfit'] mt-3">
            {totalBookings}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Lifetime customer orders</p>
        </TiltCard>

        <TiltCard className="bg-white p-5 rounded-2xl border border-softBlue shadow-soft hover:border-secondary transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase">Available Trucks</span>
            <div className="w-9 h-9 rounded-xl bg-lightOrange text-secondary flex items-center justify-center">
              <Truck className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-darkNavy font-['Outfit'] mt-3">
            {trucksCount}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Ready for instant dispatch</p>
        </TiltCard>

        <TiltCard className="bg-white p-5 rounded-2xl border border-softBlue shadow-soft hover:border-secondary transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase">In Transit</span>
            <div className="w-9 h-9 rounded-xl bg-lightBlue text-secondary flex items-center justify-center">
              <Radio className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-secondary font-['Outfit'] mt-3">
            {inTransitCount}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Currently on highway route</p>
        </TiltCard>

        <TiltCard className="bg-white p-5 rounded-2xl border border-softBlue shadow-soft hover:border-secondary transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase">Delivered</span>
            <div className="w-9 h-9 rounded-xl bg-lightOrange text-secondary flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-darkNavy font-['Outfit'] mt-3">
            {deliveredCount}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Safely delivered with POD</p>
        </TiltCard>
      </div>

      {/* Main Grid: Recent Bookings & Upcoming Deliveries */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Recent Bookings Table (Col 8) */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-softBlue shadow-soft overflow-hidden flex flex-col justify-between">
          <div className="p-6 border-b border-softBlue/60 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-darkNavy font-['Outfit']">Recent Bookings</h3>
              <p className="text-xs text-slate-500">Your latest transport dispatches and active orders</p>
            </div>
            <Link
              to="/my-bookings"
              className="text-xs font-bold text-secondary hover:underline flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="flex-1 overflow-x-auto">
            {recentBookings.length === 0 ? (
              <div className="p-10 text-center space-y-3">
                <Truck className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="text-xs text-slate-500">No transport bookings placed yet.</p>
                <Link
                  to="/#for-customers"
                  className="inline-flex items-center gap-2 bg-secondary text-white text-xs font-bold px-4 py-2 rounded-xl"
                >
                  Find & Book Verified Trucks
                </Link>
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-lightBlue text-darkNavy uppercase text-[10px] font-bold tracking-wider">
                  <tr>
                    <th className="py-3 px-5">Booking ID</th>
                    <th className="py-3 px-5">Route & Truck</th>
                    <th className="py-3 px-5">Fare</th>
                    <th className="py-3 px-5">Status</th>
                    <th className="py-3 px-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-softBlue/60 font-medium">
                  {recentBookings.map((b) => (
                    <tr key={b._id} className="hover:bg-lightBlue/30 transition-colors">
                      <td className="py-3.5 px-5">
                        <span className="font-mono font-bold text-primary">{b.bookingId}</span>
                        <span className="block text-[10px] text-slate-400">
                          {new Date(b.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                        </span>
                      </td>
                      <td className="py-3.5 px-5">
                        <p className="font-bold text-darkNavy">{b.pickupLocation} → {b.deliveryLocation}</p>
                        <p className="text-[11px] text-slate-500">{b.truckType}</p>
                      </td>
                      <td className="py-3.5 px-5 font-bold text-darkNavy">
                        ₹{b.totalPrice?.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3.5 px-5">
                        <span
                          className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${getStatusBadge(
                            b.bookingStatus
                          )}`}
                        >
                          {b.bookingStatus}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <button
                          onClick={() => navigate(`/track?id=${b.bookingId}`)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-secondary hover:bg-lightOrange transition-colors"
                          title="Track Vehicle"
                        >
                          <Navigation className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Upcoming Deliveries & Status Overview (Col 4) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Upcoming Deliveries */}
          <div className="bg-white rounded-3xl p-6 border border-softBlue shadow-soft space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-softBlue/60">
              <h3 className="text-sm font-bold text-darkNavy font-['Outfit']">Upcoming Deliveries</h3>
              <Clock className="w-4 h-4 text-secondary" />
            </div>

            {upcomingDeliveries.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No active upcoming deliveries.</p>
            ) : (
              <div className="space-y-3">
                {upcomingDeliveries.map((item) => (
                  <div
                    key={item._id}
                    onClick={() => navigate('/my-bookings')}
                    className="p-3.5 rounded-2xl bg-lightBlue/40 hover:bg-lightOrange/50 cursor-pointer border border-softBlue transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono font-bold text-primary">{item.bookingId}</span>
                      <span className="text-[10px] font-bold text-secondary">{item.truckType}</span>
                    </div>
                    <p className="text-xs font-semibold text-darkNavy mt-1">
                      {item.pickupLocation} → {item.deliveryLocation}
                    </p>
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-softBlue/60 text-[10px] text-slate-500">
                      <span>ETA: {item.estimatedDeliveryTime || 'In Transit'}</span>
                      <span className="font-bold text-secondary">Track →</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Booking Status Overview Card */}
          <div className="bg-gradient-to-br from-slate-900 to-primary rounded-3xl p-6 text-white shadow-soft space-y-4">
            <h3 className="text-sm font-bold text-white font-['Outfit'] flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-secondary" />
              Booking Status Overview
            </h3>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between items-center pb-2 border-b border-white/10">
                <span className="text-slate-300">Pending / Confirmed</span>
                <span className="font-bold text-white">
                  {bookings.filter((b) => ['Pending', 'Booking Confirmed', 'Truck Assigned'].includes(b.bookingStatus)).length}
                </span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-white/10">
                <span className="text-slate-300">In Transit On Route</span>
                <span className="font-bold text-secondary">{inTransitCount}</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-white/10">
                <span className="text-slate-300">Delivered Successfully</span>
                <span className="font-bold text-emerald-400">{deliveredCount}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-300">Total Spent</span>
                <span className="font-bold text-white">
                  ₹{bookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0).toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
