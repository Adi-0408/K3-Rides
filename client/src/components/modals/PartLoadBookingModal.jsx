import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  X,
  Truck,
  MapPin,
  Calendar,
  Scale,
  Package,
  Phone,
  User,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowRight,
  ShieldCheck,
  Flag,
  Sparkles,
  Info
} from 'lucide-react';

const GOODS_TYPES = [
  'General Freight / Cartons',
  'Agricultural Produce (Jaggery, Vegetables, Grains)',
  'Industrial Spares & Hardware',
  'Textiles, Garments & Yarn',
  'Household Furniture & Shifting',
  'Electronic Appliances & IT Goods',
  'FMCG & Packaged Foods',
  'Other Commercial Goods'
];

const PartLoadBookingModal = ({ isOpen, onClose, truck, onBookingSuccess }) => {
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    customerName: '',
    customerPhone: '',
    cargoWeight: '',
    goodsType: 'General Freight / Cartons',
    goodsDescription: '',
    pickupAddress: '',
    deliveryAddress: '',
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingSuccessData, setBookingSuccessData] = useState(null);

  // Initialize customer details from user context if logged in
  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        customerName: prev.customerName || user.name || '',
        customerPhone: prev.customerPhone || user.phone || '',
      }));
    }
  }, [user, isOpen]);

  // Handle escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !truck) return null;

  const unit = truck.capacityUnit || 'KG';
  const availableCap = Number(truck.availableCapacity) || 0;
  const requestedWeight = parseFloat(formData.cargoWeight) || 0;
  const isOverbooked = requestedWeight > availableCap;

  // Fare estimation
  const estFare =
    requestedWeight > 0
      ? unit === 'Ton'
        ? Math.round(requestedWeight * (truck.pricePerTon || 800)) + 150
        : Math.round(requestedWeight * 3) + 150
      : 0;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name === 'customerPhone') {
      const nums = value.replace(/\D/g, '').slice(0, 10);
      setFormData((prev) => ({ ...prev, [name]: nums }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }

    if (errors[name]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[name];
        return copy;
      });
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.customerName.trim() || formData.customerName.trim().length < 2) {
      newErrors.customerName = 'Please enter your name';
    }

    if (!/^\d{10}$/.test(formData.customerPhone)) {
      newErrors.customerPhone = 'Please enter a valid 10-digit mobile number';
    }

    if (!formData.cargoWeight || requestedWeight <= 0) {
      newErrors.cargoWeight = `Please enter cargo weight in ${unit}`;
    } else if (isOverbooked) {
      newErrors.cargoWeight = `Weight exceeds available truck space (${availableCap} ${unit})`;
    }

    if (!formData.pickupAddress.trim()) {
      newErrors.pickupAddress = 'Please specify pickup address/landmark';
    }

    if (!formData.deliveryAddress.trim()) {
      newErrors.deliveryAddress = 'Please specify delivery address/landmark';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    setIsSubmitting(true);
    setErrors({});

    try {
      const payload = {
        cargoWeight: requestedWeight,
        weightUnit: unit,
        goodsType: formData.goodsType,
        goodsDescription: formData.goodsDescription.trim(),
        pickupAddress: formData.pickupAddress.trim(),
        deliveryAddress: formData.deliveryAddress.trim(),
        customerName: formData.customerName.trim(),
        customerPhone: formData.customerPhone.trim(),
      };

      const res = await api.bookPartLoad(truck._id, payload);

      if (res.success && res.booking) {
        setBookingSuccessData(res.booking);
        if (onBookingSuccess) {
          onBookingSuccess(res.booking);
        }
      } else {
        throw new Error(res.message || 'Booking request failed');
      }
    } catch (err) {
      setErrors({ form: err.message || 'Failed to submit booking request' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetModal = () => {
    setBookingSuccessData(null);
    setFormData({
      customerName: user?.name || '',
      customerPhone: user?.phone || '',
      cargoWeight: '',
      goodsType: 'General Freight / Cartons',
      goodsDescription: '',
      pickupAddress: '',
      deliveryAddress: '',
    });
    setErrors({});
    onClose();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-2xs animate-in fade-in duration-200 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-auto animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#0E284D] to-[#1D4ED8] p-5 sm:p-6 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-[#D60000]">
              <Truck className="w-6 h-6 text-[#D60000]" />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-white/20 tracking-wider">
                PART-LOAD TRUCK SPACE BOOKING
              </span>
              <h3 className="text-xl font-black font-['Outfit'] mt-0.5">
                Book Space on {truck.truckNumber}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/10 text-white/80 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Truck Route & Capacity Strip */}
        <div className="bg-[#EDF5FD] px-5 py-3 border-b border-[#CFE4F9] flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 font-bold text-[#0E284D]">
            <MapPin className="w-4 h-4 text-[#D60000]" />
            <span>{truck.pickupLocation || truck.pickupCity}</span>
            <span className="text-slate-400">─────→</span>
            <Flag className="w-4 h-4 text-emerald-600" />
            <span>{truck.destinationLocation || truck.destinationCity}</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-slate-600">
              Driver: <strong>{truck.driverName}</strong>
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold border border-emerald-200">
              Available: {availableCap} {unit}
            </span>
          </div>
        </div>

        {/* Content View */}
        <div className="p-5 sm:p-6 max-h-[75vh] overflow-y-auto">
          {bookingSuccessData ? (
            /* Success View */
            <div className="text-center py-6 space-y-4 animate-in fade-in zoom-in-95 duration-200">
              <div className="w-16 h-16 rounded-full bg-emerald-100 border-2 border-emerald-400 text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
                <CheckCircle2 className="w-9 h-9 text-emerald-600" />
              </div>

              <div className="space-y-1">
                <span className="px-3 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                  BOOKING REQUEST SUBMITTED
                </span>
                <h4 className="text-2xl font-black text-[#0E284D] font-['Outfit']">
                  Booking Request Sent to Driver!
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 max-w-sm mx-auto">
                  Driver <strong>{truck.driverName}</strong> has been notified on their dashboard to accept your booking for <strong>{bookingSuccessData.cargoWeight} {unit}</strong>.
                </p>
              </div>

              {/* Summary Card */}
              <div className="bg-[#F8FAFC] rounded-2xl p-4 border border-slate-200 text-left text-xs space-y-2 max-w-sm mx-auto">
                <div className="flex justify-between pb-1.5 border-b border-slate-200">
                  <span className="text-slate-500 font-semibold">Booking ID:</span>
                  <span className="font-extrabold text-[#0E284D]">#{bookingSuccessData.bookingId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-semibold">Trip Route:</span>
                  <span className="font-bold text-slate-800">
                    {bookingSuccessData.pickupCity} → {bookingSuccessData.destinationCity}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-semibold">Booked Weight:</span>
                  <span className="font-extrabold text-[#1D4ED8]">
                    {bookingSuccessData.cargoWeight} {bookingSuccessData.weightUnit || unit}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-semibold">Estimated Fare:</span>
                  <span className="font-extrabold text-[#D60000]">
                    ₹{bookingSuccessData.totalFare}
                  </span>
                </div>
                <div className="flex justify-between pt-1 border-t border-slate-200">
                  <span className="text-slate-500 font-semibold">Status:</span>
                  <span className="font-extrabold text-[#D60000] bg-amber-50 px-2 py-0.5 rounded border border-[#D60000]">
                    Pending Driver Confirmation
                  </span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleResetModal}
                  className="px-8 py-3 rounded-xl bg-[#D60000] hover:bg-[#E68A0B] text-white font-bold text-xs sm:text-sm shadow-md transition-all cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            /* Booking Form */
            <form onSubmit={handleSubmit} className="space-y-4">
              {errors.form && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{errors.form}</span>
                </div>
              )}

              {/* Customer Contact */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Your Full Name <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative flex items-center border border-slate-200 rounded-xl bg-white focus-within:border-[#D60000] transition-all">
                    <span className="pl-3 pr-2 text-slate-400">
                      <User className="w-4 h-4" />
                    </span>
                    <input
                      type="text"
                      name="customerName"
                      value={formData.customerName}
                      onChange={handleInputChange}
                      placeholder="Enter your name"
                      className="w-full py-2.5 pr-3 text-xs sm:text-sm font-semibold text-slate-800 placeholder-slate-400 focus:outline-none bg-transparent"
                    />
                  </div>
                  {errors.customerName && (
                    <p className="text-[11px] font-semibold text-rose-500">{errors.customerName}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Mobile Number <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative flex items-center border border-slate-200 rounded-xl bg-white focus-within:border-[#D60000] transition-all">
                    <span className="pl-3 pr-2 text-slate-400">
                      <Phone className="w-4 h-4" />
                    </span>
                    <input
                      type="tel"
                      name="customerPhone"
                      value={formData.customerPhone}
                      onChange={handleInputChange}
                      placeholder="10 digit mobile"
                      maxLength={10}
                      className="w-full py-2.5 pr-3 text-xs sm:text-sm font-semibold text-slate-800 placeholder-slate-400 focus:outline-none bg-transparent"
                    />
                  </div>
                  {errors.customerPhone && (
                    <p className="text-[11px] font-semibold text-rose-500">{errors.customerPhone}</p>
                  )}
                </div>
              </div>

              {/* Cargo Weight & Goods Type */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-700">
                      Goods Weight ({unit}) <span className="text-rose-500">*</span>
                    </label>
                    <span className="text-[11px] font-bold text-emerald-600">
                      Max: {availableCap} {unit}
                    </span>
                  </div>
                  <div
                    className={`relative flex items-center border rounded-xl bg-white transition-all ${
                      isOverbooked
                        ? 'border-rose-400 bg-rose-50/30'
                        : 'border-slate-200 focus-within:border-[#D60000]'
                    }`}
                  >
                    <span className="pl-3 pr-2 text-slate-400">
                      <Scale className="w-4 h-4" />
                    </span>
                    <input
                      type="number"
                      name="cargoWeight"
                      value={formData.cargoWeight}
                      onChange={handleInputChange}
                      placeholder={`Enter weight in ${unit}`}
                      min="1"
                      step="any"
                      className="w-full py-2.5 pr-3 text-xs sm:text-sm font-semibold text-slate-800 placeholder-slate-400 focus:outline-none bg-transparent"
                    />
                    <span className="pr-3 text-xs font-bold text-slate-500">{unit}</span>
                  </div>
                  {errors.cargoWeight && (
                    <p className="text-[11px] font-semibold text-rose-500">{errors.cargoWeight}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Goods Category <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative flex items-center border border-slate-200 rounded-xl bg-white focus-within:border-[#D60000] transition-all">
                    <span className="pl-3 pr-2 text-slate-400">
                      <Package className="w-4 h-4" />
                    </span>
                    <select
                      name="goodsType"
                      value={formData.goodsType}
                      onChange={handleInputChange}
                      className="w-full py-2.5 pr-3 text-xs sm:text-sm font-semibold text-slate-800 focus:outline-none bg-transparent appearance-none cursor-pointer"
                    >
                      {GOODS_TYPES.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Overbooking Alert Warning if entered weight > available capacity */}
              {isOverbooked && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-300 text-rose-700 text-xs font-semibold flex items-start gap-2.5 animate-in fade-in">
                  <AlertCircle className="w-4 h-4 text-rose-600 mt-0.5 shrink-0" />
                  <div>
                    <span className="font-bold">Overbooking Prevented: </span>
                    <span>
                      You requested <strong>{requestedWeight} {unit}</strong>, but only <strong>{availableCap} {unit}</strong> are available on this truck. Please reduce the goods weight to proceed.
                    </span>
                  </div>
                </div>
              )}

              {/* Pickup & Delivery Addresses */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Pickup Location & Landmark <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="pickupAddress"
                    value={formData.pickupAddress}
                    onChange={handleInputChange}
                    placeholder="e.g. Market Yard Gate 2, Sangli"
                    className="w-full py-2.5 px-3 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#D60000]"
                  />
                  {errors.pickupAddress && (
                    <p className="text-[11px] font-semibold text-rose-500">{errors.pickupAddress}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Delivery Destination Landmark <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="deliveryAddress"
                    value={formData.deliveryAddress}
                    onChange={handleInputChange}
                    placeholder="e.g. MIDC Industrial Area, Satara"
                    className="w-full py-2.5 px-3 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#D60000]"
                  />
                  {errors.deliveryAddress && (
                    <p className="text-[11px] font-semibold text-rose-500">{errors.deliveryAddress}</p>
                  )}
                </div>
              </div>

              {/* Goods Details Optional */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  Goods Details (Optional)
                </label>
                <input
                  type="text"
                  name="goodsDescription"
                  value={formData.goodsDescription}
                  onChange={handleInputChange}
                  placeholder="e.g. 5 boxes of electronic hardware, fragile handling needed"
                  className="w-full py-2.5 px-3 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#D60000]"
                />
              </div>

              {/* Estimated Fare Box */}
              {requestedWeight > 0 && !isOverbooked && (
                <div className="p-3.5 rounded-2xl bg-gradient-to-r from-[#EDF5FD] to-[#EAF5FF] border border-[#CFE4F9] flex items-center justify-between text-xs">
                  <div>
                    <span className="text-slate-500 font-semibold block">Estimated Fare</span>
                    <span className="text-lg font-black text-[#D60000]">₹{estFare}</span>
                  </div>
                  <div className="text-right text-[11px] text-slate-500">
                    Includes ₹150 handling fee · Direct driver payment
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting || isOverbooked}
                  className="w-full py-3.5 rounded-2xl bg-[#D60000] hover:bg-[#E68A0B] active:bg-[#D57F08] text-white font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed group"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                      <span>Sending Booking Request to Driver...</span>
                    </>
                  ) : (
                    <>
                      <span>Confirm & Send Booking Request</span>
                      <ArrowRight className="w-4 h-4 text-white group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};

export default PartLoadBookingModal;
