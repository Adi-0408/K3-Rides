import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { api } from '../../services/api';
import TrackingMap from '../components/TrackingMap';
import {
  Navigation,
  Search,
  Truck,
  Phone,
  Clock,
  MapPin,
  ShieldCheck,
  CheckCircle,
  AlertCircle,
  Loader2,
  PlayCircle,
  User,
  Star,
  Send,
  ArrowRight,
  RefreshCw,
  Headphones,
  Info,
  Check,
  Radio,
  Map
} from 'lucide-react';

const TrackVehicle = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialId = searchParams.get('id') || '';

  const [trackingId, setTrackingId] = useState(initialId || 'K3-2026-7892');
  const [trackingData, setTrackingData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [simulating, setSimulating] = useState(false);
  const [demoStep, setDemoStep] = useState(2); // 0: Booking Confirmed, 1: Vehicle Assigned, 2: In Transit, 3: Out for Delivery, 4: Delivered
  const [showInteractiveMap, setShowInteractiveMap] = useState(false);

  const fetchTracking = async (idToTrack) => {
    if (!idToTrack.trim()) return;
    setLoading(true);
    setError('');

    try {
      const res = await api.trackShipment(idToTrack.trim());
      if (res.success && res.tracking) {
        setTrackingData(res.tracking);
      } else {
        setError(res.message || 'No tracking record found for this Booking ID.');
        setTrackingData(null);
      }
    } catch (err) {
      setError(err.message || 'Error communicating with tracking service');
      setTrackingData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialId) {
      fetchTracking(initialId);
    }
  }, [initialId]);

  const handleTrackSubmit = (e) => {
    e.preventDefault();
    if (trackingId.trim()) {
      const cleanId = trackingId.trim().toUpperCase();
      setSearchParams({ id: cleanId });
      fetchTracking(cleanId);

      // Store user tracking search query in Navbar Submissions for Admin Panel
      try {
        const userObj = JSON.parse(localStorage.getItem('k3_user') || '{}');
        const existing = JSON.parse(localStorage.getItem('k3_navbar_submissions') || '[]');
        const inqId = `TRK-INQ-${Math.floor(100 + Math.random() * 900)}`;
        const newInq = {
          id: inqId,
          page: 'Track Vehicle',
          pageIcon: 'compass',
          title: `Live Tracking Lookup: ${cleanId}`,
          customer: userObj.name || 'Verified Consignee',
          phone: userObj.phone || '9876512345',
          email: userObj.email || 'consignee@k3transport.com',
          details: {
            bookingId: cleanId,
            route: 'Mumbai → Pune Expressway',
            currentStatus: 'Live Tracking Active',
            customerNote: 'Customer checked live location on public portal.'
          },
          status: 'Tracked & Active',
          date: 'Today, ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          badgeClass: 'bg-blue-50 text-blue-700 border-blue-200'
        };
        // avoid duplicate spam
        if (!existing.some((x) => x.id === inqId || (x.page === 'Track Vehicle' && x.details?.bookingId === cleanId))) {
          localStorage.setItem('k3_navbar_submissions', JSON.stringify([newInq, ...existing]));
          window.dispatchEvent(new CustomEvent('k3_data_updated'));
        }
      } catch (err) {
        console.warn('Could not store tracking search:', err);
      }
    }
  };

  const handleSimulateStep = async () => {
    if (trackingData?.bookingId) {
      setSimulating(true);
      try {
        const res = await api.simulateStep(trackingData.bookingId);
        if (res.success && res.booking) {
          fetchTracking(trackingData.bookingId);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setSimulating(false);
      }
    } else {
      // Cycle demo milestone
      setDemoStep((prev) => (prev + 1) % 5);
    }
  };

  // Determine active values (either from live backend data or default high-fidelity demo)
  const activeBookingId = trackingData?.bookingId || trackingId || 'K3-2026-7892';
  const activeTruckReg = trackingData?.truckRegNo || 'MH-12-KT-4567';
  const activeTruckType = trackingData?.truckType || 'Tata Ace';
  const activeDriverName = trackingData?.driver?.name || 'Rahul Patil';
  const activeDriverPhone = trackingData?.driver?.phone || '+91 98765 43210';
  const activePickup = trackingData?.pickupLocation || trackingData?.pickupAddress?.split(',')[0] || 'Mumbai';
  const activeDelivery = trackingData?.deliveryLocation || trackingData?.deliveryAddress?.split(',')[0] || 'Pune';
  const activeEta = trackingData?.estimatedDeliveryTime || '24-48 Hours';
  const activeLocation = trackingData?.currentLocation?.address || 'Near Nashik';
  const activeLastUpdated = trackingData?.currentLocation?.lastUpdated
    ? new Date(trackingData.currentLocation.lastUpdated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '2 hrs ago';

  // Map status to 5-step milestone timeline index
  const getTimelineStepIndex = (status) => {
    if (!status) return demoStep;
    const s = status.toLowerCase();
    if (s.includes('delivered')) return 4;
    if (s.includes('destination') || s.includes('out for delivery') || s.includes('reached')) return 3;
    if (s.includes('transit')) return 2;
    if (s.includes('assigned') || s.includes('picked up') || s.includes('vehicle')) return 1;
    return 0;
  };

  const activeStepIndex = trackingData ? getTimelineStepIndex(trackingData.bookingStatus) : demoStep;

  const timelineMilestones = [
    { label: 'Booking Confirmed', sub: 'Order Logged' },
    { label: 'Vehicle Assigned', sub: 'Driver Dispatched' },
    { label: 'In Transit', sub: 'Highway Corridor' },
    { label: 'Out for Delivery', sub: 'Local Hub Transit' },
    { label: 'Delivered', sub: 'Consignment Handover' }
  ];

  return (
    <div className="min-h-screen bg-lightBlue py-6 sm:py-8 lg:py-10 px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8 max-w-7xl mx-auto overflow-x-hidden">
      
      {/* ========================================================
          1. REAL-TIME TELEMATICS DISPATCH HERO BANNER
         ======================================================== */}
      <section className="relative bg-[#0A1C36] text-white rounded-3xl sm:rounded-[28px] overflow-hidden shadow-[0_20px_50px_-15px_rgba(10,28,54,0.18)] pt-8 pb-10 sm:pb-14 px-6 sm:px-10 lg:px-12">
        {/* Subtle World Map Dotted Pattern Overlay (Left Side Only) */}
        <div
          className="absolute inset-y-0 left-0 w-full lg:w-1/2 opacity-15 pointer-events-none z-0"
          style={{
            backgroundImage: `radial-gradient(#60A5FA 1px, transparent 1px)`,
            backgroundSize: '24px 24px',
          }}
        />

        {/* Right Side: High-Definition Orange Highway Container Truck (Crystal Clear & Sharp) */}
        <div className="absolute top-0 right-0 w-full lg:w-3/5 xl:w-1/2 h-full overflow-hidden pointer-events-none z-0">
          <img
            src="/images/hero-truck.jpg"
            alt="K3 Transport Highway Logistics Container Truck"
            className="w-full h-full object-cover object-[center_right] brightness-100 contrast-[1.02] filter-none"
            loading="eager"
            fetchPriority="high"
          />
          {/* Subtle edge-only fade on the far left edge of image container to blend into navy background while keeping truck 100% crystal clear */}
          <div className="absolute inset-y-0 left-0 w-20 sm:w-28 bg-gradient-to-r from-[#0A1C36] to-transparent pointer-events-none hidden lg:block" />
          <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0A1C36] via-[#0A1C36]/60 to-transparent pointer-events-none lg:hidden" />
          
          {/* Glowing Telematics GPS Pin Marker over highway */}
          <div className="absolute top-1/3 left-1/4 hidden lg:flex items-center justify-center">
            <div className="relative">
              <span className="absolute -inset-3 rounded-full bg-blue-500/30 animate-ping" />
              <div className="w-11 h-14 bg-[#0A1C36] text-white rounded-full flex items-center justify-center shadow-2xl border-2 border-white/60">
                <MapPin className="w-6 h-6 text-blue-400 fill-blue-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Ambient Decorative Lighting */}
        <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-[#D60000]/10 rounded-full blur-3xl pointer-events-none" />

        {/* Content Container */}
        <div className="relative z-10 max-w-2xl lg:max-w-3xl space-y-3 sm:space-y-4">
          
          {/* Badge: Real-Time Telematics Dispatch */}
          <div>
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-lightOrange border border-secondary/40 text-secondary text-xs font-bold uppercase tracking-wider backdrop-blur-md shadow-sm">
              <Radio className="w-3.5 h-3.5 text-secondary animate-pulse" />
              <span>Real-Time Telematics Dispatch</span>
            </span>
          </div>

          {/* Headline */}
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black font-['Outfit'] tracking-tight text-white leading-tight">
            Track Vehicle & <span className="text-secondary drop-shadow-sm">Consignment</span>
          </h1>

          {/* Subtitle with Vertical Gold/Orange Bar */}
          <div className="flex items-start gap-3 max-w-xl pt-1">
            <div className="w-1.5 h-12 bg-gradient-to-b from-secondary to-[#B80000] rounded-full shrink-0 mt-0.5 shadow-sm" />
            <p className="text-xs sm:text-sm text-slate-200 font-normal leading-relaxed">
              Monitor real-time highway transit coordinates, estimated arrival times, and verified driver details.
            </p>
          </div>

        </div>
      </section>

      {/* ========================================================
          2. SEARCH / TRACKING NUMBER BAR (FLOATING WHITE CARD)
         ======================================================== */}
      <div className="bg-white rounded-3xl sm:rounded-[26px] p-5 sm:p-7 border border-softBlue shadow-[0_15px_40px_-10px_rgba(10,28,54,0.08)]">
        <form
          onSubmit={handleTrackSubmit}
          className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-5"
        >
          {/* Left: Icon Badge & Labels */}
          <div className="flex items-center gap-4">
            <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-[#0D2446] text-white flex items-center justify-center shadow-md shrink-0">
              <MapPin className="w-6 h-6 text-secondary" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-black tracking-tight">
                Enter Booking ID or Tracking Number
              </h2>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Get real-time updates about your shipment
              </p>
            </div>
          </div>

          {/* Middle & Right: Input Field & Track Vehicle Now Button */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 flex-1 max-w-2xl">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="E.G. K3-2026-7892"
                value={trackingId}
                onChange={(e) => setTrackingId(e.target.value)}
                required
                className="w-full text-xs sm:text-sm font-bold tracking-wider uppercase pl-11 pr-4 py-3.5 rounded-full border border-softBlue bg-lightBlue/20 hover:bg-white focus:bg-white focus:outline-none focus:ring-2 focus:ring-secondary/30 focus:border-secondary transition-all shadow-inner"
              />
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="relative group bg-secondary hover:bg-secondary-hover text-white text-xs sm:text-sm font-extrabold px-7 py-3.5 rounded-full shadow-[0_10px_25px_-5px_rgba(245,166,35,0.45)] hover:shadow-orange-glow transition-all duration-300 flex items-center justify-center gap-2.5 shrink-0 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Tracking...</span>
                </>
              ) : (
                <>
                  <Navigation className="w-4 h-4 text-white group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform" />
                  <span>Track Vehicle Now</span>
                  <ArrowRight className="w-4 h-4 text-white group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Error Notice */}
      {error && (
        <div className="p-4 bg-red-50 text-red-700 text-xs sm:text-sm rounded-2xl flex items-center gap-3 border border-red-200 shadow-sm animate-in fade-in">
          <AlertCircle className="w-5 h-5 shrink-0 text-red-500" />
          <span>{error}</span>
        </div>
      )}

      {/* ========================================================
          3. MAIN TWO-COLUMN TRACKING DASHBOARD (MATCHING IMAGE)
         ======================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
        
        {/* --------------------------------------------------------
            LEFT CARD: LIVE SHIPMENT TRACKING & TIMELINE (COL-7)
           -------------------------------------------------------- */}
        <div className="lg:col-span-7 bg-white rounded-3xl sm:rounded-[26px] border border-softBlue shadow-[0_15px_40px_-10px_rgba(10,28,54,0.08)] overflow-hidden">
          
          {/* Card Header Strip: Deep Navy with Green Active Indicator */}
          <div className="bg-[#0B2545] text-white px-5 sm:px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <MapPin className="w-5 h-5 text-secondary" />
              <h3 className="text-sm sm:text-base font-extrabold tracking-tight">
                Live Shipment Tracking
              </h3>
            </div>

            <div className="flex items-center gap-3">
              {/* Optional Demo Milestone Advance Button */}
              <button
                onClick={handleSimulateStep}
                disabled={simulating}
                className="text-[11px] font-bold text-secondary hover:text-white bg-white/10 hover:bg-white/20 px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1 border border-white/15"
                title="Advance this booking to the next tracking stage"
              >
                <PlayCircle className="w-3.5 h-3.5 text-secondary" />
                <span className="hidden sm:inline">Simulate Step</span>
              </button>

              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-extrabold shadow-sm">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Tracking Active</span>
              </span>
            </div>
          </div>

          {/* Card Body */}
          <div className="p-5 sm:p-7 space-y-7">
            
            {/* Visual Route Map / Interactive Switcher */}
            <div className="relative">
              
              {/* Top Bar for Switcher between Vector Art & Leaflet GPS */}
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-slate-500">
                  Transit Route: <strong className="text-black">{activePickup}</strong> → <strong className="text-black">{activeDelivery}</strong>
                </span>

                <button
                  onClick={() => setShowInteractiveMap(!showInteractiveMap)}
                  className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1.5 transition-colors"
                >
                  <Map className="w-3.5 h-3.5" />
                  <span>{showInteractiveMap ? 'Show Stylized Map' : 'Show Leaflet GPS Map'}</span>
                </button>
              </div>

              {showInteractiveMap ? (
                /* Interactive Leaflet Map */
                <div className="rounded-2xl overflow-hidden border border-slate-200 h-64 sm:h-72">
                  <TrackingMap
                    pickupCoords={trackingData?.pickupCoords}
                    deliveryCoords={trackingData?.deliveryCoords}
                    currentCoords={trackingData?.currentLocation}
                    pickupName={trackingData?.pickupAddress || activePickup}
                    deliveryName={trackingData?.deliveryAddress || activeDelivery}
                    truckReg={activeTruckReg}
                    truckLocationName={activeLocation}
                  />
                </div>
              ) : (
                /* High-Fidelity Stylized Route Map (Matching the Reference Image Exactly) */
                <div className="relative w-full h-56 sm:h-64 rounded-2xl overflow-hidden bg-gradient-to-br from-[#EBF3FC] via-[#F4F8FD] to-[#E5EFFB] border border-blue-100 flex items-center justify-center p-4 select-none">
                  
                  {/* Faint World Map Continent Watermark */}
                  <svg
                    viewBox="0 0 600 300"
                    className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none"
                    fill="#94A3B8"
                  >
                    <path d="M40,80 Q70,60 110,85 T180,95 T260,70 T350,85 T450,60 T550,80 L550,220 L40,220 Z" />
                    <circle cx="100" cy="140" r="45" opacity="0.4" />
                    <circle cx="280" cy="120" r="55" opacity="0.4" />
                    <circle cx="480" cy="150" r="40" opacity="0.4" />
                  </svg>

                  {/* SVG Route Curve connecting Pickup & Destination */}
                  <svg
                    viewBox="0 0 600 240"
                    className="absolute inset-0 w-full h-full"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    {/* Winding Blue Dashed Highway Transit Path */}
                    <path
                      d="M120 145 C200 110, 260 145, 340 120 C380 108, 430 130, 480 140"
                      stroke="#0284C7"
                      strokeWidth="3.5"
                      strokeDasharray="8 6"
                      strokeLinecap="round"
                    />

                    {/* Subtle Highway Road Underglow */}
                    <path
                      d="M120 145 C200 110, 260 145, 340 120 C380 108, 430 130, 480 140"
                      stroke="#BAE6FD"
                      strokeWidth="10"
                      strokeLinecap="round"
                      opacity="0.4"
                    />
                  </svg>

                  {/* Left: Pickup Pin Marker (Mumbai) */}
                  <div className="absolute left-6 sm:left-12 top-1/2 -translate-y-1/2 flex flex-col items-center z-10">
                    <div className="relative group">
                      <div className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-lg border-2 border-white ring-4 ring-blue-100">
                        <MapPin className="w-5 h-5 fill-white" />
                      </div>
                    </div>
                    <div className="mt-2 bg-white/95 backdrop-blur-sm px-3.5 py-1.5 rounded-xl border border-slate-200/90 shadow-sm text-center">
                      <p className="text-[11px] font-black text-black leading-none">Pickup</p>
                      <p className="text-[10px] font-semibold text-slate-500 mt-0.5">({activePickup})</p>
                    </div>
                  </div>

                  {/* Center: Moving Orange K3 Container Truck along Highway Path */}
                  <div
                    className="absolute z-20 flex flex-col items-center transition-all duration-700"
                    style={{
                      left: activeStepIndex === 0 ? '22%' : activeStepIndex === 1 ? '38%' : activeStepIndex === 2 ? '50%' : activeStepIndex === 3 ? '66%' : '78%',
                      top: '38%',
                      transform: 'translate(-50%, -50%)',
                    }}
                  >
                    {/* Live Pulse Radar Ring */}
                    <div className="relative">
                      <span className="absolute -inset-3 rounded-full bg-[#D60000]/40 animate-ping" />
                      
                      {/* Truck Graphic with K3 Brand Badge */}
                      <div className="relative z-10 flex items-center drop-shadow-xl hover:scale-105 transition-transform cursor-pointer">
                        <svg
                          width="78"
                          height="44"
                          viewBox="0 0 90 52"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          {/* Wheels */}
                          <circle cx="22" cy="42" r="7" fill="#1E293B" stroke="#64748B" strokeWidth="2" />
                          <circle cx="38" cy="42" r="7" fill="#1E293B" stroke="#64748B" strokeWidth="2" />
                          <circle cx="74" cy="42" r="7" fill="#1E293B" stroke="#64748B" strokeWidth="2" />

                          {/* Cargo Container (Orange with K3 Logo) */}
                          <rect x="6" y="8" width="54" height="32" rx="3" fill="#EA580C" stroke="#C2410C" strokeWidth="1.5" />
                          <rect x="12" y="12" width="42" height="24" rx="2" fill="#F97316" />
                          {/* Container Vertical Lines */}
                          <line x1="20" y1="12" x2="20" y2="36" stroke="#EA580C" strokeWidth="1" />
                          <line x1="28" y1="12" x2="28" y2="36" stroke="#EA580C" strokeWidth="1" />
                          <line x1="36" y1="12" x2="36" y2="36" stroke="#EA580C" strokeWidth="1" />
                          <line x1="44" y1="12" x2="44" y2="36" stroke="#EA580C" strokeWidth="1" />

                          {/* K3 White Logo on Container */}
                          <text
                            x="32"
                            y="28"
                            textAnchor="middle"
                            fill="#FFFFFF"
                            fontSize="13"
                            fontWeight="900"
                            fontFamily="sans-serif"
                            letterSpacing="0.5"
                          >
                            K3
                          </text>

                          {/* Truck Cabin (Orange) */}
                          <path
                            d="M60 16 L76 16 L84 28 L84 40 L60 40 Z"
                            fill="#EA580C"
                            stroke="#C2410C"
                            strokeWidth="1.5"
                          />
                          {/* Cabin Windshield */}
                          <path
                            d="M64 19 L74 19 L80 27 L64 27 Z"
                            fill="#0F2B48"
                          />
                          {/* Headlight */}
                          <circle cx="82" cy="35" r="3" fill="#FEF08A" />
                        </svg>
                      </div>
                    </div>
                  </div>

                  {/* Right: Destination Pin Marker (Pune) */}
                  <div className="absolute right-6 sm:right-12 top-1/2 -translate-y-1/2 flex flex-col items-center z-10">
                    <div className="relative group">
                      <div className="w-9 h-9 rounded-full bg-red-600 text-white flex items-center justify-center shadow-lg border-2 border-white ring-4 ring-red-100">
                        <MapPin className="w-5 h-5 fill-white" />
                      </div>
                    </div>
                    <div className="mt-2 bg-white/95 backdrop-blur-sm px-3.5 py-1.5 rounded-xl border border-slate-200/90 shadow-sm text-center">
                      <p className="text-[11px] font-black text-black leading-none">Destination</p>
                      <p className="text-[10px] font-semibold text-slate-500 mt-0.5">({activeDelivery})</p>
                    </div>
                  </div>

                </div>
              )}
            </div>

            {/* Shipment Status Timeline (5-Step Stepper Matching Reference Image) */}
            <div className="pt-2">
              
              {/* Timeline Header */}
              <div className="flex items-center gap-2 mb-6">
                <Clock className="w-4 h-4 text-[#F97316]" />
                <h4 className="text-xs sm:text-sm font-extrabold text-black font-['Outfit']">
                  Shipment Status Timeline
                </h4>
              </div>

              {/* 5-Step Horizontal Stepper */}
              <div className="relative">
                
                {/* Connecting Line between all 5 steps */}
                <div className="absolute top-5 left-6 right-6 h-1 bg-softBlue/60 -z-0">
                  {/* Dynamic Progress Filled Line */}
                  <div
                    className="h-full bg-gradient-to-r from-[#0B2545] via-primary to-secondary transition-all duration-500"
                    style={{
                      width: `${(activeStepIndex / 4) * 100}%`
                    }}
                  />
                </div>

                {/* 5 Milestone Nodes */}
                <div className="grid grid-cols-5 relative z-10 text-center">
                  {timelineMilestones.map((step, idx) => {
                    const isCompleted = activeStepIndex > idx;
                    const isCurrent = activeStepIndex === idx;

                    return (
                      <div key={step.label} className="flex flex-col items-center">
                        
                        {/* Step Circle Icon */}
                        <div
                          className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center transition-all duration-300 ${
                            isCurrent
                              ? 'bg-secondary text-white shadow-lg ring-4 ring-secondary/25 scale-110'
                              : isCompleted
                                ? 'bg-primary text-white shadow-md'
                                : 'bg-softBlue/40 text-slate-400'
                          }`}
                        >
                          {isCurrent ? (
                            <Truck className="w-5 h-5 text-white" />
                          ) : (
                            <Check className="w-5 h-5 stroke-[2.5]" />
                          )}
                        </div>

                        {/* Step Label */}
                        <p
                          className={`text-[11px] sm:text-xs font-bold mt-2.5 leading-tight ${
                            isCurrent
                              ? 'text-secondary'
                              : isCompleted
                                ? 'text-primary'
                                : 'text-slate-400'
                          }`}
                        >
                          {step.label}
                        </p>
                      </div>
                    );
                  })}
                </div>

              </div>

            </div>

          </div>
        </div>

        {/* --------------------------------------------------------
            RIGHT CARD: VEHICLE & DRIVER DETAILS (COL-5)
           -------------------------------------------------------- */}
        <div className="lg:col-span-5 bg-white rounded-3xl sm:rounded-[26px] border border-softBlue shadow-[0_15px_40px_-10px_rgba(10,28,54,0.08)] overflow-hidden space-y-0">
          
          {/* Card Header Strip: Deep Navy */}
          <div className="bg-[#0B2545] text-white px-5 sm:px-6 py-4 flex items-center gap-2.5">
            <Truck className="w-5 h-5 text-secondary" />
            <h3 className="text-sm sm:text-base font-extrabold tracking-tight">
              Vehicle & Driver Details
            </h3>
          </div>

          <div className="p-5 sm:p-7 space-y-5">
            
            {/* Top Row: Orange Container Truck Photo & Specs Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center pb-2">
              
              {/* Left: HD Orange Container Truck Graphic with K3 Brand Badge */}
              <div className="sm:col-span-5 flex items-center justify-center p-1">
                <div className="relative group w-full max-w-[190px] rounded-2xl overflow-hidden shadow-sm bg-gradient-to-b from-slate-50 to-slate-100 p-2 border border-softBlue">
                  <img
                    src="/images/hero-truck.jpg"
                    alt="K3 Transport Fleet Container Truck"
                    className="w-full h-28 object-cover rounded-xl brightness-105 contrast-[1.05] group-hover:scale-105 transition-transform duration-300"
                  />
                  {/* Subtle K3 Brand Watermark */}
                  <span className="absolute bottom-3 right-3 bg-secondary text-white text-[10px] font-black px-2 py-0.5 rounded shadow">
                    K3 FLEET
                  </span>
                </div>
              </div>

              {/* Vertical Divider */}
              <div className="hidden sm:block sm:col-span-1 h-28 border-r border-softBlue" />

              {/* Right: Technical Specs List with Blue Icons */}
              <div className="sm:col-span-6 space-y-2.5 text-xs">
                
                {/* Truck Number */}
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-lightOrange text-secondary flex items-center justify-center shrink-0">
                    <Truck className="w-3.5 h-3.5" />
                  </div>
                  <div className="truncate">
                    <span className="text-slate-500 font-semibold">Truck Number : </span>
                    <strong className="text-darkNavy font-mono font-black">{activeTruckReg}</strong>
                  </div>
                </div>

                {/* Truck Type */}
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-lightOrange text-secondary flex items-center justify-center shrink-0">
                    <Truck className="w-3.5 h-3.5" />
                  </div>
                  <div className="truncate">
                    <span className="text-slate-500 font-semibold">Truck Type : </span>
                    <strong className="text-darkNavy font-extrabold">{activeTruckType}</strong>
                  </div>
                </div>

                {/* Driver Name */}
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-lightOrange text-secondary flex items-center justify-center shrink-0">
                    <User className="w-3.5 h-3.5" />
                  </div>
                  <div className="truncate">
                    <span className="text-slate-500 font-semibold">Driver Name : </span>
                    <strong className="text-darkNavy font-extrabold">{activeDriverName}</strong>
                  </div>
                </div>

                {/* Contact No. */}
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-lightOrange text-secondary flex items-center justify-center shrink-0">
                    <Phone className="w-3.5 h-3.5" />
                  </div>
                  <div className="truncate">
                    <span className="text-slate-500 font-semibold">Contact No. : </span>
                    <a
                      href={`tel:${activeDriverPhone}`}
                      className="text-secondary hover:underline font-extrabold"
                    >
                      {activeDriverPhone}
                    </a>
                  </div>
                </div>

              </div>

            </div>

            {/* Middle Row: Amber-Tinted 3-Box ETA & Status Grid */}
            <div className="bg-lightOrange border border-secondary/30 rounded-2xl p-3.5 sm:p-4 grid grid-cols-3 gap-2 sm:gap-3 text-left shadow-sm">
              
              {/* Box 1: Estimated Delivery Time (ETA) */}
              <div className="flex flex-col justify-between">
                <div className="flex items-center gap-1.5 text-secondary mb-1">
                  <Clock className="w-4 h-4 shrink-0" />
                  <span className="text-[10px] sm:text-xs font-bold text-slate-600 leading-tight">
                    Estimated Delivery Time (ETA)
                  </span>
                </div>
                <p className="text-xs sm:text-sm lg:text-base font-black text-darkNavy font-['Outfit']">
                  {activeEta}
                </p>
              </div>

              {/* Box 2: Current Location */}
              <div className="flex flex-col justify-between border-x border-secondary/20 px-2 sm:px-3">
                <div className="flex items-center gap-1.5 text-secondary mb-1">
                  <MapPin className="w-4 h-4 shrink-0" />
                  <span className="text-[10px] sm:text-xs font-bold text-slate-600 leading-tight">
                    Current Location
                  </span>
                </div>
                <p className="text-xs sm:text-sm font-black text-darkNavy font-['Outfit'] truncate">
                  {activeLocation}
                </p>
              </div>

              {/* Box 3: Last Updated */}
              <div className="flex flex-col justify-between pl-1 sm:pl-2">
                <div className="flex items-center gap-1.5 text-secondary mb-1">
                  <RefreshCw className="w-4 h-4 shrink-0" />
                  <span className="text-[10px] sm:text-xs font-bold text-slate-600 leading-tight">
                    Last Updated
                  </span>
                </div>
                <p className="text-xs sm:text-sm font-black text-darkNavy font-['Outfit']">
                  {activeLastUpdated}
                </p>
              </div>

            </div>

            {/* Bottom Row: Tracking Instructions & Contact Support CTA */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
              
              {/* Left: Tracking Instructions */}
              <div className="flex-1 bg-lightBlue/60 p-3 rounded-2xl border border-softBlue flex items-center gap-2.5">
                <div className="w-5 h-5 rounded-full bg-primary text-white flex items-center justify-center shrink-0">
                  <Info className="w-3.5 h-3.5" />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-darkNavy">Tracking Instructions</p>
                  <p className="text-[10px] text-slate-500 leading-tight">
                    Enter your booking ID to get real-time updates on your shipment.
                  </p>
                </div>
              </div>

              {/* Right: Contact Support Action Button */}
              <Link
                to="/support"
                className="bg-[#D60000] hover:bg-[#B80000] active:bg-[#990000] text-white px-4 py-3 rounded-2xl text-xs font-extrabold flex items-center justify-between gap-3 shadow hover:shadow-md transition-all group shrink-0"
              >
                <div className="flex items-center gap-2">
                  <Headphones className="w-4 h-4 text-secondary group-hover:scale-110 transition-transform" />
                  <div>
                    <span className="block text-[10px] text-slate-300 font-semibold leading-none">Need Help?</span>
                    <span className="text-xs font-bold text-white">Contact Support</span>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-white group-hover:translate-x-1 transition-transform ml-1" />
              </Link>

            </div>

          </div>
        </div>

      </div>

    </div>
  );
};

export default TrackVehicle;
