import React from 'react';
import {
  Percent,
  Wallet,
  CreditCard,
  ShieldCheck,
  ArrowRight,
  Users,
  Truck,
  Activity,
} from 'lucide-react';
import { computeAdminWalletSummary, formatInrPrice } from '../../services/adminFirestore';
import { ADMIN_THEME as T } from './adminTheme';

const DashboardOverviewTab = ({
  dashboardStats,
  fsAdminWallet,
  fsLedger = [],
  fsWalletTransactions = [],
  fsPricingConfig,
  navigateToTab,
}) => {
  const { adminBalance } = computeAdminWalletSummary(
    fsAdminWallet,
    fsLedger,
    fsWalletTransactions
  );
  return (
  <div className="space-y-6">
    <div
      style={{ background: T.card, border: `1px solid ${T.border}` }}
      className="rounded-2xl p-5 sm:p-6 shadow-xs space-y-4"
    >
      <div
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5"
        style={{ borderBottom: `1px solid ${T.border}` }}
      >
        <div>
          <h2 style={{ color: T.text }} className="text-lg sm:text-xl font-bold">
            System Performance &amp; Governance
          </h2>
          <p style={{ color: T.textSec }} className="text-sm mt-0.5">
            Real-time overview of drivers, customers, and active load operations across the K3 network.
          </p>
        </div>
        <span className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-2xl sm:rounded-full text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 w-fit shrink-0">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> System Live &amp; Operational
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-1">
        {[
          {
            label: 'TOTAL DRIVERS',
            val: dashboardStats.totalDrivers,
            badge: `${dashboardStats.pendingKycCount} PENDING`,
            badgeStyle: 'bg-amber-900/40 text-white border-amber-500/40',
            tab: 'driver-kyc',
            sub: `${dashboardStats.liveDriversCount} Live GPS Sharing`,
            cardBg: '#344F76',
          },
          {
            label: 'ACTIVE CUSTOMERS',
            val: dashboardStats.activeCustomersCount,
            badge: 'ACTIVE',
            badgeStyle: 'bg-emerald-900/40 text-white border-emerald-500/40',
            tab: 'customers',
            sub: 'Cargo Shippers',
            cardBg: '#51446F',
          },
          {
            label: 'ACTIVE TRIPS',
            val: dashboardStats.activeTripsCount,
            badge: `${dashboardStats.activeTripsCount} LIVE`,
            badgeStyle: 'bg-blue-900/40 text-white border-blue-500/40',
            tab: 'trips-bookings',
            sub: 'Leads & Postings',
            cardBg: '#385E58',
          },
          {
            label: 'BLOCKED ACCOUNTS',
            val: dashboardStats.blockedCount,
            badge: 'AUDITED',
            badgeStyle: 'bg-red-900/40 text-white border-red-500/40',
            tab: 'customers',
            sub: 'Blocked Accounts',
            cardBg: '#6A4549',
          },
        ].map((c) => (
          <div
            key={c.label}
            onClick={() => navigateToTab(c.tab)}
            style={{ background: c.cardBg, border: `1px solid ${T.border}` }}
            className="p-4 sm:p-5 rounded-xl hover:opacity-95 transition-all cursor-pointer group"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                style={{ color: '#FFFFFF' }}
                className="text-xs font-bold uppercase tracking-wider"
              >
                {c.label}
              </span>
              <span
                style={{ color: '#FFFFFF' }}
                className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${c.badgeStyle}`}
              >
                {c.badge}
              </span>
            </div>
            <strong
              style={{ color: '#FFFFFF' }}
              className="text-3xl sm:text-4xl font-extrabold font-['Outfit'] block mt-2 group-hover:text-blue-200 transition-colors"
            >
              {c.val}
            </strong>
            <span style={{ color: '#FFFFFF' }} className="text-xs sm:text-sm mt-1 block opacity-90">
              {c.sub}
            </span>
          </div>
        ))}
      </div>
    </div>

    <div
      style={{ background: T.card, border: `1px solid ${T.border}` }}
      className="rounded-2xl p-5 sm:p-6 shadow-xs space-y-4"
    >
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span
          style={{ color: T.textSec }}
          className="text-xs sm:text-sm font-bold uppercase tracking-wider"
        >
          K3 LEDGER &amp; SUBSCRIPTION REVENUE
        </span>
        <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> STATUS: LIVE SYNC
        </span>
      </div>
      <div className="flex items-baseline gap-2.5">
        <span
          style={{ color: T.text }}
          className="text-3xl sm:text-4xl font-black font-['Outfit'] tracking-tight"
        >
          ₹{dashboardStats.totalPendingDues.toLocaleString('en-IN')}
        </span>
        <span style={{ color: T.textSec }} className="text-sm sm:text-base font-semibold">
          Pending K3 Dues
        </span>
      </div>
      <div className="flex items-center justify-between gap-3 flex-wrap pt-1">
        <div className="flex items-center gap-4 text-sm flex-wrap" style={{ color: T.textSec }}>
          <span>
            • K3 Fees Collected:{' '}
            <strong style={{ color: T.text }}>
              ₹{dashboardStats.totalFeesCollected.toLocaleString('en-IN')}
            </strong>
          </span>
          <span>
            • Subscription Revenue:{' '}
            <strong style={{ color: T.text }}>
              ₹{formatInrPrice(dashboardStats.subscriptionRevenue)}
            </strong>
          </span>
          <span>
            • Admin Wallet:{' '}
            <strong style={{ color: T.text }}>
              ₹{formatInrPrice(adminBalance)}
            </strong>
          </span>
          <span>
            • Global Commission:{' '}
            <strong style={{ color: T.text }}>
              {fsPricingConfig.commissionPercent ?? 10}%
            </strong>
          </span>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => navigateToTab('commission')}
            className="px-3.5 py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer transition-all"
          >
            <Percent className="w-4 h-4" /> Commission
          </button>
          <button
            type="button"
            onClick={() => navigateToTab('wallet')}
            className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer transition-all"
          >
            <Wallet className="w-4 h-4" /> Wallet &amp; Ledger
          </button>
          <button
            type="button"
            onClick={() => navigateToTab('subscriptions')}
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer transition-all"
          >
            <CreditCard className="w-4 h-4" /> Subscriptions
          </button>
        </div>
      </div>
      <div className="mt-4 p-4 rounded-xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 mt-0.5">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h4 style={{ color: T.text }} className="text-sm sm:text-base font-bold">
              Attention: Driver Verification Pending
            </h4>
            <p style={{ color: T.textSec }} className="text-xs sm:text-sm mt-0.5">
              There are {dashboardStats.pendingKycCount} driver profiles requiring identity document inspection and RC verification.
            </p>
          </div>
        </div>
        <button
          onClick={() => navigateToTab('driver-kyc')}
          style={{ background: '#1D4ED8', color: '#FFFFFF' }}
          className="px-4 py-2.5 text-xs sm:text-sm font-bold rounded-xl shadow-sm hover:opacity-95 transition-all duration-200 flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          Review Drivers <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>

    <div>
      <h3 style={{ color: T.text }} className="text-lg font-bold mb-3">
        Operations Management
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            tab: 'driver-kyc',
            iconBg: 'bg-blue-50',
            iconColor: 'text-blue-700',
            Icon: ShieldCheck,
            title: 'Driver Verification',
            desc: 'Review driver Aadhaar cards, vehicle RCs, and grant platform approvals.',
          },
          {
            tab: 'customers',
            iconBg: 'bg-emerald-50',
            iconColor: 'text-emerald-700',
            Icon: Users,
            title: 'Customer Governance',
            desc: 'Inspect customer accounts, check registration details, and perform suspensions.',
          },
          {
            tab: 'trips-bookings',
            iconBg: 'bg-purple-50',
            iconColor: 'text-purple-700',
            Icon: Truck,
            title: 'Trip & Booking Monitor',
            desc: 'Monitor live routewise postings, track loads, and force-cancel disputed trips.',
          },
        ].map((c) => (
          <div
            key={c.tab}
            onClick={() => navigateToTab(c.tab)}
            style={{ background: T.card, border: `1px solid ${T.border}` }}
            className="rounded-2xl hover:border-blue-300 p-5 shadow-xs hover:shadow-md transition-all cursor-pointer group"
          >
            <div className={`w-11 h-11 rounded-xl ${c.iconBg} ${c.iconColor} flex items-center justify-center`}>
              <c.Icon className="w-5 h-5" />
            </div>
            <h4
              style={{ color: T.text }}
              className="text-base font-bold mt-3 group-hover:text-[#1D4ED8] transition-colors"
            >
              {c.title}
            </h4>
            <p style={{ color: T.textSec }} className="text-sm mt-1 leading-relaxed">
              {c.desc}
            </p>
          </div>
        ))}
      </div>
    </div>

    <div
      style={{
        background: 'linear-gradient(135deg, #274C85 0%, #325C9C 100%)',
        border: '1px solid #3F69A8',
      }}
      className="rounded-2xl p-5 sm:p-6 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4"
    >
      <div>
        <span className="text-xs font-bold text-blue-200 uppercase tracking-widest block">
          K3 OPERATIONS CONTROL
        </span>
        <h3 className="text-lg sm:text-2xl font-bold text-white tracking-tight mt-0.5">
          Network Governance &amp; Fleet Control
        </h3>
        <p className="text-sm text-blue-100 mt-1">
          Direct audit access to identity compliance, consignment receipts, and live carrier dispatches.
        </p>
      </div>
      <div className="flex items-center gap-2.5 flex-wrap">
        {[
          { tab: 'driver-kyc', Icon: ShieldCheck, label: 'Driver KYC' },
          { tab: 'customers', Icon: Users, label: 'Customers' },
        ].map((b) => (
          <button
            key={b.tab}
            onClick={() => navigateToTab(b.tab)}
            style={{ border: '1px solid rgba(255, 255, 255, 0.35)' }}
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-1.5"
          >
            <b.Icon className="w-4 h-4" /> {b.label}
          </button>
        ))}
        <button
          onClick={() => navigateToTab('activity-logs')}
          className="px-4 py-2.5 rounded-xl bg-white text-[#1E3A8A] hover:bg-blue-50 text-xs sm:text-sm font-bold shadow-md transition-all cursor-pointer flex items-center gap-1.5"
        >
          <Activity className="w-4 h-4" /> Audit Logs
        </button>
      </div>
    </div>
  </div>
  );
};

export default DashboardOverviewTab;
