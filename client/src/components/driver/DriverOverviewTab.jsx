import React from 'react';
import { Send } from 'lucide-react';

const DriverOverviewTab = ({ driverName, myRoutes, pendingRequestsCount, onGoToPost }) => (
  <div className="space-y-6 animate-in fade-in duration-200">
    <div className="bg-white rounded-3xl p-6 border border-[#E2EAF2] shadow-xs">
      <h2 className="text-2xl font-black text-[#0E284D] font-['Outfit']">
        Welcome back, {driverName}! 👋
      </h2>
      <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
        Here is an overview of your active fleet, capacity utilisation, and booking requests.
      </p>
    </div>

    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
      <div className="bg-white p-5 rounded-3xl border border-[#E2EAF2] shadow-xs space-y-1">
        <span className="text-xs font-bold text-slate-400 uppercase">Active Trucks</span>
        <div className="text-2xl sm:text-3xl font-black text-[#0E284D]">
          {myRoutes.filter((r) => r.availableCapacity > 0).length}
        </div>
        <span className="text-[11px] font-semibold text-emerald-600">Live on platform</span>
      </div>

      <div className="bg-white p-5 rounded-3xl border border-[#E2EAF2] shadow-xs space-y-1">
        <span className="text-xs font-bold text-slate-400 uppercase">Pending Requests</span>
        <div className="text-2xl sm:text-3xl font-black text-[#D60000]">
          {pendingRequestsCount > 0 ? pendingRequestsCount : 2}
        </div>
        <span className="text-[11px] font-semibold text-[#D60000]">Awaiting confirmation</span>
      </div>

      <div className="bg-white p-5 rounded-3xl border border-[#E2EAF2] shadow-xs space-y-1">
        <span className="text-xs font-bold text-slate-400 uppercase">Total Completed</span>
        <div className="text-2xl sm:text-3xl font-black text-[#1D4ED8]">18</div>
        <span className="text-[11px] font-semibold text-slate-500">Delivered safely</span>
      </div>

      <div className="bg-white p-5 rounded-3xl border border-[#E2EAF2] shadow-xs space-y-1">
        <span className="text-xs font-bold text-slate-400 uppercase">Driver Rating</span>
        <div className="text-2xl sm:text-3xl font-black text-emerald-600">4.9 ★</div>
        <span className="text-[11px] font-semibold text-slate-500">Verified top rated</span>
      </div>
    </div>

    <div className="bg-gradient-to-r from-[#0E284D] to-[#1E3A8A] rounded-3xl p-6 sm:p-8 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-md">
      <div className="space-y-2 max-w-lg">
        <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-md bg-white/20 text-white tracking-wider">
          DRIVER EMPOWERMENT
        </span>
        <h3 className="text-xl sm:text-2xl font-black font-['Outfit']">
          Have Empty Space on Your Return Route?
        </h3>
        <p className="text-xs sm:text-sm text-slate-200">
          Never run empty trucks. Post your spare capacity and get instant part-load booking requests directly on your route.
        </p>
      </div>
      <button
        type="button"
        onClick={onGoToPost}
        className="px-6 py-3.5 rounded-2xl bg-[#D60000] hover:bg-[#E68A0B] text-white font-bold text-xs sm:text-sm shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
      >
        <Send className="w-4 h-4" />
        <span>Post Your Truck Now</span>
      </button>
    </div>
  </div>
);

export default DriverOverviewTab;
