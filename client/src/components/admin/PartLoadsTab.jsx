import React, { useMemo, useState } from 'react';
import {
  Package,
  Plus,
  Search,
  Edit3,
  Trash2,
  X,
  AlertCircle,
  CheckCircle2,
  Clock,
  Truck,
  MapPin,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';
import {
  acceptPartLoadBooking,
  createPartLoad,
  deletePartLoad,
  formatEpochDate,
  formatInrPrice,
  formatPartLoadPrice,
  isPartLoadActive,
  rejectPartLoadBooking,
  toMillis,
  togglePartLoadStatus,
  updatePartLoad,
} from '../../services/adminFirestore';

const EMPTY_FORM = {
  driverId: '',
  driverName: '',
  driverPhone: '',
  vehicleNumber: '',
  vehicleType: '',
  totalCapacityTon: '',
  fromAddress: '',
  fromLat: '',
  fromLng: '',
  toAddress: '',
  toLat: '',
  toLng: '',
  viaCities: '',
  totalAvailableWeight: '500',
  remainingWeight: '500',
  weightUnit: 'kg',
  availableSpacePercent: 50,
  spaceDimensions: '',
  pricingType: 'per_kg',
  rate: '5',
  minFare: '0',
  acceptedGoods: '',
  departureLabel: '',
  doorPickupAvailable: true,
  notes: '',
  selectedRouteDistanceKm: '',
  selectedRouteDurationMin: '',
  status: 'open',
};

function shortCity(addr) {
  if (!addr) return '—';
  return String(addr).split(',')[0].trim() || String(addr);
}

function formatExpiry(expiresAt) {
  const ms = toMillis(expiresAt);
  if (!ms) return '—';
  const diff = ms - Date.now();
  if (diff <= 0) return 'Expired';
  const hrs = Math.floor(diff / (60 * 60 * 1000));
  const mins = Math.floor((diff % (60 * 60 * 1000)) / (60 * 1000));
  return `${hrs}h ${mins}m left`;
}

const PartLoadsTab = ({
  partLoads = [],
  bookings = [],
  drivers = [],
  vehicles = [],
  searchTerm = '',
  onSearchChange,
  onToast,
}) => {
  const [subTab, setSubTab] = useState('posts'); // 'posts' | 'bookings'
  const [statusFilter, setStatusFilter] = useState('All'); // 'All' | 'Open' | 'Closed' | 'Expired'
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [busyId, setBusyId] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const partLoadBookings = useMemo(
    () => bookings.filter((b) => b.bookingType === 'part_load' || Boolean(b.partLoadId)),
    [bookings]
  );

  const stats = useMemo(() => {
    const now = Date.now();
    const activePosts = partLoads.filter((p) => isPartLoadActive(p, now));
    const closedOrExpired = partLoads.length - activePosts.length;
    const pendingBookings = partLoadBookings.filter((b) => b.status === 'pending').length;
    return {
      totalPosts: partLoads.length,
      activeCount: activePosts.length,
      closedOrExpired,
      totalBookings: partLoadBookings.length,
      pendingBookings,
    };
  }, [partLoads, partLoadBookings]);

  const filteredPosts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const now = Date.now();
    return partLoads.filter((p) => {
      const expMs = toMillis(p.expiresAt);
      const isExpired = Boolean(expMs && expMs <= now);
      if (statusFilter === 'Open' && !isPartLoadActive(p, now)) return false;
      if (statusFilter === 'Closed' && (p.status !== 'closed' || isExpired)) return false;
      if (statusFilter === 'Expired' && !isExpired) return false;
      if (!q) return true;
      return [
        p.id,
        p.driverName,
        p.driverPhone,
        p.vehicleNumber,
        p.vehicleType,
        p.from?.address,
        p.to?.address,
        ...(Array.isArray(p.viaCities) ? p.viaCities : []),
        p.acceptedGoods,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [partLoads, statusFilter, searchTerm]);

  const filteredBookings = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return partLoadBookings.filter((b) => {
      if (!q) return true;
      return [
        b.id,
        b.partLoadId,
        b.customerName,
        b.customerPhone,
        b.driverName,
        b.driverPhone,
        b.truckNumber,
        b.goodsType,
        b.pickupLocation?.address,
        b.dropLocation?.address,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [partLoadBookings, searchTerm]);

  const openCreateModal = () => {
    setEditingPost(null);
    setErrorMsg('');
    const firstDriver = drivers[0] || null;
    setForm({
      ...EMPTY_FORM,
      driverId: firstDriver ? firstDriver.uid || firstDriver.id : '',
      driverName: firstDriver?.driverName || '',
      driverPhone: firstDriver?.driverPhone || '',
      vehicleNumber: firstDriver?.truckNo || '',
      vehicleType: firstDriver?.truckType || vehicles[0]?.label || '',
    });
    setModalOpen(true);
  };

  const openEditModal = (post) => {
    setEditingPost(post);
    setErrorMsg('');
    setForm({
      driverId: post.driverId || '',
      driverName: post.driverName || '',
      driverPhone: post.driverPhone || '',
      vehicleNumber: post.vehicleNumber || '',
      vehicleType: post.vehicleType || '',
      totalCapacityTon: post.totalCapacityTon || '',
      fromAddress: post.from?.address || '',
      fromLat: post.from?.latitude ?? '',
      fromLng: post.from?.longitude ?? '',
      toAddress: post.to?.address || '',
      toLat: post.to?.latitude ?? '',
      toLng: post.to?.longitude ?? '',
      viaCities: Array.isArray(post.viaCities) ? post.viaCities.join(', ') : '',
      totalAvailableWeight: String(post.totalAvailableWeight ?? ''),
      remainingWeight: String(post.remainingWeight ?? ''),
      weightUnit: post.weightUnit === 'ton' ? 'ton' : 'kg',
      availableSpacePercent: Number(post.availableSpacePercent || 50),
      spaceDimensions: post.spaceDimensions || '',
      pricingType: post.pricingType || 'per_kg',
      rate: String(post.rate ?? ''),
      minFare: String(post.minFare ?? 0),
      acceptedGoods: post.acceptedGoods || '',
      departureLabel: post.departureLabel || '',
      doorPickupAvailable: post.doorPickupAvailable !== false,
      notes: post.notes || '',
      selectedRouteDistanceKm: post.selectedRouteDistanceKm ?? '',
      selectedRouteDurationMin: post.selectedRouteDurationMin ?? '',
      status: post.status || 'open',
    });
    setModalOpen(true);
  };

  const handleDriverChange = (uid) => {
    const d = drivers.find((item) => (item.uid || item.id) === uid);
    setForm((prev) => ({
      ...prev,
      driverId: uid,
      driverName: d?.driverName || prev.driverName,
      driverPhone: d?.driverPhone || prev.driverPhone,
      vehicleNumber: d?.truckNo || prev.vehicleNumber,
      vehicleType: d?.truckType || prev.vehicleType,
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');
    try {
      const payload = {
        driverId: form.driverId,
        driverName: form.driverName,
        driverPhone: form.driverPhone,
        vehicleNumber: form.vehicleNumber,
        vehicleType: form.vehicleType,
        totalCapacityTon: form.totalCapacityTon,
        from: {
          address: form.fromAddress,
          latitude: Number(form.fromLat || 0),
          longitude: Number(form.fromLng || 0),
        },
        to: {
          address: form.toAddress,
          latitude: Number(form.toLat || 0),
          longitude: Number(form.toLng || 0),
        },
        viaCities: form.viaCities,
        totalAvailableWeight: Number(form.totalAvailableWeight),
        remainingWeight: editingPost
          ? Number(form.remainingWeight)
          : Number(form.totalAvailableWeight),
        weightUnit: form.weightUnit,
        availableSpacePercent: Number(form.availableSpacePercent),
        spaceDimensions: form.spaceDimensions,
        pricingType: form.pricingType,
        rate: Number(form.rate || 0),
        minFare: Number(form.minFare || 0),
        acceptedGoods: form.acceptedGoods,
        departureLabel: form.departureLabel,
        doorPickupAvailable: form.doorPickupAvailable,
        notes: form.notes,
        selectedRouteDistanceKm: form.selectedRouteDistanceKm,
        selectedRouteDurationMin: form.selectedRouteDurationMin,
        status: form.status,
      };
      if (editingPost) {
        await updatePartLoad(editingPost.id, payload, editingPost);
        onToast?.('Part load updated.');
      } else {
        await createPartLoad(payload);
        onToast?.('Part load posted successfully.');
      }
      setModalOpen(false);
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to save part load.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (post) => {
    setBusyId(post.id);
    setErrorMsg('');
    try {
      const next = await togglePartLoadStatus(post.id, post.status, post.remainingWeight);
      onToast?.(`Part load marked ${next}.`);
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to update status.');
    } finally {
      setBusyId('');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    try {
      await deletePartLoad(deleteTarget.id);
      onToast?.('Part load deleted.');
      setDeleteTarget(null);
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to delete part load.');
    } finally {
      setBusyId('');
    }
  };

  const handleAcceptBooking = async (b) => {
    setBusyId(b.id);
    setErrorMsg('');
    try {
      const res = await acceptPartLoadBooking(b.id);
      const wtMsg =
        res.nextRemaining != null
          ? ` Remaining weight: ${res.nextRemaining} (${res.nextPartLoadStatus}).`
          : '';
      onToast?.(`Accepted part-load booking.${wtMsg}`);
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to accept booking.');
    } finally {
      setBusyId('');
    }
  };

  const handleRejectBooking = async (b) => {
    setBusyId(b.id);
    setErrorMsg('');
    try {
      await rejectPartLoadBooking(b.id);
      onToast?.('Rejected part-load booking.');
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to reject booking.');
    } finally {
      setBusyId('');
    }
  };

  return (
    <div className="space-y-5">
      {errorMsg && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm font-bold flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" /> {errorMsg}
          </span>
          <button
            type="button"
            onClick={() => setErrorMsg('')}
            className="font-bold hover:text-red-900 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Header & KPI Cards */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#EFF6FF] border border-blue-200 text-[#071D49] flex items-center justify-center shrink-0">
              <Package className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#071D49] font-['Outfit']">
                Part Loads &amp; Bookings
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Synced directly with the Flutter app (<code className="font-mono text-xs">part_loads</code> &amp; <code className="font-mono text-xs">booking_requests</code>). Accepting a booking deducts weight atomically.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="px-4 py-2.5 rounded-xl bg-[#071D49] hover:bg-[#0B2D6B] text-white text-sm font-bold shadow-sm flex items-center gap-2 cursor-pointer transition-all w-fit"
          >
            <Plus className="w-4 h-4" />
            <span>Post Part Load</span>
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            { label: 'ACTIVE PART LOADS', val: stats.activeCount, sub: 'Open & not expired', bg: '#071D49' },
            { label: 'TOTAL POSTS', val: stats.totalPosts, sub: `${stats.closedOrExpired} closed / expired`, bg: '#344F76' },
            { label: 'PART LOAD BOOKINGS', val: stats.totalBookings, sub: `${stats.pendingBookings} pending approval`, bg: '#385E58' },
            { label: 'AUTO-CLOSE RULE', val: '0 kg', sub: 'Closes automatically when full', bg: '#51446F' },
          ].map((c) => (
            <div key={c.label} style={{ background: c.bg }} className="p-4 rounded-xl text-white shadow-xs">
              <span className="text-xs font-bold uppercase tracking-wider text-white/90 block">
                {c.label}
              </span>
              <strong className="text-2xl sm:text-3xl font-extrabold font-['Outfit'] block mt-2">
                {c.val}
              </strong>
              <span className="text-xs text-white/85 mt-1 block">{c.sub}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Sub-tabs & Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex items-center rounded-full p-1 bg-white border border-slate-200 w-fit max-w-full overflow-x-auto">
          {[
            { id: 'posts', label: 'Part Load Posts', count: partLoads.length },
            { id: 'bookings', label: 'Part Load Bookings', count: partLoadBookings.length },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold cursor-pointer whitespace-nowrap transition-colors ${
                subTab === t.id ? 'bg-[#071D49] text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>{t.label}</span>
              <span className={`px-2 py-0.5 rounded-full text-xs ${subTab === t.id ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'}`}>
                {t.count}
              </span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {subTab === 'posts' && (
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-slate-700 outline-none cursor-pointer"
            >
              <option value="All">All Statuses</option>
              <option value="Open">Open &amp; Active</option>
              <option value="Closed">Closed</option>
              <option value="Expired">Expired</option>
            </select>
          )}
          {onSearchChange && (
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search route, driver, truck..."
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-800 outline-none focus:border-blue-500"
              />
            </div>
          )}
        </div>
      </div>

      {/* Table 1: Part Load Posts */}
      {subTab === 'posts' && (
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden text-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  {['ROUTE', 'DRIVER & VEHICLE', 'WEIGHT & SPACE', 'PRICING', 'EXPIRY / STATUS', 'ACTIONS'].map((h) => (
                    <th key={h} className="py-3.5 px-4 font-bold uppercase text-[11px] tracking-wider text-slate-500 whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPosts.map((p) => {
                  const total = Number(p.totalAvailableWeight || 0);
                  const rem = Number(p.remainingWeight ?? 0);
                  const pctFilled = total > 0 ? Math.min(100, Math.round((rem / total) * 100)) : 0;
                  const active = isPartLoadActive(p);
                  const expired = Boolean(toMillis(p.expiresAt) && toMillis(p.expiresAt) <= Date.now());
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-4 px-4">
                        <div className="font-bold text-slate-900 whitespace-nowrap" title={`${p.from?.address} → ${p.to?.address}`}>
                          {shortCity(p.from?.address)} <span className="text-slate-400">→</span> {shortCity(p.to?.address)}
                        </div>
                        {Array.isArray(p.viaCities) && p.viaCities.length > 0 && (
                          <div className="text-xs text-slate-500 mt-0.5 truncate max-w-[200px]">
                            Via: {p.viaCities.join(', ')}
                          </div>
                        )}
                        <div className="text-[11px] text-slate-400 mt-0.5 font-mono" title={p.id}>
                          #{p.id.slice(-6)} {p.departureLabel ? `· ${p.departureLabel}` : ''}
                        </div>
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <div className="font-bold text-slate-900">{p.driverName || 'Driver'}</div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {p.vehicleNumber || '—'} · {p.vehicleType || 'Vehicle'}
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5">{p.driverPhone || '—'}</div>
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <div className="font-extrabold text-slate-900">
                          {rem} / {total} {p.weightUnit || 'kg'}
                        </div>
                        <div className="w-28 h-1.5 rounded-full bg-slate-200 mt-1.5 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#071D49]"
                            style={{ width: `${pctFilled}%` }}
                          />
                        </div>
                        <div className="text-[11px] text-slate-500 mt-1">
                          {p.availableSpacePercent || 50}% space {p.spaceDimensions ? `· ${p.spaceDimensions}` : ''}
                        </div>
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span className="inline-block px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-200 text-[#071D49] font-bold text-xs">
                          {formatPartLoadPrice(p)}
                        </span>
                        {Number(p.minFare || 0) > 0 && p.pricingType !== 'fixed' && (
                          <div className="text-[11px] text-slate-500 mt-1">
                            Min ₹{formatInrPrice(p.minFare)}
                          </div>
                        )}
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${
                            active
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : expired
                              ? 'bg-slate-100 text-slate-600 border-slate-200'
                              : 'bg-red-50 text-[#D90429] border-red-200'
                          }`}
                        >
                          {active ? 'Open' : expired ? 'Expired' : 'Closed'}
                        </span>
                        <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {formatExpiry(p.expiresAt)}
                        </div>
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(p)}
                            className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 cursor-pointer"
                            title="Edit"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            disabled={busyId === p.id}
                            onClick={() => handleToggleStatus(p)}
                            className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-[#071D49] cursor-pointer disabled:opacity-50"
                            title={p.status === 'open' ? 'Close post' : 'Reopen post'}
                          >
                            {p.status === 'open' ? (
                              <ToggleRight className="w-4 h-4 text-emerald-600" />
                            ) : (
                              <ToggleLeft className="w-4 h-4 text-slate-400" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(p)}
                            className="p-2 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-[#D90429] cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filteredPosts.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate-400 text-sm">
                      No part loads found. Click &ldquo;Post Part Load&rdquo; above to create one.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Table 2: Part Load Bookings */}
      {subTab === 'bookings' && (
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden text-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  {['BOOKING & DATE', 'ROUTE', 'CUSTOMER', 'DRIVER', 'LOAD & FARE', 'STATUS', 'ACTION'].map((h) => (
                    <th key={h} className="py-3.5 px-4 font-bold uppercase text-[11px] tracking-wider text-slate-500 whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-4 px-4 whitespace-nowrap">
                      <span className="font-mono font-bold text-slate-800 block" title={b.id}>
                        #{b.id.slice(-6)}
                      </span>
                      <span className="text-xs text-slate-400 mt-0.5 block">
                        {formatEpochDate(b.timestamp)}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="font-bold text-slate-900 whitespace-nowrap">
                        {shortCity(b.pickupLocation?.address)} <span className="text-slate-400">→</span> {shortCity(b.dropLocation?.address)}
                      </div>
                      <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                        Post: {b.partLoadId ? `#${b.partLoadId.slice(-6)}` : '—'}
                      </div>
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <div className="font-bold text-slate-900">{b.customerName || 'Customer'}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{b.customerPhone || '—'}</div>
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <div className="font-bold text-slate-900">{b.driverName || 'Driver'}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{b.truckNumber || '—'}</div>
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <div className="font-extrabold text-slate-900">
                        ₹{formatInrPrice(b.price || 0)}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {b.loadWeight || 0} {b.loadWeightUnit || 'kg'} · {b.packageCount || 1} pkg · {b.goodsType || 'Goods'}
                      </div>
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${
                          b.status === 'pending'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : b.status === 'accepted' || b.status === 'completed'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                      >
                        {b.status || 'pending'}
                      </span>
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      {b.status === 'pending' ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={busyId === b.id}
                            onClick={() => handleAcceptBooking(b)}
                            className="px-3 py-1.5 rounded-lg bg-[#071D49] hover:bg-[#0B2D6B] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                          >
                            Accept
                          </button>
                          <button
                            type="button"
                            disabled={busyId === b.id}
                            onClick={() => handleRejectBooking(b)}
                            className="px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-[#D90429] border border-red-200 text-xs font-bold cursor-pointer disabled:opacity-50"
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredBookings.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-slate-400 text-sm">
                      No part-load bookings yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal: Post / Edit Part Load */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl border border-slate-200 space-y-4 text-sm"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-[#071D49] font-['Outfit']">
                {editingPost ? 'Edit Part Load' : 'Post Part Load'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Driver *</label>
                <select
                  required
                  value={form.driverId}
                  onChange={(e) => handleDriverChange(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-blue-500"
                >
                  <option value="">Select Driver</option>
                  {drivers.map((d) => (
                    <option key={d.uid || d.id} value={d.uid || d.id}>
                      {d.driverName} — {d.truckNo || 'No truck'}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Vehicle Number *</label>
                <input
                  type="text"
                  required
                  value={form.vehicleNumber}
                  onChange={(e) => setForm({ ...form, vehicleNumber: e.target.value.toUpperCase() })}
                  placeholder="MH09ES5047"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono uppercase outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Vehicle Type *</label>
                <select
                  required
                  value={form.vehicleType}
                  onChange={(e) => setForm({ ...form, vehicleType: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-blue-500"
                >
                  <option value="">Select Vehicle Type</option>
                  {vehicles.map((v) => (
                    <option key={v.id || v.label} value={v.label || v.name || v.id}>
                      {v.label || v.name || v.id}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Available Space %</label>
                <div className="grid grid-cols-3 gap-2">
                  {[25, 50, 75].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setForm({ ...form, availableSpacePercent: pct })}
                      className={`py-2 rounded-xl font-bold text-xs border cursor-pointer ${
                        Number(form.availableSpacePercent) === pct
                          ? 'bg-[#071D49] text-white border-[#071D49]'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {pct}%
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Pickup (From) *</label>
                <input
                  type="text"
                  required
                  value={form.fromAddress}
                  onChange={(e) => setForm({ ...form, fromAddress: e.target.value })}
                  placeholder="Sangli, Maharashtra"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Drop (To) *</label>
                <input
                  type="text"
                  required
                  value={form.toAddress}
                  onChange={(e) => setForm({ ...form, toAddress: e.target.value })}
                  placeholder="Pune, Maharashtra"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-blue-500"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-700 mb-1">Via Cities (comma-separated)</label>
                <input
                  type="text"
                  value={form.viaCities}
                  onChange={(e) => setForm({ ...form, viaCities: e.target.value })}
                  placeholder="Karad, Satara"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Total Weight *</label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    step="any"
                    min="0.01"
                    required
                    value={form.totalAvailableWeight}
                    onChange={(e) => setForm({ ...form, totalAvailableWeight: e.target.value })}
                    className="flex-1 px-3 py-2 border border-slate-200 rounded-xl font-bold outline-none focus:border-blue-500"
                  />
                  <select
                    value={form.weightUnit}
                    onChange={(e) => setForm({ ...form, weightUnit: e.target.value })}
                    className="w-20 px-2 py-2 border border-slate-200 rounded-xl font-bold outline-none"
                  >
                    <option value="kg">kg</option>
                    <option value="ton">ton</option>
                  </select>
                </div>
              </div>
              {editingPost ? (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Remaining Weight</label>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    max={form.totalAvailableWeight || undefined}
                    value={form.remainingWeight}
                    onChange={(e) => setForm({ ...form, remainingWeight: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-bold outline-none focus:border-blue-500"
                  />
                </div>
              ) : (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Space Dimensions</label>
                  <input
                    type="text"
                    value={form.spaceDimensions}
                    onChange={(e) => setForm({ ...form, spaceDimensions: e.target.value })}
                    placeholder="e.g. 6ft x 4ft"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-blue-500"
                  />
                </div>
              )}
              <div>
                <label className="block font-bold text-slate-700 mb-1">Pricing Type</label>
                <select
                  value={form.pricingType}
                  onChange={(e) => setForm({ ...form, pricingType: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-blue-500"
                >
                  <option value="per_kg">Per kg (₹/kg)</option>
                  <option value="per_ton">Per ton (₹/ton)</option>
                  <option value="fixed">Fixed Price (₹)</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Rate (₹) *</label>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    required
                    value={form.rate}
                    onChange={(e) => setForm({ ...form, rate: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-bold outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Min Fare (₹)</label>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    value={form.minFare}
                    onChange={(e) => setForm({ ...form, minFare: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-blue-500"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Departure Label</label>
                <input
                  type="text"
                  value={form.departureLabel}
                  onChange={(e) => setForm({ ...form, departureLabel: e.target.value })}
                  placeholder="Today 6:00 PM"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Trip Time (min)</label>
                <input
                  type="number"
                  min="0"
                  value={form.selectedRouteDurationMin}
                  onChange={(e) => setForm({ ...form, selectedRouteDurationMin: e.target.value })}
                  placeholder="e.g. 240"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-blue-500"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-700 mb-1">Accepted Goods</label>
                <input
                  type="text"
                  value={form.acceptedGoods}
                  onChange={(e) => setForm({ ...form, acceptedGoods: e.target.value })}
                  placeholder="Cartons, Furniture, Agriculture..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-blue-500"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-700 mb-1">Notes</label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Optional instructions..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-blue-500"
                />
              </div>
              <label className="flex items-center gap-2 font-semibold text-slate-700 cursor-pointer sm:col-span-2">
                <input
                  type="checkbox"
                  checked={form.doorPickupAvailable}
                  onChange={(e) => setForm({ ...form, doorPickupAvailable: e.target.checked })}
                  className="w-4 h-4 accent-[#071D49]"
                />
                <span>Door Pickup / Drop available</span>
              </label>
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 py-2.5 rounded-xl bg-[#071D49] hover:bg-[#0B2D6B] text-white font-bold cursor-pointer disabled:opacity-60"
              >
                {saving ? 'Saving...' : editingPost ? 'Update Part Load' : 'Publish Part Load'}
              </button>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 space-y-4 text-sm">
            <h3 className="text-lg font-bold text-[#071D49]">Delete Part Load?</h3>
            <p className="text-slate-600">
              Delete <strong>{shortCity(deleteTarget.from?.address)} → {shortCity(deleteTarget.to?.address)}</strong> ({deleteTarget.vehicleNumber})? This cannot be undone.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={busyId === deleteTarget.id}
                onClick={handleConfirmDelete}
                className="flex-1 py-2.5 rounded-xl bg-[#D90429] hover:bg-red-700 text-white font-bold cursor-pointer disabled:opacity-60"
              >
                Delete
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PartLoadsTab;
