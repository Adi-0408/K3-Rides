import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import {
  Calculator,
  MapPin,
  Scale,
  Truck,
  ArrowRight,
  ShieldCheck,
  Info,
  AlertCircle,
  Loader2,
  Sparkles,
  Clock,
  Headphones,
  CheckCircle,
  Zap,
  Handshake,
  ChevronDown,
  RefreshCw,
  Compass,
  Check
} from 'lucide-react';
import { MAHARASHTRA_CITIES } from '../utils/constants';

const PriceCalculator = () => {
  const [pickupCity, setPickupCity] = useState('Mumbai');
  const [deliveryCity, setDeliveryCity] = useState('Pune');
  const [goodsWeight, setGoodsWeight] = useState(1500);
  const [truckType, setTruckType] = useState('Tata Ace');
  const [locationAssistance, setLocationAssistance] = useState(false);

  const [estimate, setEstimate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const truckTypes = [
    'Tata Ace',
    'Pickup Truck',
    'Mini Truck',
    'Light Commercial Vehicle',
    'Medium Truck',
    'Heavy Truck',
    'Container Truck',
    'Trailer Truck',
  ];

  const handleCalculate = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.calculateEstimate({
        pickupCity,
        deliveryCity,
        goodsWeight,
        truckType,
        locationAssistance,
      });

      if (res.success && res.estimate) {
        setEstimate(res.estimate);

        // Store user-submitted form details from Price Calculator for Admin Panel
        try {
          const userObj = JSON.parse(localStorage.getItem('k3_user') || '{}');
          const quoteId = `CALC-${Math.floor(1000 + Math.random() * 9000)}`;
          const existing = JSON.parse(localStorage.getItem('k3_navbar_submissions') || '[]');
          const newQuote = {
            id: quoteId,
            page: 'Price Calculator',
            pageIcon: 'calculator',
            title: `${pickupCity} to ${deliveryCity} Freight Quotation`,
            customer: userObj.name || 'Verified Shipper',
            phone: userObj.phone || '9876512345',
            email: userObj.email || 'customer@k3transport.com',
            details: {
              pickupCity,
              deliveryCity,
              route: `${pickupCity} → ${deliveryCity} (${res.estimate.estimatedDistanceKm} km)`,
              goodsWeight: `${goodsWeight} kg`,
              truckType,
              estimatedFare: `₹${res.estimate.totalEstimatedAmount.toLocaleString('en-IN')}`,
              locationAssistance: locationAssistance ? 'Yes (Loading / Unloading included)' : 'No',
              insuranceIncluded: 'Yes (3% comprehensive transit cover)',
              gstAmount: `₹${res.estimate.gstAmount.toLocaleString('en-IN')}`
            },
            status: 'Quotation Sent',
            date: 'Today, ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            badgeClass: 'bg-purple-50 text-purple-700 border-purple-200'
          };
          localStorage.setItem('k3_navbar_submissions', JSON.stringify([newQuote, ...existing]));
          window.dispatchEvent(new CustomEvent('k3_data_updated'));
        } catch (e) {
          console.warn('Could not store calculator submission:', e);
        }
      } else {
        setError(res.message || 'Error generating price estimate');
      }
    } catch (err) {
      setError(err.message || 'Failed to communicate with pricing engine');
    } finally {
      setLoading(false);
    }
  };

  const handleBookWithEstimate = () => {
    navigate(
      `/book?truckType=${encodeURIComponent(truckType)}&pickup=${encodeURIComponent(
        pickupCity
      )}&delivery=${encodeURIComponent(deliveryCity)}&weight=${goodsWeight}&assistance=${locationAssistance ? 'true' : 'false'}`
    );
  };

  return (
    <div className="min-h-screen bg-lightBlue overflow-x-hidden pb-12 sm:pb-16">
      {/* ========================================================
          1. PREMIUM TRUCK-THEMED HERO BANNER WITH NAVY & GOLD THEME
         ======================================================== */}
        <section className="relative bg-[#0A1C36] text-white overflow-hidden pt-6 pb-20 sm:pb-24 lg:pb-28">
          {/* Subtle World Map Dotted Pattern Overlay on Navy (Left Side Only) */}
          <div
            className="absolute inset-y-0 left-0 w-full lg:w-1/2 opacity-15 pointer-events-none z-0"
            style={{
              backgroundImage: `radial-gradient(#60A5FA 1px, transparent 1px)`,
              backgroundSize: '24px 24px',
            }}
          />

          {/* Right Side: Highway Container Truck Image with Crystal Clear Visibility */}
          <div className="absolute top-0 right-0 w-full lg:w-3/5 xl:w-1/2 h-full overflow-hidden pointer-events-none z-0">
            <img
              src="/images/hero-truck.jpg"
              alt="K3 Transport Modern Highway Cargo Truck"
              className="w-full h-full object-cover object-[center_right] brightness-100 contrast-[1.02] filter-none"
              loading="eager"
              fetchPriority="high"
            />
            {/* Subtle edge-only fade on the far left edge of image container to blend into navy background while keeping truck 100% crystal clear */}
            <div className="absolute inset-y-0 left-0 w-20 sm:w-28 bg-gradient-to-r from-[#0A1C36] to-transparent pointer-events-none hidden lg:block" />
            <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0A1C36] via-[#0A1C36]/60 to-transparent pointer-events-none lg:hidden" />
          </div>

          {/* Decorative Golden Ambient Glows */}
          <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-[#D60000]/10 rounded-full blur-3xl pointer-events-none" />

          {/* Hero Content Container */}
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl lg:max-w-3xl space-y-4 sm:space-y-5">
              
              {/* K3 Transport Logo Brand Header */}
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <div className="flex space-x-1">
                    <span className="w-1.5 h-6 bg-white/40 transform -skew-x-12 rounded-sm" />
                    <span className="w-1.5 h-6 bg-white/70 transform -skew-x-12 rounded-sm" />
                    <span className="w-1.5 h-6 bg-[#F59E0B] transform -skew-x-12 rounded-sm" />
                  </div>
                  <span className="text-2xl sm:text-3xl font-black font-['Outfit'] tracking-tight text-white">
                    K3 <span className="text-[#D60000]">TRANSPORT</span>
                  </span>
                </div>
                <div className="h-5 w-px bg-white/20 hidden sm:block" />
                <span className="text-[11px] font-semibold text-slate-300 tracking-wider uppercase hidden sm:block">
                  Book Trucks • Find Loads
                </span>
              </div>

              {/* Real-Time Fare Estimator Golden Badge */}
              <div className="pt-1">
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#D60000]/15 border border-[#D60000]/40 text-[#D60000] text-xs font-bold uppercase tracking-wider backdrop-blur-md shadow-sm">
                  <Calculator className="w-3.5 h-3.5 text-[#D60000]" />
                  <span>Real-Time Fare Estimator</span>
                </span>
              </div>

              {/* Main Headline */}
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black font-['Outfit'] tracking-tight text-white leading-tight">
                Transport <span className="text-[#F59E0B] drop-shadow-sm">Price Calculator</span>
              </h1>

              {/* Subtitle with Vertical Gold Bar Indicator */}
              <div className="flex items-start gap-3 max-w-xl">
                <div className="w-1.5 h-12 bg-gradient-to-b from-[#F59E0B] to-[#B80000] rounded-full shrink-0 mt-0.5 shadow-sm" />
                <p className="text-xs sm:text-sm text-slate-200 font-normal leading-relaxed">
                  Compute transparent, distance-based freight tariffs instantly before booking any commercial truck.
                </p>
              </div>

              {/* Feature Badges Row */}
              <div className="flex flex-wrap items-center gap-4 sm:gap-6 pt-2 text-xs font-semibold text-slate-200">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#D60000]" />
                  <span>100% Secure</span>
                </div>
                <div className="h-3.5 w-px bg-white/20" />
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-[#D60000]" />
                  <span>Instant Result</span>
                </div>
                <div className="h-3.5 w-px bg-white/20" />
                <div className="flex items-center gap-2">
                  <Handshake className="w-4 h-4 text-[#D60000]" />
                  <span>Trusted Partner</span>
                </div>
              </div>

            </div>
          </div>

          {/* Elegant Bottom Wave Transition with Golden Accent Line */}
          <div className="absolute bottom-0 left-0 right-0 w-full overflow-hidden leading-none z-10 pointer-events-none">
            <svg
              className="relative block w-full h-10 sm:h-14 lg:h-16 text-lightBlue"
              viewBox="0 0 1440 80"
              fill="currentColor"
              preserveAspectRatio="none"
            >
              <path d="M0,0 C380,75 1060,75 1440,0 L1440,80 L0,80 Z" />
            </svg>
            <svg
              className="absolute bottom-0 left-0 right-0 w-full h-10 sm:h-14 lg:h-16 pointer-events-none"
              viewBox="0 0 1440 80"
              fill="none"
              preserveAspectRatio="none"
            >
              <path
                d="M0,2 C380,77 1060,77 1440,2"
                stroke="url(#heroGoldDivider)"
                strokeWidth="3.5"
              />
              <defs>
                <linearGradient id="heroGoldDivider" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.2" />
                  <stop offset="25%" stopColor="#F59E0B" stopOpacity="0.85" />
                  <stop offset="65%" stopColor="#FCD34D" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.3" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </section>

        {/* ========================================================
            2. MAIN CARDS CONTAINER (OVERLAPPING CARDS GRID)
           ======================================================== */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 sm:-mt-12 lg:-mt-16 relative z-20 pb-12">
          {error && (
            <div className="mb-6 p-4 bg-red-50 text-red-700 text-xs sm:text-sm rounded-2xl flex items-center gap-3 border border-red-200 shadow-sm animate-in fade-in">
              <AlertCircle className="w-5 h-5 shrink-0 text-red-500" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* ----------------------------------------------------
                LEFT CARD: CONSIGNMENT PARAMETERS FORM
               ---------------------------------------------------- */}
            <div className="lg:col-span-7 bg-white rounded-3xl sm:rounded-[28px] p-6 sm:p-8 border border-softBlue shadow-[0_20px_50px_-10px_rgba(10,28,54,0.12)] space-y-6">
              
              {/* Card Header with Calculator Badge */}
              <div className="flex items-center gap-4 pb-4 border-b border-softBlue/60">
                <div className="w-12 h-12 rounded-full bg-[#0D2446] text-white flex items-center justify-center shadow-md shrink-0">
                  <Calculator className="w-5 h-5 text-secondary" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg sm:text-xl font-black text-black font-['Outfit'] tracking-tight">
                    Consignment Parameters
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">
                    Provide route and vehicle details to calculate exact estimates
                  </p>
                </div>
              </div>

              {/* Calculator Form */}
              <form onSubmit={handleCalculate} className="space-y-4 sm:space-y-5">
                
                {/* Cities Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  
                  {/* Pickup City */}
                  <div>
                    <label className="block text-xs font-bold text-black mb-1.5 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-secondary" />
                      <span>Pickup City</span>
                    </label>
                    <div className="relative rounded-2xl border border-softBlue bg-lightBlue/20 hover:border-secondary focus-within:border-secondary focus-within:ring-2 focus-within:ring-secondary/20 transition-all shadow-sm">
                      <div className="absolute left-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-lightOrange text-secondary flex items-center justify-center pointer-events-none z-10">
                        <MapPin className="w-4 h-4" />
                      </div>
                      <select
                        value={pickupCity}
                        onChange={(e) => setPickupCity(e.target.value)}
                        required
                        className="w-full text-xs sm:text-sm font-semibold text-black pl-12 pr-10 py-3.5 rounded-2xl bg-transparent focus:outline-none appearance-none cursor-pointer"
                      >
                        {MAHARASHTRA_CITIES.map((city) => (
                          <option key={city} value={city} className="text-black font-medium py-1">
                            {city}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                    </div>
                  </div>

                  {/* Delivery Destination City */}
                  <div>
                    <label className="block text-xs font-bold text-black mb-1.5 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-secondary" />
                      <span>Delivery Destination City</span>
                    </label>
                    <div className="relative rounded-2xl border border-softBlue bg-lightBlue/20 hover:border-secondary focus-within:border-secondary focus-within:ring-2 focus-within:ring-secondary/20 transition-all shadow-sm">
                      <div className="absolute left-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-lightOrange text-secondary flex items-center justify-center pointer-events-none z-10">
                        <MapPin className="w-4 h-4" />
                      </div>
                      <select
                        value={deliveryCity}
                        onChange={(e) => setDeliveryCity(e.target.value)}
                        required
                        className="w-full text-xs sm:text-sm font-semibold text-black pl-12 pr-10 py-3.5 rounded-2xl bg-transparent focus:outline-none appearance-none cursor-pointer"
                      >
                        {MAHARASHTRA_CITIES.map((city) => (
                          <option key={city} value={city} className="text-black font-medium py-1">
                            {city}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                    </div>
                  </div>

                </div>

                {/* Truck Type & Goods Weight Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  
                  {/* Truck Type */}
                  <div>
                    <label className="block text-xs font-bold text-black mb-1.5 flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5 text-secondary" />
                      <span>Truck Type</span>
                    </label>
                    <div className="relative rounded-2xl border border-softBlue bg-lightBlue/20 hover:border-secondary focus-within:border-secondary focus-within:ring-2 focus-within:ring-secondary/20 transition-all shadow-sm">
                      <div className="absolute left-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-lightOrange text-secondary flex items-center justify-center pointer-events-none">
                        <Truck className="w-4 h-4" />
                      </div>
                      <select
                        value={truckType}
                        onChange={(e) => setTruckType(e.target.value)}
                        className="appearance-none w-full text-xs sm:text-sm font-semibold text-black pl-12 pr-10 py-3.5 rounded-2xl bg-transparent focus:outline-none cursor-pointer"
                        style={{ backgroundImage: 'none' }}
                      >
                        {truckTypes.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                    </div>
                  </div>

                  {/* Goods Weight (in KG) */}
                  <div>
                    <label className="block text-xs font-bold text-black mb-1.5 flex items-center gap-1.5">
                      <Scale className="w-3.5 h-3.5 text-secondary" />
                      <span>Goods Weight (in KG)</span>
                    </label>
                    <div className="relative rounded-2xl border border-softBlue bg-lightBlue/20 hover:border-secondary focus-within:border-secondary focus-within:ring-2 focus-within:ring-secondary/20 transition-all shadow-sm">
                      <div className="absolute left-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-lightOrange text-secondary flex items-center justify-center pointer-events-none">
                        <Scale className="w-4 h-4" />
                      </div>
                      <input
                        type="number"
                        min={50}
                        max={40000}
                        value={goodsWeight}
                        onChange={(e) => setGoodsWeight(Number(e.target.value))}
                        required
                        className="w-full text-xs sm:text-sm font-semibold text-black pl-12 pr-4 py-3.5 rounded-2xl bg-transparent focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      />
                    </div>
                  </div>

                </div>

                {/* Location Assistance & Ground Crew Checkbox Box (Golden/Amber Tinted) */}
                <div
                  onClick={() => setLocationAssistance(!locationAssistance)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 select-none ${
                    locationAssistance
                      ? 'bg-lightOrange border-secondary shadow-sm'
                      : 'bg-lightOrange/40 border-secondary/30 hover:bg-lightOrange/70'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-colors ${
                        locationAssistance
                          ? 'bg-secondary border-secondary text-white'
                          : 'border-secondary/60 bg-white'
                      }`}
                    >
                      {locationAssistance && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>

                    <div className="w-8 h-8 rounded-full bg-lightOrange text-secondary flex items-center justify-center shrink-0">
                      <Headphones className="w-4 h-4" />
                    </div>

                    <div>
                      <span className="text-xs sm:text-sm font-bold text-black block">
                        Location Assistance & Ground Crew
                      </span>
                      <p className="text-[11px] text-slate-500 leading-tight">
                        Requires on-ground parking/dock navigation & cargo assistance
                      </p>
                    </div>
                  </div>

                  <span className="text-xs sm:text-sm font-black text-secondary bg-white px-3.5 py-1 rounded-full border border-secondary/30 shadow-sm shrink-0">
                    +₹600
                  </span>
                </div>

                {/* Calculate Transport Price Action Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-2 relative group overflow-hidden bg-[#D60000] hover:bg-[#B80000] active:bg-[#990000] text-white font-extrabold py-4 px-6 rounded-2xl shadow-md transition-all duration-300 flex items-center justify-center gap-3 disabled:opacity-50 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin text-white" />
                      <span className="text-sm font-extrabold tracking-wide">Computing Optimal Tariff...</span>
                    </>
                  ) : (
                    <>
                      <Calculator className="w-5 h-5 text-white group-hover:rotate-12 transition-transform duration-300" />
                      <span className="text-sm sm:text-base font-extrabold tracking-wide">
                        Calculate Transport Price
                      </span>
                      <span className="w-7 h-7 rounded-full bg-white text-[#D60000] flex items-center justify-center group-hover:translate-x-1 transition-transform shadow-md ml-1">
                        <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                      </span>
                    </>
                  )}
                </button>

              </form>
            </div>

            {/* ----------------------------------------------------
                RIGHT CARD: INSTANT TARIFF CALCULATION (ESTIMATE)
               ---------------------------------------------------- */}
            <div className="lg:col-span-5 bg-white rounded-3xl sm:rounded-[28px] p-6 sm:p-8 border border-softBlue shadow-[0_20px_50px_-10px_rgba(10,28,54,0.12)] space-y-6">
              
              {/* Card Header with Calculator Badge */}
              <div className="flex items-center gap-4 pb-4 border-b border-softBlue/60">
                <div className="w-12 h-12 rounded-full bg-[#0D2446] text-white flex items-center justify-center shadow-md shrink-0">
                  <Calculator className="w-5 h-5 text-secondary" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg sm:text-xl font-black text-black font-['Outfit'] tracking-tight">
                    Instant Tariff Calculation
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">
                    Fill in the pickup and destination city to receive an instant transparent quote with complete tax breakdown.
                  </p>
                </div>
              </div>

              {/* Card Body: Conditional between Initial State & Calculated Estimate */}
              {estimate ? (
                /* ================= CALCULATED ESTIMATE VIEW ================= */
                <div className="space-y-5 animate-in fade-in duration-300">
                  
                  {/* Status Banner */}
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Fare Estimation Result
                    </span>
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-lightOrange text-secondary border border-secondary/30 flex items-center gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5 text-secondary" />
                      <span>Standard Tariff</span>
                    </span>
                  </div>

                  {/* Route & Distance Badge */}
                  <div className="flex items-center justify-between p-3 bg-lightBlue/40 rounded-xl border border-softBlue text-xs font-bold text-black">
                    <div className="flex items-center gap-2">
                      <span className="text-primary font-bold">{estimate.pickupCity}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                      <span className="text-secondary font-bold">{estimate.deliveryCity}</span>
                    </div>
                    <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-white border border-softBlue text-slate-600">
                      {estimate.estimatedDistanceKm} KM transit
                    </span>
                  </div>

                  {/* Highlight Amount Box (Navy & Golden) */}
                  <div className="p-5 bg-gradient-to-r from-[#0C2340] to-[#143B6B] text-white rounded-2xl shadow-md border border-blue-900/40 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-secondary/15 rounded-full blur-2xl pointer-events-none" />
                    <div className="relative z-10 flex items-center justify-between">
                      <div>
                        <p className="text-xs text-slate-300 font-medium">Total Estimated Price</p>
                        <p className="text-3xl sm:text-4xl font-black text-secondary font-['Outfit'] mt-1 tracking-tight drop-shadow-sm">
                          ₹{estimate.totalEstimatedAmount?.toLocaleString('en-IN')}
                        </p>
                        <p className="text-[10px] text-slate-300 mt-0.5">All taxes & fuel surcharge included</p>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-extrabold text-white bg-white/20 px-3 py-1 rounded-lg border border-white/30 backdrop-blur-sm">
                          {estimate.truckType}
                        </span>
                        <p className="text-[11px] text-secondary font-semibold mt-2">
                          Weight: {estimate.goodsWeight} kg
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Itemized Cost Breakdown */}
                  <div className="space-y-2.5 text-xs bg-lightBlue/30 p-4 rounded-2xl border border-softBlue">
                    <div className="flex justify-between text-slate-600 pb-1.5 border-b border-softBlue/60">
                      <span>Base Freight Cost ({estimate.estimatedDistanceKm} km):</span>
                      <span className="font-bold text-black">
                        ₹{estimate.baseTransportCost?.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-600 pb-1.5 border-b border-softBlue/60">
                      <span>Loading & Securing Charges:</span>
                      <span className="font-bold text-black">
                        ₹{estimate.loadingHandlingCharges?.toLocaleString('en-IN')}
                      </span>
                    </div>
                    {estimate.locationAssistanceFee > 0 && (
                      <div className="flex justify-between text-secondary bg-lightOrange p-2 rounded-xl border border-secondary/30 font-bold">
                        <span>Location Assistance & Ground Crew:</span>
                        <span>+₹{estimate.locationAssistanceFee?.toLocaleString('en-IN')}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-slate-600 pb-1.5 border-b border-softBlue/60">
                      <span>Transit Insurance Protection:</span>
                      <span className="font-bold text-black">
                        ₹{estimate.transitInsurance?.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-600 pt-0.5">
                      <span>Standard Logistics GST (5%):</span>
                      <span className="font-bold text-black">
                        ₹{estimate.gstAmount?.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>

                  {/* Notice Box */}
                  <div className="p-3 bg-lightOrange rounded-xl border border-secondary/30 text-[11px] text-darkNavy flex items-start gap-2">
                    <Info className="w-4 h-4 text-secondary shrink-0 mt-0.5" />
                    <span>
                      <strong>Notice:</strong> All calculated fares are accurate estimates based on standard national tariffs. Final invoice confirmed upon pickup inspection.
                    </span>
                  </div>

                  {/* Action Buttons: Book Transport with Estimate */}
                  <button
                    onClick={handleBookWithEstimate}
                    className="w-full flex items-center justify-center gap-2 bg-secondary hover:bg-secondary-hover text-white text-xs sm:text-sm font-extrabold py-4 rounded-xl shadow-lg hover:shadow-orange-glow transition-all"
                  >
                    <span>Book With This Estimate</span>
                    <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                  </button>
                </div>
              ) : (
                /* ================= INITIAL EMPTY STATE VIEW (MATCHING REFERENCE IMAGE) ================= */
                <div className="space-y-6">
                  
                  {/* Center Graphic Illustration: Skyline + Folded Map with Route + Orange Cargo Truck */}
                  <div className="relative w-full h-56 sm:h-64 rounded-2xl overflow-hidden bg-gradient-to-b from-blue-50/50 via-slate-50/80 to-white flex items-center justify-center p-1 sm:p-2 border border-slate-100">
                    
                    {/* High-Fidelity SVG Vector Graphic Recreating the Reference Illustration */}
                    <svg
                      viewBox="0 0 520 260"
                      className="w-full h-full object-contain"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      {/* Background Soft City Skyline Silhouette */}
                      <g opacity="0.38">
                        {/* Soft Clouds */}
                        <path
                          d="M40 50 Q60 35 85 42 Q105 30 130 42 Q145 34 160 50 L40 50 Z"
                          fill="#CBD5E1"
                        />
                        <path
                          d="M390 35 Q410 22 435 28 Q455 18 475 32 L390 32 Z"
                          fill="#CBD5E1"
                        />

                        {/* Skyline Buildings Left */}
                        <rect x="25" y="65" width="26" height="110" rx="3" fill="#CBD5E1" />
                        <rect x="56" y="48" width="32" height="127" rx="3" fill="#94A3B8" />
                        <rect x="94" y="80" width="24" height="95" rx="3" fill="#CBD5E1" />
                        <rect x="122" y="58" width="30" height="117" rx="3" fill="#94A3B8" />
                        <rect x="158" y="75" width="26" height="100" rx="3" fill="#E2E8F0" />
                        <rect x="188" y="85" width="34" height="90" rx="3" fill="#CBD5E1" />
                        <rect x="226" y="68" width="28" height="107" rx="3" fill="#E2E8F0" />

                        {/* Skyline Buildings Right */}
                        <rect x="315" y="75" width="28" height="100" rx="3" fill="#E2E8F0" />
                        <rect x="348" y="52" width="30" height="123" rx="3" fill="#CBD5E1" />
                        <rect x="475" y="62" width="36" height="113" rx="3" fill="#94A3B8" />
                        <rect x="440" y="42" width="30" height="133" rx="3" fill="#CBD5E1" />
                        <rect x="410" y="70" width="26" height="105" rx="3" fill="#E2E8F0" />
                        <rect x="382" y="88" width="24" height="87" rx="3" fill="#CBD5E1" />
                      </g>

                      {/* Road Ground Platform */}
                      <path d="M0 175 L520 175 L520 260 L0 260 Z" fill="#F8FAFC" />
                      <line x1="0" y1="175" x2="520" y2="175" stroke="#E2E8F0" strokeWidth="1.5" />

                      {/* ---------------- 3D FOLDED ROUTE MAP ---------------- */}
                      <g transform="translate(18, 55)">
                        {/* Map Panel 1 (Left Fold in Perspective) */}
                        <polygon
                          points="20,80 115,55 115,145 20,170"
                          fill="#FFFFFF"
                          stroke="#CBD5E1"
                          strokeWidth="1.5"
                        />
                        {/* Map Panel 2 (Center Fold in Perspective) */}
                        <polygon
                          points="115,55 205,78 205,168 115,145"
                          fill="#F1F5F9"
                          stroke="#CBD5E1"
                          strokeWidth="1.5"
                        />
                        {/* Map Panel 3 (Right Fold in Perspective) */}
                        <polygon
                          points="205,78 295,52 295,142 205,168"
                          fill="#FFFFFF"
                          stroke="#CBD5E1"
                          strokeWidth="1.5"
                        />

                        {/* Topography Contours on Map */}
                        <path
                          d="M30 135 Q70 105 110 115 T195 125 T285 105"
                          stroke="#E2E8F0"
                          strokeWidth="2.5"
                          fill="none"
                        />
                        <path
                          d="M25 152 Q75 138 112 132 T200 150 T290 128"
                          stroke="#E2E8F0"
                          strokeWidth="1.5"
                          fill="none"
                        />

                        {/* Route Highway Path (Vibrant Blue Dotted Curve) */}
                        <path
                          d="M50 125 C90 100, 130 145, 175 112 C210 95, 245 120, 268 115"
                          stroke="#0284C7"
                          strokeWidth="4"
                          strokeDasharray="7 4"
                          strokeLinecap="round"
                          fill="none"
                        />

                        {/* Pickup City Blue Pin Marker */}
                        <g transform="translate(50, 125)">
                          <ellipse cx="0" cy="3" rx="7" ry="3" fill="#0F172A" opacity="0.25" />
                          <path
                            d="M0 -26 C-9 -26 -13 -19 -13 -12 C-13 -4 0 0 0 0 C0 0 13 -4 13 -12 C13 -19 9 -26 0 -26 Z"
                            fill="#0284C7"
                          />
                          <circle cx="0" cy="-13" r="5" fill="#FFFFFF" />
                        </g>

                        {/* Destination City Orange Pin Marker */}
                        <g transform="translate(268, 115)">
                          <ellipse cx="0" cy="3" rx="7" ry="3" fill="#0F172A" opacity="0.25" />
                          <path
                            d="M0 -26 C-9 -26 -13 -19 -13 -12 C-13 -4 0 0 0 0 C0 0 13 -4 13 -12 C13 -19 9 -26 0 -26 Z"
                            fill="#F97316"
                          />
                          <circle cx="0" cy="-13" r="5" fill="#FFFFFF" />
                        </g>

                        {/* Center Giant Blue Location Pin (Navigation Landmark) */}
                        <g transform="translate(160, 68)">
                          <ellipse cx="0" cy="5" rx="12" ry="4" fill="#0F172A" opacity="0.3" />
                          <path
                            d="M0 -42 C-14 -42 -22 -30 -22 -19 C-22 -6 0 0 0 0 C0 0 22 -6 22 -19 C22 -30 14 -42 0 -42 Z"
                            fill="#0284C7"
                          />
                          <circle cx="0" cy="-21" r="8" fill="#FFFFFF" />
                        </g>
                      </g>

                      {/* ---------------- ORANGE TATA HIGHWAY CARGO TRUCK ---------------- */}
                      <g transform="translate(350, 75)">
                        {/* Truck Ground Shadow */}
                        <ellipse cx="58" cy="142" rx="56" ry="10" fill="#0F172A" opacity="0.38" />

                        {/* Dual Wheels & Mudguards */}
                        <rect x="10" y="118" width="20" height="26" rx="5" fill="#1E293B" />
                        <rect x="86" y="118" width="20" height="26" rx="5" fill="#1E293B" />
                        <circle cx="20" cy="131" r="5.5" fill="#64748B" />
                        <circle cx="96" cy="131" r="5.5" fill="#64748B" />

                        {/* Main Cabin Body (Vibrant Orange Gradient) */}
                        <path
                          d="M16 48 Q20 22 34 18 L82 18 Q96 22 100 48 L104 112 Q104 122 94 122 L22 122 Q12 122 12 112 Z"
                          fill="url(#truckOrangeGradient)"
                        />

                        {/* Roof Wind Deflector Fairing */}
                        <path
                          d="M30 18 L86 18 L92 6 Q58 2 24 6 Z"
                          fill="#D97706"
                        />

                        {/* Big Panoramic Windshield Glass */}
                        <path
                          d="M20 28 L96 28 L92 64 L24 64 Z"
                          fill="#0F2B48"
                        />
                        {/* Windshield Gloss Sky Reflection */}
                        <path
                          d="M25 32 L56 32 L44 60 L24 60 Z"
                          fill="#38BDF8"
                          opacity="0.55"
                        />

                        {/* Side View Mirrors with Brackets */}
                        <rect x="2" y="38" width="7" height="22" rx="2.5" fill="#0F172A" />
                        <rect x="107" y="38" width="7" height="22" rx="2.5" fill="#0F172A" />
                        <line x1="9" y1="48" x2="16" y2="48" stroke="#0F172A" strokeWidth="2.5" />
                        <line x1="100" y1="48" x2="107" y2="48" stroke="#0F172A" strokeWidth="2.5" />

                        {/* Front Black Protective Grille */}
                        <rect x="22" y="72" width="72" height="32" rx="5" fill="#1E293B" />
                        <line x1="28" y1="79" x2="88" y2="79" stroke="#475569" strokeWidth="2" />
                        <line x1="28" y1="87" x2="88" y2="87" stroke="#475569" strokeWidth="2" />
                        <line x1="28" y1="95" x2="88" y2="95" stroke="#475569" strokeWidth="2" />

                        {/* TATA Chrome Center Badge */}
                        <rect x="44" y="80" width="28" height="9" rx="3" fill="#0F172A" stroke="#475569" strokeWidth="1" />
                        <text
                          x="58"
                          y="87"
                          textAnchor="middle"
                          fill="#FFFFFF"
                          fontSize="6.5"
                          fontWeight="900"
                          fontFamily="sans-serif"
                          letterSpacing="1"
                        >
                          TATA
                        </text>

                        {/* Xenon High-Beam Headlights with Chrome Bezel */}
                        <rect x="14" y="100" width="16" height="13" rx="3" fill="#FEF08A" stroke="#E2E8F0" strokeWidth="1.5" />
                        <rect x="86" y="100" width="16" height="13" rx="3" fill="#FEF08A" stroke="#E2E8F0" strokeWidth="1.5" />
                        <circle cx="22" cy="106" r="3.5" fill="#FFFFFF" />
                        <circle cx="94" cy="106" r="3.5" fill="#FFFFFF" />

                        {/* Heavy-Duty Lower Bumper & Skid Plate */}
                        <rect x="18" y="115" width="80" height="9" rx="3" fill="#334155" />
                        <rect x="42" y="117" width="32" height="5" rx="1.5" fill="#1E293B" />
                      </g>

                      {/* Gradients */}
                      <defs>
                        <linearGradient id="truckOrangeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#EA580C" />
                          <stop offset="30%" stopColor="#F97316" />
                          <stop offset="70%" stopColor="#FB923C" />
                          <stop offset="100%" stopColor="#EA580C" />
                        </linearGradient>
                      </defs>
                    </svg>

                  </div>

                  {/* Guarantee Features Row (3 Columns matching the reference image) */}
                  <div className="grid grid-cols-3 border-t border-slate-100 pt-5 text-center">
                    
                    {/* Quick Quote */}
                    <div className="flex flex-col items-center px-1">
                      <Clock className="w-5 h-5 text-black mb-1" />
                      <span className="text-xs font-bold text-black">Quick Quote</span>
                    </div>

                    {/* Transparent Pricing */}
                    <div className="flex flex-col items-center px-1 border-x border-slate-200">
                      <ShieldCheck className="w-5 h-5 text-black mb-1" />
                      <span className="text-xs font-bold text-black">Transparent Pricing</span>
                    </div>

                    {/* Dedicated Support */}
                    <div className="flex flex-col items-center px-1">
                      <Headphones className="w-5 h-5 text-black mb-1" />
                      <span className="text-xs font-bold text-black">Dedicated Support</span>
                    </div>

                  </div>

                </div>
              )}

            </div>

          </div>
        </div>
      </div>
  );
};

export default PriceCalculator;
