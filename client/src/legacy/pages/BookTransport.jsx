import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import confetti from 'canvas-confetti';
import BookingSuccessAnimation from '../components/BookingSuccessAnimation';
import TiltCard from '../../components/common/TiltCard';
import {
  Truck,
  MapPin,
  Calendar,
  Scale,
  Package,
  FileText,
  DollarSign,
  CheckCircle,
  Navigation,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  Loader2,
  Sparkles,
  ChevronDown
} from 'lucide-react';
import { MAHARASHTRA_CITIES } from '../utils/constants';

const BookTransport = () => {
  const { user, isAuthenticated } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [trucks, setTrucks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    customerName: user?.name || '',
    mobileNumber: user?.phone || '',
    pickupLocation: searchParams.get('pickup') || 'Mumbai',
    deliveryLocation: searchParams.get('delivery') || 'Pune',
    pickupAddress: user?.address?.street ? `${user.address.street}, ${user.address.city || 'Mumbai'}` : '',
    deliveryAddress: '',
    goodsType: 'General Cargo',
    goodsDescription: '',
    totalWeight: Number(searchParams.get('weight')) || 1200,
    truckType: searchParams.get('truckType') || 'Tata Ace',
    truckId: searchParams.get('truckId') || '',
    pickupDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    additionalInstructions: '',
    locationAssistance: searchParams.get('assistance') === 'true',
  });

  // Price estimate state
  const [estimate, setEstimate] = useState({
    distanceKm: 150,
    baseFare: 3950,
    handlingCharges: 200,
    locationAssistanceCharge: searchParams.get('assistance') === 'true' ? 600 : 0,
    gstTax: 205,
    totalPrice: 4355,
  });

  const truckTypesList = [
    'Tata Ace',
    'Pickup Truck',
    'Mini Truck',
    'Light Commercial Vehicle',
    'Medium Truck',
    'Heavy Truck',
    'Container Truck',
    'Trailer Truck',
  ];

  const goodsTypesList = [
    'General Cargo',
    'Electronics & Appliances',
    'Industrial Machinery & Parts',
    'Furniture & Home Decor',
    'FMCG & Packaged Foods',
    'Textiles & Garments',
    'Construction Material & Hardware',
    'Perishables & Agricultural Produce',
    'Other Commercial Goods',
  ];

  // Auto-fill user profile info if logged in
  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        customerName: prev.customerName || user.name || '',
        mobileNumber: prev.mobileNumber || user.phone || '',
        pickupAddress: prev.pickupAddress || (user.address?.street ? `${user.address.street}, ${user.address.city || ''}` : ''),
      }));
    }
  }, [user]);

  // Load trucks list
  useEffect(() => {
    api.getTrucks().then((res) => {
      if (res.success && res.trucks) {
        setTrucks(res.trucks);
      }
    }).catch(() => {});
  }, []);

  // Update estimate whenever locations, truck type, or weight change
  useEffect(() => {
    const calculateLiveEstimate = async () => {
      if (!formData.pickupLocation || !formData.deliveryLocation || !formData.truckType) return;
      try {
        const res = await api.calculateEstimate({
          pickupCity: formData.pickupLocation,
          deliveryCity: formData.deliveryLocation,
          goodsWeight: formData.totalWeight,
          truckType: formData.truckType,
          locationAssistance: formData.locationAssistance,
        });

        if (res.success && res.estimate) {
          setEstimate({
            distanceKm: res.estimate.estimatedDistanceKm,
            baseFare: res.estimate.baseTransportCost,
            handlingCharges: res.estimate.loadingHandlingCharges,
            locationAssistanceCharge: res.estimate.locationAssistanceFee || 0,
            gstTax: res.estimate.gstAmount,
            totalPrice: res.estimate.totalEstimatedAmount,
          });
        }
      } catch (err) {
        // Fallback default estimation formula
        const dist = 140;
        const base = 2500;
        const assist = formData.locationAssistance ? 600 : 0;
        setEstimate({
          distanceKm: dist,
          baseFare: base,
          handlingCharges: Math.round(base * 0.05),
          locationAssistanceCharge: assist,
          gstTax: Math.round((base + assist) * 0.05),
          totalPrice: Math.round(base * 1.1) + assist,
        });
      }
    };

    calculateLiveEstimate();
  }, [formData.pickupLocation, formData.deliveryLocation, formData.truckType, formData.totalWeight, formData.locationAssistance]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name === 'mobileNumber') {
      const digitsOnly = value.replace(/\D/g, '').slice(0, 10);
      setFormData((prev) => ({ ...prev, mobileNumber: digitsOnly }));
      return;
    }
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: '/book' } } });
      return;
    }

    if (!formData.deliveryAddress.trim()) {
      return setError('Please provide complete destination delivery address.');
    }

    if (!/^\d{10}$/.test(formData.mobileNumber)) {
      return setError('Mobile contact number must be exactly 10 digits.');
    }

    setSubmitting(true);
    try {
      const selectedTruckObj = trucks.find((t) => t.type === formData.truckType);

      const payload = {
        ...formData,
        truckId: selectedTruckObj?._id || formData.truckId,
        distanceKm: estimate.distanceKm,
      };

      const res = await api.createBooking(payload);
      if (res.success && res.booking) {
        setConfirmedBooking(res.booking);

        // Sync new booking immediately to localStorage for instant Admin Panel visibility
        try {
          const existing = JSON.parse(localStorage.getItem('k3_all_bookings') || '[]');
          const newEntry = {
            id: res.booking.bookingId,
            rawId: res.booking._id,
            customer: res.booking.customerName,
            customerPhone: (res.booking.mobileNumber || '').replace(/\D/g, ''),
            truckType: res.booking.truckType,
            truckModel: res.booking.truckName || res.booking.truckType,
            route: `${res.booking.pickupLocation} → ${res.booking.deliveryLocation}`,
            fromCity: res.booking.pickupLocation,
            toCity: res.booking.deliveryLocation,
            date: new Date(res.booking.createdAt || Date.now()).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
            time: new Date(res.booking.createdAt || Date.now()).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }),
            fare: `₹${(res.booking.totalPrice || 0).toLocaleString('en-IN')}`,
            totalPrice: res.booking.totalPrice || 0,
            status: 'Booked',
            badgeClass: 'bg-amber-50 text-[#D60000] border border-[#D60000]',
            paymentStatus: res.booking.paymentStatus === 'Paid' ? 'Paid (Online)' : 'Pending (Cash)'
          };
          const updated = [newEntry, ...existing.filter(b => b.id !== newEntry.id)];
          localStorage.setItem('k3_all_bookings', JSON.stringify(updated));
        } catch (storageErr) {
          console.warn('Could not cache booking:', storageErr);
        }

        localStorage.setItem('k3_last_data_update', Date.now().toString());
        window.dispatchEvent(new CustomEvent('k3_data_updated'));

        // Confetti celebration!
        confetti({
          particleCount: 100,
          spread: 80,
          origin: { y: 0.6 }
        });
      } else {
        setError(res.message || 'Failed to submit transport booking');
      }
    } catch (err) {
      setError(err.message || 'An error occurred during booking creation');
    } finally {
      setSubmitting(false);
    }
  };

  // Confirmation Screen Render with Animated Checkmark
  if (confirmedBooking) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 animate-in zoom-in-95 duration-300 page-enter">
        <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
          {/* Animated Header with Checkmark */}
          <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-primary text-white p-8 sm:p-10 text-center relative overflow-hidden">
            <BookingSuccessAnimation bookingId={confirmedBooking.bookingId} />
          </div>

          {/* Details Card */}
          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row items-center justify-between p-4 bg-lightBlue/60 rounded-2xl border border-softBlue">
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase">Your Unique Booking ID</p>
                <p className="text-2xl font-black text-primary font-mono mt-0.5">
                  {confirmedBooking.bookingId}
                </p>
              </div>
              <span className="mt-2 sm:mt-0 px-3.5 py-1.5 rounded-full bg-lightOrange text-secondary font-bold text-xs border border-secondary/30">
                Status: {confirmedBooking.bookingStatus}
              </span>
            </div>

            {/* Quick summary grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-2xl border border-softBlue bg-lightBlue/40">
                <p className="text-slate-400 font-bold uppercase text-[10px]">Route Information</p>
                <p className="font-bold text-darkNavy text-sm mt-0.5">
                  {confirmedBooking.pickupLocation} → {confirmedBooking.deliveryLocation}
                </p>
                <p className="text-slate-500 text-[11px] mt-1 truncate">
                  Pickup: {confirmedBooking.pickupAddress}
                </p>
                <p className="text-slate-500 text-[11px] truncate">
                  Delivery: {confirmedBooking.deliveryAddress}
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-softBlue bg-lightBlue/40">
                <p className="text-slate-400 font-bold uppercase text-[10px]">Vehicle & Captain</p>
                <p className="font-bold text-darkNavy text-sm mt-0.5">
                  {confirmedBooking.truckType} ({confirmedBooking.truckRegNo})
                </p>
                <p className="text-slate-500 text-[11px] mt-1">
                  Driver: {confirmedBooking.driver?.name} ({confirmedBooking.driver?.phone})
                </p>
                <p className="text-secondary font-bold text-sm mt-1">
                  Total Fare: ₹{confirmedBooking.totalPrice?.toLocaleString('en-IN')}
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-softBlue/60">
              <button
                onClick={() => navigate(`/track?id=${confirmedBooking.bookingId}`)}
                className="btn-shimmer w-full flex items-center justify-center gap-2 bg-secondary hover:bg-secondary-hover text-white text-xs font-bold py-3.5 rounded-xl shadow-md transition-all"
              >
                <Navigation className="w-4 h-4" />
                <span>Track Vehicle Live</span>
              </button>

              <button
                onClick={() => navigate('/my-bookings')}
                className="btn-shimmer w-full flex items-center justify-center gap-2 bg-[#D60000] hover:bg-[#B80000] active:bg-[#990000] text-white text-xs font-bold py-3.5 rounded-xl shadow-md transition-all"
              >
                <Truck className="w-4 h-4" />
                <span>View My Bookings</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Banner */}
      <div className="bg-[#CFE8FF] text-black border border-[#B8DCFF] rounded-3xl p-6 sm:p-10 relative overflow-hidden shadow-soft">
        <div className="relative z-10 max-w-2xl space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#9A5B08] bg-[#FEE2E2] px-3 py-1 rounded-full border border-[#D60000]/30">
            K3 Transport Direct Booking
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold font-['Outfit'] mt-2 text-black">
            Book a Commercial Truck
          </h1>
          <p className="text-xs sm:text-sm text-slate-600">
            Fill in consignment specs to generate verified pricing and immediately schedule certified logistics trucks.
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 text-red-700 text-xs rounded-2xl flex items-center gap-3 border border-red-200">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Form + Price Summary Layout */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Form (Col 8) */}
        <div className="lg:col-span-8 bg-white p-6 sm:p-8 rounded-3xl border border-softBlue shadow-soft space-y-6">
          <h3 className="text-base font-bold text-darkNavy font-['Outfit'] border-b border-softBlue/60 pb-3">
            1. Shipper & Contact Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-darkNavy mb-1">Customer / Shipper Name</label>
              <input
                type="text"
                name="customerName"
                value={formData.customerName}
                onChange={handleChange}
                required
                placeholder="Full Name"
                className="w-full text-xs font-medium px-3.5 py-2.5 rounded-xl border border-softBlue bg-lightBlue/20 focus:outline-none focus:ring-2 focus:ring-secondary/40"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-darkNavy mb-1">Mobile Contact Number</label>
              <input
                type="tel"
                name="mobileNumber"
                inputMode="numeric"
                pattern="[0-9]{10}"
                maxLength={10}
                value={formData.mobileNumber}
                onChange={handleChange}
                required
                placeholder="10-digit mobile number"
                className="w-full text-xs font-medium px-3.5 py-2.5 rounded-xl border border-softBlue bg-lightBlue/20 focus:outline-none focus:ring-2 focus:ring-secondary/40"
              />
            </div>
          </div>

          <h3 className="text-base font-bold text-darkNavy font-['Outfit'] border-b border-softBlue/60 pb-3 pt-2">
            2. Origin & Destination Locations
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-darkNavy mb-1">Pickup City</label>
              <div className="relative">
                <select
                  name="pickupLocation"
                  value={formData.pickupLocation}
                  onChange={handleChange}
                  required
                  className="w-full text-xs font-semibold px-3.5 py-2.5 rounded-xl border border-softBlue bg-lightBlue/30 focus:outline-none focus:ring-2 focus:ring-secondary/40 appearance-none cursor-pointer"
                >
                  {MAHARASHTRA_CITIES.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-darkNavy mb-1">Delivery Destination City</label>
              <div className="relative">
                <select
                  name="deliveryLocation"
                  value={formData.deliveryLocation}
                  onChange={handleChange}
                  required
                  className="w-full text-xs font-semibold px-3.5 py-2.5 rounded-xl border border-softBlue bg-lightBlue/30 focus:outline-none focus:ring-2 focus:ring-secondary/40 appearance-none cursor-pointer"
                >
                  {MAHARASHTRA_CITIES.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-darkNavy mb-1">Complete Pickup Address</label>
              <textarea
                name="pickupAddress"
                rows={2}
                value={formData.pickupAddress}
                onChange={handleChange}
                required
                placeholder="Warehouse / Building number, street, landmark, city & pincode"
                className="w-full text-xs font-medium px-3.5 py-2.5 rounded-xl border border-softBlue bg-lightBlue/20 focus:outline-none focus:ring-2 focus:ring-secondary/40"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-darkNavy mb-1">Complete Delivery Destination Address</label>
              <textarea
                name="deliveryAddress"
                rows={2}
                value={formData.deliveryAddress}
                onChange={handleChange}
                required
                placeholder="Consignee receiver address, street, gate number, city & pincode"
                className="w-full text-xs font-medium px-3.5 py-2.5 rounded-xl border border-softBlue bg-lightBlue/20 focus:outline-none focus:ring-2 focus:ring-secondary/40"
              />
            </div>
          </div>

          <h3 className="text-base font-bold text-darkNavy font-['Outfit'] border-b border-softBlue/60 pb-3 pt-2">
            3. Cargo Particulars & Vehicle Selection
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-darkNavy mb-1">Select Truck Type</label>
              <select
                name="truckType"
                value={formData.truckType}
                onChange={handleChange}
                className="w-full text-xs font-semibold px-3.5 py-2.5 rounded-xl border border-softBlue bg-lightBlue/30 focus:outline-none focus:ring-2 focus:ring-secondary/40"
              >
                {truckTypesList.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-darkNavy mb-1">Goods Category</label>
              <select
                name="goodsType"
                value={formData.goodsType}
                onChange={handleChange}
                className="w-full text-xs font-semibold px-3.5 py-2.5 rounded-xl border border-softBlue bg-lightBlue/30 focus:outline-none focus:ring-2 focus:ring-secondary/40"
              >
                {goodsTypesList.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-darkNavy mb-1">Total Weight (KG)</label>
              <input
                type="number"
                name="totalWeight"
                min={50}
                max={40000}
                value={formData.totalWeight}
                onChange={handleChange}
                required
                className="w-full text-xs font-medium px-3.5 py-2.5 rounded-xl border border-softBlue bg-lightBlue/20 focus:outline-none focus:ring-2 focus:ring-secondary/40"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-darkNavy mb-1">Scheduled Pickup Date</label>
              <input
                type="date"
                name="pickupDate"
                value={formData.pickupDate}
                onChange={handleChange}
                required
                min={new Date().toISOString().split('T')[0]}
                className="w-full text-xs font-medium px-3.5 py-2.5 rounded-xl border border-softBlue bg-lightBlue/20 focus:outline-none focus:ring-2 focus:ring-secondary/40"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-darkNavy mb-1">Goods Description / Boxes</label>
              <input
                type="text"
                name="goodsDescription"
                value={formData.goodsDescription}
                onChange={handleChange}
                placeholder="e.g. 40 cartons of consumer appliances"
                className="w-full text-xs font-medium px-3.5 py-2.5 rounded-xl border border-softBlue bg-lightBlue/20 focus:outline-none focus:ring-2 focus:ring-secondary/40"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-darkNavy mb-1">
              Special Cargo Handling or Additional Instructions
            </label>
            <input
              type="text"
              name="additionalInstructions"
              value={formData.additionalInstructions}
              onChange={handleChange}
              placeholder="e.g. Waterproof tarpaulin required, gate entry before 5 PM"
              className="w-full text-xs font-medium px-3.5 py-2.5 rounded-xl border border-softBlue bg-lightBlue/20 focus:outline-none focus:ring-2 focus:ring-secondary/40"
            />
          </div>

          {/* Location Assistance & Ground Crew Option */}
          <div className="p-4 bg-lightOrange rounded-2xl border border-secondary/30 flex items-center justify-between gap-3">
            <label className="flex items-center gap-3 cursor-pointer select-none text-xs">
              <input
                type="checkbox"
                name="locationAssistance"
                checked={formData.locationAssistance}
                onChange={handleChange}
                className="w-4 h-4 rounded text-secondary focus:ring-secondary/40 border-softBlue cursor-pointer"
              />
              <div>
                <span className="font-bold text-darkNavy text-xs">Add Location Assistance & Ground Crew (+₹600)</span>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Driver assists with narrow lane navigation, parking/loading bay entry, and dock cargo coordination.
                </p>
              </div>
            </label>
            <span className="text-xs font-black text-secondary bg-white px-2.5 py-1 rounded-lg border border-secondary/30 shrink-0">
              +₹600
            </span>
          </div>
        </div>

        {/* Right Price Estimation & Summary Box (Col 4) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-softBlue shadow-soft space-y-5 sticky top-24">
            <div className="flex items-center justify-between pb-3 border-b border-softBlue/60">
              <h3 className="text-base font-bold text-darkNavy font-['Outfit'] flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-secondary" />
                Price Estimation
              </h3>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                Verified Tariff
              </span>
            </div>

            {/* Estimated Route Card */}
            <div className="bg-lightBlue/50 p-4 rounded-2xl border border-softBlue space-y-2 text-xs">
              <div className="flex justify-between text-slate-500">
                <span>Selected Vehicle:</span>
                <span className="font-bold text-secondary">{formData.truckType}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Estimated Distance:</span>
                <span className="font-bold text-darkNavy">{estimate.distanceKm} KM</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Cargo Weight:</span>
                <span className="font-bold text-darkNavy">{formData.totalWeight} KG</span>
              </div>
            </div>

            {/* Price Itemized Breakdown */}
            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Base Transport Fare:</span>
                <span className="font-semibold text-darkNavy">₹{estimate.baseFare.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Loading & Handling (5%):</span>
                <span className="font-semibold text-darkNavy">₹{estimate.handlingCharges.toLocaleString('en-IN')}</span>
              </div>
              {formData.locationAssistance && (
                <div className="flex justify-between text-slate-600 bg-lightOrange p-1.5 rounded-lg border border-secondary/30">
                  <span className="font-semibold text-darkNavy">Location Assistance:</span>
                  <span className="font-bold text-secondary">+₹600</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Transport GST (5%):</span>
                <span className="font-semibold text-darkNavy">₹{estimate.gstTax.toLocaleString('en-IN')}</span>
              </div>
              <div className="pt-3 border-t border-softBlue flex justify-between items-baseline">
                <span className="font-bold text-darkNavy text-sm">Estimated Total:</span>
                <span className="text-2xl font-black text-secondary font-['Outfit']">
                  ₹{estimate.totalPrice.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Trust highlights */}
            <div className="space-y-1.5 pt-2 border-t border-slate-100 text-[11px] text-slate-500">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Includes free transit insurance cover</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Zero cancellation fee prior to vehicle dispatch</span>
              </div>
            </div>

            {/* Submit Buttons */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 bg-secondary hover:bg-secondary-hover text-white text-xs font-bold py-3.5 rounded-xl shadow-md hover:shadow transition-all disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Confirming Order...</span>
                </>
              ) : (
                <>
                  <span>Confirm & Book Transport Now</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default BookTransport;
