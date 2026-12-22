import React from 'react';
import { X, Truck, PhoneCall, MessageSquare } from 'lucide-react';

const DriverContactModal = ({ truck, onClose, onWhatsApp }) => {
  if (!truck) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-md w-full max-h-[90dvh] overflow-y-auto p-5 sm:p-6 space-y-5 border-2 border-[#CFE8FF] shadow-2xl relative animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#CFE8FF] border border-[#B8DCFF] flex items-center justify-center text-[#D60000]">
            <Truck className="w-6 h-6 text-[#D60000]" />
          </div>
          <div>
            <h3 className="text-base font-black text-black">Book Verified Truck</h3>
            <p className="text-xs text-slate-500">{truck.type}</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#EAF5FF]/80 border border-[#CFE8FF] space-y-2 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-slate-500 font-semibold">Driver Name:</span>
            <span className="font-bold text-black text-right">{truck.driverName}</span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-slate-500 font-semibold">Route:</span>
            <span className="font-bold text-black text-right">
              {truck.origin} → {truck.destination}
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-slate-500 font-semibold">Status:</span>
            <span className="font-extrabold text-emerald-600 text-right">
              {truck.statusBadgeText || truck.status}
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-slate-500 font-semibold">Verification:</span>
            <span className="font-extrabold text-emerald-600 text-right">✓ 100% Aadhaar &amp; RC Verified</span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-slate-500 font-semibold">Est. Fare:</span>
            <span className="font-black text-[#D60000] text-sm">{truck.fareEstimate}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-3 pt-1">
          <a
            href={`tel:${truck.driverPhone}`}
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#D60000] hover:bg-[#B80000] active:bg-[#990000] text-white text-xs font-bold shadow-sm transition-all"
          >
            <PhoneCall className="w-4 h-4 text-white" />
            <span>Call Directly</span>
          </a>

          <button
            type="button"
            onClick={() => {
              onWhatsApp(truck);
              onClose();
            }}
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-all cursor-pointer"
          >
            <MessageSquare className="w-4 h-4" />
            <span>WhatsApp</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default DriverContactModal;
