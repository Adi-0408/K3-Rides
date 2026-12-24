import React, { useEffect, useMemo, useState } from 'react';
import {
  Package,
  Truck,
  Search,
  MapPin,
  Clock,
  CheckCircle2,
  X,
  Phone,
  MessageCircle,
  AlertCircle,
  Scale,
  ArrowRight,
  Star,
} from 'lucide-react';
import { auth } from '../../config/firebase';
import {
  calculatePartLoadFare,
  createPartLoadBooking,
  formatInrPrice,
  formatPartLoadPrice,
  isPartLoadActive,
  subscribePartLoads,
} from '../../services/adminFirestore';

const GOODS_OPTIONS = [
  'General Freight / Cartons',
  'Agricultural Produce',
  'Industrial Spares & Hardware',
  'Textiles & Garments',
  'Household Furniture',
  'Electronics & Appliances',
  'FMCG & Packaged Goods',
  'Other Commercial Goods',
];

function shortCity(addr) {
  if (!addr) return '—';
  return String(addr).split(',')[0].trim() || String(addr);
}

const PartLoadsSection = () => {
  const [partLoads, setPartLoads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [vehicleFilter, setVehicleFilter] = useState('All');
  const [doorOnly, setDoorOnly] = useState(false);

  // Booking Modal
  const [selectedPost, setSelectedPost] = useState(null);
  const [bookingForm, setBookingForm] = useState({
    customerName: '',
    customerPhone: '',
    pickupAddress: '',
    dropAddress: '',
    loadWeight: '',
    packageCount: '1',
    goodsType: GOODS_OPTIONS[0],
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successInfo, setSuccessInfo] = useState(null);

  useEffect(() => {
    const unsub = subscribePartLoads(
      (items) => {
        setPartLoads(items);
        setLoading(false);
      },
      () => {
        setLoading(false);
      }
    );
    return () => unsub && unsub();
  }, []);

  const activePosts = useMemo(
    () => partLoads.filter((p) => isPartLoadActive(p)),
    [partLoads]
  );

  const vehicleOptions = useMemo(() => {
    const set = new Set();
    activePosts.forEach((p) => {
      if (p.vehicleType) set.add(p.vehicleType);
    });
    return ['All', ...Array.from(set)];
  }, [activePosts]);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activePosts.filter((p) => {
      if (vehicleFilter !== 'All' && p.vehicleType !== vehicleFilter) return false;
      if (doorOnly && p.doorPickupAvailable === false) return false;
      if (!q) return true;
      return [
        p.from?.address,
        p.to?.address,
        ...(Array.isArray(p.viaCities) ? p.viaCities : []),
        p.vehicleType,
        p.driverName,
        p.acceptedGoods,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [activePosts, searchQuery, vehicleFilter, doorOnly]);

  const openBooking = (post) => {
    setSelectedPost(post);
    setErrorMsg('');
    setSuccessInfo(null);
    setBookingForm({
      customerName: auth.currentUser?.displayName || '',
      customerPhone: '',
      pickupAddress: post.from?.address || '',
      dropAddress: post.to?.address || '',
      loadWeight: '',
      packageCount: '1',
      goodsType: GOODS_OPTIONS[0],
      notes: '',
    });
  };

  const liveWeight = Number(bookingForm.loadWeight || 0);
  const maxRemaining = Number(selectedPost?.remainingWeight ?? 0);
  const isOverWeight = selectedPost && liveWeight > maxRemaining;
  const liveFare = selectedPost
    ? calculatePartLoadFare(selectedPost, liveWeight > 0 ? liveWeight : 0)
    : 0;

  const isSignedInCustomer = Boolean(
    auth.currentUser && !auth.currentUser.isAnonymous
  );

  const handleBookSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPost) return;
    setErrorMsg('');

    if (!bookingForm.customerName.trim()) {
      setErrorMsg('Please enter your name.');
      return;
    }
    if (!/^\d{10}$/.test(bookingForm.customerPhone.replace(/\D/g, '').slice(-10))) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (selectedPost.pricingType !== 'fixed' && (!liveWeight || liveWeight <= 0)) {
      setErrorMsg(`Please enter load weight in ${selectedPost.weightUnit || 'kg'}.`);
      return;
    }
    if (isOverWeight) {
      setErrorMsg(`Load weight exceeds available ${maxRemaining} ${selectedPost.weightUnit || 'kg'}.`);
      return;
    }

    if (!isSignedInCustomer) {
      const msg = encodeURIComponent(
        `Hello ${selectedPost.driverName || 'Driver'}, I want to book a Part Load on K3 Rides!\n` +
          `Post: ${selectedPost.id}\n` +
          `Route: ${shortCity(bookingForm.pickupAddress)} → ${shortCity(bookingForm.dropAddress)}\n` +
          `Weight: ${liveWeight || selectedPost.remainingWeight} ${selectedPost.weightUnit || 'kg'} (${bookingForm.packageCount} pkg)\n` +
          `Goods: ${bookingForm.goodsType}\n` +
          `Estimated Fare: ₹${formatInrPrice(liveFare)}\n` +
          `Name: ${bookingForm.customerName}\nPhone: ${bookingForm.customerPhone}` +
          (bookingForm.notes ? `\nNote: ${bookingForm.notes}` : '')
      );
      const phone = selectedPost.driverPhone ? `91${selectedPost.driverPhone}` : '919156676555';
      window.open(`https://wa.me/${phone}?text=${msg}`, '_blank', 'noopener,noreferrer');
      setSuccessInfo({
        mode: 'whatsapp',
        fare: liveFare,
      });
      return;
    }

    setSubmitting(true);
    try {
      const created = await createPartLoadBooking({
        partLoad: selectedPost,
        customerId: auth.currentUser.uid,
        customerName: bookingForm.customerName,
        customerPhone: bookingForm.customerPhone,
        pickupAddress: bookingForm.pickupAddress,
        dropAddress: bookingForm.dropAddress,
        loadWeight: liveWeight || selectedPost.remainingWeight,
        packageCount: bookingForm.packageCount,
        goodsType: bookingForm.goodsType,
        notes: bookingForm.notes,
      });
      setSuccessInfo({
        mode: 'firestore',
        id: created.id,
        fare: created.price,
      });
    } catch (err) {
      setErrorMsg(err?.message || 'Could not create booking request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="part-loads"
      className="py-16 sm:py-20 bg-slate-50 border-t border-slate-200/80 scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#071D49]/10 text-[#071D49] text-xs font-extrabold uppercase tracking-wider">
              <Package className="w-3.5 h-3.5 text-[#D90429]" />
              Shared Truck Space
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#071D49] font-['Outfit'] mt-3">
              Live Part Load Trips
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-1.5 max-w-2xl">
              Book partial space on verified trucks already heading your way. Pay directly to the driver with transparent per-kg, per-ton, or fixed rates.
            </p>
          </div>
          <span className="text-xs sm:text-sm font-bold text-[#071D49] bg-white border border-slate-200 px-3.5 py-2 rounded-full w-fit">
            {filteredPosts.length} {filteredPosts.length === 1 ? 'trip' : 'trips'} available
          </span>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl border border-slate-200 p-3.5 sm:p-4 mb-6 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search pickup, drop, via city, or goods..."
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 outline-none focus:border-[#071D49]"
            />
          </div>
          <select
            value={vehicleFilter}
            onChange={(e) => setVehicleFilter(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 bg-white outline-none cursor-pointer"
          >
            {vehicleOptions.map((v) => (
              <option key={v} value={v}>
                {v === 'All' ? 'All Vehicles' : v}
              </option>
            ))}
          </select>
          <label className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 cursor-pointer select-none whitespace-nowrap">
            <input
              type="checkbox"
              checked={doorOnly}
              onChange={(e) => setDoorOnly(e.target.checked)}
              className="w-4 h-4 accent-[#071D49]"
            />
            <span>Door Pickup</span>
          </label>
        </div>

        {/* Cards Grid */}
        {loading ? (
          <div className="text-center py-12 text-slate-500 text-sm font-medium">
            Loading live part load trips...
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center">
            <Package className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-[#071D49]">No active part loads right now</h3>
            <p className="text-sm text-slate-500 mt-1">
              Download the K3 Rides app to get instant alerts when drivers post available space on your route.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredPosts.map((p) => {
              const total = Number(p.totalAvailableWeight || 0);
              const rem = Number(p.remainingWeight ?? 0);
              const pct = total > 0 ? Math.min(100, Math.round((rem / total) * 100)) : 0;
              return (
                <article
                  key={p.id}
                  className="bg-white rounded-2xl border border-slate-200 hover:border-[#071D49]/40 shadow-xs hover:shadow-md transition-all flex flex-col justify-between p-5"
                >
                  <div className="space-y-4">
                    {/* Top row: Vehicle & Price */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-[#071D49] text-white flex items-center justify-center shrink-0">
                          <Truck className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 text-sm truncate">
                            {p.vehicleType || 'Commercial Truck'}
                          </div>
                          <div className="text-xs font-mono text-slate-500">
                            {p.vehicleNumber || '—'}
                          </div>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="inline-block px-2.5 py-1 rounded-lg bg-[#D90429]/10 text-[#D90429] font-extrabold text-xs">
                          {formatPartLoadPrice(p)}
                        </span>
                        {Number(p.minFare || 0) > 0 && p.pricingType !== 'fixed' && (
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            Min ₹{formatInrPrice(p.minFare)}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Route */}
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                      <div className="flex items-center gap-2 font-bold text-[#071D49] text-sm">
                        <MapPin className="w-4 h-4 text-[#D90429] shrink-0" />
                        <span className="truncate">{shortCity(p.from?.address)}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{shortCity(p.to?.address)}</span>
                      </div>
                      {Array.isArray(p.viaCities) && p.viaCities.length > 0 && (
                        <div className="text-xs text-slate-500 mt-1 truncate">
                          Via: {p.viaCities.join(', ')}
                        </div>
                      )}
                    </div>

                    {/* Remaining weight & Space */}
                    <div>
                      <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                        <span className="text-slate-600 inline-flex items-center gap-1">
                          <Scale className="w-3.5 h-3.5" /> Remaining Weight
                        </span>
                        <span className="text-[#071D49]">
                          {rem} / {total} {p.weightUnit || 'kg'} ({p.availableSpacePercent || 50}% space)
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#071D49]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    {/* Badges */}
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                      {p.doorPickupAvailable !== false && (
                        <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                          Door Pickup / Drop
                        </span>
                      )}
                      {p.departureLabel && (
                        <span className="px-2.5 py-1 rounded-full bg-blue-50 text-[#0B2D6B] border border-blue-200 inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {p.departureLabel}
                        </span>
                      )}
                      {p.acceptedGoods && (
                        <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200 truncate max-w-full">
                          {p.acceptedGoods}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Driver & CTA */}
                  <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-800 truncate">
                        {p.driverName || 'Verified Driver'}
                      </div>
                      {Number(p.driverRating || 0) > 0 && (
                        <div className="text-[11px] text-amber-600 font-semibold flex items-center gap-0.5">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                          {Number(p.driverRating).toFixed(1)}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => openBooking(p)}
                      className="px-4 py-2 rounded-xl bg-[#071D49] hover:bg-[#0B2D6B] text-white text-xs sm:text-sm font-bold cursor-pointer transition-colors shrink-0"
                    >
                      Book Part Load
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Book Part Load Modal */}
      {selectedPost && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl border border-slate-200 text-sm">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3 mb-4">
              <div>
                <h3 className="text-lg font-black text-[#071D49] font-['Outfit']">
                  Book Part Load
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {shortCity(selectedPost.from?.address)} → {shortCity(selectedPost.to?.address)} · {selectedPost.vehicleType} ({selectedPost.vehicleNumber})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPost(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {successInfo ? (
              <div className="text-center py-4 space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h4 className="text-lg font-bold text-[#071D49]">
                  {successInfo.mode === 'firestore'
                    ? 'Booking Request Sent!'
                    : 'Request Opened in WhatsApp!'}
                </h4>
                <p className="text-slate-600 text-xs sm:text-sm">
                  {successInfo.mode === 'firestore'
                    ? `Booking #${successInfo.id.slice(-6)} sent to ${selectedPost.driverName}. Weight will be deducted once the driver accepts.`
                    : `Your part-load inquiry for ₹${formatInrPrice(successInfo.fare)} has been prepared for ${selectedPost.driverName}.`}
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedPost(null)}
                  className="w-full py-2.5 rounded-xl bg-[#071D49] text-white font-bold cursor-pointer mt-2"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleBookSubmit} className="space-y-3.5">
                {errorMsg && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {!isSignedInCustomer && (
                  <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-[#0B2D6B] text-xs font-medium">
                    Not signed in on web — submitting sends your pre-filled booking request directly to the driver on WhatsApp. For in-app tracking, use the K3 Rides mobile app.
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Your Name *</label>
                    <input
                      type="text"
                      required
                      value={bookingForm.customerName}
                      onChange={(e) => setBookingForm({ ...bookingForm, customerName: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-[#071D49]"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Mobile Number *</label>
                    <input
                      type="tel"
                      required
                      maxLength={10}
                      value={bookingForm.customerPhone}
                      onChange={(e) =>
                        setBookingForm({
                          ...bookingForm,
                          customerPhone: e.target.value.replace(/\D/g, '').slice(0, 10),
                        })
                      }
                      placeholder="10-digit mobile"
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-[#071D49]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Pickup Address *</label>
                  <input
                    type="text"
                    required
                    value={bookingForm.pickupAddress}
                    onChange={(e) => setBookingForm({ ...bookingForm, pickupAddress: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-[#071D49]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Drop Address *</label>
                  <input
                    type="text"
                    required
                    value={bookingForm.dropAddress}
                    onChange={(e) => setBookingForm({ ...bookingForm, dropAddress: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-[#071D49]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Load Weight ({selectedPost.weightUnit || 'kg'}) *
                    </label>
                    <input
                      type="number"
                      step="any"
                      min="0.01"
                      max={maxRemaining}
                      required={selectedPost.pricingType !== 'fixed'}
                      value={bookingForm.loadWeight}
                      onChange={(e) => setBookingForm({ ...bookingForm, loadWeight: e.target.value })}
                      placeholder={`Max ${maxRemaining} ${selectedPost.weightUnit || 'kg'}`}
                      className={`w-full px-3 py-2 border rounded-xl font-bold outline-none ${
                        isOverWeight ? 'border-red-400' : 'border-slate-200 focus:border-[#071D49]'
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Package Count</label>
                    <input
                      type="number"
                      min="1"
                      value={bookingForm.packageCount}
                      onChange={(e) => setBookingForm({ ...bookingForm, packageCount: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-[#071D49]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Goods Type</label>
                  <select
                    value={bookingForm.goodsType}
                    onChange={(e) => setBookingForm({ ...bookingForm, goodsType: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-[#071D49]"
                  >
                    {GOODS_OPTIONS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Notes</label>
                  <textarea
                    rows={2}
                    value={bookingForm.notes}
                    onChange={(e) => setBookingForm({ ...bookingForm, notes: e.target.value })}
                    placeholder="Optional handling instructions..."
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-[#071D49]"
                  />
                </div>

                {/* Live Fare Box */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold uppercase text-slate-500 block">
                      Estimated Fare
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {formatPartLoadPrice(selectedPost)}
                      {Number(selectedPost.minFare || 0) > 0 && selectedPost.pricingType !== 'fixed'
                        ? ` · Min ₹${formatInrPrice(selectedPost.minFare)}`
                        : ''}
                    </span>
                  </div>
                  <strong className="text-xl font-black text-[#071D49]">
                    ₹{formatInrPrice(liveFare)}
                  </strong>
                </div>

                <div className="flex gap-2.5 pt-1">
                  <button
                    type="submit"
                    disabled={submitting || isOverWeight}
                    className="flex-1 py-2.5 rounded-xl bg-[#D90429] hover:bg-red-700 text-white font-bold cursor-pointer disabled:opacity-60 inline-flex items-center justify-center gap-2"
                  >
                    {!isSignedInCustomer && <MessageCircle className="w-4 h-4" />}
                    <span>
                      {submitting
                        ? 'Sending...'
                        : isSignedInCustomer
                        ? 'Confirm Booking'
                        : 'Send via WhatsApp'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedPost(null)}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
                {selectedPost.driverPhone && (
                  <a
                    href={`tel:${selectedPost.driverPhone}`}
                    className="w-full py-2 rounded-xl border border-slate-200 text-[#071D49] font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-slate-50"
                  >
                    <Phone className="w-3.5 h-3.5" /> Call Driver ({selectedPost.driverPhone})
                  </a>
                )}
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

export default PartLoadsSection;
