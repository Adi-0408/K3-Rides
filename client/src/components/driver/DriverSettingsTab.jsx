import React from 'react';
import { CheckCircle2 } from 'lucide-react';

const DriverSettingsTab = ({
  driverName,
  driverId,
  driverPhone,
  driverAvatar,
  truckNumber,
  truckType,
  onGoToPost,
}) => (
  <div className="space-y-5 animate-in fade-in duration-200">
    <div className="bg-white rounded-3xl p-6 border border-[#E2EAF2] shadow-xs">
      <h2 className="text-2xl font-black text-[#0E284D] font-['Outfit']">
        Driver Profile & Settings
      </h2>
      <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
        Manage your vehicle details and commercial registration
      </p>
    </div>

    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E2EAF2] shadow-xs max-w-2xl space-y-6">
      <div className="flex items-center gap-4 pb-6 border-b border-slate-100">
        <img
          src={driverAvatar}
          alt={driverName}
          className="w-20 h-20 rounded-full object-cover border-4 border-[#CFE8FF] shadow-sm"
        />
        <div>
          <h3 className="text-xl font-bold text-[#0E284D]">{driverName}</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Driver ID: <strong>{driverId}</strong>
          </p>
          <span className="mt-1 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Verified Commercial Carrier</span>
          </span>
        </div>
      </div>

      <div className="space-y-4 text-xs sm:text-sm">
        <div className="flex justify-between py-2 border-b border-slate-100">
          <span className="text-slate-500 font-semibold">Mobile Number:</span>
          <span className="font-bold text-slate-800">{driverPhone}</span>
        </div>
        <div className="flex justify-between py-2 border-b border-slate-100">
          <span className="text-slate-500 font-semibold">Vehicle RC Number:</span>
          <span className="font-bold text-slate-800">{truckNumber}</span>
        </div>
        <div className="flex justify-between py-2 border-b border-slate-100">
          <span className="text-slate-500 font-semibold">Default Truck Type:</span>
          <span className="font-bold text-slate-800">{truckType}</span>
        </div>
        <div className="flex justify-between py-2 border-b border-slate-100">
          <span className="text-slate-500 font-semibold">Registered Base:</span>
          <span className="font-bold text-slate-800">Sangli, Maharashtra</span>
        </div>
      </div>

      <button
        type="button"
        onClick={onGoToPost}
        className="w-full py-3 rounded-2xl bg-[#D60000] hover:bg-[#E68A0B] text-white font-bold text-xs sm:text-sm shadow-xs transition-all"
      >
        Return to Post Your Truck
      </button>
    </div>
  </div>
);

export default DriverSettingsTab;
