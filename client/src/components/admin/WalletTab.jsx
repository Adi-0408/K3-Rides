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
} from 'lucide-react';
import {
  buildDriverWalletRows,
  computeAdminWalletSummary,
  formatEpochDate,
  formatInrPrice,
  toMillis,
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
  onToast,
}) => {
  const [subTab, setSubTab] = useState('ledger'); // 'ledger' | 'drivers' | 'transactions'
  const [ledgerTypeFilter, setLedgerTypeFilter] = useState('All');
  const [txWalletFilter, setTxWalletFilter] = useState('All');
  const [txDirectionFilter, setTxDirectionFilter] = useState('All');
  const [driverFilter, setDriverFilter] = useState('All');
  const [errorMsg, setErrorMsg] = useState('');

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
    const totalDriverEarned =
      Math.round(
        mergedDriverWallets.reduce((sum, d) => sum + Number(d.totalEarned || 0), 0) * 100
      ) / 100;

    return {
      ...adminSummary,
      totalDriverWalletBalance,
      totalDriverEarned,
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
                All trip payments (Cash &amp; UPI) happen directly between customer and driver. Track platform commission dues, payments, and driver earnings here.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              type="button"
              onClick={handleExportLedgerCsv}
              className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[#0c182c] text-sm font-bold flex items-center gap-2 cursor-pointer transition-all"
            >
              <Download className="w-4 h-4 text-slate-600" />
              <span>Export Ledger</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          {[
            {
              label: 'COMMISSION COLLECTED',
              val: `₹${formatInrPrice(walletStats.adminBalance)}`,
              sub:
                walletStats.totalPendingDue > 0
                  ? `Pending due from drivers: ₹${formatInrPrice(walletStats.totalPendingDue)}`
                  : 'All driver dues settled',
              bg: '#1E3A8A',
              Icon: Wallet,
            },
            {
              label: 'COMMISSION EARNED',
              val: `₹${formatInrPrice(walletStats.totalCommissionEarned)}`,
              sub: [
                walletStats.totalFeePaymentsCount > 0
                  ? `${walletStats.totalFeePaymentsCount} fee ${walletStats.totalFeePaymentsCount === 1 ? 'payment' : 'payments'}`
                  : null,
                walletStats.totalPendingDue > 0
                  ? `₹${formatInrPrice(walletStats.totalPendingDue)} pending due`
                  : null,
                walletStats.totalOrdersSettled > 0
                  ? `${walletStats.totalOrdersSettled} settled`
                  : null,
              ]
                .filter(Boolean)
                .join(' · ') || 'No commission recorded yet',
              bg: '#385E58',
              Icon: IndianRupee,
            },
            {
              label: 'DRIVER TRIP EARNINGS',
              val: `₹${formatInrPrice(walletStats.totalDriverEarned)}`,
              sub:
                walletStats.totalUnsplitOrdersCount > 0
                  ? `${walletStats.totalUnsplitOrdersCount} direct ${walletStats.totalUnsplitOrdersCount === 1 ? 'trip' : 'trips'} (Cash / UPI)`
                  : 'Net earnings after platform commission',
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
                    'TRIP & DATE',
                    'DRIVER',
                    'ROUTE / NOTE',
                    'TRIP FARE',
                    'K3 FEE',
                    'DRIVER EARNED',
                    'STATUS',
                  ].map((h) => (
                    <th
                      key={h}
                      className="py-3.5 px-4 font-bold uppercase text-[11px] tracking-wider text-slate-500 whitespace-nowrap"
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
                      : (e.type === 'wallet_split' || e.type === 'commission_due') && hasFare
                      ? Math.max(0, Number(e.tripFare) - Number(e.amount || 0))
                      : null;
                  const rawId = e.bookingId || e.entryId || e.id || '';
                  const shortId = rawId.length > 10 ? `#${rawId.slice(-6)}` : rawId || '—';
                  const isFeeDue = e.type === 'commission_due';
                  const isFeePaid = e.type === 'k3_payment' || e.type === 'fee_payment';
                  const isSplit = e.type === 'wallet_split';

                  return (
                    <tr key={e.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span
                          className="font-mono font-bold text-slate-800 text-sm block"
                          title={e.entryId || e.id}
                        >
                          {shortId}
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
                        <div
                          className="font-bold text-slate-800 truncate max-w-[200px]"
                          title={e.tripRoute || e.note || ''}
                        >
                          {e.tripRoute || (isFeePaid ? 'K3 Fee Payment' : e.note || '—')}
                        </div>
                        {e.paymentReference && isFeePaid ? (
                          <div
                            className="text-xs text-slate-500 font-mono truncate max-w-[200px] mt-0.5"
                            title={e.paymentReference}
                          >
                            Ref: {e.paymentReference}
                          </div>
                        ) : e.paymentMethod ? (
                          <div className="text-xs text-slate-500 mt-0.5">{e.paymentMethod}</div>
                        ) : null}
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span className="font-extrabold text-slate-900 text-base">
                          {hasFare ? `₹${formatInrPrice(e.tripFare)}` : '—'}
                        </span>
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        {e.type === 'driver_payout' ? (
                          <span className="text-slate-400">—</span>
                        ) : (
                          <>
                            <span
                              className={`font-extrabold text-base block ${
                                isFeeDue ? 'text-amber-700' : 'text-[#1D4ED8]'
                              }`}
                            >
                              ₹{formatInrPrice(e.amount || 0)}
                            </span>
                            {e.commissionPercent != null && Number(e.commissionPercent) > 0 && (
                              <span className="text-xs text-slate-500 mt-0.5 block">
                                {e.commissionPercent}% rate
                              </span>
                            )}
                          </>
                        )}
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        {netVal != null ? (
                          <>
                            <span
                              className={`font-extrabold text-base block ${
                                e.type === 'driver_payout' ? 'text-purple-700' : 'text-emerald-700'
                              }`}
                            >
                              {e.type === 'driver_payout' ? '-' : ''}₹{formatInrPrice(netVal)}
                            </span>
                            {isFeeDue && (
                              <span className="text-xs text-slate-500 mt-0.5 block">
                                Driver keeps
                              </span>
                            )}
                          </>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span
                          className={`inline-block text-xs font-bold px-3 py-1 rounded-full border ${getLedgerTypeBadge(
                            e.type
                          )}`}
                        >
                          {isFeeDue
                            ? 'Fee Due'
                            : isFeePaid
                            ? 'Fee Paid'
                            : isSplit
                            ? 'Settled'
                            : getLedgerTypeLabel(e.type)}
                        </span>
                        {isFeeDue && e.balanceAfter != null && Number(e.balanceAfter) > 0 && (
                          <span className="block text-[11px] font-semibold text-amber-700 mt-1">
                            Total due: ₹{formatInrPrice(e.balanceAfter)}
                          </span>
                        )}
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
          <div className="px-4 py-3 bg-blue-50 border-b border-blue-200 text-blue-900 text-xs sm:text-sm font-medium flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
            <span>
              All trip payments (<strong>Cash &amp; UPI</strong>) are collected directly between
              customer and driver. K3 charges platform commission on every completed trip and tracks
              each driver&apos;s dues and fee payments below.
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  {[
                    'DRIVER & TRUCK',
                    'COMMISSION',
                    'GROSS TRIPS',
                    'COMMISSION CUT',
                    'NET EARNED',
                    'K3 DUE',
                    'K3 PAID',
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
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {d.unsplitOrdersCount} direct {d.unsplitOrdersCount === 1 ? 'trip' : 'trips'}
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
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <span
                        className={`font-bold ${
                          d.k3PendingAmount > 0 ? 'text-amber-700' : 'text-slate-600'
                        }`}
                      >
                        ₹{formatInrPrice(d.k3PendingAmount)}
                      </span>
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <span className="font-bold text-[#1D4ED8]">
                        ₹{formatInrPrice(d.totalK3Paid)}
                      </span>
                    </td>
                  </tr>
                ))}

                {filteredDriverWallets.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-slate-400 text-sm">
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

    </div>
  );
};

export default WalletTab;
