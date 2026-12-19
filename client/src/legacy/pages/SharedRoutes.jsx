import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import confetti from 'canvas-confetti';
import {
  Truck,
  MapPin,
  Calendar,
  Clock,
  Scale,
  Phone,
  MessageCircle,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Search,
  Filter,
  ArrowRight,
  ShieldCheck,
  PlusCircle,
  Edit3,
  Trash2,
  Navigation,
  Loader2,
  DollarSign,
  Package,
  Layers,
  ChevronRight,
  Sparkles,
  Info,
  RotateCcw,
  Check,
  Send,
  UserCheck,
  ArrowUpDown
} from 'lucide-react';
import { MAHARASHTRA_CITIES } from '../utils/constants';

const COMMON_CITIES = [
  'Kolhapur',
  'Sangli',
  'Pune',
  'Mumbai',
  'Satara',
  'Solapur',
  'Nashik',
  'Nagpur',
  'Thane',
  'Chhatrapati Sambhajinagar',
  'Ratnagiri',
  'Ahmedabad',
  'Surat',
  'Bengaluru',
  'Hyderabad'
];

const GOODS_TYPES = [
  'General Freight',
  'Agricultural Produce (Jaggery, Grains, Vegetables)',
  'Industrial Machinery & Foundry Castings',
  'Textiles, Bobbins & Garments',
  'FMCG & Packaged Retail Cartons',
  'Hardware, Pipes & Building Materials',
  'Automotive Spares & Tyres',
  'Household Relocation & Boxes',
];

const TRUCK_TYPES = [
  'Heavy Truck (16-Ton)',
  'Multi-Axle Heavy Truck (25-Ton)',
  'Container Truck (32-Foot)',
  'Medium Truck (10-Ton)',
  'Eicher Pro Medium Hauler (6.5-Ton)',
  'Tata 407 / LCV (3.5-Ton)',
  'Pickup Truck (1.5-Ton)',
  'Trailer Truck (40-Ton)'
];

const SharedRoutes = () => {
  const { user, isAuthenticated } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  // Active Tab: 'find' (Customer Find & Book), 'post' (Driver Post Route), 'my-routes' (Driver Hub), 'my-bookings' (Customer Tracking)
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'find');

  // Search Filters
  const [searchFilters, setSearchFilters] = useState({
    pickupCity: searchParams.get('pickup') || '',
    destinationCity: searchParams.get('delivery') || '',
    date: searchParams.get('date') || '',
    weight: searchParams.get('weight') || '',
  });

  // State
  const [routes, setRoutes] = useState([]);
  const [driverRoutes, setDriverRoutes] = useState([]);
  const [customerBookings, setCustomerBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [successBanner, setSuccessBanner] = useState('');
  const [errorBanner, setErrorBanner] = useState('');

  // Modals
  const [contactModalRoute, setContactModalRoute] = useState(null);
  const [bookModalRoute, setBookModalRoute] = useState(null);
  const [editModalRoute, setEditModalRoute] = useState(null);

  // Part Load Booking Modal Form
  const [bookingForm, setBookingForm] = useState({
    cargoWeight: 2,
    goodsType: 'General Freight',
    goodsDescription: '',
    pickupAddress: '',
    deliveryAddress: '',
    customerName: user?.name || '',
    customerPhone: user?.phone || '',
  });

  // Driver Post Route Form
  const [postForm, setPostForm] = useState({
    pickupCity: 'Kolhapur',
    destinationCity: 'Sangli',
    pickupAddress: '',
    destinationAddress: '',
    viaCities: '',
    travelDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    departureTime: '07:30 AM',
    truckNumber: 'MH-09-CV-4421',
    truckType: 'Heavy Truck (16-Ton)',
    totalCapacity: 16,
    availableCapacity: 10,
    pricePerTon: 750,
    driverName: user?.name || 'Sanjay Patil',
    driverPhone: user?.phone || '+91 98220 54321',
    description: '',
  });

  // Sync user details to forms when user logs in or updates
  useEffect(() => {
    if (user) {
      setBookingForm((prev) => ({
        ...prev,
        customerName: prev.customerName || user.name || '',
        customerPhone: prev.customerPhone || user.phone || '',
        pickupAddress: prev.pickupAddress || (user.address?.street ? `${user.address.street}, ${user.address.city || ''}` : ''),
      }));
      setPostForm((prev) => ({
        ...prev,
        driverName: prev.driverName || user.name || '',
        driverPhone: prev.driverPhone || user.phone || '',
      }));
    }
  }, [user]);

  // Fetch Public Routes
  const fetchRoutes = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (searchFilters.pickupCity.trim()) params.pickupCity = searchFilters.pickupCity.trim();
      if (searchFilters.destinationCity.trim()) params.destinationCity = searchFilters.destinationCity.trim();
      if (searchFilters.date) params.date = searchFilters.date;
      if (searchFilters.weight) params.weight = searchFilters.weight;

      const res = await api.getSharedRoutes(params);
      if (res.success) {
        setRoutes(res.routes || []);
      }
    } catch (err) {
      console.error('Error fetching shared routes:', err);
    } finally {
      setLoading(false);
    }
  }, [searchFilters]);

  // Fetch Driver Posted Routes
  const fetchDriverRoutes = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await api.getMyPostedRoutes();
      if (res.success) {
        setDriverRoutes(res.routes || []);
      }
    } catch (err) {
      console.error('Error fetching driver routes:', err);
    }
  }, [isAuthenticated]);

  // Fetch Customer Part Load Bookings
  const fetchCustomerBookings = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await api.getMyPartLoadBookings();
      if (res.success) {
        setCustomerBookings(res.bookings || []);
      }
    } catch (err) {
      console.error('Error fetching customer part load bookings:', err);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchRoutes();
  }, [fetchRoutes]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchDriverRoutes();
      fetchCustomerBookings();
    }
  }, [isAuthenticated, fetchDriverRoutes, fetchCustomerBookings]);

  // Search Submit
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchRoutes();
  };

  const handleResetSearch = () => {
    setSearchFilters({
      pickupCity: '',
      destinationCity: '',
      date: '',
      weight: '',
    });
    setSearchParams({});
    setTimeout(() => {
      api.getSharedRoutes().then((res) => {
        if (res.success) setRoutes(res.routes || []);
      });
    }, 100);
  };

  // Open Book Modal
  const openBookModal = (route) => {
    if (!isAuthenticated) {
      navigate('/login?redirect=/shared-routes');
      return;
    }
    setBookModalRoute(route);
    setBookingForm((prev) => ({
      ...prev,
      cargoWeight: Math.min(Number(searchFilters.weight) || 2, route.availableCapacity),
      pickupAddress: prev.pickupAddress || `${route.pickupCity} Central Hub`,
      deliveryAddress: prev.deliveryAddress || `${route.destinationCity} Destination Depot`,
    }));
  };

  // Submit Part Load Booking
  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    if (!bookModalRoute) return;

    const requestedWeight = Number(bookingForm.cargoWeight);
    if (!requestedWeight || requestedWeight <= 0) {
      alert('Please enter a valid cargo weight in tons.');
      return;
    }

    if (requestedWeight > bookModalRoute.availableCapacity) {
      alert(`Requested weight (${requestedWeight} Tons) exceeds available capacity (${bookModalRoute.availableCapacity} Tons). Overbooking is prevented.`);
      return;
    }

    setActionLoading(true);
    setErrorBanner('');
    try {
      const payload = {
        cargoWeight: requestedWeight,
        goodsType: bookingForm.goodsType,
        goodsDescription: bookingForm.goodsDescription,
        pickupAddress: bookingForm.pickupAddress,
        deliveryAddress: bookingForm.deliveryAddress,
        customerName: bookingForm.customerName,
        customerPhone: bookingForm.customerPhone,
      };

      const res = await api.bookPartLoad(bookModalRoute._id, payload);
      if (res.success) {
        setBookModalRoute(null);
        setSuccessBanner(`Booking Request #${res.booking.bookingId} sent to Driver ${bookModalRoute.driverName} for acceptance!`);
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
        fetchRoutes();
        fetchCustomerBookings();
        setActiveTab('my-bookings');
      }
    } catch (err) {
      setErrorBanner(err.message || 'Failed to submit booking request.');
    } finally {
      setActionLoading(false);
    }
  };

  // Submit Driver Post Route
  const handlePostRoute = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login?redirect=/shared-routes');
      return;
    }

    if (Number(postForm.availableCapacity) > Number(postForm.totalCapacity)) {
      alert(`Available capacity (${postForm.availableCapacity} Tons) cannot exceed total truck capacity (${postForm.totalCapacity} Tons).`);
      return;
    }

    setActionLoading(true);
    setErrorBanner('');
    try {
      const payload = {
        ...postForm,
        totalCapacity: Number(postForm.totalCapacity),
        availableCapacity: Number(postForm.availableCapacity),
        pricePerTon: Number(postForm.pricePerTon),
      };

      const res = await api.postSharedRoute(payload);
      if (res.success) {
        setSuccessBanner('Truck route posted successfully! Shippers can now search and book part load space.');
        confetti({
          particleCount: 90,
          spread: 80,
          origin: { y: 0.6 },
        });
        fetchRoutes();
        fetchDriverRoutes();
        setActiveTab('my-routes');
      }
    } catch (err) {
      setErrorBanner(err.message || 'Error posting truck route.');
    } finally {
      setActionLoading(false);
    }
  };

  // Driver Edit Route Save
  const handleUpdateRoute = async (e) => {
    e.preventDefault();
    if (!editModalRoute) return;

    setActionLoading(true);
    try {
      const res = await api.updateSharedRoute(editModalRoute._id, {
        pickupCity: editModalRoute.pickupCity,
        destinationCity: editModalRoute.destinationCity,
        travelDate: editModalRoute.travelDate,
        departureTime: editModalRoute.departureTime,
        truckNumber: editModalRoute.truckNumber,
        truckType: editModalRoute.truckType,
        totalCapacity: Number(editModalRoute.totalCapacity),
        availableCapacity: Number(editModalRoute.availableCapacity),
        pricePerTon: Number(editModalRoute.pricePerTon),
        driverPhone: editModalRoute.driverPhone,
        description: editModalRoute.description,
      });

      if (res.success) {
        setEditModalRoute(null);
        setSuccessBanner('Route details updated successfully.');
        fetchRoutes();
        fetchDriverRoutes();
      }
    } catch (err) {
      alert(err.message || 'Failed to update route.');
    } finally {
      setActionLoading(false);
    }
  };

  // Driver Delete Route
  const handleDeleteRoute = async (routeId) => {
    if (!window.confirm('Are you sure you want to remove this route post? Shippers will no longer see it.')) {
      return;
    }

    try {
      const res = await api.deleteSharedRoute(routeId);
      if (res.success) {
        setSuccessBanner('Route post removed successfully.');
        fetchRoutes();
        fetchDriverRoutes();
      }
    } catch (err) {
      alert(err.message || 'Failed to delete route.');
    }
  };

  // Driver Update Booking Status (Accept, Reject, In Transit, Delivered)
  const handleDriverBookingAction = async (bookingId, action, reason = '') => {
    setActionLoading(true);
    try {
      const res = await api.updatePartLoadStatus(bookingId, { action, reason });
      if (res.success) {
        setSuccessBanner(res.message || 'Booking updated successfully.');
        fetchDriverRoutes();
        fetchRoutes();
        fetchCustomerBookings();
      }
    } catch (err) {
      alert(err.message || 'Failed to update booking status.');
    } finally {
      setActionLoading(false);
    }
  };

  // Customer Cancel Booking
  const handleCustomerCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this part load booking?')) {
      return;
    }

    try {
      const res = await api.cancelPartLoadBooking(bookingId);
      if (res.success) {
        setSuccessBanner('Part load booking cancelled.');
        fetchCustomerBookings();
        fetchRoutes();
      }
    } catch (err) {
      alert(err.message || 'Failed to cancel booking.');
    }
  };

  // Status Badge Helper
  const renderStatusBadge = (status) => {
    switch (status) {
      case 'Accepted':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            Accepted / Confirmed
          </span>
        );
      case 'Pending':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#D60000] text-[#D60000] border border-[#D60000]">
            <Clock className="w-3.5 h-3.5 text-[#D60000]" />
            Pending Driver Acceptance
          </span>
        );
      case 'In Transit':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-300 animate-pulse">
            <Navigation className="w-3.5 h-3.5 text-blue-600" />
            In Transit
          </span>
        );
      case 'Delivered':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-800 border border-purple-300">
            <Check className="w-3.5 h-3.5 text-purple-600" />
            Delivered
          </span>
        );
      case 'Rejected':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-300">
            <XCircle className="w-3.5 h-3.5 text-rose-600" />
            Rejected
          </span>
        );
      case 'Cancelled':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-300">
            <XCircle className="w-3.5 h-3.5 text-slate-500" />
            Cancelled
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen bg-lightBlue pb-20 font-['Outfit',sans-serif]">
      {/* Hero Header */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary via-[#132A4A] to-darkNavy text-white py-14 px-4 sm:px-6 lg:px-8 border-b border-softBlue/30">
        <div className="absolute inset-0 bg-[radial-gradient(#D60000_1px,transparent_1px)] [background-size:24px_24px] opacity-10"></div>
        <div className="relative max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-lightOrange text-secondary text-xs font-extrabold uppercase tracking-wider border border-softBlue/60">
                <Sparkles className="w-3.5 h-3.5" />
                <span>K3 Transport Route Share & Part Load</span>
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
                Share Truck Route & <span className="text-secondary">Part Load Booking</span>
              </h1>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                Fill empty truck space on scheduled journeys. Truck drivers post their upcoming routes; businesses and customers book part load space at economical per-ton freight rates.
              </p>
            </div>

            {/* Quick Action Badges */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 w-full lg:w-auto">
              <div className="bg-white/10 backdrop-blur-md border border-softBlue/40 rounded-2xl p-4 text-center">
                <p className="text-2xl font-black text-secondary">Up to 40%</p>
                <p className="text-xs text-slate-200 font-medium mt-0.5">Lower Freight Cost</p>
              </div>
              <div className="bg-white/10 backdrop-blur-md border border-softBlue/40 rounded-2xl p-4 text-center">
                <p className="text-2xl font-black text-white">0% Empty</p>
                <p className="text-xs text-slate-200 font-medium mt-0.5">Return Truck Space</p>
              </div>
              <div className="bg-white/10 backdrop-blur-md border border-softBlue/40 rounded-2xl p-4 text-center col-span-2 sm:col-span-1">
                <p className="text-2xl font-black text-emerald-400">100%</p>
                <p className="text-xs text-slate-200 font-medium mt-0.5">Verified Drivers</p>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="mt-8 flex flex-wrap gap-2 pt-4 border-t border-white/10">
            <button
              onClick={() => setActiveTab('find')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shadow-sm ${
                activeTab === 'find'
                  ? 'bg-secondary text-white ring-2 ring-secondary/50'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <Search className="w-4 h-4" />
              <span>Find Trucks on My Route</span>
            </button>

            <button
              onClick={() => setActiveTab('post')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shadow-sm ${
                activeTab === 'post'
                  ? 'bg-secondary text-white ring-2 ring-secondary/50'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <PlusCircle className="w-4 h-4" />
              <span>Driver – Post a Route</span>
            </button>

            {isAuthenticated && (
              <>
                <button
                  onClick={() => setActiveTab('my-routes')}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shadow-sm ${
                    activeTab === 'my-routes'
                      ? 'bg-secondary text-white ring-2 ring-secondary/50'
                      : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  <Layers className="w-4 h-4" />
                  <span>My Posted Routes ({driverRoutes.length})</span>
                </button>

                <button
                  onClick={() => setActiveTab('my-bookings')}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shadow-sm ${
                    activeTab === 'my-bookings'
                      ? 'bg-secondary text-white ring-2 ring-secondary/50'
                      : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  <Package className="w-4 h-4" />
                  <span>My Part Load Bookings ({customerBookings.length})</span>
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {/* Success / Error Alerts */}
        {successBanner && (
          <div className="mb-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center justify-between shadow-sm animate-in fade-in duration-200">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <p className="text-sm font-semibold">{successBanner}</p>
            </div>
            <button
              onClick={() => setSuccessBanner('')}
              className="text-emerald-700 hover:text-emerald-900 font-bold text-sm"
            >
              ✕
            </button>
          </div>
        )}

        {errorBanner && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 flex items-center justify-between shadow-sm animate-in fade-in duration-200">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
              <p className="text-sm font-semibold">{errorBanner}</p>
            </div>
            <button
              onClick={() => setErrorBanner('')}
              className="text-rose-700 hover:text-rose-900 font-bold text-sm"
            >
              ✕
            </button>
          </div>
        )}

        {/* TAB 1: FIND TRUCKS ON MY ROUTE */}
        {activeTab === 'find' && (
          <div className="space-y-8">
            {/* Search Filter Box */}
            <div className="bg-white rounded-3xl p-6 shadow-soft border border-softBlue">
              <div className="flex items-center justify-between pb-4 border-b border-softBlue/60 mb-5">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-lightOrange border border-softBlue/60 flex items-center justify-center text-secondary">
                    <Filter className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-extrabold text-darkNavy">Find Trucks on My Route</h2>
                    <p className="text-xs text-slate-500">Search matching trucks with available capacity along your journey</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleResetSearch}
                  className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-secondary transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Filters</span>
                </button>
              </div>

              <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {/* Pickup City */}
                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold text-slate-700 uppercase tracking-wider flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-secondary" />
                    <span>Pickup City</span>
                  </label>
                  <input
                    type="text"
                    list="pickup-cities-list"
                    placeholder="e.g. Kolhapur"
                    value={searchFilters.pickupCity}
                    onChange={(e) => setSearchFilters({ ...searchFilters, pickupCity: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-softBlue focus:outline-none focus:ring-2 focus:ring-secondary/50 focus:border-secondary text-xs sm:text-sm font-semibold text-darkNavy bg-lightBlue/30"
                  />
                  <datalist id="pickup-cities-list">
                    {COMMON_CITIES.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </div>

                {/* Destination City */}
                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold text-slate-700 uppercase tracking-wider flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-secondary" />
                    <span>Destination City</span>
                  </label>
                  <input
                    type="text"
                    list="dest-cities-list"
                    placeholder="e.g. Sangli"
                    value={searchFilters.destinationCity}
                    onChange={(e) => setSearchFilters({ ...searchFilters, destinationCity: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-softBlue focus:outline-none focus:ring-2 focus:ring-secondary/50 focus:border-secondary text-xs sm:text-sm font-semibold text-darkNavy bg-lightBlue/30"
                  />
                  <datalist id="dest-cities-list">
                    {COMMON_CITIES.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </div>

                {/* Travel Date */}
                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold text-slate-700 uppercase tracking-wider flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    <span>Travel Date</span>
                  </label>
                  <input
                    type="date"
                    value={searchFilters.date}
                    onChange={(e) => setSearchFilters({ ...searchFilters, date: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-softBlue focus:outline-none focus:ring-2 focus:ring-secondary/50 focus:border-secondary text-xs sm:text-sm font-semibold text-darkNavy bg-lightBlue/30"
                  />
                </div>

                {/* Required Cargo Weight (Tons) */}
                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold text-slate-700 uppercase tracking-wider flex items-center gap-1">
                    <Scale className="w-3.5 h-3.5 text-slate-500" />
                    <span>Cargo Weight (Tons)</span>
                  </label>
                  <input
                    type="number"
                    min="0.1"
                    step="0.5"
                    placeholder="e.g. 10 Tons"
                    value={searchFilters.weight}
                    onChange={(e) => setSearchFilters({ ...searchFilters, weight: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-softBlue focus:outline-none focus:ring-2 focus:ring-secondary/50 focus:border-secondary text-xs sm:text-sm font-semibold text-darkNavy bg-lightBlue/30"
                  />
                </div>

                {/* Search Button */}
                <div className="flex items-end">
                  <button
                    type="submit"
                    className="w-full bg-secondary hover:bg-secondary-hover text-white font-bold py-2.5 px-4 rounded-xl text-xs sm:text-sm shadow-md hover:shadow-orange-glow transition-all flex items-center justify-center gap-2"
                  >
                    <Search className="w-4 h-4 text-white" />
                    <span>Search Trucks</span>
                  </button>
                </div>
              </form>

              {/* Quick Route Shortcuts */}
              <div className="mt-4 pt-3 border-t border-softBlue/60 flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Popular Route Shares:
                </span>
                {[
                  { p: 'Kolhapur', d: 'Sangli', label: 'Kolhapur ➔ Sangli' },
                  { p: 'Pune', d: 'Mumbai', label: 'Pune ➔ Mumbai' },
                  { p: 'Nashik', d: 'Thane', label: 'Nashik ➔ Thane' },
                  { p: 'Kolhapur', d: 'Pune', label: 'Kolhapur ➔ Pune' },
                  { p: 'Nagpur', d: 'Chhatrapati Sambhajinagar', label: 'Nagpur ➔ Sambhajinagar' },
                ].map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setSearchFilters((prev) => ({
                        ...prev,
                        pickupCity: item.p,
                        destinationCity: item.d,
                      }));
                      setTimeout(() => {
                        api.getSharedRoutes({ pickupCity: item.p, destinationCity: item.d }).then((res) => {
                          if (res.success) setRoutes(res.routes || []);
                        });
                      }, 50);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-lightBlue hover:bg-lightOrange hover:text-secondary border border-softBlue/60 text-[11px] font-semibold text-darkNavy transition-colors"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Results Header */}
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-black text-darkNavy flex items-center gap-2">
                  <span>Available Route Shares</span>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-secondary-light text-secondary">
                    {routes.length} Trucks Found
                  </span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Only trucks with sufficient available capacity and verified drivers are shown.
                </p>
              </div>
            </div>

            {/* Trucks Grid */}
            {loading ? (
              <div className="py-20 flex flex-col items-center justify-center text-slate-400">
                <Loader2 className="w-8 h-8 animate-spin text-secondary mb-2" />
                <p className="text-xs font-bold uppercase tracking-wider">Scanning Active Highway Corridors...</p>
              </div>
            ) : routes.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-softBlue">
                <Truck className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h4 className="text-base font-bold text-darkNavy">No Matching Shared Trucks on this Route</h4>
                <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 mb-5">
                  No driver has posted a matching journey with the requested capacity yet. You can post a custom journey or reset search filters.
                </p>
                <div className="flex items-center justify-center gap-3">
                  <button
                    onClick={handleResetSearch}
                    className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-darkNavy"
                  >
                    View All Available Routes
                  </button>
                  <button
                    onClick={() => setActiveTab('post')}
                    className="px-4 py-2 rounded-xl bg-secondary hover:bg-secondary-hover text-white text-xs font-bold"
                  >
                    Post this Route as Driver
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {routes.map((route) => {
                  const capacityPercent = Math.round(
                    ((route.totalCapacity - route.availableCapacity) / route.totalCapacity) * 100
                  );
                  const isLowCapacity = route.availableCapacity <= 2 && route.availableCapacity > 0;
                  const isFull = route.availableCapacity === 0 || route.status === 'Full';

                  return (
                    <div
                      key={route._id}
                      className="bg-white rounded-3xl overflow-hidden border border-softBlue/80 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col group"
                    >
                      {/* Top Header Card */}
                      <div className="relative p-5 pb-4 bg-gradient-to-r from-slate-900 to-primary text-white">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-white/10 text-secondary border border-white/10 uppercase tracking-wider">
                            {route.truckType}
                          </span>
                          <span className="text-xs font-mono font-bold tracking-wider px-2 py-0.5 rounded bg-black/40 text-[#D60000] border border-[#D60000]/30">
                            {route.truckNumber}
                          </span>
                        </div>

                        {/* Origin -> Destination Banner */}
                        <div className="mt-4 flex items-center justify-between">
                          <div>
                            <p className="text-[10px] uppercase font-bold text-slate-400">Origin</p>
                            <p className="text-base font-extrabold text-white flex items-center gap-1">
                              <MapPin className="w-4 h-4 text-secondary shrink-0" />
                              <span>{route.pickupCity}</span>
                            </p>
                          </div>

                          <div className="flex flex-col items-center px-2">
                            <span className="text-[10px] text-slate-300 font-semibold mb-1">
                              {route.estimatedDuration || 'Direct'}
                            </span>
                            <div className="flex items-center text-secondary">
                              <span className="w-8 h-0.5 bg-secondary/50"></span>
                              <Truck className="w-4 h-4 mx-1 animate-pulse" />
                              <span className="w-8 h-0.5 bg-secondary/50"></span>
                            </div>
                            {route.viaCities && route.viaCities.length > 0 && (
                              <span className="text-[9px] text-slate-400 mt-1">
                                via {route.viaCities.join(', ')}
                              </span>
                            )}
                          </div>

                          <div className="text-right">
                            <p className="text-[10px] uppercase font-bold text-slate-400">Destination</p>
                            <p className="text-base font-extrabold text-white flex items-center justify-end gap-1">
                              <span>{route.destinationCity}</span>
                              <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Card Body */}
                      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                        {/* Journey Schedule & Pricing */}
                        <div className="grid grid-cols-2 gap-3 py-2 px-3 rounded-2xl bg-lightBlue/50 border border-softBlue text-xs">
                          <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase">Departure Time</p>
                            <p className="font-extrabold text-darkNavy flex items-center gap-1 mt-0.5">
                              <Clock className="w-3.5 h-3.5 text-secondary" />
                              <span>{route.departureTime}</span>
                            </p>
                            <p className="text-[10px] text-slate-500">{route.travelDate}</p>
                          </div>

                          <div className="text-right">
                            <p className="text-[10px] font-bold text-slate-400 uppercase">Part Load Tariff</p>
                            <p className="text-base font-black text-secondary">
                              ₹{route.pricePerTon.toLocaleString()} <span className="text-[10px] font-normal text-slate-500">/ Ton</span>
                            </p>
                            <p className="text-[10px] text-emerald-600 font-bold">Inclusive GST</p>
                          </div>
                        </div>

                        {/* Capacity Meter */}
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-slate-600 flex items-center gap-1">
                              <Scale className="w-3.5 h-3.5 text-secondary" />
                              <span>Available Space:</span>
                            </span>
                            <span className="font-extrabold text-darkNavy">
                              <span className={`text-sm ${isFull ? 'text-red-500' : 'text-emerald-600'}`}>
                                {route.availableCapacity} Tons
                              </span>{' '}
                              <span className="text-slate-400 font-normal">/ {route.totalCapacity} Tons Total</span>
                            </span>
                          </div>

                          {/* Progress bar */}
                          <div className="w-full bg-softBlue/40 rounded-full h-2.5 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                isFull
                                  ? 'bg-red-500'
                                  : isLowCapacity
                                  ? 'bg-[#D60000]'
                                  : 'bg-gradient-to-r from-softBlue via-secondary to-secondary'
                              }`}
                              style={{ width: `${Math.min(100, Math.max(5, 100 - capacityPercent))}%` }}
                            ></div>
                          </div>

                          <div className="flex items-center justify-between text-[10px] text-slate-400 font-medium">
                            <span>{capacityPercent}% Booked</span>
                            {isLowCapacity && !isFull && (
                              <span className="text-[#D60000] font-bold">Fast Filling - Only {route.availableCapacity}T left!</span>
                            )}
                            {isFull && <span className="text-red-600 font-bold">Full Capacity</span>}
                          </div>
                        </div>

                        {/* Driver Info Strip */}
                        <div className="pt-3 border-t border-softBlue/60 flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-softBlue to-lightBlue text-secondary font-black text-sm flex items-center justify-center ring-2 ring-secondary/30 uppercase">
                              {(route.driverName || 'D').charAt(0)}
                            </div>
                            <div>
                              <p className="text-xs font-bold text-darkNavy flex items-center gap-1">
                                <span>{route.driverName}</span>
                                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                              </p>
                              <p className="text-[10px] text-slate-400 font-medium">
                                ★ {route.driverRating || 4.8} ({route.driverExperience || 'Verified Driver'})
                              </p>
                            </div>
                          </div>

                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
                            GPS Live
                          </span>
                        </div>

                        {/* Action Buttons */}
                        <div className="grid grid-cols-2 gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => setContactModalRoute(route)}
                            className="w-full py-2.5 px-3 rounded-xl border border-softBlue hover:border-secondary text-darkNavy hover:bg-lightBlue text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                          >
                            <Phone className="w-3.5 h-3.5 text-secondary" />
                            <span>Contact Driver</span>
                          </button>

                          <button
                            type="button"
                            disabled={isFull}
                            onClick={() => openBookModal(route)}
                            className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-sm ${
                              isFull
                                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                : 'bg-secondary hover:bg-secondary-hover text-white shadow-secondary/20'
                            }`}
                          >
                            <Package className="w-3.5 h-3.5" />
                            <span>{isFull ? 'Route Full' : 'Book Part Load'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: DRIVER - POST A ROUTE */}
        {activeTab === 'post' && (
          <div className="max-w-3xl mx-auto bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-softBlue">
            <div className="border-b border-slate-100 pb-5 mb-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary-light text-secondary text-xs font-bold mb-2">
                <Truck className="w-3.5 h-3.5" />
                <span>Driver Fleet Hub</span>
              </div>
              <h2 className="text-2xl font-black text-darkNavy">Post Upcoming Truck Route</h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Have empty capacity on your truck or returning empty? Post your journey to receive direct part load cargo bookings from verified consignors.
              </p>
            </div>

            <form onSubmit={handlePostRoute} className="space-y-6">
              {/* Route Origin & Destination */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold text-slate-700 uppercase tracking-wider flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-secondary" />
                    <span>Pickup City *</span>
                  </label>
                  <input
                    type="text"
                    list="pickup-cities-driver"
                    required
                    placeholder="e.g. Kolhapur"
                    value={postForm.pickupCity}
                    onChange={(e) => setPostForm({ ...postForm, pickupCity: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-softBlue focus:outline-none focus:ring-2 focus:ring-secondary/50 focus:border-secondary text-sm font-semibold"
                  />
                  <datalist id="pickup-cities-driver">
                    {MAHARASHTRA_CITIES.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold text-slate-700 uppercase tracking-wider flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-primary" />
                    <span>Destination City *</span>
                  </label>
                  <input
                    type="text"
                    list="dest-cities-driver"
                    required
                    placeholder="e.g. Sangli"
                    value={postForm.destinationCity}
                    onChange={(e) => setPostForm({ ...postForm, destinationCity: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-softBlue focus:outline-none focus:ring-2 focus:ring-secondary/50 focus:border-secondary text-sm font-semibold"
                  />
                  <datalist id="dest-cities-driver">
                    {MAHARASHTRA_CITIES.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </div>
              </div>

              {/* Via Cities & Addresses */}
              <div className="space-y-1.5">
                <label className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">
                  Intermediate Stops / Via Cities (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Jaysingpur, Karad (comma separated)"
                  value={postForm.viaCities}
                  onChange={(e) => setPostForm({ ...postForm, viaCities: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-softBlue focus:outline-none focus:ring-2 focus:ring-secondary/50 focus:border-secondary text-sm"
                />
              </div>

              {/* Schedule: Date & Departure Time */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold text-slate-700 uppercase tracking-wider flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    <span>Travel Date *</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={postForm.travelDate}
                    onChange={(e) => setPostForm({ ...postForm, travelDate: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-softBlue focus:outline-none focus:ring-2 focus:ring-secondary/50 focus:border-secondary text-sm font-semibold"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold text-slate-700 uppercase tracking-wider flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-secondary" />
                    <span>Departure Time *</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 07:30 AM"
                    value={postForm.departureTime}
                    onChange={(e) => setPostForm({ ...postForm, departureTime: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-softBlue focus:outline-none focus:ring-2 focus:ring-secondary/50 focus:border-secondary text-sm font-semibold"
                  />
                </div>
              </div>

              {/* Truck Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">
                    Truck Registration Number *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. MH-09-CV-4421"
                    value={postForm.truckNumber}
                    onChange={(e) => setPostForm({ ...postForm, truckNumber: e.target.value.toUpperCase() })}
                    className="w-full px-4 py-2.5 rounded-xl border border-softBlue focus:outline-none focus:ring-2 focus:ring-secondary/50 focus:border-secondary text-sm font-mono font-bold uppercase"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">
                    Truck Type *
                  </label>
                  <select
                    value={postForm.truckType}
                    onChange={(e) => setPostForm({ ...postForm, truckType: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-softBlue focus:outline-none focus:ring-2 focus:ring-secondary/50 focus:border-secondary text-sm font-semibold bg-white"
                  >
                    {TRUCK_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Capacities: Total vs Available */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-2xl bg-orange-50/40 border border-[#D60000]">
                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold text-darkNavy uppercase tracking-wider">
                    Total Capacity (Tons) *
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    required
                    placeholder="16"
                    value={postForm.totalCapacity}
                    onChange={(e) => setPostForm({ ...postForm, totalCapacity: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-softBlue focus:outline-none focus:ring-2 focus:ring-secondary text-sm font-bold bg-white"
                  />
                  <p className="text-[10px] text-slate-500">e.g. 16-ton truck</p>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold text-secondary uppercase tracking-wider">
                    Available Capacity (Tons) *
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max={postForm.totalCapacity}
                    required
                    placeholder="10"
                    value={postForm.availableCapacity}
                    onChange={(e) => setPostForm({ ...postForm, availableCapacity: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-secondary focus:outline-none focus:ring-2 focus:ring-secondary text-sm font-bold bg-white text-secondary"
                  />
                  <p className="text-[10px] text-slate-500">e.g. 10 tons available</p>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">
                    Freight Rate / Ton (₹) *
                  </label>
                  <input
                    type="number"
                    min="100"
                    required
                    placeholder="750"
                    value={postForm.pricePerTon}
                    onChange={(e) => setPostForm({ ...postForm, pricePerTon: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-softBlue focus:outline-none focus:ring-2 focus:ring-secondary text-sm font-bold bg-white"
                  />
                  <p className="text-[10px] text-slate-500">Rate per metric ton</p>
                </div>
              </div>

              {/* Driver Contact Information */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold text-slate-700 uppercase tracking-wider flex items-center gap-1">
                    <UserCheck className="w-3.5 h-3.5 text-slate-500" />
                    <span>Driver / Transporter Name *</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sanjay Patil"
                    value={postForm.driverName}
                    onChange={(e) => setPostForm({ ...postForm, driverName: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-softBlue focus:outline-none focus:ring-2 focus:ring-secondary/50 focus:border-secondary text-sm font-semibold"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold text-slate-700 uppercase tracking-wider flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-secondary" />
                    <span>Driver Contact Mobile *</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. +91 98220 54321"
                    value={postForm.driverPhone}
                    onChange={(e) => setPostForm({ ...postForm, driverPhone: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-softBlue focus:outline-none focus:ring-2 focus:ring-secondary/50 focus:border-secondary text-sm font-semibold"
                  />
                </div>
              </div>

              {/* Route Notes */}
              <div className="space-y-1.5">
                <label className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">
                  Trip Description & Cargo Restrictions (Optional)
                </label>
                <textarea
                  rows="2"
                  placeholder="e.g. Waterproof tarpaulin protected. Suitable for agro commodities, hardware boxes, and machinery. Loading available in Shiroli MIDC."
                  value={postForm.description}
                  onChange={(e) => setPostForm({ ...postForm, description: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-softBlue focus:outline-none focus:ring-2 focus:ring-secondary/50 focus:border-secondary text-sm"
                />
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="w-full bg-secondary hover:bg-secondary-hover text-white font-bold py-3 px-6 rounded-xl text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
                >
                  {actionLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <PlusCircle className="w-4 h-4" />
                  )}
                  <span>Post Truck Route Now</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 3: MY POSTED ROUTES (DRIVER HUB) */}
        {activeTab === 'my-routes' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-black text-darkNavy">My Posted Routes</h3>
                <p className="text-xs text-slate-500">
                  Manage your trips, update available capacities, and accept incoming part load booking requests.
                </p>
              </div>

              <button
                onClick={() => setActiveTab('post')}
                className="inline-flex items-center gap-2 bg-secondary hover:bg-secondary-hover text-white text-xs font-bold px-4 py-2 rounded-xl shadow-sm transition-all"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Post New Route</span>
              </button>
            </div>

            {driverRoutes.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-softBlue">
                <Truck className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h4 className="text-base font-bold text-darkNavy">You Have Not Posted Any Routes Yet</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-5">
                  Post your truck journey from Kolhapur, Sangli, Pune, or other cities to get part-load cargo bookings.
                </p>
                <button
                  onClick={() => setActiveTab('post')}
                  className="px-5 py-2.5 rounded-xl bg-secondary hover:bg-secondary-hover text-white text-xs font-bold"
                >
                  Post First Route
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {driverRoutes.map((route) => (
                  <div
                    key={route._id}
                    className="bg-white rounded-3xl overflow-hidden border border-softBlue shadow-sm"
                  >
                    {/* Header Strip */}
                    <div className="p-5 bg-gradient-to-r from-slate-900 via-primary to-slate-900 text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-3">
                          <span className="text-lg font-black text-white">
                            {route.pickupCity} ➔ {route.destinationCity}
                          </span>
                          <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-black/40 text-[#D60000] border border-[#D60000]/30">
                            {route.truckNumber}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                              route.status === 'Active'
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                : 'bg-[#D60000]/20 text-[#D60000] border border-[#D60000]/30'
                            }`}
                          >
                            {route.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 flex items-center gap-3">
                          <span>
                            Date: <strong>{route.travelDate}</strong>
                          </span>
                          <span>•</span>
                          <span>
                            Departure: <strong>{route.departureTime}</strong>
                          </span>
                          <span>•</span>
                          <span>
                            Rate: <strong>₹{route.pricePerTon}/Ton</strong>
                          </span>
                        </p>
                      </div>

                      {/* Right actions */}
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setEditModalRoute({ ...route })}
                          className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit Route</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteRoute(route._id)}
                          className="px-3 py-1.5 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-300 text-xs font-bold flex items-center gap-1.5 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>

                    {/* Capacity Summary Bar */}
                    <div className="px-6 py-3 bg-slate-50 border-b border-slate-100 flex flex-wrap items-center justify-between text-xs">
                      <div className="flex items-center gap-4">
                        <span className="text-slate-500">
                          Total Truck Space:{' '}
                          <strong className="text-darkNavy font-extrabold">{route.totalCapacity} Tons</strong>
                        </span>
                        <span className="text-slate-500">
                          Remaining Available:{' '}
                          <strong className="text-secondary font-extrabold">{route.availableCapacity} Tons</strong>
                        </span>
                        <span className="text-slate-500">
                          Booked Cargo Space:{' '}
                          <strong className="text-darkNavy font-extrabold">
                            {Math.round((route.totalCapacity - route.availableCapacity) * 10) / 10} Tons
                          </strong>
                        </span>
                      </div>

                      <div className="text-[11px] font-bold text-slate-500">
                        {route.bookings?.length || 0} Booking Request(s) Received (
                        <span className="text-secondary">{route.pendingBookingsCount || 0} Pending</span>)
                      </div>
                    </div>

                    {/* Received Booking Requests for this route */}
                    <div className="p-6">
                      <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider mb-3">
                        Incoming Part Load Booking Requests
                      </h4>

                      {!route.bookings || route.bookings.length === 0 ? (
                        <p className="text-xs text-slate-400 italic py-3">
                          No booking requests received for this route yet. When a customer books part load, it will appear here for your acceptance.
                        </p>
                      ) : (
                        <div className="space-y-3">
                          {route.bookings.map((booking) => (
                            <div
                              key={booking._id}
                              className="p-4 rounded-2xl bg-white border border-softBlue hover:border-slate-300 transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-sm"
                            >
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-mono font-bold text-secondary">
                                    #{booking.bookingId}
                                  </span>
                                  {renderStatusBadge(booking.bookingStatus)}
                                </div>

                                <p className="text-sm font-extrabold text-darkNavy">
                                  {booking.customerName}{' '}
                                  <span className="text-xs font-normal text-slate-500">
                                    ({booking.customerPhone})
                                  </span>
                                </p>

                                <p className="text-xs text-slate-600">
                                  Requested:{' '}
                                  <strong className="text-secondary">{booking.cargoWeight} Tons</strong> of{' '}
                                  <strong>{booking.goodsType}</strong> • Total Fare:{' '}
                                  <strong className="text-emerald-700">₹{booking.totalFare}</strong>
                                </p>

                                <p className="text-[11px] text-slate-400">
                                  Pickup: {booking.pickupAddress} ➔ Drop: {booking.deliveryAddress}
                                </p>
                              </div>

                              {/* Driver Action Buttons */}
                              <div className="flex flex-wrap items-center gap-2">
                                {booking.bookingStatus === 'Pending' && (
                                  <>
                                    <button
                                      type="button"
                                      disabled={actionLoading}
                                      onClick={() => handleDriverBookingAction(booking.bookingId, 'accept')}
                                      className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors shadow-sm flex items-center gap-1"
                                    >
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                      <span>Accept ({booking.cargoWeight}T)</span>
                                    </button>

                                    <button
                                      type="button"
                                      disabled={actionLoading}
                                      onClick={() => {
                                        const reason = prompt('Reason for declining (optional):');
                                        handleDriverBookingAction(booking.bookingId, 'reject', reason);
                                      }}
                                      className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition-colors border border-rose-200"
                                    >
                                      <span>Reject</span>
                                    </button>
                                  </>
                                )}

                                {booking.bookingStatus === 'Accepted' && (
                                  <button
                                    type="button"
                                    disabled={actionLoading}
                                    onClick={() => handleDriverBookingAction(booking.bookingId, 'in_transit')}
                                    className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors shadow-sm flex items-center gap-1"
                                  >
                                    <Navigation className="w-3.5 h-3.5" />
                                    <span>Start Trip (In Transit)</span>
                                  </button>
                                )}

                                {booking.bookingStatus === 'In Transit' && (
                                  <button
                                    type="button"
                                    disabled={actionLoading}
                                    onClick={() => handleDriverBookingAction(booking.bookingId, 'delivered')}
                                    className="px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition-colors shadow-sm flex items-center gap-1"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                    <span>Mark Cargo Delivered</span>
                                  </button>
                                )}

                                <a
                                  href={`tel:${booking.customerPhone}`}
                                  className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-darkNavy text-xs font-bold flex items-center"
                                  title="Call Customer"
                                >
                                  <Phone className="w-3.5 h-3.5 text-slate-600" />
                                </a>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: MY PART LOAD BOOKINGS (CUSTOMER TRACKING) */}
        {activeTab === 'my-bookings' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-black text-darkNavy">My Part Load Bookings</h3>
                <p className="text-xs text-slate-500">
                  Track all your requested route-share consignments, driver status, and delivery milestones.
                </p>
              </div>

              <button
                onClick={() => setActiveTab('find')}
                className="inline-flex items-center gap-2 bg-secondary hover:bg-secondary-hover text-white text-xs font-bold px-4 py-2 rounded-xl shadow-sm transition-all"
              >
                <Search className="w-4 h-4" />
                <span>Find More Trucks</span>
              </button>
            </div>

            {customerBookings.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-softBlue">
                <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h4 className="text-base font-bold text-darkNavy">No Part Load Bookings Found</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-5">
                  Book economical part load space on trucks traveling along your corridor.
                </p>
                <button
                  onClick={() => setActiveTab('find')}
                  className="px-5 py-2.5 rounded-xl bg-secondary hover:bg-secondary-hover text-white text-xs font-bold"
                >
                  Find Available Trucks
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {customerBookings.map((b) => (
                  <div
                    key={b._id}
                    className="bg-white rounded-3xl p-6 border border-softBlue shadow-sm flex flex-col justify-between space-y-4 hover:shadow-md transition-shadow"
                  >
                    <div>
                      {/* Booking Header */}
                      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                        <div>
                          <span className="text-xs font-mono font-bold text-secondary">
                            #{b.bookingId}
                          </span>
                          <p className="text-xs text-slate-400">{b.travelDate}</p>
                        </div>
                        {renderStatusBadge(b.bookingStatus)}
                      </div>

                      {/* Corridor route */}
                      <div className="mt-4 flex items-center justify-between">
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase">From</p>
                          <p className="text-sm font-extrabold text-darkNavy">{b.pickupCity}</p>
                        </div>
                        <div className="flex items-center text-secondary px-2">
                          <span className="w-6 h-0.5 bg-secondary/50"></span>
                          <Truck className="w-4 h-4 mx-1" />
                          <span className="w-6 h-0.5 bg-secondary/50"></span>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] font-bold text-slate-400 uppercase">To</p>
                          <p className="text-sm font-extrabold text-darkNavy">{b.destinationCity}</p>
                        </div>
                      </div>

                      {/* Cargo Details */}
                      <div className="mt-4 p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 font-medium">Booked Cargo Weight:</span>
                          <strong className="text-secondary font-black text-sm">{b.cargoWeight} Tons</strong>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 font-medium">Goods Type:</span>
                          <strong className="text-darkNavy font-bold">{b.goodsType}</strong>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500 font-medium">Total Freight:</span>
                          <strong className="text-emerald-700 font-black text-sm">₹{b.totalFare}</strong>
                        </div>
                        <div className="pt-1 text-[11px] text-slate-400 truncate">
                          Pickup Address: {b.pickupAddress}
                        </div>
                      </div>

                      {/* Driver Assigned */}
                      <div className="mt-4 flex items-center justify-between pt-3 border-t border-slate-100">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-primary/10 text-primary font-bold text-xs flex items-center justify-center">
                            {(b.driverName || 'D').charAt(0)}
                          </div>
                          <div>
                            <p className="text-xs font-bold text-darkNavy">{b.driverName}</p>
                            <p className="text-[10px] text-slate-400 font-mono">{b.truckNumber}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <a
                            href={`tel:${b.driverPhone}`}
                            className="px-2.5 py-1.5 rounded-xl bg-secondary-light text-secondary hover:bg-secondary hover:text-white text-xs font-bold flex items-center gap-1 transition-colors"
                          >
                            <Phone className="w-3.5 h-3.5" />
                            <span>Call</span>
                          </a>
                          <a
                            href={`https://wa.me/${b.driverPhone.replace(/[^0-9]/g, '')}?text=Hi%20${encodeURIComponent(b.driverName)},%20inquiring%20about%20my%20K3%20part%20load%20booking%20${b.bookingId}%20(${b.cargoWeight}T).`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-xl bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white text-xs font-bold flex items-center transition-colors"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>

                      {/* Tracking Milestones */}
                      {b.trackingHistory && b.trackingHistory.length > 0 && (
                        <div className="mt-4 pt-3 border-t border-slate-100">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                            Latest Tracking Update
                          </p>
                          <div className="flex items-start gap-2 text-xs text-slate-600">
                            <span className="w-2 h-2 rounded-full bg-secondary mt-1 shrink-0"></span>
                            <div>
                              <p className="font-semibold text-darkNavy">
                                {b.trackingHistory[b.trackingHistory.length - 1].message}
                              </p>
                              <p className="text-[10px] text-slate-400">
                                {new Date(b.trackingHistory[b.trackingHistory.length - 1].timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Customer Action Button */}
                    {b.bookingStatus === 'Pending' && (
                      <div className="pt-2">
                        <button
                          type="button"
                          onClick={() => handleCustomerCancelBooking(b.bookingId)}
                          className="w-full py-2 px-3 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold transition-colors"
                        >
                          Cancel Booking Request
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* MODAL 1: CONTACT DRIVER */}
      {contactModalRoute && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-darkNavy/70 backdrop-blur-sm animate-in fade-in duration-150"
          onClick={(e) => { if (e.target === e.currentTarget) setContactModalRoute(null); }}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setContactModalRoute(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-darkNavy text-lg font-bold"
            >
              ✕
            </button>

            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
              <div className="w-12 h-12 rounded-2xl bg-secondary/10 flex items-center justify-center text-secondary font-black text-lg">
                {(contactModalRoute.driverName || 'D').charAt(0)}
              </div>
              <div>
                <h3 className="text-base font-extrabold text-darkNavy flex items-center gap-1.5">
                  <span>{contactModalRoute.driverName}</span>
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                </h3>
                <p className="text-xs text-slate-500">
                  {contactModalRoute.truckType} • {contactModalRoute.truckNumber}
                </p>
              </div>
            </div>

            <div className="my-5 space-y-3">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400 font-medium">Route Corridor:</span>
                  <strong className="text-darkNavy">
                    {contactModalRoute.pickupCity} ➔ {contactModalRoute.destinationCity}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-medium">Departure Schedule:</span>
                  <strong className="text-darkNavy">
                    {contactModalRoute.travelDate} at {contactModalRoute.departureTime}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-medium">Available Space:</span>
                  <strong className="text-secondary">{contactModalRoute.availableCapacity} Tons</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-medium">Freight Rate:</span>
                  <strong className="text-emerald-700 font-bold">₹{contactModalRoute.pricePerTon} / Ton</strong>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-orange-50/50 border border-[#D60000] flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Driver Contact Number</p>
                  <p className="text-base font-black text-darkNavy">{contactModalRoute.driverPhone}</p>
                </div>
                <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                  Verified Active
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <a
                href={`tel:${contactModalRoute.driverPhone}`}
                className="w-full py-3 rounded-xl bg-[#D60000] hover:bg-[#B80000] active:bg-[#990000] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm"
              >
                <Phone className="w-4 h-4 text-white" />
                <span>Call Driver</span>
              </a>

              <a
                href={`https://wa.me/${contactModalRoute.driverPhone.replace(/[^0-9]/g, '')}?text=Hi%20${encodeURIComponent(contactModalRoute.driverName)},%20I%20saw%20your%20truck%20${contactModalRoute.truckNumber}%20on%20K3%20Transport%20for%20${contactModalRoute.pickupCity}%20to%20${contactModalRoute.destinationCity}.%20Do%20you%20have%20part%20load%20space%20available?`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: BOOK PART LOAD */}
      {bookModalRoute && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-darkNavy/70 backdrop-blur-sm animate-in fade-in duration-150 overflow-y-auto"
          onClick={(e) => { if (e.target === e.currentTarget) setBookModalRoute(null); }}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-slate-100 relative my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setBookModalRoute(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-darkNavy text-lg font-bold"
            >
              ✕
            </button>

            <div className="pb-4 border-b border-slate-100">
              <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-secondary-light text-secondary">
                Part Load Cargo Booking
              </span>
              <h3 className="text-xl font-black text-darkNavy mt-1">
                {bookModalRoute.pickupCity} ➔ {bookModalRoute.destinationCity}
              </h3>
              <p className="text-xs text-slate-500">
                Driver: <strong>{bookModalRoute.driverName}</strong> • Truck: {bookModalRoute.truckNumber} • Max Available Space:{' '}
                <strong className="text-secondary">{bookModalRoute.availableCapacity} Tons</strong>
              </p>
            </div>

            <form onSubmit={handleConfirmBooking} className="mt-4 space-y-4">
              {/* Cargo Weight (Tons) with Overbooking Protection */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-extrabold text-slate-700 uppercase tracking-wider flex items-center gap-1">
                    <Scale className="w-3.5 h-3.5 text-secondary" />
                    <span>Your Required Cargo Weight (Tons) *</span>
                  </label>
                  <span className="text-[11px] font-bold text-slate-500">
                    Max: {bookModalRoute.availableCapacity} Tons
                  </span>
                </div>
                <input
                  type="number"
                  step="0.5"
                  min="0.1"
                  max={bookModalRoute.availableCapacity}
                  required
                  value={bookingForm.cargoWeight}
                  onChange={(e) => setBookingForm({ ...bookingForm, cargoWeight: e.target.value })}
                  className={`w-full px-4 py-2.5 rounded-xl border text-sm font-bold ${
                    Number(bookingForm.cargoWeight) > bookModalRoute.availableCapacity
                      ? 'border-red-500 bg-red-50 text-red-700 focus:ring-red-300'
                      : 'border-softBlue focus:ring-secondary/50 focus:border-secondary'
                  }`}
                />
                {Number(bookingForm.cargoWeight) > bookModalRoute.availableCapacity && (
                  <p className="text-[11px] font-bold text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>Weight exceeds available truck capacity ({bookModalRoute.availableCapacity} Tons).</span>
                  </p>
                )}
              </div>

              {/* Goods Type & Description */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">
                    Commodity / Goods Type *
                  </label>
                  <select
                    value={bookingForm.goodsType}
                    onChange={(e) => setBookingForm({ ...bookingForm, goodsType: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-softBlue text-xs font-semibold bg-white"
                  >
                    {GOODS_TYPES.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">
                    Package Description
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 40 Gunny bags / 2 Pallets"
                    value={bookingForm.goodsDescription}
                    onChange={(e) => setBookingForm({ ...bookingForm, goodsDescription: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-softBlue text-xs font-semibold"
                  />
                </div>
              </div>

              {/* Pickup & Delivery Street Address */}
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-xs font-extrabold text-slate-700 uppercase tracking-wider flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-secondary" />
                    <span>Pickup Address in {bookModalRoute.pickupCity} *</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Plot 14, Udyamnagar Industrial Area"
                    value={bookingForm.pickupAddress}
                    onChange={(e) => setBookingForm({ ...bookingForm, pickupAddress: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-softBlue text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-extrabold text-slate-700 uppercase tracking-wider flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-primary" />
                    <span>Delivery Address in {bookModalRoute.destinationCity} *</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Shop 4, Timber Market Logistics Hub"
                    value={bookingForm.deliveryAddress}
                    onChange={(e) => setBookingForm({ ...bookingForm, deliveryAddress: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-softBlue text-xs"
                  />
                </div>
              </div>

              {/* Customer Contact */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">
                    Your Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={bookingForm.customerName}
                    onChange={(e) => setBookingForm({ ...bookingForm, customerName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-softBlue text-xs font-semibold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">
                    Your Mobile Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={bookingForm.customerPhone}
                    onChange={(e) => setBookingForm({ ...bookingForm, customerPhone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-softBlue text-xs font-semibold"
                  />
                </div>
              </div>

              {/* Price Calculation Card */}
              {(() => {
                const weight = Number(bookingForm.cargoWeight) || 0;
                const base = Math.round(weight * bookModalRoute.pricePerTon);
                const handling = 150;
                const total = base + handling;

                return (
                  <div className="p-4 rounded-2xl bg-slate-50 border border-softBlue space-y-2 text-xs">
                    <div className="flex justify-between text-slate-500">
                      <span>
                        Freight Rate ({weight} Tons × ₹{bookModalRoute.pricePerTon}/T):
                      </span>
                      <strong className="text-darkNavy">₹{base.toLocaleString()}</strong>
                    </div>
                    <div className="flex justify-between text-slate-500">
                      <span>Loading & Handling Fee:</span>
                      <strong className="text-darkNavy">₹{handling}</strong>
                    </div>
                    <div className="pt-2 border-t border-softBlue flex justify-between items-center text-sm">
                      <span className="font-extrabold text-darkNavy">Total Estimated Fare:</span>
                      <span className="text-base font-black text-secondary">₹{total.toLocaleString()}</span>
                    </div>
                  </div>
                );
              })()}

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={
                    actionLoading ||
                    Number(bookingForm.cargoWeight) > bookModalRoute.availableCapacity ||
                    Number(bookingForm.cargoWeight) <= 0
                  }
                  className="w-full bg-secondary hover:bg-secondary-hover disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-xl text-sm shadow-md transition-all flex items-center justify-center gap-2"
                >
                  {actionLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  <span>Send Booking Request to Driver</span>
                </button>
                <p className="text-[10px] text-center text-slate-400 mt-2">
                  Truck capacity updates automatically once driver confirms. Overbooking is strictly prevented.
                </p>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: DRIVER EDIT ROUTE */}
      {editModalRoute && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-darkNavy/70 backdrop-blur-sm animate-in fade-in duration-150 overflow-y-auto"
          onClick={(e) => { if (e.target === e.currentTarget) setEditModalRoute(null); }}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 relative my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setEditModalRoute(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-darkNavy text-lg font-bold"
            >
              ✕
            </button>

            <h3 className="text-xl font-black text-darkNavy pb-3 border-b border-slate-100">
              Update Truck Route Details
            </h3>

            <form onSubmit={handleUpdateRoute} className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600">Pickup City</label>
                  <input
                    type="text"
                    required
                    value={editModalRoute.pickupCity}
                    onChange={(e) => setEditModalRoute({ ...editModalRoute, pickupCity: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border text-xs font-semibold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600">Destination City</label>
                  <input
                    type="text"
                    required
                    value={editModalRoute.destinationCity}
                    onChange={(e) => setEditModalRoute({ ...editModalRoute, destinationCity: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border text-xs font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600">Travel Date</label>
                  <input
                    type="date"
                    required
                    value={editModalRoute.travelDate}
                    onChange={(e) => setEditModalRoute({ ...editModalRoute, travelDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border text-xs font-semibold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600">Departure Time</label>
                  <input
                    type="text"
                    required
                    value={editModalRoute.departureTime}
                    onChange={(e) => setEditModalRoute({ ...editModalRoute, departureTime: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border text-xs font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600">Total Tons</label>
                  <input
                    type="number"
                    step="0.5"
                    required
                    value={editModalRoute.totalCapacity}
                    onChange={(e) => setEditModalRoute({ ...editModalRoute, totalCapacity: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border text-xs font-bold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-secondary">Available Tons</label>
                  <input
                    type="number"
                    step="0.5"
                    required
                    value={editModalRoute.availableCapacity}
                    onChange={(e) => setEditModalRoute({ ...editModalRoute, availableCapacity: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-secondary text-xs font-bold text-secondary"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600">Rate / Ton (₹)</label>
                  <input
                    type="number"
                    required
                    value={editModalRoute.pricePerTon}
                    onChange={(e) => setEditModalRoute({ ...editModalRoute, pricePerTon: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border text-xs font-bold"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600">Driver Phone</label>
                <input
                  type="text"
                  required
                  value={editModalRoute.driverPhone}
                  onChange={(e) => setEditModalRoute({ ...editModalRoute, driverPhone: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border text-xs font-semibold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600">Route Notes</label>
                <textarea
                  rows="2"
                  value={editModalRoute.description || ''}
                  onChange={(e) => setEditModalRoute({ ...editModalRoute, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border text-xs"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="w-full bg-secondary hover:bg-secondary-hover text-white font-bold py-2.5 rounded-xl text-xs shadow transition-all flex items-center justify-center gap-2"
                >
                  {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  <span>Save Route Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SharedRoutes;
