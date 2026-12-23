import React, { useMemo, useState } from 'react';
import {
  Wallet,
  IndianRupee,
  ArrowUpRight,
  ArrowDownLeft,
  Download,
  Search,
  AlertCircle,
  Truck,
  Receipt,
  X,
} from 'lucide-react';
import {
  buildDriverWalletRows,
  computeAdminWalletSummary,
  formatEpochDate,
  formatInrPrice,
  payoutDriverWallet,
  toMillis,
  withdrawAdminWallet,
} from '../../services/adminFirestore';

const WalletTab = ({
  adminWallet = null,
  driverWallets = [],
  drivers = [],
  ledger = [],
  bookings = [],
  walletTransactions = [],
  walletError = '',
  searchTerm = '',
  onSearchChange,
  onOpenCommission,
  onToast,
}) => {
  const [subTab, setSubTab] = useState('ledger'); // 'ledger' | 'drivers' | 'transactions'
  const [ledgerTypeFilter, setLedgerTypeFilter] = useState('All');
  const [txWalletFilter, setTxWalletFilter] = useState('All');
  const [txDirectionFilter, setTxDirectionFilter] = useState('All');
  const [driverFilter, setDriverFilter] = useState('All');
  const [errorMsg, setErrorMsg] = useState('');

  // Payout Driver Modal
  const [payoutTarget, setPayoutTarget] = useState(null);
  const [payoutAmount, setPayoutAmount] = useState('');
  const [payoutMethod, setPayoutMethod] = useState('UPI');
  const [payoutRef, setPayoutRef] = useState('');
  const [payoutNote, setPayoutNote] = useState('');
  const [payoutSubmitting, setPayoutSubmitting] = useState(false);

  // Admin Wallet Withdrawal Modal
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawMethod, setWithdrawMethod] = useState('Bank Transfer');
  const [withdrawRef, setWithdrawRef] = useState('');
  const [withdrawNote, setWithdrawNote] = useState('');
  const [withdrawSubmitting, setWithdrawSubmitting] = useState(false);

  const { rows: mergedDriverWallets } = useMemo(
    () => buildDriverWalletRows({ drivers, driverWallets, ledger, bookings }),
    [drivers, driverWallets, ledger, bookings]
  );

  const walletStats = useMemo(() => {
    const adminSummary = computeAdminWalletSummary(adminWallet, ledger, walletTransactions);
    const totalDriverWalletBalance =
      Math.round(
        mergedDriverWallets.reduce((sum, d) => sum + Number(d.balance || 0), 0) * 100
      ) / 100;
    const totalUnsplitOrdersValue =
      Math.round(
        mergedDriverWallets.reduce((sum, d) => sum + Number(d.unsplitGrossVolume || 0), 0) * 100
      ) / 100;
    const totalUnsplitNet =
      Math.round(
        mergedDriverWallets.reduce((sum, d) => sum + Number(d.unsplitEarned || 0), 0) * 100
      ) / 100;
    const totalUnsplitOrdersCount = mergedDriverWallets.reduce(
      (sum, d) => sum + Number(d.unsplitOrdersCount || 0),
      0
    );
    const totalPendingDue =
      Math.round(
        mergedDriverWallets.reduce((sum, d) => sum + Number(d.k3PendingAmount || 0), 0) * 100
      ) / 100;
    const totalUnsplitCommission =
      Math.round(
        mergedDriverWallets.reduce((sum, d) => sum + Number(d.unsplitCommissionCut || 0), 0) * 100
      ) / 100;

    return {
      ...adminSummary,
      totalDriverWalletBalance,
      totalUnsplitOrdersValue,
      totalUnsplitNet,
      totalUnsplitOrdersCount,
      totalPendingDue,
      totalUnsplitCommission,
    };
  }, [adminWallet, ledger, walletTransactions, mergedDriverWallets]);

  const sortedLedger = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return [...ledger]
      .sort((a, b) => (toMillis(b.createdAt) ?? 0) - (toMillis(a.createdAt) ?? 0))
      .filter((entry) => {
        if (ledgerTypeFilter !== 'All' && entry.type !== ledgerTypeFilter) {
          return false;
        }
        if (!q) return true;
        return [
          entry.entryId,
          entry.id,
          entry.bookingId,
          entry.driverName,
          entry.driverPhone,
          entry.tripRoute,
          entry.paymentReference,
          entry.note,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(q);
      });
  }, [ledger, ledgerTypeFilter, searchTerm]);

  const filteredDriverWallets = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return mergedDriverWallets.filter((d) => {
      if (driverFilter === 'Has Balance' && d.balance <= 0) return false;
      if (driverFilter === 'Has Activity' && !d.hasActivity) return false;
      if (driverFilter === 'Zero Balance' && d.hasActivity) return false;
      if (!q) return true;
      return [d.driverName, d.driverPhone, d.truckNumber, d.driverId]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [mergedDriverWallets, driverFilter, searchTerm]);

  const mergedTransactions = useMemo(() => {
    const roundMoney = (v) => Math.round(Number(v || 0) * 100) / 100;
    const creditedFeeRefs = new Set(
      walletTransactions
        .filter((tx) => tx.walletType === 'admin' && tx.direction === 'credit')
        .flatMap((tx) =>
          [tx.paymentReference, tx.bookingId, tx.txId, tx.id].filter(Boolean)
        )
    );

    const uncreditedFeeEntries = ledger
      .filter(
        (e) =>
          (e.type === 'k3_payment' || e.type === 'fee_payment') &&
          !['void', 'failed', 'rejected', 'pending'].includes(
            String(e.status || '').toLowerCase()
          ) &&
          e.adminWalletCredited !== true &&
          !creditedFeeRefs.has(e.entryId) &&
          !creditedFeeRefs.has(e.id) &&
          (!e.paymentReference || !creditedFeeRefs.has(e.paymentReference))
      )
      .sort((a, b) => (toMillis(a.createdAt) ?? 0) - (toMillis(b.createdAt) ?? 0));

    let runningAdminBalance = roundMoney(adminWallet?.balance ?? 0);
    const derivedFeeTxs = uncreditedFeeEntries.map((e) => {
      const amount = roundMoney(e.amount || 0);
      const before = runningAdminBalance;
      const after = roundMoney(before + amount);
      runningAdminBalance = after;
      const refId = e.entryId || e.id;
      return {
        id: `tx_fee_${refId}`,
        txId: refId,
        walletType: 'admin',
        driverName: e.driverName || 'Driver',
        direction: 'credit',
        category: 'Commission Fee Paid',
        bookingId: e.bookingId || '',
        paymentReference: e.paymentReference || '',
        amount,
        balanceBefore: before,
        balanceAfter: after,
        note:
          e.note ||
          `Paid ₹${formatInrPrice(amount)} commission fee${e.paymentMethod ? ` via ${e.paymentMethod}` : ''}`,
        createdAt: e.createdAt,
      };
    });

    return [...walletTransactions, ...derivedFeeTxs];
  }, [walletTransactions, ledger, adminWallet]);

  const sortedTransactions = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return [...mergedTransactions]
      .sort((a, b) => (toMillis(b.createdAt) ?? 0) - (toMillis(a.createdAt) ?? 0))
      .filter((tx) => {
        if (txWalletFilter !== 'All' && tx.walletType !== txWalletFilter) return false;
        if (txDirectionFilter !== 'All' && tx.direction !== txDirectionFilter) return false;
        if (!q) return true;
        return [
          tx.txId,
          tx.id,
          tx.driverName,
          tx.bookingId,
          tx.paymentReference,
          tx.note,
          tx.category,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(q);
      });
  }, [mergedTransactions, txWalletFilter, txDirectionFilter, searchTerm]);

  const handlePayoutSubmit = async (e) => {
    e.preventDefault();
    if (!payoutTarget) return;
    setPayoutSubmitting(true);
    setErrorMsg('');
    try {
      const res = await payoutDriverWallet({
        driverId: payoutTarget.driverId,
        amount: Number(payoutAmount),
        paymentMethod: payoutMethod,
        paymentReference: payoutRef,
        note: payoutNote,
      });
      if (onToast) {
        onToast(
          `Paid ₹${formatInrPrice(payoutAmount)} to ${payoutTarget.driverName}. Remaining wallet balance: ₹${formatInrPrice(res.after)}`
        );
      }
      setPayoutTarget(null);
      setPayoutAmount('');
      setPayoutRef('');
      setPayoutNote('');
    } catch (err) {
      setErrorMsg(err?.message || 'Driver payout failed.');
    } finally {
      setPayoutSubmitting(false);
    }
  };

  const handleWithdrawAdminSubmit = async (e) => {
    e.preventDefault();
    setWithdrawSubmitting(true);
    setErrorMsg('');
    try {
      const res = await withdrawAdminWallet({
        amount: Number(withdrawAmount),
        paymentMethod: withdrawMethod,
        paymentReference: withdrawRef,
        note: withdrawNote,
      });
      if (onToast) {
        onToast(
          `Withdrew ₹${formatInrPrice(withdrawAmount)} from Admin Wallet. Balance: ₹${formatInrPrice(res.after)}`
        );
      }
      setWithdrawOpen(false);
      setWithdrawAmount('');
      setWithdrawRef('');
      setWithdrawNote('');
    } catch (err) {
      setErrorMsg(err?.message || 'Admin wallet withdrawal failed.');
    } finally {
      setWithdrawSubmitting(false);
    }
  };

  const handleExportLedgerCsv = () => {
    const headers = [
      'Entry ID',
      'Date',
      'Type',
      'Booking ID',
      'Driver',
      'Phone',
      'Route',
      'Order Fare',
      'Commission %',
      'Admin Commission',
      'Driver Net',
      'Status',
      'Note',
    ];
    const rows = sortedLedger.map((e) => [
      e.entryId || e.id,
      formatEpochDate(e.createdAt),
      e.type,
      e.bookingId || '',
      e.driverName || '',
      e.driverPhone || '',
      e.tripRoute || '',
      e.tripFare ?? '',
      e.commissionPercent ?? '',
      e.amount ?? '',
      e.driverNetAmount ?? '',
      e.status || '',
      (e.note || '').replace(/"/g, '""'),
    ]);

    const csv = [headers, ...rows]
      .map((r) => r.map((cell) => `"${String(cell ?? '')}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `k3-commission-ledger-${Date.now()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    if (onToast) onToast('Commission ledger exported to CSV.');
  };

  const getLedgerTypeLabel = (type) => {
    switch (type) {
      case 'wallet_split':
        return 'Order Split';
      case 'driver_payout':
        return 'Driver Payout';
      case 'k3_payment':
        return 'Fee Payment';
      case 'commission_due':
        return 'Commission Due';
      default:
        return type || 'Entry';
    }
  };

  const getLedgerTypeBadge = (type) => {
    switch (type) {
      case 'wallet_split':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'driver_payout':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'k3_payment':
        return 'bg-blue-50 text-[#1D4ED8] border-blue-200';
      case 'commission_due':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-5">
      {(errorMsg || walletError) && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm font-bold flex items-center justify-between shadow-xs">
          <span className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" /> {errorMsg || walletError}
          </span>
          {errorMsg && (
            <button
              type="button"
              onClick={() => setErrorMsg('')}
              className="font-bold hover:text-red-900 cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>
      )}

      {/* Header & Wallet Summary Cards */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#EFF6FF] border border-blue-200 text-[#1D4ED8] flex items-center justify-center shrink-0">
              <Wallet className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#0c182c] font-['Outfit']">
                Admin Wallet &amp; Commission Ledger
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Monitor Admin Wallet commission credits, Driver Wallet balances, and the complete commission ledger.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {onOpenCommission && (
              <button
                type="button"
                onClick={onOpenCommission}
                className="px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[#0c182c] text-sm font-bold flex items-center gap-2 cursor-pointer transition-all"
              >
                <IndianRupee className="w-4 h-4 text-[#1D4ED8]" />
                <span>Split Paid Order</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleExportLedgerCsv}
              className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[#0c182c] text-sm font-bold flex items-center gap-2 cursor-pointer transition-all"
            >
              <Download className="w-4 h-4 text-slate-600" />
              <span>Export Ledger</span>
            </button>
            <button
              type="button"
              disabled={walletStats.adminBalance <= 0}
              onClick={() => {
                setWithdrawAmount(String(walletStats.adminBalance || ''));
                setWithdrawOpen(true);
              }}
              className="px-4 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-bold shadow-sm flex items-center gap-2 cursor-pointer transition-all disabled:opacity-50"
            >
              <ArrowUpRight className="w-4 h-4" />
              <span>Withdraw Admin Wallet</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          {[
            {
              label: 'ADMIN WALLET BALANCE',
              val: `₹${formatInrPrice(walletStats.adminBalance)}`,
              sub:
                walletStats.totalPendingDue > 0
                  ? `Withdrawn: ₹${formatInrPrice(walletStats.adminPayoutsProcessed)} · Pending due: ₹${formatInrPrice(walletStats.totalPendingDue)}`
                  : `Withdrawn: ₹${formatInrPrice(walletStats.adminPayoutsProcessed)}`,
              bg: '#1E3A8A',
              Icon: Wallet,
            },
            {
              label: 'COMMISSION EARNED',
              val: `₹${formatInrPrice(walletStats.totalCommissionEarned)}`,
              sub: [
                `${walletStats.totalOrdersSettled} orders settled`,
                walletStats.totalFeePaymentsCount > 0
                  ? `${walletStats.totalFeePaymentsCount} fee ${walletStats.totalFeePaymentsCount === 1 ? 'payment' : 'payments'}`
                  : null,
                walletStats.totalPendingDue > 0
                  ? `₹${formatInrPrice(walletStats.totalPendingDue)} pending due`
                  : null,
              ]
                .filter(Boolean)
                .join(' · '),
              bg: '#385E58',
              Icon: IndianRupee,
            },
            {
              label: 'DRIVER WALLETS HELD',
              val: `₹${formatInrPrice(walletStats.totalDriverWalletBalance)}`,
              sub:
                walletStats.totalUnsplitOrdersCount > 0
                  ? `${walletStats.totalUnsplitOrdersCount} unsplit COD ${walletStats.totalUnsplitOrdersCount === 1 ? 'order' : 'orders'} (₹${formatInrPrice(walletStats.totalUnsplitNet)} net)`
                  : 'Net driver wallet balances',
              bg: '#51446F',
              Icon: Truck,
            },
          ].map((c) => (
            <div key={c.label} style={{ background: c.bg }} className="p-4 rounded-xl text-white shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-white/95">
                  {c.label}
                </span>
                <c.Icon className="w-5 h-5 text-white/85" />
              </div>
              <strong className="text-2xl sm:text-3xl font-extrabold font-['Outfit'] block mt-2">
                {c.val}
              </strong>
              <span className="text-xs sm:text-sm text-white/90 mt-1 block">{c.sub}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Sub-tabs: Commission Ledger | Driver Wallets | Wallet Transactions */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="inline-flex items-center rounded-full p-1 bg-white border border-slate-200 w-fit shrink-0 max-w-full overflow-x-auto">
          {[
            { id: 'ledger', label: 'Commission Ledger', count: ledger.length, Icon: Receipt },
            { id: 'drivers', label: 'Driver Wallets', count: mergedDriverWallets.length, Icon: Truck },
            {
              id: 'transactions',
              label: 'Wallet Transactions',
              count: mergedTransactions.length,
              Icon: Wallet,
            },
          ].map(({ id, label, count, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold cursor-pointer whitespace-nowrap transition-colors ${
                subTab === id
                  ? 'bg-[#0c182c] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
              <span
                className={`px-2 py-0.5 rounded-full text-xs ${
                  subTab === id ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                }`}
              >
                {count}
              </span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {subTab === 'ledger' && (
            <select
              value={ledgerTypeFilter}
              onChange={(e) => setLedgerTypeFilter(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-slate-700 outline-none cursor-pointer"
            >
              <option value="All">All Ledger Types</option>
              <option value="wallet_split">Order Wallet Splits</option>
              <option value="driver_payout">Driver Payouts</option>
              <option value="commission_due">Commission Dues</option>
              <option value="k3_payment">Fee Payments</option>
            </select>
          )}

          {subTab === 'drivers' && (
            <select
              value={driverFilter}
              onChange={(e) => setDriverFilter(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-slate-700 outline-none cursor-pointer"
            >
              <option value="All">All Drivers</option>
              <option value="Has Activity">With Earnings / Dues</option>
              <option value="Has Balance">With Wallet Balance</option>
              <option value="Zero Balance">No Activity (₹0)</option>
            </select>
          )}

          {subTab === 'transactions' && (
            <>
              <select
                value={txWalletFilter}
                onChange={(e) => setTxWalletFilter(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-slate-700 outline-none cursor-pointer"
              >
                <option value="All">All Wallets</option>
                <option value="admin">Admin Wallet</option>
                <option value="driver">Driver Wallets</option>
              </select>
              <select
                value={txDirectionFilter}
                onChange={(e) => setTxDirectionFilter(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-slate-700 outline-none cursor-pointer"
              >
                <option value="All">Credit &amp; Debit</option>
                <option value="credit">Credits Only</option>
                <option value="debit">Debits Only</option>
              </select>
            </>
          )}

          {onSearchChange && (
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search driver, order, ref..."
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-800 outline-none focus:border-blue-500"
              />
            </div>
          )}
        </div>
      </div>

      {/* Sub-tab 1: Commission Ledger */}
      {subTab === 'ledger' && (
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden text-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  {[
                    'ENTRY ID & DATE',
                    'DRIVER',
                    'ORDER / ROUTE',
                    'ORDER FARE',
                    'ADMIN COMMISSION',
                    'DRIVER WALLET',
                    'TYPE & STATUS',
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
                {sortedLedger.map((e) => {
                  const hasFare = e.tripFare != null && Number(e.tripFare) > 0;
                  const netVal =
                    e.driverNetAmount != null
                      ? Number(e.driverNetAmount)
                      : e.type === 'wallet_split' && hasFare
                      ? Math.max(0, Number(e.tripFare) - Number(e.amount || 0))
                      : null;

                  return (
                    <tr key={e.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span className="font-mono font-bold text-slate-700 text-xs sm:text-sm block truncate max-w-[165px]" title={e.entryId || e.id}>
                          {e.entryId || e.id}
                        </span>
                        <span className="text-xs text-slate-400 mt-0.5 block">
                          {formatEpochDate(e.createdAt)}
                        </span>
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <div className="font-bold text-slate-900">{e.driverName || 'Driver'}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{e.driverPhone || '—'}</div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="font-mono text-xs text-slate-700 truncate max-w-[175px]" title={e.bookingId || e.paymentReference || ''}>
                          {e.bookingId || e.paymentReference || '—'}
                        </div>
                        <div className="text-xs text-slate-500 truncate max-w-[175px] mt-0.5" title={e.tripRoute || e.note || ''}>
                          {e.tripRoute || e.note || '—'}
                        </div>
                      </td>
                      <td className="py-4 px-4 font-bold text-slate-900 whitespace-nowrap">
                        {hasFare ? `₹${formatInrPrice(e.tripFare)}` : '—'}
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span className="font-bold text-[#1D4ED8] block">
                          {e.type === 'driver_payout' ? '—' : `₹${formatInrPrice(e.amount || 0)}`}
                        </span>
                        {e.commissionPercent != null && (
                          <span className="text-xs text-slate-400 mt-0.5 block">
                            Rate: {e.commissionPercent}%
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        {netVal != null ? (
                          <span
                            className={`font-bold ${
                              e.type === 'driver_payout' ? 'text-purple-700' : 'text-emerald-700'
                            }`}
                          >
                            {e.type === 'driver_payout' ? '-' : '+'}₹{formatInrPrice(netVal)}
                          </span>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                        {e.balanceAfter != null && (
                          <span className="block text-xs text-slate-400 mt-0.5">
                            Bal: ₹{formatInrPrice(e.balanceAfter)}
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span
                          className={`inline-block text-xs font-bold px-3 py-1 rounded-full border ${getLedgerTypeBadge(
                            e.type
                          )}`}
                        >
                          {getLedgerTypeLabel(e.type)} · {e.status || 'recorded'}
                        </span>
                      </td>
                    </tr>
                  );
                })}

                {sortedLedger.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-slate-400 text-sm">
                      No commission ledger entries found yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Sub-tab 2: Driver Wallets */}
      {subTab === 'drivers' && (
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden text-sm">
          {walletStats.totalUnsplitOrdersCount > 0 && (
            <div className="px-4 py-3 bg-amber-50 border-b border-amber-200 text-amber-900 text-xs sm:text-sm font-medium flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                Showing both <strong>withdrawable wallet balances</strong> (from{' '}
                <code className="font-mono text-xs">driver_wallets</code>) and{' '}
                <strong>{walletStats.totalUnsplitOrdersCount} unsplit Cash-on-Delivery completed orders</strong>{' '}
                (gross ₹{formatInrPrice(walletStats.totalUnsplitOrdersValue)} · net ₹
                {formatInrPrice(walletStats.totalUnsplitNet)}) recorded under{' '}
                <code className="font-mono text-xs">commission_due</code>. K3 dues and fee payments
                are shown separately.
              </span>
            </div>
          )}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  {[
                    'DRIVER & TRUCK',
                    'COMMISSION',
                    'GROSS ORDERS',
                    'COMMISSION CUT',
                    'NET EARNED',
                    'WITHDRAWN',
                    'K3 DUES / PAID',
                    'WALLET BALANCE',
                    'ACTION',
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
                {filteredDriverWallets.map((d) => (
                  <tr key={d.driverId} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-4 px-4">
                      <div className="font-bold text-slate-900">{d.driverName}</div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {d.truckNumber} · {d.driverPhone}
                      </div>
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
                        {d.commissionPercent != null ? `${d.commissionPercent}% Custom` : 'Global'}
                      </span>
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <div className="font-semibold text-slate-700">
                        ₹{formatInrPrice(d.totalGrossVolume)}
                      </div>
                      {d.unsplitOrdersCount > 0 && (
                        <div className="text-[11px] font-semibold text-amber-700 mt-0.5">
                          {d.unsplitOrdersCount} COD unsplit (₹{formatInrPrice(d.unsplitGrossVolume)})
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-4 font-semibold text-[#1D4ED8] whitespace-nowrap">
                      ₹{formatInrPrice(d.totalCommissionCut)}
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <div className="font-bold text-emerald-700">
                        ₹{formatInrPrice(d.totalEarned)}
                      </div>
                      {d.unsplitEarned > 0 && (
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          Split: ₹{formatInrPrice(d.splitEarned)}
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-4 font-semibold text-slate-600 whitespace-nowrap">
                      ₹{formatInrPrice(d.totalWithdrawn)}
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <div
                        className={`text-xs font-bold ${
                          d.k3PendingAmount > 0 ? 'text-amber-700' : 'text-slate-600'
                        }`}
                      >
                        Due: ₹{formatInrPrice(d.k3PendingAmount)}
                      </div>
                      <div className="text-xs font-semibold text-[#1D4ED8] mt-0.5">
                        Paid: ₹{formatInrPrice(d.totalK3Paid)}
                      </div>
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <div className="font-black text-base text-emerald-700">
                        ₹{formatInrPrice(d.balance)}
                      </div>
                      {d.unsplitOrdersCount > 0 && (
                        <div className="text-[11px] font-semibold text-amber-700 mt-0.5">
                          COD net: ₹{formatInrPrice(d.unsplitEarned)}
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      {d.balance > 0 ? (
                        <button
                          type="button"
                          onClick={() => {
                            setPayoutTarget(d);
                            setPayoutAmount(String(d.balance));
                          }}
                          className="px-3.5 py-2 rounded-lg bg-[#0c182c] hover:bg-slate-800 text-white font-bold text-xs sm:text-sm cursor-pointer"
                        >
                          Pay Out
                        </button>
                      ) : d.unsplitOrdersCount > 0 ? (
                        <span className="inline-block px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold">
                          COD / Unsplit
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled
                          className="px-3.5 py-2 rounded-lg bg-[#0c182c] text-white font-bold text-xs sm:text-sm opacity-40 cursor-not-allowed"
                        >
                          Pay Out
                        </button>
                      )}
                    </td>
                  </tr>
                ))}

                {filteredDriverWallets.length === 0 && (
                  <tr>
                    <td colSpan={9} className="py-10 text-center text-slate-400 text-sm">
                      No driver wallets found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Sub-tab 3: Wallet Transactions */}
      {subTab === 'transactions' && (
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden text-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  {[
                    'TX ID & DATE',
                    'WALLET',
                    'CATEGORY',
                    'ORDER / REF',
                    'AMOUNT',
                    'BALANCE CHANGE',
                    'NOTE',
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
                {sortedTransactions.map((tx) => {
                  const isCredit = tx.direction === 'credit';
                  return (
                    <tr key={tx.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span className="font-mono font-bold text-slate-700 text-xs sm:text-sm block">
                          {tx.txId || tx.id}
                        </span>
                        <span className="text-xs text-slate-400 mt-0.5 block">
                          {formatEpochDate(tx.createdAt)}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${
                            tx.walletType === 'admin'
                              ? 'bg-blue-50 text-[#1D4ED8] border-blue-200'
                              : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          }`}
                        >
                          {tx.walletType === 'admin'
                            ? 'Admin Wallet'
                            : tx.driverName || 'Driver Wallet'}
                        </span>
                      </td>
                      <td className="py-4 px-4 font-semibold text-slate-700">{tx.category}</td>
                      <td className="py-4 px-4 font-mono text-xs text-slate-600">
                        {tx.bookingId || tx.paymentReference || '—'}
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 font-extrabold ${
                            isCredit ? 'text-emerald-700' : 'text-red-600'
                          }`}
                        >
                          {isCredit ? (
                            <ArrowDownLeft className="w-4 h-4" />
                          ) : (
                            <ArrowUpRight className="w-4 h-4" />
                          )}
                          {isCredit ? '+' : '-'}₹{formatInrPrice(tx.amount || 0)}
                        </span>
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap text-slate-600">
                        ₹{formatInrPrice(tx.balanceBefore ?? 0)} →{' '}
                        <strong className="text-slate-900">
                          ₹{formatInrPrice(tx.balanceAfter ?? 0)}
                        </strong>
                      </td>
                      <td className="py-4 px-4 text-slate-500 max-w-[260px] truncate">
                        {tx.note || '—'}
                      </td>
                    </tr>
                  );
                })}

                {sortedTransactions.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-slate-400 text-sm">
                      No wallet transactions recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal: Driver Wallet Payout */}
      {payoutTarget && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handlePayoutSubmit}
            className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 space-y-3.5 text-sm animate-fadeIn"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <h3 className="text-lg font-bold text-[#0c182c] font-['Outfit']">
                Pay Out Driver Wallet
              </h3>
              <button
                type="button"
                onClick={() => setPayoutTarget(null)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-slate-600">
              Driver: <strong className="text-slate-900">{payoutTarget.driverName}</strong> ·
              Balance: <strong className="text-emerald-700">₹{formatInrPrice(payoutTarget.balance)}</strong>
            </p>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Payout Amount (₹) *</label>
              <input
                type="number"
                step="any"
                min="0.01"
                max={payoutTarget.balance}
                required
                value={payoutAmount}
                onChange={(e) => setPayoutAmount(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl font-bold outline-none focus:border-blue-400"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Payment Method</label>
              <select
                value={payoutMethod}
                onChange={(e) => setPayoutMethod(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-blue-400"
              >
                <option value="UPI">UPI</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Cash">Cash</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">UTR / Reference</label>
              <input
                type="text"
                value={payoutRef}
                onChange={(e) => setPayoutRef(e.target.value)}
                placeholder="UTR / Reference..."
                className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-blue-400"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Note</label>
              <input
                type="text"
                value={payoutNote}
                onChange={(e) => setPayoutNote(e.target.value)}
                placeholder="Optional payout note"
                className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-blue-400"
              />
            </div>
            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                disabled={payoutSubmitting}
                className="flex-1 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold cursor-pointer disabled:opacity-60"
              >
                {payoutSubmitting ? 'Paying Out...' : 'Confirm Payout'}
              </button>
              <button
                type="button"
                onClick={() => setPayoutTarget(null)}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Admin Wallet Withdrawal */}
      {withdrawOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleWithdrawAdminSubmit}
            className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 space-y-3.5 text-sm animate-fadeIn"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <h3 className="text-lg font-bold text-[#0c182c] font-['Outfit']">
                Withdraw Admin Wallet
              </h3>
              <button
                type="button"
                onClick={() => setWithdrawOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-slate-600">
              Available Balance:{' '}
              <strong className="text-[#1D4ED8]">₹{formatInrPrice(walletStats.adminBalance)}</strong>
            </p>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Amount (₹) *</label>
              <input
                type="number"
                step="any"
                min="0.01"
                max={walletStats.adminBalance}
                required
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl font-bold outline-none focus:border-blue-400"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Transfer Method</label>
              <select
                value={withdrawMethod}
                onChange={(e) => setWithdrawMethod(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-blue-400"
              >
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="UPI">UPI</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">UTR / Reference</label>
              <input
                type="text"
                value={withdrawRef}
                onChange={(e) => setWithdrawRef(e.target.value)}
                placeholder="UTR / Reference..."
                className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-blue-400"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Note</label>
              <input
                type="text"
                value={withdrawNote}
                onChange={(e) => setWithdrawNote(e.target.value)}
                placeholder="Optional note"
                className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-blue-400"
              />
            </div>
            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                disabled={withdrawSubmitting}
                className="flex-1 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold cursor-pointer disabled:opacity-60"
              >
                {withdrawSubmitting ? 'Withdrawing...' : 'Confirm Withdrawal'}
              </button>
              <button
                type="button"
                onClick={() => setWithdrawOpen(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default WalletTab;
