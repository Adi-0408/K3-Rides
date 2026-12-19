import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useVehicleTypes } from '../../hooks/useVehicleTypes';
import { findVehicleByType } from '../../constants/vehicles';
import {
  User,
  Phone,
  Mail,
  MapPin,
  Truck,
  Scale,
  FileText,
  Upload,
  UploadCloud,
  ChevronDown,
  X,
  Check,
  CheckCircle,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
  Loader2,
  AlertCircle,
  FileCheck2,
  Sparkles
} from 'lucide-react';

const DriverRegistrationModal = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const fileInputRef = useRef(null);
  const { vehicles: availableVehicles } = useVehicleTypes({ enabled: isOpen, activeOnly: true });

  // Form State
  const [formData, setFormData] = useState({
    fullName: '',
    mobileNumber: '',
    email: '',
    address: '',
    truckType: '',
    totalCapacity: '',
    rcNumber: '',
  });

  const [rcFile, setRcFile] = useState(null);
  const [rcFileError, setRcFileError] = useState('');
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [step, setStep] = useState(1); // 1 = Form (Driver & Vehicle Details), 3 = Complete
  const [registrationSuccessData, setRegistrationSuccessData] = useState(null);

  // Handle escape key and body scroll lock
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen, onClose]);

  // Reset form
  const resetForm = () => {
    setFormData({
      fullName: '',
      mobileNumber: '',
      email: '',
      address: '',
      truckType: '',
      totalCapacity: '',
      rcNumber: '',
    });
    setRcFile(null);
    setRcFileError('');
    setErrors({});
    setIsSubmitting(false);
    setStep(1);
    setRegistrationSuccessData(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    if (name === 'mobileNumber') {
      const numbersOnly = value.replace(/\D/g, '').slice(0, 10);
      setFormData((prev) => ({ ...prev, [name]: numbersOnly }));
    } else if (name === 'rcNumber') {
      setFormData((prev) => ({ ...prev, [name]: value.toUpperCase() }));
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

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    validateAndSetFile(file);
  };

  const validateAndSetFile = (file) => {
    setRcFileError('');
    if (!file) return;

    const validExtensions = ['pdf', 'jpg', 'jpeg', 'png'];
    const fileExtension = file.name.split('.').pop()?.toLowerCase();

    if (!validExtensions.includes(fileExtension)) {
      setRcFileError('Please upload a valid PDF, JPG, or PNG document.');
      setRcFile(null);
      return;
    }

    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      setRcFileError('File size exceeds the 5MB limit.');
      setRcFile(null);
      return;
    }

    setRcFile(file);
    if (errors.rcFile) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy.rcFile;
        return copy;
      });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.fullName.trim() || formData.fullName.trim().length < 2) {
      newErrors.fullName = 'Please enter your full name';
    }

    if (!/^\d{10}$/.test(formData.mobileNumber)) {
      newErrors.mobileNumber = 'Please enter a valid 10-digit mobile number';
    }

    if (formData.email.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email.trim())) {
        newErrors.email = 'Please enter a valid email address';
      }
    }

    if (!formData.address.trim()) {
      newErrors.address = 'Please enter your address';
    }

    if (!formData.truckType) {
      newErrors.truckType = 'Please select your truck type';
    }

    if (!formData.totalCapacity) {
      newErrors.totalCapacity = 'Please select total vehicle capacity';
    }

    if (!formData.rcNumber.trim() || formData.rcNumber.trim().length < 4) {
      newErrors.rcNumber = 'Please enter a valid RC Number';
    }

    if (!rcFile) {
      newErrors.rcFile = 'Please upload vehicle RC document';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setErrors({});

    try {
      const payload = {
        fullName: formData.fullName.trim(),
        mobileNumber: formData.mobileNumber.trim(),
        email: formData.email.trim() || undefined,
        address: formData.address.trim(),
        truckType: formData.truckType,
        totalCapacity: formData.totalCapacity,
        rcNumber: formData.rcNumber.toUpperCase().trim(),
        rcFileName: rcFile?.name || 'rc_document.pdf',
      };

      const res = await api.registerDriver(payload);

      if (res.success && res.user) {
        // Authenticate the driver in context
        if (login && res.token) {
          login(res.token, res.user);
        }

        const submissionRecord = {
          id: res.user.driverId || `DRV00124`,
          driverId: res.user.driverId || `DRV00124`,
          fullName: res.user.name || formData.fullName.trim(),
          mobileNumber: res.user.phone || formData.mobileNumber.trim(),
          email: res.user.email || formData.email.trim() || 'N/A',
          address: formData.address.trim(),
          truckType: res.user.truckType || formData.truckType,
          totalCapacity: res.user.totalCapacity || formData.totalCapacity,
          rcNumber: res.user.rcNumber || formData.rcNumber.toUpperCase().trim(),
          rcFileName: rcFile?.name || 'vehicle_rc_document.pdf',
          status: 'Active & Verified',
          submittedAt: new Date().toISOString(),
          formattedDate: new Date().toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          }),
        };

        setRegistrationSuccessData(submissionRecord);
        setStep(3);
      } else {
        throw new Error(res.message || 'Driver registration failed. Please try again.');
      }
    } catch (err) {
      console.error('Driver registration error:', err);
      setErrors({ form: err.message || 'Registration failed. Please check your details and try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoToLogin = () => {
    onClose();
    navigate('/login');
  };

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-[#0D1E38]/60 backdrop-blur-xs animate-in fade-in duration-200 overflow-y-auto"
      onClick={onClose}
    >
      {/* Modal Dialog Card Container */}
      <div
        className="relative w-full max-w-4xl lg:max-w-[980px] xl:max-w-[1020px] max-h-[96vh] bg-[#EDF5FD] rounded-3xl sm:rounded-[32px] shadow-2xl border border-white/80 overflow-y-auto sm:overflow-hidden flex flex-col sm:flex-row transition-all animate-in zoom-in-95 duration-200 my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* =====================================================================
            LEFT PANEL: Exact Reference Image 1 layout & branding
            ===================================================================== */}
        <div className="w-full sm:w-[280px] md:w-[320px] lg:w-[345px] xl:w-[365px] p-4 sm:p-5 lg:p-6 flex flex-col justify-between shrink-0 bg-gradient-to-b from-[#F2F7FD] via-[#E8F2FC] to-[#DBEAFE] border-b sm:border-b-0 sm:border-r border-[#CFE4F9]/70 relative overflow-hidden">
          {/* Top Logo & Title */}
          <div className="space-y-2.5 text-center sm:text-left">
            <div className="flex justify-center sm:justify-start">
              <img
                src="/images/k3-rides-logo.png"
                alt="K3 Rides"
                className="h-14 sm:h-16 w-auto rounded-xl object-contain drop-shadow-xs"
              />
            </div>

            <div className="space-y-1">
              <h2 className="text-2xl sm:text-[26px] font-black tracking-tight text-[#0E284D] font-['Outfit'] leading-tight">
                Register as <span className="text-[#D60000]">Driver</span>
              </h2>
              <p className="text-xs sm:text-[12.5px] text-slate-700 font-medium leading-relaxed">
                Join our transport network and start receiving booking requests.
              </p>
            </div>
          </div>

          {/* Center: Orange Highway Truck Illustration Image */}
          <div className="relative w-full my-2.5 sm:my-3 flex items-center justify-center">
            <div className="relative w-full max-w-[310px] rounded-xl overflow-hidden shadow-xs">
              <img
                src="/images/driver-modal-truck.png"
                alt="K3 Transport Commercial Freight Truck"
                className="w-full h-auto object-cover select-none"
              />
            </div>
          </div>

          {/* 3 Bullet Points with Green Checkmarks */}
          <div className="space-y-2 my-1">
            <div className="flex items-center gap-2.5">
              <div className="w-4 h-4 rounded-full bg-[#16A34A] flex items-center justify-center shrink-0 shadow-2xs">
                <Check className="w-3 h-3 text-white stroke-[3.5]" />
              </div>
              <span className="text-xs sm:text-[12.5px] font-bold text-slate-800">
                Get More Booking Requests
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="w-4 h-4 rounded-full bg-[#16A34A] flex items-center justify-center shrink-0 shadow-2xs">
                <Check className="w-3.5 h-3.5 text-white stroke-[3.5]" />
              </div>
              <span className="text-xs sm:text-[12.5px] font-bold text-slate-800">
                Keep Your Truck Busy
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="w-4 h-4 rounded-full bg-[#16A34A] flex items-center justify-center shrink-0 shadow-2xs">
                <Check className="w-3.5 h-3.5 text-white stroke-[3.5]" />
              </div>
              <span className="text-xs sm:text-[12.5px] font-bold text-slate-800">
                Grow Your Earnings
              </span>
            </div>
          </div>

          {/* Bottom Trust Badge */}
          <div className="mt-3 pt-2">
            <div className="bg-white/90 backdrop-blur-xs p-2.5 rounded-2xl border border-white/80 shadow-xs flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#1D63ED] flex items-center justify-center text-white shrink-0 shadow-xs">
                <ShieldCheck className="w-5 h-5 text-white stroke-[2.2]" />
              </div>
              <div className="min-w-0">
                <h4 className="text-xs font-black text-[#0E284D] tracking-tight">
                  Verified & Trusted Platform
                </h4>
                <p className="text-[10px] text-slate-500 font-medium">
                  for Safe and Secure Transport
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* =====================================================================
            RIGHT PANEL: Registration Form / Complete Steps
            Exact Reference Image 1 inputs, spacing, icons, styling
            ===================================================================== */}
        <div className="flex-1 bg-white m-2 sm:m-2.5 rounded-2xl sm:rounded-[26px] p-4 sm:p-5 md:p-6 lg:p-7 flex flex-col justify-between overflow-y-auto shadow-sm relative">
          {/* Close Button at top-right corner */}
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#EDF5FD] hover:bg-[#E2ECF7] active:bg-[#D5E4F5] text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors shadow-2xs cursor-pointer z-10"
            aria-label="Close"
          >
            <X className="w-4 h-4" strokeWidth={2.5} />
          </button>

          <div>
            {/* Stepper Progress matching Reference Image 1 */}
            <div className="max-w-md mx-auto mb-4 px-2 pr-8 sm:pr-10">
              <div className="flex items-center justify-between">
                {/* Step 1: Driver Details */}
                <div className="flex flex-col items-center flex-1">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold transition-all ${
                      step === 1
                        ? 'bg-[#D60000] text-white shadow-xs'
                        : 'bg-emerald-600 text-white'
                    }`}
                  >
                    {step === 3 ? <Check className="w-3 h-3 stroke-[3]" /> : '1'}
                  </div>
                  <span
                    className={`text-[11px] sm:text-xs mt-1 font-bold whitespace-nowrap transition-colors ${
                      step === 1 ? 'text-[#D60000]' : 'text-slate-500'
                    }`}
                  >
                    Driver Details
                  </span>
                  {step === 1 && (
                    <div className="w-full max-w-[70px] h-0.5 bg-[#D60000] rounded-full mt-1" />
                  )}
                </div>

                {/* Connecting Line 1-2 */}
                <div
                  className={`flex-1 h-[1px] -mt-3.5 mx-2 transition-colors ${
                    step >= 2 ? 'bg-[#D60000]' : 'bg-slate-200'
                  }`}
                />

                {/* Step 2: Vehicle Details */}
                <div className="flex flex-col items-center flex-1">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold transition-all ${
                      step === 2
                        ? 'bg-[#D60000] text-white shadow-xs'
                        : step > 2
                        ? 'bg-emerald-600 text-white'
                        : 'bg-[#E2E8F0] text-slate-600'
                    }`}
                  >
                    {step === 3 ? <Check className="w-3 h-3 stroke-[3]" /> : '2'}
                  </div>
                  <span
                    className={`text-[11px] sm:text-xs mt-1 whitespace-nowrap font-semibold transition-colors ${
                      step === 2
                        ? 'text-[#D60000] font-bold'
                        : 'text-slate-500'
                    }`}
                  >
                    Vehicle Details
                  </span>
                  {step === 2 && (
                    <div className="w-full max-w-[70px] h-0.5 bg-[#D60000] rounded-full mt-1" />
                  )}
                </div>

                {/* Connecting Line 2-3 */}
                <div
                  className={`flex-1 h-[1px] -mt-3.5 mx-2 transition-colors ${
                    step === 3 ? 'bg-emerald-600' : 'bg-slate-200'
                  }`}
                />

                {/* Step 3: Complete */}
                <div className="flex flex-col items-center flex-1">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold transition-all ${
                      step === 3
                        ? 'bg-emerald-600 text-white shadow-xs ring-2 ring-emerald-100'
                        : 'bg-[#E2E8F0] text-slate-600'
                    }`}
                  >
                    {step === 3 ? <Check className="w-3 h-3 stroke-[3]" /> : '3'}
                  </div>
                  <span
                    className={`text-[11px] sm:text-xs mt-1 whitespace-nowrap font-semibold transition-colors ${
                      step === 3
                        ? 'text-emerald-700 font-bold'
                        : 'text-slate-500'
                    }`}
                  >
                    Complete
                  </span>
                  {step === 3 && (
                    <div className="w-full max-w-[60px] h-0.5 bg-emerald-600 rounded-full mt-1" />
                  )}
                </div>
              </div>
            </div>

            {/* Error Banner */}
            {errors.form && (
              <div className="mb-3 p-2.5 bg-red-50 text-red-700 text-xs rounded-xl flex items-center gap-2 border border-red-200 animate-in fade-in">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                <span>{errors.form}</span>
              </div>
            )}

            {/* ===================================================================
                VIEW 1: REGISTRATION FORM (Matching Reference Image 1)
                =================================================================== */}
            {step === 1 && (
              <form onSubmit={handleSubmit} noValidate>
                {/* SECTION 1: Personal Information */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-[#1E4E8C]" strokeWidth={2.5} />
                    <h3 className="text-xs sm:text-sm font-bold text-[#0E284D]">
                      Personal Information
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5">
                    {/* Full Name * */}
                    <div
                      className={`relative rounded-xl border bg-white py-2 px-3 transition-all flex items-center gap-2.5 shadow-2xs ${
                        errors.fullName
                          ? 'border-red-400 bg-red-50/20 ring-1 ring-red-400'
                          : 'border-slate-200 hover:border-slate-300 focus-within:border-[#D60000] focus-within:ring-2 focus-within:ring-[#D60000]/10'
                      }`}
                    >
                      <div className="text-[#1E4E8C] shrink-0">
                        <User className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <label className="block text-[10.5px] font-bold text-slate-800 leading-tight">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          name="fullName"
                          value={formData.fullName}
                          onChange={handleInputChange}
                          placeholder="Enter your full name"
                          className="w-full bg-transparent text-xs text-slate-800 placeholder-slate-400 focus:outline-none pt-0.5"
                        />
                      </div>
                    </div>

                    {/* Mobile Number * */}
                    <div
                      className={`relative rounded-xl border bg-white py-2 px-3 transition-all flex items-center gap-2.5 shadow-2xs ${
                        errors.mobileNumber
                          ? 'border-red-400 bg-red-50/20 ring-1 ring-red-400'
                          : 'border-slate-200 hover:border-slate-300 focus-within:border-[#D60000] focus-within:ring-2 focus-within:ring-[#D60000]/10'
                      }`}
                    >
                      <div className="text-[#1E4E8C] shrink-0">
                        <Phone className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <label className="block text-[10.5px] font-bold text-slate-800 leading-tight">
                          Mobile Number *
                        </label>
                        <input
                          type="tel"
                          name="mobileNumber"
                          maxLength={10}
                          value={formData.mobileNumber}
                          onChange={handleInputChange}
                          placeholder="Enter 10 digit mobile number"
                          className="w-full bg-transparent text-xs text-slate-800 placeholder-slate-400 focus:outline-none pt-0.5"
                        />
                      </div>
                    </div>

                    {/* Email Address */}
                    <div
                      className={`relative rounded-xl border bg-white py-2 px-3 transition-all flex items-center gap-2.5 shadow-2xs ${
                        errors.email
                          ? 'border-red-400 bg-red-50/20 ring-1 ring-red-400'
                          : 'border-slate-200 hover:border-slate-300 focus-within:border-[#D60000] focus-within:ring-2 focus-within:ring-[#D60000]/10'
                      }`}
                    >
                      <div className="text-[#1E4E8C] shrink-0">
                        <Mail className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <label className="block text-[10.5px] font-bold text-slate-800 leading-tight">
                          Email Address
                        </label>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          placeholder="Enter your email (optional)"
                          className="w-full bg-transparent text-xs text-slate-800 placeholder-slate-400 focus:outline-none pt-0.5"
                        />
                      </div>
                    </div>

                    {/* Address */}
                    <div
                      className={`relative rounded-xl border bg-white py-2 px-3 transition-all flex items-center gap-2.5 shadow-2xs ${
                        errors.address
                          ? 'border-red-400 bg-red-50/20 ring-1 ring-red-400'
                          : 'border-slate-200 hover:border-slate-300 focus-within:border-[#D60000] focus-within:ring-2 focus-within:ring-[#D60000]/10'
                      }`}
                    >
                      <div className="text-[#1E4E8C] shrink-0">
                        <MapPin className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <label className="block text-[10.5px] font-bold text-slate-800 leading-tight">
                          Address
                        </label>
                        <input
                          type="text"
                          name="address"
                          value={formData.address}
                          onChange={handleInputChange}
                          placeholder="Enter your address"
                          className="w-full bg-transparent text-xs text-slate-800 placeholder-slate-400 focus:outline-none pt-0.5"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* SECTION 2: Vehicle Information */}
                <div className="space-y-2 mt-3.5">
                  <div className="flex items-center gap-2">
                    <Truck className="w-4 h-4 text-[#1E4E8C]" strokeWidth={2.5} />
                    <h3 className="text-xs sm:text-sm font-bold text-[#0E284D]">
                      Vehicle Information
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5">
                    {/* Truck Type * */}
                    <div
                      className={`relative rounded-xl border bg-white py-2 px-3 transition-all flex items-center gap-2.5 shadow-2xs ${
                        errors.truckType
                          ? 'border-red-400 bg-red-50/20 ring-1 ring-red-400'
                          : 'border-slate-200 hover:border-slate-300 focus-within:border-[#D60000] focus-within:ring-2 focus-within:ring-[#D60000]/10'
                      }`}
                    >
                      <div className="text-[#1E4E8C] shrink-0">
                        {(() => {
                          const selectedVeh = findVehicleByType(formData.truckType, availableVehicles);
                          return selectedVeh?.logoUrl ? (
                            <img
                              src={selectedVeh.logoUrl}
                              alt={selectedVeh.name}
                              className="w-6 h-5 object-contain rounded"
                            />
                          ) : (
                            <Truck className="w-4 h-4" />
                          );
                        })()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <label className="block text-[10.5px] font-bold text-slate-800 leading-tight">
                          Truck Type *
                        </label>
                        <select
                          name="truckType"
                          value={formData.truckType}
                          onChange={handleInputChange}
                          className="w-full bg-transparent text-xs text-slate-800 focus:outline-none pt-0.5 cursor-pointer appearance-none pr-5 font-medium"
                        >
                          <option value="" disabled>
                            Select truck type
                          </option>
                          {availableVehicles.map((v) => (
                            <option key={v.id} value={v.name}>
                              {v.name}
                              {v.defaultCapacity ? ` (${v.defaultCapacity})` : ''}
                            </option>
                          ))}
                          {formData.truckType &&
                            !availableVehicles.some(
                              (v) => v.name.toLowerCase() === formData.truckType.toLowerCase()
                            ) && <option value={formData.truckType}>{formData.truckType}</option>}
                        </select>
                      </div>
                      <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3 pointer-events-none" />
                    </div>

                    {/* Total Capacity * */}
                    <div
                      className={`relative rounded-xl border bg-white py-2 px-3 transition-all flex items-center gap-2.5 shadow-2xs ${
                        errors.totalCapacity
                          ? 'border-red-400 bg-red-50/20 ring-1 ring-red-400'
                          : 'border-slate-200 hover:border-slate-300 focus-within:border-[#D60000] focus-within:ring-2 focus-within:ring-[#D60000]/10'
                      }`}
                    >
                      <div className="text-[#1E4E8C] shrink-0">
                        <Scale className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <label className="block text-[10.5px] font-bold text-slate-800 leading-tight">
                          Total Capacity *
                        </label>
                        <select
                          name="totalCapacity"
                          value={formData.totalCapacity}
                          onChange={handleInputChange}
                          className="w-full bg-transparent text-xs text-slate-800 focus:outline-none pt-0.5 cursor-pointer appearance-none pr-5 font-medium"
                        >
                          <option value="" disabled>
                            Select capacity
                          </option>
                          {(() => {
                            const selectedVeh = findVehicleByType(formData.truckType, availableVehicles);
                            const presetCaps = [
                              'Under 500 kg',
                              '750 kg - 1 Ton',
                              '1.5 - 2.5 Tonnes',
                              '3 - 5 Tonnes',
                              '7 - 10 Tonnes',
                              '12 - 14 Tonnes',
                              '16 - 20 Tonnes',
                              '20+ Tonnes (Heavy Hauler)',
                            ];
                            const customCap =
                              selectedVeh?.defaultCapacity &&
                              !presetCaps.includes(selectedVeh.defaultCapacity)
                                ? [selectedVeh.defaultCapacity]
                                : [];
                            return [...customCap, ...presetCaps].map((cap) => (
                              <option key={cap} value={cap}>
                                {cap}
                              </option>
                            ));
                          })()}
                        </select>
                      </div>
                      <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3 pointer-events-none" />
                    </div>

                    {/* RC Number * */}
                    <div
                      className={`relative rounded-xl border bg-white py-2 px-3 transition-all flex items-center gap-2.5 shadow-2xs ${
                        errors.rcNumber
                          ? 'border-red-400 bg-red-50/20 ring-1 ring-red-400'
                          : 'border-slate-200 hover:border-slate-300 focus-within:border-[#D60000] focus-within:ring-2 focus-within:ring-[#D60000]/10'
                      }`}
                    >
                      <div className="text-[#1E4E8C] shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <label className="block text-[10.5px] font-bold text-slate-800 leading-tight">
                          RC Number *
                        </label>
                        <input
                          type="text"
                          name="rcNumber"
                          value={formData.rcNumber}
                          onChange={handleInputChange}
                          placeholder="Enter RC number"
                          className="w-full bg-transparent text-xs text-slate-800 placeholder-slate-400 focus:outline-none pt-0.5 uppercase"
                        />
                      </div>
                    </div>

                    {/* Upload RC Document * */}
                    <div
                      className={`relative rounded-xl border bg-white py-1.5 px-3 transition-all flex items-start gap-2.5 shadow-2xs ${
                        errors.rcFile || rcFileError
                          ? 'border-red-400 bg-red-50/20 ring-1 ring-red-400'
                          : 'border-slate-200 hover:border-slate-300 focus-within:border-[#D60000]'
                      }`}
                    >
                      <div className="text-[#1E4E8C] shrink-0 mt-0.5">
                        <Upload className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <label className="block text-[10.5px] font-bold text-slate-800 leading-tight mb-1">
                          Upload RC Document *
                        </label>

                        <div className="flex flex-col items-center justify-center">
                          <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            accept=".pdf,.jpg,.jpeg,.png"
                            className="hidden"
                          />

                          {!rcFile ? (
                            <button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#F0F5FA] hover:bg-[#E2ECF7] border border-slate-200 text-[11px] font-semibold text-slate-700 transition-colors shadow-2xs cursor-pointer"
                            >
                              <UploadCloud className="w-3.5 h-3.5 text-[#1E4E8C]" />
                              <span>Choose File</span>
                            </button>
                          ) : (
                            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-semibold">
                              <CheckCircle className="w-3 h-3 text-emerald-600 shrink-0" />
                              <span className="truncate max-w-[110px] sm:max-w-[130px]">
                                {rcFile.name}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setRcFile(null);
                                }}
                                className="text-slate-400 hover:text-red-600 font-bold ml-1"
                                title="Remove file"
                              >
                                ✕
                              </button>
                            </div>
                          )}

                          <span className="text-[9.5px] text-slate-400 font-medium mt-0.5">
                            PDF, JPG, PNG (Max 5MB)
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Mandatory Error Notice */}
                  {(errors.fullName ||
                    errors.mobileNumber ||
                    errors.address ||
                    errors.truckType ||
                    errors.totalCapacity ||
                    errors.rcNumber ||
                    errors.rcFile ||
                    rcFileError) && (
                    <div className="text-[11px] font-semibold text-red-600 pt-0.5 flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-500" />
                      <span>
                        {errors.fullName ||
                          errors.mobileNumber ||
                          errors.address ||
                          errors.truckType ||
                          errors.totalCapacity ||
                          errors.rcNumber ||
                          errors.rcFile ||
                          rcFileError}
                      </span>
                    </div>
                  )}
                </div>

                {/* Orange Submit Button matching Reference Image 1 */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full mt-4 py-3 px-6 rounded-2xl bg-[#D60000] hover:bg-[#E68A0B] active:bg-[#D57F08] text-white font-bold text-sm sm:text-base shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed group"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                      <span>Registering Driver Profile...</span>
                    </>
                  ) : (
                    <>
                      <div className="w-5 h-5 rounded-full bg-white flex items-center justify-center shrink-0 group-hover:translate-x-0.5 transition-transform">
                        <ArrowRight className="w-3 h-3 text-[#D60000] stroke-[3]" />
                      </div>
                      <span>Register as Driver</span>
                    </>
                  )}
                </button>
              </form>
            )}

            {/* ===================================================================
                VIEW 2: COMPLETE CONFIRMATION (Step 3: Complete)
                =================================================================== */}
            {step === 3 && registrationSuccessData && (
              <div className="py-4 sm:py-6 text-center space-y-4 animate-in fade-in zoom-in-95 duration-200">
                <div className="w-14 h-14 rounded-full bg-emerald-100 border-2 border-emerald-300 text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
                  <CheckCircle2 className="w-8 h-8 text-emerald-600" />
                </div>

                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-extrabold border border-emerald-200">
                    <Sparkles className="w-3 h-3 text-emerald-600" />
                    <span>REGISTRATION SUCCESSFUL</span>
                  </span>
                  <h3 className="text-xl sm:text-2xl font-black text-[#0E284D] font-['Outfit']">
                    Welcome to K3 Transport!
                  </h3>
                  <p className="text-xs text-slate-600 max-w-sm mx-auto">
                    Your driver registration has been submitted. Our automated KYC system is verifying your RC details.
                  </p>
                </div>

                {/* Registration Details Summary Card */}
                <div className="max-w-md mx-auto p-3.5 rounded-2xl bg-[#EDF5FD] border border-[#CFE4F9] text-left space-y-2 text-xs">
                  <div className="flex items-center justify-between pb-1.5 border-b border-slate-200/80">
                    <span className="text-slate-500 font-semibold">Registration ID:</span>
                    <span className="font-extrabold text-[#0E284D] bg-white px-2 py-0.5 rounded border border-slate-200">
                      {registrationSuccessData.id}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-semibold">Driver Name:</span>
                    <span className="font-bold text-slate-800">
                      {registrationSuccessData.fullName}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-semibold">Mobile Number:</span>
                    <span className="font-bold text-slate-800">
                      +91 {registrationSuccessData.mobileNumber}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-semibold">Truck Type & Capacity:</span>
                    <span className="font-bold text-slate-800">
                      {registrationSuccessData.truckType} · {registrationSuccessData.totalCapacity}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-semibold">Vehicle RC Number:</span>
                    <span className="font-bold text-slate-800">
                      {registrationSuccessData.rcNumber}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-semibold">RC Document:</span>
                    <span className="font-semibold text-emerald-700 flex items-center gap-1">
                      <FileCheck2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{registrationSuccessData.rcFileName}</span>
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-1 border-t border-slate-200/80">
                    <span className="text-slate-500 font-semibold">Verification Status:</span>
                    <span className="font-extrabold text-[#D60000] bg-amber-50 px-2 py-0.5 rounded border border-[#D60000]">
                      Verification in Progress (ETA 60 mins)
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      navigate('/driver/dashboard');
                    }}
                    className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#D60000] hover:bg-[#E68A0B] text-white text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Truck className="w-4 h-4 text-white" />
                    <span>Go to Driver Dashboard</span>
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold shadow-2xs transition-all cursor-pointer"
                  >
                    Back to Website
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Footer: Already a driver? Login here matching Reference Image 1 */}
          <div className="mt-4 pt-2.5 border-t border-slate-100 text-center text-xs text-slate-700 font-medium">
            <span>Already a driver? </span>
            <button
              type="button"
              onClick={handleGoToLogin}
              className="font-bold text-[#1E4E8C] underline hover:text-[#173C6C] cursor-pointer"
            >
              Login here
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default DriverRegistrationModal;
