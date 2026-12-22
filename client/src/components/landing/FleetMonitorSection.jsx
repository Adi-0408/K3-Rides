import React, { useState } from 'react';
import {
  Search,
  Truck,
  MapPin,
  Scale,
  RotateCcw,
  LayoutGrid,
  ChevronDown,
  Route,
  Calendar,
  Phone,
} from 'lucide-react';
import { DEFAULT_REFERENCE_TRUCKS, scrollToDownloadApp } from './homeData';
import AdvertiseBannerStrip from '../common/AdvertiseBannerStrip';

const FleetMonitorSection = () => {
  const [statusSearchQuery, setStatusSearchQuery] = useState('');
  const [filterPickup, setFilterPickup] = useState('Kolhapur (MH)');
  const [filterDest, setFilterDest] = useState('Aurangabad');
  const [filterTruckType, setFilterTruckType] = useState('Heavy Duty');
  const [filterMaxCap, setFilterMaxCap] = useState('10 Ton');

  return (
    <section
      id="for-customers"
      className="relative py-16 md:py-24 bg-transparent overflow-hidden scroll-mt-20 reveal-on-scroll"
    >
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-7">
        <AdvertiseBannerStrip audience="customer" />
        <div className="bg-[#D8ECFD] border border-[#B9DCFE] rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xs card-hover-lift">
          <div className="space-y-1.5">
            <span className="inline-block bg-white text-slate-800 text-[11px] font-bold px-3.5 py-1 rounded-full uppercase tracking-wider shadow-xs border border-white/60">
              K3 TRANSPORT LIVE FLEET MONITOR
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 font-['Outfit'] tracking-tight">
              Find Verified Trucks for Every Load
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 max-w-2xl leading-relaxed">
              Choose from our trusted fleet of trucks, verified for safety and reliability. Book easily, track in real-time, and move your goods with confidence.
            </p>
          </div>

          <div className="w-full md:w-80 relative shrink-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={statusSearchQuery}
              onChange={(e) => setStatusSearchQuery(e.target.value)}
              placeholder="Search truck, city, or route..."
              className="w-full pl-9 pr-8 py-2.5 rounded-xl bg-white border border-[#B9DCFE] text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#D60000] shadow-xs"
            />
            {statusSearchQuery && (
              <button
                type="button"
                onClick={() => setStatusSearchQuery('')}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-[#FEF6E9] flex items-center justify-center shrink-0">
                <Truck className="w-4 h-4 text-[#D60000]" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Search Filter Available Trucks</h3>
            </div>
            <span className="text-xs font-medium text-slate-500">
              4,512 trucks available nationwide
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 sm:gap-4 items-end text-xs">
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 block">
                Pickup Location <span className="text-[#D60000]">*</span>
              </label>
              <div className="relative flex items-center border border-slate-200 rounded-xl bg-white px-3 py-2.5 shadow-2xs">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mr-2" />
                <select
                  value={filterPickup}
                  onChange={(e) => setFilterPickup(e.target.value)}
                  style={{ WebkitAppearance: 'none', MozAppearance: 'none', appearance: 'none' }}
                  className="w-full appearance-none bg-transparent bg-none font-semibold text-slate-800 focus:outline-none cursor-pointer pr-6"
                >
                  <option value="Kolhapur (MH)">Kolhapur (MH)</option>
                  <option value="Mumbai (MH)">Mumbai (MH)</option>
                  <option value="Pune (MH)">Pune (MH)</option>
                  <option value="Satara (MH)">Satara (MH)</option>
                  <option value="Sangli (MH)">Sangli (MH)</option>
                  <option value="Aurangabad">Aurangabad</option>
                  <option value="All">All Cities</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 pointer-events-none shrink-0" />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 block">
                Drop Location <span className="text-[#D60000]">*</span>
              </label>
              <div className="relative flex items-center border border-slate-200 rounded-xl bg-white px-3 py-2.5 shadow-2xs">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mr-2" />
                <select
                  value={filterDest}
                  onChange={(e) => setFilterDest(e.target.value)}
                  style={{ WebkitAppearance: 'none', MozAppearance: 'none', appearance: 'none' }}
                  className="w-full appearance-none bg-transparent bg-none font-semibold text-slate-800 focus:outline-none cursor-pointer pr-6"
                >
                  <option value="Aurangabad">Aurangabad</option>
                  <option value="Mumbai (MH)">Mumbai (MH)</option>
                  <option value="Pune (MH)">Pune (MH)</option>
                  <option value="Satara (MH)">Satara (MH)</option>
                  <option value="Kolhapur (MH)">Kolhapur (MH)</option>
                  <option value="Nagpur">Nagpur</option>
                  <option value="Nashik">Nashik</option>
                  <option value="Solapur">Solapur</option>
                  <option value="All">All Cities</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 pointer-events-none shrink-0" />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 block">
                Truck Type <span className="text-[#D60000]">*</span>
              </label>
              <div className="relative flex items-center border border-slate-200 rounded-xl bg-white px-3 py-2.5 shadow-2xs">
                <Truck className="w-3.5 h-3.5 text-slate-400 shrink-0 mr-2" />
                <select
                  value={filterTruckType}
                  onChange={(e) => setFilterTruckType(e.target.value)}
                  style={{ WebkitAppearance: 'none', MozAppearance: 'none', appearance: 'none' }}
                  className="w-full appearance-none bg-transparent bg-none font-semibold text-slate-800 focus:outline-none cursor-pointer pr-6"
                >
                  <option value="Heavy Duty">Heavy Duty</option>
                  <option value="Maxi Truck">Maxi Truck</option>
                  <option value="Trailer Truck">Trailer Truck</option>
                  <option value="Container Truck">Container Truck</option>
                  <option value="Macho Truck">Macho Truck</option>
                  <option value="All">All Types</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 pointer-events-none shrink-0" />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 block">
                Max Capacity <span className="text-[#D60000]">*</span>
              </label>
              <div className="relative flex items-center border border-slate-200 rounded-xl bg-white px-3 py-2.5 shadow-2xs">
                <Scale className="w-3.5 h-3.5 text-slate-400 shrink-0 mr-2" />
                <select
                  value={filterMaxCap}
                  onChange={(e) => setFilterMaxCap(e.target.value)}
                  style={{ WebkitAppearance: 'none', MozAppearance: 'none', appearance: 'none' }}
                  className="w-full appearance-none bg-transparent bg-none font-semibold text-slate-800 focus:outline-none cursor-pointer pr-6"
                >
                  <option value="10 Ton">10 Ton</option>
                  <option value="16 Ton">16 Ton</option>
                  <option value="24 Ton">24 Ton</option>
                  <option value="32 Ton">32 Ton</option>
                  <option value="40 Ton">40 Ton</option>
                  <option value="All">All Capacities</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 pointer-events-none shrink-0" />
              </div>
            </div>

            <div>
              <button
                type="button"
                onClick={() => {
                  setFilterPickup('Kolhapur (MH)');
                  setFilterDest('Aurangabad');
                  setFilterTruckType('Heavy Duty');
                  setFilterMaxCap('10 Ton');
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-[#F8FAFC] hover:bg-slate-100 active:bg-slate-200 text-slate-700 font-semibold text-xs transition-colors cursor-pointer flex items-center justify-center gap-2 border border-slate-200 shadow-2xs"
              >
                <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                <span>Reset Filters</span>
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs select-none">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-slate-600 mr-1">Quick Filters:</span>

            <div className="px-3.5 py-1.5 rounded-lg font-bold flex items-center gap-1.5 bg-[#D60000] text-white shadow-xs cursor-default pointer-events-none">
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>All</span>
            </div>

            <div className="px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 bg-white border border-slate-200 text-slate-700 cursor-default pointer-events-none">
              <span className="w-2 h-2 rounded-full bg-[#12A150]" />
              <span>Available</span>
              <ChevronDown className="w-3 h-3 text-slate-400 ml-0.5" />
            </div>

            <div className="px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 bg-white border border-slate-200 text-slate-700 cursor-default pointer-events-none">
              <span className="w-2 h-2 rounded-full bg-[#D60000]" />
              <span>Booked</span>
              <ChevronDown className="w-3 h-3 text-slate-400 ml-0.5" />
            </div>
          </div>

          <div className="text-slate-500 font-medium">Showing 4 verified trucks</div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {DEFAULT_REFERENCE_TRUCKS.slice(0, 4).map((truck) => {
            const isAvailable = truck.isAvailableToday && truck.status.toLowerCase() !== 'booked';
            return (
              <div
                key={truck._id || truck.truckNumber}
                className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-3.5 group card-hover-lift"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-7 h-7 rounded-lg bg-[#FEF6E9] flex items-center justify-center shrink-0">
                      <Truck className="w-3.5 h-3.5 text-[#D60000]" />
                    </div>
                    <h4 className="text-sm font-black text-slate-900 font-['Outfit'] truncate">
                      {truck.truckType}
                    </h4>
                  </div>

                  <span
                    className={`text-[10px] font-black px-2 py-0.5 rounded tracking-wider shrink-0 uppercase whitespace-nowrap ${
                      isAvailable
                        ? 'bg-[#EAFBF3] text-[#12A150] border border-[#C5F3DB]'
                        : 'bg-amber-50 text-[#D60000] border border-[#D60000]'
                    }`}
                  >
                    {truck.statusBadgeText || (isAvailable ? '+ AVAILABLE' : 'BOOKED')}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700 pt-0.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Route className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="font-semibold truncate">{truck.routeText}</span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <Truck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="font-semibold">{truck.sizeText}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 font-semibold block uppercase tracking-wider">
                      Cargo Capacity
                    </span>
                    <span className="text-sm font-black text-slate-900 block mt-0.5">
                      {truck.cargoCapacityText}
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 font-semibold block uppercase tracking-wider">
                      Available Today
                    </span>
                    <span className="text-sm font-black text-[#12A150] block mt-0.5">
                      {truck.availableTodayText}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={scrollToDownloadApp}
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-2.5 rounded-lg text-xs font-bold whitespace-nowrap shadow-xs transition-colors cursor-pointer btn-lift bg-[#D60000] hover:bg-[#B80000] active:bg-[#990000] text-white"
                  >
                    <Calendar className="w-3.5 h-3.5 shrink-0" />
                    <span>Book Now</span>
                  </button>

                  <button
                    type="button"
                    onClick={scrollToDownloadApp}
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-2.5 rounded-lg bg-white border border-[#12A150] hover:bg-emerald-50 text-[#12A150] text-xs font-bold whitespace-nowrap transition-colors cursor-pointer btn-lift"
                  >
                    <Phone className="w-3.5 h-3.5 shrink-0" />
                    <span>Call Driver</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FleetMonitorSection;
