import React, { useMemo, useState } from 'react';
import {
  CreditCard,
  Plus,
  Users,
  IndianRupee,
  CheckCircle2,
  AlertCircle,
  Search,
  RefreshCw,
  Ban,
} from 'lucide-react';
import {
  formatEpochDate,
  formatInrPrice,
  revokeDriverSubscription,
  toMillis,
} from '../../services/adminFirestore';
import SubscriptionPlansManager from './SubscriptionPlansManager';

const SubscriptionsTab = ({
  plans = [],
  driverSubs = [],
  drivers = [],
  searchTerm = '',
  onSearchChange,
  onOpenGrantModal,
  onToast,
}) => {
  const [subTab, setSubTab] = useState('plans'); // 'plans' | 'subscribers'
  const [createRequestKey, setCreateRequestKey] = useState(0);
  const [subStatusFilter, setSubStatusFilter] = useState('All'); // 'All' | 'Active' | 'Expired' | 'Cancelled'
  const [errorMsg, setErrorMsg] = useState('');
  const [revokingUid, setRevokingUid] = useState('');

  const driverById = useMemo(() => {
    const map = {};
    drivers.forEach((d) => {
      map[d.uid || d.id] = d;
    });
    return map;
  }, [drivers]);

  const stats = useMemo(() => {
    const activePlansCount = plans.filter((p) => p.isActive !== false).length;
    const activeSubscribersCount = drivers.filter((d) => d.subscriptionActive).length;
    const totalRevenue = Number(
      driverSubs.reduce((sum, s) => sum + Number(s.amount || 0), 0).toFixed(4)
    );
    return {
      totalPlans: plans.length,
      activePlansCount,
      activeSubscribersCount,
      totalRecords: driverSubs.length,
      totalRevenue,
    };
  }, [plans, drivers, driverSubs]);

  const enrichedSubs = useMemo(() => {
    const now = Date.now();
    return [...driverSubs]
      .sort(
        (a, b) =>
          (toMillis(b.createdAt ?? b.startedAt) ?? 0) -
          (toMillis(a.createdAt ?? a.startedAt) ?? 0)
      )
      .map((sub) => {
        const expMs = toMillis(sub.expiresAt);
        const startMs = toMillis(sub.startedAt ?? sub.createdAt);
        const rawStatus = String(sub.status || 'active').toLowerCase();
        const driver = driverById[sub.driverId];

        let displayStatus = 'Active';
        if (rawStatus === 'cancelled') {
          displayStatus = 'Cancelled';
        } else if (rawStatus === 'expired' || (expMs && expMs <= now)) {
          displayStatus = 'Expired';
        }

        return {
          ...sub,
          startMs,
          expMs,
          displayStatus,
          driverRecord: driver || null,
          driverCurrentlyActive: Boolean(driver?.subscriptionActive),
        };
      });
  }, [driverSubs, driverById]);

  const filteredSubs = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return enrichedSubs.filter((s) => {
      const matchesStatus =
        subStatusFilter === 'All' || s.displayStatus === subStatusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;

      const haystack = [
        s.subscriptionId || s.id,
        s.driverName,
        s.driverPhone,
        s.truckNumber,
        s.planName,
        s.planId,
        s.paymentReference,
        s.paymentMethod,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [enrichedSubs, subStatusFilter, searchTerm]);

  const handleRevoke = async (driver) => {
    const uid = driver?.uid || driver?.id;
    if (!uid) return;
    setRevokingUid(uid);
    setErrorMsg('');
    try {
      await revokeDriverSubscription(uid);
      if (onToast) {
        onToast(`Subscription revoked for ${driver.driverName || driver.name || uid}.`);
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to revoke driver subscription.');
    } finally {
      setRevokingUid('');
    }
  };

  const triggerCreatePlan = () => {
    setSubTab('plans');
    setCreateRequestKey((k) => k + 1);
  };

  return (
    <div className="space-y-5">
      {errorMsg && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm font-bold flex items-center justify-between shadow-xs">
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

      {/* Top Overview Card */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#EFF6FF] border border-blue-200 text-[#1D4ED8] flex items-center justify-center shrink-0">
              <CreditCard className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#0c182c] font-['Outfit']">
                Subscriptions &amp; App Plans
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Create, display, and manage subscription plans synced live with the K3 Transport Android app.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {onOpenGrantModal && (
              <button
                type="button"
                onClick={() => onOpenGrantModal(null, plans[0]?.id || '')}
                className="px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[#0c182c] text-sm font-bold flex items-center gap-2 cursor-pointer transition-all"
              >
                <Users className="w-4 h-4 text-[#1D4ED8]" />
                <span>Grant to Driver</span>
              </button>
            )}
            <button
              type="button"
              onClick={triggerCreatePlan}
              className="px-4 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-bold shadow-sm flex items-center gap-2 cursor-pointer transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Create Subscription</span>
            </button>
          </div>
        </div>

        {/* 4 Summary Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            {
              label: 'TOTAL PLANS',
              val: stats.totalPlans,
              sub: `${stats.activePlansCount} Active on App`,
              bg: '#344F76',
              Icon: CreditCard,
            },
            {
              label: 'ACTIVE SUBSCRIBERS',
              val: stats.activeSubscribersCount,
              sub: 'Drivers currently subscribed',
              bg: '#385E58',
              Icon: CheckCircle2,
            },
            {
              label: 'SUBSCRIPTION LOGS',
              val: stats.totalRecords,
              sub: 'driver_subscriptions entries',
              bg: '#51446F',
              Icon: Users,
            },
            {
              label: 'SUBSCRIPTION REVENUE',
              val: `₹${formatInrPrice(stats.totalRevenue)}`,
              sub: 'Total billed amount',
              bg: '#7C2D12',
              Icon: IndianRupee,
            },
          ].map((card) => (
            <div
              key={card.label}
              style={{ background: card.bg }}
              className="p-4 rounded-xl text-white shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-white/95">
                  {card.label}
                </span>
                <card.Icon className="w-5 h-5 text-white/85" />
              </div>
              <strong className="text-2xl sm:text-3xl font-extrabold font-['Outfit'] block mt-2">
                {card.val}
              </strong>
              <span className="text-xs sm:text-sm text-white/90 mt-1 block">{card.sub}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Sub-tabs: Subscription Plans | Driver Subscriptions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex items-center rounded-full p-1 bg-white border border-slate-200 w-fit">
          <button
            type="button"
            onClick={() => setSubTab('plans')}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold cursor-pointer transition-all ${
              subTab === 'plans'
                ? 'bg-[#0c182c] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <CreditCard className="w-4 h-4" />
            <span>Subscription Plans</span>
            <span className="px-2 py-0.5 rounded-full text-xs bg-white/20">
              {plans.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('subscribers')}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold cursor-pointer transition-all ${
              subTab === 'subscribers'
                ? 'bg-[#0c182c] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Driver Subscriptions</span>
            <span className="px-2 py-0.5 rounded-full text-xs bg-slate-200 text-slate-700">
              {driverSubs.length}
            </span>
          </button>
        </div>

        {/* Inline Search (synced with Admin header search) */}
        {onSearchChange && (
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={
                subTab === 'plans'
                  ? 'Search plans by name, ID, badge...'
                  : 'Search driver, truck, plan, ref...'
              }
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-800 outline-none focus:border-blue-500"
            />
          </div>
        )}
      </div>

      {/* Sub-tab 1: Subscription Plans */}
      {subTab === 'plans' && (
        <SubscriptionPlansManager
          plans={plans}
          searchTerm={searchTerm}
          createRequestKey={createRequestKey}
          onToast={onToast}
          onError={(msg) => setErrorMsg(msg)}
          onAssignPlan={
            onOpenGrantModal
              ? (plan) => onOpenGrantModal(null, plan.id)
              : undefined
          }
        />
      )}

      {/* Sub-tab 2: Driver Subscriptions */}
      {subTab === 'subscribers' && (
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden text-sm">
          <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-[#0c182c] font-['Outfit']">
                Driver Subscription Records (<code className="font-mono text-xs sm:text-sm bg-slate-100 px-1.5 py-0.5 rounded">driver_subscriptions</code>)
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Live history of subscriptions granted by admin or purchased via the Android app.
              </p>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap">
              <select
                value={subStatusFilter}
                onChange={(e) => setSubStatusFilter(e.target.value)}
                className="px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-700 outline-none cursor-pointer"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Expired">Expired</option>
                <option value="Cancelled">Cancelled</option>
              </select>

              {onOpenGrantModal && (
                <button
                  type="button"
                  onClick={() => onOpenGrantModal(null, plans[0]?.id || '')}
                  className="px-4 py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Grant Subscription
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  {[
                    'SUBSCRIPTION ID',
                    'DRIVER & TRUCK',
                    'PLAN',
                    'AMOUNT & DURATION',
                    'PAYMENT',
                    'VALIDITY',
                    'STATUS',
                    'ACTIONS',
                  ].map((h) => (
                    <th
                      key={h}
                      className="py-4 px-4 font-bold uppercase text-xs tracking-wider text-slate-500 whitespace-nowrap"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredSubs.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-4 px-4 font-mono text-xs text-slate-600">
                      {s.subscriptionId || s.id}
                    </td>
                    <td className="py-4 px-4">
                      <div className="font-bold text-slate-900 text-sm">
                        {s.driverName || s.driverRecord?.driverName || 'Unknown Driver'}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {s.driverPhone || s.driverRecord?.driverPhone || '—'} ·{' '}
                        {s.truckNumber || s.driverRecord?.truckNo || 'No Truck'}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="font-bold text-[#0c182c] text-sm">{s.planName || s.planId}</div>
                      <div className="text-xs font-mono text-slate-400 mt-0.5">{s.planId}</div>
                    </td>
                    <td className="py-4 px-4">
                      <span className="font-bold text-[#1D4ED8] text-sm">
                        ₹{formatInrPrice(s.amount || 0)}
                      </span>
                      <span className="block text-xs text-slate-500 mt-0.5">
                        {s.durationDays || 30} days
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="font-semibold text-slate-700 text-sm">
                        {s.paymentMethod || '—'} ({s.paymentMode || 'app'})
                      </div>
                      <div className="text-xs font-mono text-slate-400 mt-0.5">
                        {s.paymentReference || '—'}
                      </div>
                    </td>
                    <td className="py-4 px-4 text-xs sm:text-sm text-slate-600 whitespace-nowrap">
                      <div>Start: {formatEpochDate(s.startMs)}</div>
                      <div className="mt-0.5">End: {formatEpochDate(s.expMs)}</div>
                    </td>
                    <td className="py-4 px-4">
                      <span
                        className={`text-xs font-bold px-3 py-1 rounded-full border ${
                          s.displayStatus === 'Active'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : s.displayStatus === 'Cancelled'
                            ? 'bg-red-50 text-red-700 border-red-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        {s.displayStatus}
                      </span>
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {onOpenGrantModal && s.driverRecord && (
                          <button
                            type="button"
                            onClick={() => onOpenGrantModal(s.driverRecord, s.planId || plans[0]?.id || '')}
                            className="px-3 py-1.5 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 font-bold text-xs hover:bg-blue-100 cursor-pointer inline-flex items-center gap-1"
                          >
                            <RefreshCw className="w-3.5 h-3.5" /> Renew
                          </button>
                        )}
                        {s.driverCurrentlyActive && s.driverRecord && (
                          <button
                            type="button"
                            disabled={revokingUid === (s.driverRecord.uid || s.driverRecord.id)}
                            onClick={() => handleRevoke(s.driverRecord)}
                            className="px-3 py-1.5 rounded-lg bg-red-50 border border-red-200 text-red-600 font-bold text-xs hover:bg-red-100 cursor-pointer inline-flex items-center gap-1 disabled:opacity-60"
                          >
                            <Ban className="w-3.5 h-3.5" /> Revoke
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredSubs.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-10 text-center text-slate-400 text-sm">
                      {driverSubs.length === 0
                        ? 'No driver subscription records found yet.'
                        : 'No driver subscription records match your search or filter.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubscriptionsTab;
