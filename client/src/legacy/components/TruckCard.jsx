import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import TiltCard from '../../components/common/TiltCard';
import {
  Truck,
  ShieldCheck,
  Scale,
  ArrowRight,
  CheckCircle,
  Info,
  X,
  Star,
  User,
  Phone,
  PhoneCall,
  Award,
  Briefcase,
  MapPin,
  ExternalLink,
} from 'lucide-react';

const TruckCard = ({ truck }) => {
  const [showDetails, setShowDetails] = useState(false);
  const navigate = useNavigate();

  // Disable background scrolling and blur body when modal is open
  useEffect(() => {
    if (showDetails) {
      document.body.style.overflow = 'hidden';
      const handleKeyDown = (e) => {
        if (e.key === 'Escape') setShowDetails(false);
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => {
        document.body.style.overflow = '';
        window.removeEventListener('keydown', handleKeyDown);
      };
    } else {
      document.body.style.overflow = '';
    }
  }, [showDetails]);

  // Map provided HD images for Mini Truck, Medium Truck, and Heavy Truck
  const getTruckImage = () => {
    if (truck.type === 'Mini Truck') return '/images/mini-truck.jpg';
    if (truck.type === 'Medium Truck') return '/images/medium-truck.jpg';
    if (truck.type === 'Heavy Truck') return '/images/heavy-truck.jpg';
    return truck.image;
  };
  const truckImageSrc = getTruckImage();

  const handleBookNow = () => {
    try {
      const userObj = JSON.parse(localStorage.getItem('k3_user') || '{}');
      const existing = JSON.parse(localStorage.getItem('k3_navbar_submissions') || '[]');
      const inqId = `TRK-REQ-${Math.floor(100 + Math.random() * 900)}`;
      const newInq = {
        id: inqId,
        page: 'Available Trucks',
        pageIcon: 'truck',
        title: `${truck.name} Fleet Allocation Request`,
        customer: userObj.name || 'Verified Shipper',
        phone: userObj.phone || '9876512345',
        email: userObj.email || 'customer@k3transport.com',
        details: {
          truckType: truck.type,
          truckModel: truck.name,
          capacity: truck.capacity ? `${truck.capacity} kg` : 'Standard Commercial',
          tariff: `₹${truck.ratePerKm || 30} / km`,
          startingFare: `₹${truck.startingPrice || 800}`,
          pickupCity: 'Maharashtra Commercial Corridor',
          status: 'Direct Booking Initiated'
        },
        status: 'In Review',
        date: 'Today, ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200'
      };
      localStorage.setItem('k3_navbar_submissions', JSON.stringify([newInq, ...existing]));
      window.dispatchEvent(new CustomEvent('k3_data_updated'));
    } catch (e) {}
    navigate(`/book?truckId=${truck._id}&truckType=${encodeURIComponent(truck.type)}`);
  };

  const isAvailable = truck.status === 'Available';

  // Driver details resolver with exact requested driver photos and names
  const getDriverDetails = () => {
    const base = truck.driver || {};
    if (truck.name?.includes('Eicher Pro 2059XP')) {
      return {
        ...base,
        name: 'Mohammad Imran',
        avatar: '/images/drivers/driver-mohammad-imran.jpg',
        phone: base.phone || '+91 99302 44102',
        rating: base.rating || 4.8,
        experience: base.experience || '8 Years Exp',
        license: base.license || 'DL-MH06-2015-7721',
      };
    }
    if (truck.name?.includes('BharatBenz 1617R')) {
      return {
        ...base,
        name: 'Mohan Pal',
        avatar: '/images/drivers/driver-mohan-pal.jpg',
        phone: base.phone || '+91 98450 77112',
        rating: base.rating || 5.0,
        experience: base.experience || '12 Years Exp',
        license: base.license || 'DL-HR02-2011-4019',
      };
    }
    if (truck.name?.includes('Ashok Leyland Dost')) {
      return {
        ...base,
        name: base.name || 'Anil Jadhav',
        avatar: '/images/drivers/driver-ashok-leyland.jpg',
        phone: base.phone || '+91 97654 32189',
        rating: base.rating || 4.7,
        experience: base.experience || '4 Years Exp',
        license: base.license || 'DL-MH14-2019-5401',
      };
    }
    if (truck.name?.includes('Tata 407 Gold')) {
      return {
        ...base,
        name: 'Ranjit Singh',
        avatar: '/images/drivers/driver-ranjit-singh.jpg',
        phone: base.phone || '+91 98112 34901',
        rating: base.rating || 4.9,
        experience: base.experience || '9 Years Exp',
        license: base.license || 'DL-PB08-2014-9902',
      };
    }
    if (truck.name?.includes('Mahindra Bolero Maxi Truck')) {
      return {
        ...base,
        name: base.name || 'Sunil Shinde',
        avatar: '/images/drivers/driver-bolero-maxi.jpg',
        phone: base.phone || '+91 98341 87290',
        rating: base.rating || 4.8,
        experience: base.experience || '7 Years Exp',
        license: base.license || 'DL-MH04-2016-3312',
      };
    }
    if (truck.name?.includes('Tata Signa 2823')) {
      return {
        ...base,
        name: base.name || 'Dinesh Patil',
        avatar: '/images/drivers/driver-tata-signa.jpg',
        phone: base.phone || '+91 98901 22340',
        rating: base.rating || 4.9,
        experience: base.experience || '11 Years Exp',
        license: base.license || 'DL-MH12-2012-6124',
      };
    }
    return {
      name: base.name || 'Ramesh Pawar',
      phone: base.phone || '+91 98230 45671',
      rating: base.rating || 4.9,
      experience: base.experience || '6 Years Exp',
      license: base.license || 'DL-MH12-2018-8891',
      avatar: base.avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=85',
    };
  };

  const driver = getDriverDetails();

  return (
    <>
      <TiltCard
        maxTilt={6}
        className="bg-white rounded-2xl border border-softBlue shadow-card hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col justify-between h-full group"
      >
        <div className="flex flex-col flex-1">
          {/* Truck Image Container - Reduced Height & Uniform Aspect */}
          <div className="relative h-36 sm:h-40 w-full overflow-hidden bg-slate-100 shrink-0">
            <img
              src={truckImageSrc}
              alt={truck.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-80" />

            {/* Status Badge */}
            <div className="absolute top-2.5 right-2.5">
              <span
                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-sm backdrop-blur-md ${
                  isAvailable
                    ? 'bg-emerald-500/90 text-white'
                    : 'bg-[#D60000]/90 text-white'
                }`}
              >
                {truck.status}
              </span>
            </div>

            {/* Type Badge */}
            <div className="absolute top-2.5 left-2.5">
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-secondary text-white backdrop-blur-md border border-white/20">
                {truck.type}
              </span>
            </div>

            {/* Registration Number */}
            <div className="absolute bottom-2 left-2.5 text-white">
              <span className="text-[10px] font-mono font-semibold tracking-wider bg-black/65 px-2 py-0.5 rounded border border-white/20">
                {truck.registrationNumber}
              </span>
            </div>
          </div>

          {/* Card Body - Compact and Uniform */}
          <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-start justify-between gap-1">
                <h3 className="font-bold text-darkNavy text-sm leading-snug group-hover:text-secondary transition-colors line-clamp-1">
                  {truck.name}
                </h3>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                {truck.description || 'Verified commercial carrier for industrial and freight logistics.'}
              </p>
            </div>

            {/* Payload & Dimension Specs */}
            <div className="grid grid-cols-2 gap-2 py-1.5 border-y border-softBlue/60 text-xs">
              <div className="flex items-center gap-1.5">
                <Scale className="w-3.5 h-3.5 text-secondary shrink-0" />
                <div className="min-w-0">
                  <p className="text-[9px] text-slate-400 font-semibold uppercase leading-tight">Payload</p>
                  <p className="font-bold text-darkNavy text-xs truncate">{truck.capacity}</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-secondary shrink-0" />
                <div className="min-w-0">
                  <p className="text-[9px] text-slate-400 font-semibold uppercase leading-tight">Cargo Deck</p>
                  <p className="font-bold text-darkNavy text-xs truncate">{truck.dimensions}</p>
                </div>
              </div>
            </div>

            {/* Location Assistance Charge Indicator */}
            <div className="flex items-center justify-between text-[11px] bg-lightOrange/50 border border-softBlue/60 rounded-lg px-2.5 py-1 text-slate-600">
              <span className="flex items-center gap-1 text-[10px] font-medium text-slate-600">
                <MapPin className="w-3 h-3 text-secondary" />
                Location Assistance
              </span>
              <span className="font-bold text-secondary text-[11px]">+₹600</span>
            </div>

            {/* Price Display */}
            <div className="pt-0.5 flex items-baseline justify-between">
              <div>
                <p className="text-[9px] uppercase font-bold text-slate-400">Starting Fare</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-lg font-black text-secondary font-['Outfit']">
                    ₹{truck.startingPrice?.toLocaleString('en-IN')}
                  </span>
                  <span className="text-[10px] text-slate-500 font-medium">+ ₹{truck.ratePerKm}/km</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons in Card Footer - Equal alignment */}
        <div className="p-4 pt-0">
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-softBlue/60">
            <button
              onClick={() => setShowDetails(true)}
              className="btn-shimmer w-full flex items-center justify-center gap-1 py-2 px-2.5 rounded-xl border border-softBlue text-xs font-bold text-darkNavy hover:bg-lightBlue hover:border-secondary transition-all"
            >
              <Info className="w-3.5 h-3.5 text-secondary" />
              <span>Details</span>
            </button>

            <button
              onClick={handleBookNow}
              disabled={!isAvailable}
              className={`btn-shimmer w-full flex items-center justify-center gap-1 py-2 px-2.5 rounded-xl text-xs font-bold transition-all shadow-sm ${
                isAvailable
                  ? 'bg-secondary hover:bg-secondary-hover text-white hover:shadow-orange-glow'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <span>Book Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </TiltCard>

      {/* Complete Truck Details Modal rendered via Portal to escape parent transforms */}
      {showDetails && typeof document !== 'undefined' && createPortal(
        <div
          className="fixed inset-0 z-[99999] overflow-y-auto bg-slate-950/80 backdrop-blur-md p-3 sm:p-6 flex items-center justify-center animate-in fade-in duration-200"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowDetails(false);
          }}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full my-auto max-h-[88vh] flex flex-col border border-softBlue overflow-hidden relative animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Image Header - Pinned at Top */}
            <div className="relative h-44 sm:h-52 w-full bg-slate-900 shrink-0 overflow-hidden">
              <img
                src={truckImageSrc}
                alt={truck.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
              
              <button
                onClick={() => setShowDetails(false)}
                className="absolute top-3.5 right-3.5 z-30 w-9 h-9 rounded-full bg-black/65 hover:bg-black/95 text-white flex items-center justify-center transition-all shadow-xl hover:scale-110 active:scale-95 cursor-pointer ring-1 ring-white/20"
                aria-label="Close details"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="absolute bottom-3.5 left-5 right-5 text-white">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-secondary text-white shadow-sm">
                    {truck.type}
                  </span>
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white/20 text-white backdrop-blur-md">
                    {truck.status}
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-black font-['Outfit']">{truck.name}</h3>
                <p className="text-[11px] text-slate-300 font-mono mt-0.5">
                  Registration: <span className="text-white font-bold">{truck.registrationNumber}</span>
                </p>
              </div>
            </div>

            {/* Modal Body - Scrollable Content */}
            <div className="p-5 sm:p-6 space-y-5 overflow-y-auto flex-1 overscroll-contain">
              {/* About Vehicle */}
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Vehicle Overview</h4>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed mt-1">
                  {truck.description || 'Verified commercial vehicle engineered for heavy-duty freight haulage across regional and interstate freight routes.'}
                </p>
              </div>

              {/* Complete Specifications Grid */}
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2.5">
                  Vehicle Specifications & Tariff
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 bg-lightBlue/60 rounded-xl border border-softBlue">
                    <p className="text-slate-400 text-[10px] uppercase font-bold">Payload Capacity</p>
                    <p className="font-bold text-darkNavy text-sm mt-0.5">{truck.capacity}</p>
                  </div>
                  <div className="p-3 bg-lightBlue/60 rounded-xl border border-softBlue">
                    <p className="text-slate-400 text-[10px] uppercase font-bold">Cargo Dimensions</p>
                    <p className="font-bold text-darkNavy text-sm mt-0.5 truncate">{truck.dimensions}</p>
                  </div>
                  <div className="p-3 bg-lightBlue/60 rounded-xl border border-softBlue">
                    <p className="text-slate-400 text-[10px] uppercase font-bold">Base Tariff</p>
                    <p className="font-bold text-secondary text-sm mt-0.5">₹{truck.startingPrice?.toLocaleString('en-IN')}</p>
                  </div>
                  <div className="p-3 bg-lightBlue/60 rounded-xl border border-softBlue">
                    <p className="text-slate-400 text-[10px] uppercase font-bold">Per Km Rate</p>
                    <p className="font-bold text-secondary text-sm mt-0.5">₹{truck.ratePerKm} / KM</p>
                  </div>
                </div>
              </div>

              {/* Location Assistance Service Details */}
              <div className="p-3.5 bg-lightOrange rounded-2xl border border-softBlue/60 flex items-start justify-between gap-3 text-xs">
                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-secondary/15 flex items-center justify-center text-secondary shrink-0 mt-0.5">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="font-bold text-darkNavy">Location Assistance & Ground Crew (+₹600)</h5>
                    <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                      Optional on-demand assistance for tight warehouse navigation, dock coordination, and driver-assisted cargo alignment.
                    </p>
                  </div>
                </div>
                <span className="font-black text-secondary text-sm shrink-0 bg-white px-2 py-1 rounded-lg border border-softBlue">
                  +₹600
                </span>
              </div>

              {/* Included Features List */}
              {truck.features && truck.features.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                    Included Features & Safety
                  </h4>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {truck.features.map((feat, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-slate-700 bg-lightBlue/50 border border-softBlue/40 p-2 rounded-lg">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="truncate">{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 1. Main Driver Details Section */}
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Assigned Captain & Driver Information
                </h4>
                <div className="p-4 bg-lightBlue/50 rounded-2xl border border-softBlue flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <img
                      src={driver.avatar}
                      alt={driver.name}
                      className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover ring-2 ring-secondary/50 shadow-md shrink-0 bg-slate-200"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <h5 className="text-sm font-bold text-darkNavy">{driver.name}</h5>
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                          Verified
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Logistics Captain • {driver.experience || '6+ Years Experience'}
                      </p>
                      <p className="text-[10px] text-slate-400 font-mono">
                        License: {driver.license || 'DL-COMMERCIAL-VALID'}
                      </p>
                      <div className="flex items-center gap-1 text-[11px] text-[#D60000] font-bold mt-1">
                        <Star className="w-3.5 h-3.5 fill-amber-500 text-[#D60000]" />
                        <span>{driver.rating || 4.9} Rating</span>
                      </div>
                    </div>
                  </div>

                  {/* Driver Contact Button */}
                  <a
                    href={`tel:${driver.phone}`}
                    className="inline-flex items-center justify-center gap-2 bg-[#D60000] hover:bg-[#B80000] active:bg-[#990000] text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all shadow-sm shrink-0"
                  >
                    <PhoneCall className="w-3.5 h-3.5 text-white" />
                    <span>Call Driver ({driver.phone})</span>
                  </a>
                </div>
              </div>

              {/* 2. K3 Transport Platform Information */}
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  K3 Transport Platform & Fleet Management
                </h4>
                <div className="p-4 bg-gradient-to-r from-primary/5 via-primary/10 to-transparent rounded-2xl border border-primary/20 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-secondary flex items-center justify-center text-white shadow-sm font-['Outfit'] font-bold text-base">
                        K3
                      </div>
                      <div>
                        <h5 className="text-sm font-bold text-darkNavy">K3 Transport (k3transport.com)</h5>
                        <p className="text-[11px] text-secondary font-semibold">
                          Smart Freight Logistics & Truck Booking Platform
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-white px-2.5 py-1 rounded-md text-primary border border-primary/20 shadow-xs hidden sm:inline-block">
                      100% Aadhaar & RC Verified
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    K3 Transport connects commercial shippers, businesses, and traders directly with verified truck owners and drivers across Maharashtra and pan-India with fair market pricing and zero broker commissions.
                  </p>

                  <div className="pt-2 border-t border-primary/10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                    <span>
                      Headquarters: <strong className="text-darkNavy">Market Yard, Sangli, Maharashtra</strong>
                    </span>
                    <span>
                      Coordination Desk: <strong className="text-primary font-mono">+91 9570071001</strong>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer - Pinned at Bottom */}
            <div className="p-4 sm:p-5 bg-slate-50 rounded-b-3xl border-t border-slate-200 flex items-center justify-between shrink-0">
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400">Starting Base Tariff</p>
                <div className="flex items-baseline gap-1">
                  <p className="text-xl font-black text-primary font-['Outfit']">
                    ₹{truck.startingPrice?.toLocaleString('en-IN')}
                  </p>
                  <span className="text-[11px] text-slate-500 font-medium">+ ₹{truck.ratePerKm}/km</span>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowDetails(false);
                  handleBookNow();
                }}
                disabled={!isAvailable}
                className="btn-shimmer bg-secondary hover:bg-secondary-hover text-white text-xs font-bold px-6 py-3 rounded-xl shadow-md transition-all flex items-center gap-2"
              >
                <span>Book This Truck</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
};

export default TruckCard;
