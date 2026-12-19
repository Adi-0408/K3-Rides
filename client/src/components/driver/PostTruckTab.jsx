import React from 'react';
import {
  Truck,
  ShieldCheck,
  Zap,
  IndianRupee,
  Handshake,
  AlertCircle,
  User,
  ChevronDown,
  Scale,
  Package,
  CheckCircle2,
  Info,
  MapPin,
  Flag,
  Calendar,
  Loader2,
  Send,
  RotateCcw,
} from 'lucide-react';
import { DRIVER_CITIES, DRIVER_TRUCK_TYPES } from './driverConstants';
import { findVehicleByType } from '../../constants/vehicles';

const PostTruckTab = ({
  formData,
  setFormData,
  formErrors,
  calculatedAvailableCapacity,
  isSubmitting,
  vehicleTypes = [],
  onInputChange,
  onSubmit,
  onReset,
}) => {
  const truckTypeOptions =
    vehicleTypes.length > 0 ? vehicleTypes.map((v) => v.name) : DRIVER_TRUCK_TYPES;
  const selectedVehicle = findVehicleByType(formData.truckType, vehicleTypes);

  return (
  <div className="space-y-5 animate-in fade-in duration-200">
    <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#E2EAF2] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-[#D60000] flex items-center justify-center text-white shrink-0 shadow-sm">
          <Truck className="w-7 h-7 text-white" />
        </div>
        <div>
          <h2 className="text-2xl sm:text-[26px] font-black text-[#0E284D] font-['Outfit'] tracking-tight">
            Post Your Truck
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
            Share your available truck space and get more bookings
          </p>
        </div>
      </div>

      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#EBF9F1] border border-[#B7EBCA] text-[#16A34A] text-xs sm:text-sm font-bold shrink-0 self-start sm:self-auto">
        <ShieldCheck className="w-4 h-4 text-[#16A34A] shrink-0" />
        <span>Your Post will be visible to verified users only</span>
      </div>
    </div>

    <div className="bg-white rounded-3xl p-5 sm:p-7 lg:p-8 border border-[#E2EAF2] shadow-xs">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-3xl overflow-hidden border border-[#CFE4F9]/80 shadow-sm">
            <img
              src="/images/driver-post-truck.png"
              alt="K3 Transport Truck"
              className="w-full h-auto object-cover"
              onError={(e) => {
                e.target.src = '/images/driver-modal-truck.png';
              }}
            />
          </div>

          <div className="space-y-4 pt-1">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-full bg-[#EBF4FE] text-[#1D4ED8] flex items-center justify-center shrink-0">
                <Zap className="w-5 h-5 text-[#1D4ED8] fill-[#1D4ED8]" />
              </div>
              <span className="text-sm font-extrabold text-[#0E284D]">
                Get more load on your route
              </span>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-full bg-[#EBF4FE] text-[#1D4ED8] flex items-center justify-center shrink-0">
                <IndianRupee className="w-5 h-5 text-[#1D4ED8] stroke-[2.5]" />
              </div>
              <span className="text-sm font-extrabold text-[#0E284D]">
                Increase your earnings
              </span>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-full bg-[#EBF4FE] text-[#1D4ED8] flex items-center justify-center shrink-0">
                <Handshake className="w-5 h-5 text-[#1D4ED8]" />
              </div>
              <span className="text-sm font-extrabold text-[#0E284D]">
                Make better use of your truck
              </span>
            </div>
          </div>
        </div>

        <form onSubmit={onSubmit} className="lg:col-span-7 space-y-6">
          {formErrors.form && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{formErrors.form}</span>
            </div>
          )}

          <div className="space-y-4">
            <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
              <Truck className="w-5 h-5 text-[#1D4ED8]" />
              <h3 className="text-base font-extrabold text-[#0E284D] font-['Outfit']">
                Truck Details
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Truck Number <span className="text-rose-500">*</span>
                </label>
                <div className="relative flex items-center border border-slate-200 hover:border-slate-300 focus-within:border-[#D60000] rounded-xl bg-white transition-all shadow-2xs">
                  <span className="pl-3.5 pr-2 text-slate-400">
                    <User className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    name="truckNumber"
                    value={formData.truckNumber}
                    onChange={onInputChange}
                    placeholder="e.g. MH 12 AB 1234"
                    className="w-full py-2.5 pr-3 text-xs sm:text-sm font-semibold text-slate-800 placeholder-slate-400 focus:outline-none bg-transparent"
                  />
                </div>
                {formErrors.truckNumber && (
                  <p className="text-[11px] font-semibold text-rose-500">{formErrors.truckNumber}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Truck Type <span className="text-rose-500">*</span>
                </label>
                <div className="relative flex items-center border border-slate-200 hover:border-slate-300 focus-within:border-[#D60000] rounded-xl bg-white transition-all shadow-2xs">
                  <span className="pl-3.5 pr-2 text-slate-400">
                    {selectedVehicle?.logoUrl ? (
                      <img
                        src={selectedVehicle.logoUrl}
                        alt={selectedVehicle.name}
                        className="w-6 h-5 object-contain rounded"
                      />
                    ) : (
                      <Truck className="w-4 h-4" />
                    )}
                  </span>
                  <select
                    name="truckType"
                    value={formData.truckType}
                    onChange={onInputChange}
                    className="w-full py-2.5 pr-8 text-xs sm:text-sm font-semibold text-slate-800 focus:outline-none bg-transparent appearance-none cursor-pointer"
                  >
                    <option value="Select Truck Type">Select Truck Type</option>
                    {truckTypeOptions.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                    {formData.truckType &&
                      formData.truckType !== 'Select Truck Type' &&
                      !truckTypeOptions.includes(formData.truckType) && (
                        <option value={formData.truckType}>{formData.truckType}</option>
                      )}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 pointer-events-none" />
                </div>
                {formErrors.truckType && (
                  <p className="text-[11px] font-semibold text-rose-500">{formErrors.truckType}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Total Capacity <span className="text-rose-500">*</span>
                </label>
                <div className="relative flex items-center border border-slate-200 hover:border-slate-300 focus-within:border-[#D60000] rounded-xl bg-white transition-all shadow-2xs overflow-hidden">
                  <span className="pl-3.5 pr-2 text-slate-400">
                    <Scale className="w-4 h-4" />
                  </span>
                  <input
                    type="number"
                    name="totalCapacity"
                    value={formData.totalCapacity}
                    onChange={onInputChange}
                    placeholder="e.g. 500"
                    min="1"
                    step="any"
                    className="w-full py-2.5 pr-2 text-xs sm:text-sm font-semibold text-slate-800 placeholder-slate-400 focus:outline-none bg-transparent"
                  />
                  <div className="relative flex items-center pr-2 border-l border-slate-200 pl-2 bg-slate-50/70">
                    <select
                      name="capacityUnit"
                      value={formData.capacityUnit}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFormData((prev) => ({
                          ...prev,
                          capacityUnit: val,
                          loadedGoodsUnit: val,
                        }));
                      }}
                      className="py-2 pr-5 text-xs font-bold text-slate-700 bg-transparent focus:outline-none cursor-pointer appearance-none"
                    >
                      <option value="KG">KG</option>
                      <option value="Ton">Ton</option>
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-1 pointer-events-none" />
                  </div>
                </div>
                {formErrors.totalCapacity && (
                  <p className="text-[11px] font-semibold text-rose-500">{formErrors.totalCapacity}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Already Loaded Goods <span className="text-rose-500">*</span>
                </label>
                <div className="relative flex items-center border border-slate-200 hover:border-slate-300 focus-within:border-[#D60000] rounded-xl bg-white transition-all shadow-2xs overflow-hidden">
                  <span className="pl-3.5 pr-2 text-slate-400">
                    <Package className="w-4 h-4" />
                  </span>
                  <input
                    type="number"
                    name="alreadyLoadedGoods"
                    value={formData.alreadyLoadedGoods}
                    onChange={onInputChange}
                    placeholder="e.g. 300"
                    min="0"
                    step="any"
                    className="w-full py-2.5 pr-2 text-xs sm:text-sm font-semibold text-slate-800 placeholder-slate-400 focus:outline-none bg-transparent"
                  />
                  <div className="relative flex items-center pr-2 border-l border-slate-200 pl-2 bg-slate-50/70">
                    <select
                      name="loadedGoodsUnit"
                      value={formData.loadedGoodsUnit}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFormData((prev) => ({
                          ...prev,
                          loadedGoodsUnit: val,
                          capacityUnit: val,
                        }));
                      }}
                      className="py-2 pr-5 text-xs font-bold text-slate-700 bg-transparent focus:outline-none cursor-pointer appearance-none"
                    >
                      <option value="KG">KG</option>
                      <option value="Ton">Ton</option>
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-1 pointer-events-none" />
                  </div>
                </div>
                {formErrors.alreadyLoadedGoods && (
                  <p className="text-[11px] font-semibold text-rose-500">
                    {formErrors.alreadyLoadedGoods}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div className="p-3.5 sm:p-4 rounded-2xl bg-[#EBF9F1] border border-[#B7EBCA] flex items-center gap-3 shadow-2xs">
                <CheckCircle2 className="w-7 h-7 text-[#16A34A] shrink-0" />
                <div>
                  <span className="text-[11px] font-bold text-slate-600 block">
                    Available Capacity
                  </span>
                  <span className="text-xl sm:text-2xl font-black text-[#16A34A] font-['Outfit'] tracking-tight">
                    {calculatedAvailableCapacity} {formData.capacityUnit}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Info className="w-4 h-4 text-[#1D4ED8] shrink-0" />
                <span className="leading-tight">
                  Available capacity is calculated automatically
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-4 pt-2">
            <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
              <MapPin className="w-5 h-5 text-[#1D4ED8]" />
              <h3 className="text-base font-extrabold text-[#0E284D] font-['Outfit']">
                Route & Journey
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Pickup Location <span className="text-rose-500">*</span>
                </label>
                <div className="relative flex items-center border border-slate-200 hover:border-slate-300 focus-within:border-[#D60000] rounded-xl bg-white transition-all shadow-2xs">
                  <span className="pl-3.5 pr-2 text-slate-400">
                    <MapPin className="w-4 h-4" />
                  </span>
                  <select
                    name="pickupLocation"
                    value={formData.pickupLocation}
                    onChange={onInputChange}
                    className="w-full py-2.5 pr-8 text-xs sm:text-sm font-semibold text-slate-800 focus:outline-none bg-transparent appearance-none cursor-pointer"
                  >
                    <option value="Select Pickup City">Select Pickup City</option>
                    {DRIVER_CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 pointer-events-none" />
                </div>
                {formErrors.pickupLocation && (
                  <p className="text-[11px] font-semibold text-rose-500">{formErrors.pickupLocation}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Destination Location <span className="text-rose-500">*</span>
                </label>
                <div className="relative flex items-center border border-slate-200 hover:border-slate-300 focus-within:border-[#D60000] rounded-xl bg-white transition-all shadow-2xs">
                  <span className="pl-3.5 pr-2 text-slate-400">
                    <Flag className="w-4 h-4" />
                  </span>
                  <select
                    name="destinationLocation"
                    value={formData.destinationLocation}
                    onChange={onInputChange}
                    className="w-full py-2.5 pr-8 text-xs sm:text-sm font-semibold text-slate-800 focus:outline-none bg-transparent appearance-none cursor-pointer"
                  >
                    <option value="Select Destination City">Select Destination City</option>
                    {DRIVER_CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 pointer-events-none" />
                </div>
                {formErrors.destinationLocation && (
                  <p className="text-[11px] font-semibold text-rose-500">
                    {formErrors.destinationLocation}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Journey Date <span className="text-rose-500">*</span>
                </label>
                <div className="relative flex items-center border border-slate-200 hover:border-slate-300 focus-within:border-[#D60000] rounded-xl bg-white transition-all shadow-2xs">
                  <span className="pl-3.5 pr-2 text-slate-400">
                    <Calendar className="w-4 h-4" />
                  </span>
                  <input
                    type="date"
                    name="journeyDate"
                    value={formData.journeyDate}
                    onChange={onInputChange}
                    className="w-full py-2.5 pr-3 text-xs sm:text-sm font-semibold text-slate-800 focus:outline-none bg-transparent cursor-pointer"
                  />
                </div>
                {formErrors.journeyDate && (
                  <p className="text-[11px] font-semibold text-rose-500">{formErrors.journeyDate}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Goods Details (Optional)
                </label>
                <div className="relative flex items-center border border-slate-200 hover:border-slate-300 focus-within:border-[#D60000] rounded-xl bg-white transition-all shadow-2xs">
                  <input
                    type="text"
                    name="goodsDetails"
                    value={formData.goodsDetails}
                    onChange={onInputChange}
                    placeholder="e.g. Electronic Items, Furniture..."
                    className="w-full py-2.5 px-3.5 text-xs sm:text-sm font-semibold text-slate-800 placeholder-slate-400 focus:outline-none bg-transparent"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row items-center gap-3.5">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto min-w-[200px] py-3.5 px-8 rounded-2xl bg-[#D60000] hover:bg-[#E68A0B] active:bg-[#D57F08] text-white font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70 group"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>Posting Truck...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 text-white group-hover:translate-x-0.5 transition-transform" />
                  <span>Post Truck</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onReset}
              className="w-full sm:w-auto min-w-[140px] py-3.5 px-6 rounded-2xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-bold text-sm shadow-2xs hover:shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 text-slate-600" />
              <span>Reset</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
  );
};

export default PostTruckTab;
