import React, { useEffect, useMemo, useState } from 'react';
import {
  Percent,
  Save,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Wallet,
  Truck,
  Search,
  Plus,
  Edit3,
  X,
  IndianRupee,
} from 'lucide-react';
import {
  buildDriverWalletRows,
  computeAdminWalletSummary,
  formatEpochDate,
  formatInrPrice,
  normalizePhone,
  processOrderPaymentSplit,
  savePricingConfig,
  updateDriverCommissionRate,
} from '../../services/adminFirestore';

const CommissionTab = ({
  pricingConfig = { commissionPercent: 10, upiId: 'k3transport@upi', maxPendingDue: 5000 },
  drivers = [],
  driverWallets = [],
  bookings = [],
  adminWallet = null,
  ledger = [],
  walletTransactions = [],
  walletError = '',
  searchTerm = '',
  onSearchChange,
  onOpenWallet,
  onToast,
}) => {
  const [subTab, setSubTab] = useState('orders'); // 'orders' | 'drivers'
  const [orderFilter, setOrderFilter] = useState('All'); // 'All' | 'Pending Split' | 'Credited'
  const [errorMsg, setErrorMsg] = useState('');
  const [savingRules, setSavingRules] = useState(false);

  const [rulesForm, setRulesForm] = useState({
    commissionPercent: Number(pricingConfig.commissionPercent ?? pricingConfig.commission ?? 10),
    maxPendingDue: Number(pricingConfig.maxPendingDue ?? 5000),
  });

  useEffect(() => {
    setRulesForm({
      commissionPercent: Number(pricingConfig.commissionPercent ?? pricingConfig.commission ?? 10),
      maxPendingDue: Number(pricingConfig.maxPendingDue ?? 5000),
    });
  }, [pricingConfig]);

  // Live Split Calculator state
  const [simAmount, setSimAmount] = useState('1000');
  const [simDriverId, setSimDriverId] = useState('');

  // Split Modal state
  const [splitModal, setSplitModal] = useState(null);
  const [splitSubmitting, setSplitSubmitting] = useState(false);
  const [splitError, setSplitError] = useState('');

  // Driver Custom Commission Modal state
  const [rateTarget, setRateTarget] = useState(null);
  const [rateInput, setRateInput] = useState('');
  const [rateSaving, setRateSaving] = useState(false);

  const globalPct = Number(rulesForm.commissionPercent ?? 10);

  const simDriver = useMemo(
    () => drivers.find((d) => (d.uid || d.id) === simDriverId) || null,
    [drivers, simDriverId]
  );

  const simBreakdown = useMemo(() => {
    const rawAmt = parseFloat(simAmount);
    const gross = Number.isFinite(rawAmt) && rawAmt > 0 ? rawAmt : 0;
    const pct =
      simDriver && simDriver.commissionPercent != null
        ? Number(simDriver.commissionPercent)
        : Number.isFinite(globalPct)
        ? Math.max(0, Math.min(100, globalPct))
        : 10;
    const comm = Math.round(gross * (pct / 100) * 100) / 100;
    const net = Math.round(Math.max(0, gross - comm) * 100) / 100;
    return { gross, pct, comm, net };
  }, [simAmount, simDriver, globalPct]);

  const { rows: driverWalletRows, summaryByKey: walletSummaryByKey } = useMemo(
    () => buildDriverWalletRows({ drivers, driverWallets, ledger, bookings }),
    [drivers, driverWallets, ledger, bookings]
  );

  const driverMap = useMemo(() => {
    const map = {};
    drivers.forEach((d) => {
      map[d.uid || d.id] = d;
    });
    return map;
  }, [drivers]);

  const getDriverWallet = (driver) => {
    if (driver) {
      const candidates = [driver.uid, driver.id, driver.driverId].filter(Boolean);
      for (const k of candidates) {
        const hit = walletSummaryByKey.get(String(k).trim());
        if (hit) return hit;
      }
      const np = normalizePhone(driver.driverPhone || driver.phone || '');
      if (np) {
        const hit = walletSummaryByKey.get(`phone:${np}`);
        if (hit) return hit;
      }
    }
    return {
      balance: 0,
      totalEarned: 0,
      totalCommissionCut: 0,
      totalWithdrawn: 0,
      unsplitOrdersCount: 0,
      unsplitEarned: 0,
      k3PendingAmount: Number(driver?.k3PendingAmount ?? 0),
      totalK3Paid: Number(driver?.totalK3Paid ?? 0),
    };
  };

  const stats = useMemo(() => {
    const activeOrders = bookings.filter(
      (b) => b.status !== 'cancelled' && b.status !== 'rejected'
    );
    const creditedCount = activeOrders.filter((b) => b.walletCredited === true).length;
    const pendingSplitCount = activeOrders.filter(
      (b) => b.walletCredited !== true && b.driverId && Number(b.price || 0) > 0
    ).length;
    const customRateCount = drivers.filter((d) => d.commissionPercent != null).length;

    const { totalCommissionEarned } = computeAdminWalletSummary(
      adminWallet,
      ledger,
      walletTransactions
    );

    const totalDriverWalletBalance = driverWalletRows.reduce(
      (sum, r) => sum + Number(r.balance || 0),
      0
    );
    const fundedDriversCount = driverWalletRows.filter((r) => r.balance > 0).length;
    const totalPendingDue =
      Math.round(
        driverWalletRows.reduce((sum, r) => sum + Number(r.k3PendingAmount || 0), 0) * 100
      ) / 100;
    const totalUnsplitOrdersCount = driverWalletRows.reduce(
      (sum, r) => sum + Number(r.unsplitOrdersCount || 0),
      0
    );
    const totalUnsplitNet =
      Math.round(
        driverWalletRows.reduce((sum, r) => sum + Number(r.unsplitEarned || 0), 0) * 100
      ) / 100;

    return {
      globalRate: Number(pricingConfig.commissionPercent ?? pricingConfig.commission ?? 10),
      totalCommissionEarned,
      totalDriverWalletBalance: Math.round(totalDriverWalletBalance * 100) / 100,
      fundedDriversCount,
      totalPendingDue,
      totalUnsplitOrdersCount,
      totalUnsplitNet,
      creditedCount,
      pendingSplitCount,
      customRateCount,
    };
  }, [bookings, drivers, driverWalletRows, adminWallet, ledger, walletTransactions, pricingConfig]);

  const filteredBookings = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return bookings
      .filter((b) => {
        const isCredited = b.walletCredited === true;
        if (orderFilter === 'Credited' && !isCredited) return false;
        if (
          orderFilter === 'Pending Split' &&
          (isCredited || b.status === 'cancelled' || b.status === 'rejected')
        ) {
          return false;
        }
        if (!q) return true;

        const fromAddr =
          typeof b.pickupLocation === 'string'
            ? b.pickupLocation
            : b.pickupLocation?.address || '';
        const toAddr =
          typeof b.dropLocation === 'string' ? b.dropLocation : b.dropLocation?.address || '';
        const hay = [
          b.id,
          b.customerName,
          b.customerPhone,
          b.driverName,
          b.driverPhone,
          b.truckNumber,
          fromAddr,
          toAddr,
          b.status,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return hay.includes(q);
      })
      .map((b) => {
        const drv = driverMap[b.driverId];
        const gross = Number(b.price || 0);
        const pct = Number(
          b.commissionPercent ??
            drv?.commissionPercent ??
            pricingConfig.commissionPercent ??
            10
        );
        const comm =
          b.commissionAmount != null
            ? Number(b.commissionAmount)
            : Math.round(gross * (pct / 100) * 100) / 100;
        const net =
          b.driverNetAmount != null
            ? Number(b.driverNetAmount)
            : Math.round(Math.max(0, gross - comm) * 100) / 100;
        const fromAddr =
          typeof b.pickupLocation === 'string'
            ? b.pickupLocation
            : b.pickupLocation?.address || '—';
        const toAddr =
          typeof b.dropLocation === 'string'
            ? b.dropLocation
            : b.dropLocation?.address || '—';

        return {
          ...b,
          gross,
          pct,
          comm,
          net,
          fromAddr,
          toAddr,
          driverRecord: drv || null,
        };
      });
  }, [bookings, orderFilter, searchTerm, driverMap, pricingConfig]);

  const filteredDrivers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return drivers.filter((d) => {
      if (!q) return true;
      return [d.driverName, d.driverPhone, d.truckNo, d.city]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [drivers, searchTerm]);

  const handleSaveRules = async (e) => {
    e.preventDefault();
    setSavingRules(true);
    setErrorMsg('');
    try {
      await savePricingConfig(rulesForm);
      if (onToast) {
        onToast(`Commission rules updated (${rulesForm.commissionPercent}% global commission).`);
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to save commission rules.');
    } finally {
      setSavingRules(false);
    }
  };

  const openSplitForOrder = (order = null) => {
    setSplitError('');
    if (order) {
      setSplitModal({
        isExisting: true,
        bookingId: order.id,
        customerId: order.customerId || 'k3_customer',
        customerName: order.customerName || 'Customer',
        customerPhone: order.customerPhone || '',
        driverId: order.driverId || drivers[0]?.uid || '',
        driverName: order.driverName || '',
        driverPhone: order.driverPhone || '',
        truckNumber: order.truckNumber || '',
        pickupAddress: order.fromAddr || 'Pickup',
        dropAddress: order.toAddr || 'Drop',
        grossAmount: String(order.gross || 1000),
        paymentMethod: order.paymentMethod || 'UPI',
        commissionOverride: order.commissionPercent != null ? String(order.commissionPercent) : '',
      });
    } else {
      const selectedDrv = simDriver || drivers[0] || null;
      setSplitModal({
        isExisting: false,
        bookingId: '',
        customerId: 'k3_customer',
        customerName: 'Customer',
        customerPhone: '',
        driverId: selectedDrv ? selectedDrv.uid || selectedDrv.id : '',
        driverName: selectedDrv?.driverName || '',
        driverPhone: selectedDrv?.driverPhone || '',
        truckNumber: selectedDrv?.truckNo || '',
        pickupAddress: 'Pune',
        dropAddress: 'Mumbai',
        grossAmount: simAmount || '1000',
        paymentMethod: 'UPI',
        commissionOverride: '',
      });
    }
  };

  const splitPreview = useMemo(() => {
    if (!splitModal) return { gross: 0, pct: 0, comm: 0, net: 0 };
    const gross = Math.max(0, parseFloat(splitModal.grossAmount) || 0);
    const drv = driverMap[splitModal.driverId];
    const overrideVal =
      splitModal.commissionOverride !== '' && Number.isFinite(Number(splitModal.commissionOverride))
        ? Number(splitModal.commissionOverride)
        : null;
    const rawPct =
      overrideVal !== null
        ? overrideVal
        : Number(drv?.commissionPercent ?? pricingConfig.commissionPercent ?? 10);
    const pct = Math.max(0, Math.min(100, Math.round(rawPct * 100) / 100));
    const comm = Math.round(gross * (pct / 100) * 100) / 100;
    const net = Math.round(Math.max(0, gross - comm) * 100) / 100;
    return { gross, pct, comm, net };
  }, [splitModal, driverMap, pricingConfig]);

  const handleConfirmSplit = async (e) => {
    e.preventDefault();
    if (!splitModal) return;
    setSplitError('');

    const drv = driverMap[splitModal.driverId];
    const amountNum = parseFloat(splitModal.grossAmount);
    if (!splitModal.driverId) {
      setSplitError('Please select the driver who accepted the order.');
      return;
    }
    if (!Number.isFinite(amountNum) || amountNum <= 0) {
      setSplitError('Order amount must be greater than 0.');
      return;
    }

    setSplitSubmitting(true);
    try {
      const res = await processOrderPaymentSplit({
        bookingId: splitModal.isExisting ? splitModal.bookingId : '',
        customerId: splitModal.customerId,
        customerName: splitModal.customerName,
        customerPhone: splitModal.customerPhone,
        driverId: splitModal.driverId,
        driverName: splitModal.driverName || drv?.driverName || 'Driver',
        driverPhone: splitModal.driverPhone || drv?.driverPhone || '',
        truckNumber: splitModal.truckNumber || drv?.truckNo || '',
        pickupAddress: splitModal.pickupAddress,
        dropAddress: splitModal.dropAddress,
        grossAmount: amountNum,
        paymentMethod: splitModal.paymentMethod,
        commissionPercentOverride:
          splitModal.commissionOverride === '' ? null : Number(splitModal.commissionOverride),
      });

      if (onToast) {
        onToast(
          `Split ₹${formatInrPrice(res.fare)}: ₹${formatInrPrice(res.commissionAmount)} → Admin Wallet, ₹${formatInrPrice(res.driverNetAmount)} → Driver Wallet.`
        );
      }
      setSplitModal(null);
    } catch (err) {
      if (err?.code === 'permission-denied') {
        setSplitError(
          'Permission denied by live Firestore rules. Deploy updated security rules or sign in as Admin.'
        );
      } else {
        setSplitError(err?.message || 'Failed to split order payment.');
      }
    } finally {
      setSplitSubmitting(false);
    }
  };

  const handleSaveDriverRate = async (e) => {
    e.preventDefault();
    if (!rateTarget) return;
    setRateSaving(true);
    setErrorMsg('');
    try {
      const res = await updateDriverCommissionRate(rateTarget.uid || rateTarget.id, rateInput);
      if (onToast) {
        onToast(
          res === null
            ? `Cleared custom commission for ${rateTarget.driverName} (now uses global rate).`
            : `Set ${res}% commission for ${rateTarget.driverName}.`
        );
      }
      setRateTarget(null);
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to update driver commission rate.');
    } finally {
      setRateSaving(false);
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

      {/* Header & Summary Cards */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#EFF6FF] border border-blue-200 text-[#1D4ED8] flex items-center justify-center shrink-0">
              <Percent className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#0c182c] font-['Outfit']">
                Commission Management
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Configure commission percentages and split paid orders between Driver Wallets and the Admin Wallet.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {onOpenWallet && (
              <button
                type="button"
                onClick={onOpenWallet}
                className="px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[#0c182c] text-sm font-bold flex items-center gap-2 cursor-pointer transition-all"
              >
                <Wallet className="w-4 h-4 text-[#1D4ED8]" />
                <span>Open Wallet &amp; Ledger</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => openSplitForOrder(null)}
              className="px-4 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-bold shadow-sm flex items-center gap-2 cursor-pointer transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Split Paid Order</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
          {[
            {
              label: 'GLOBAL COMMISSION',
              val: `${stats.globalRate}%`,
              sub: 'Default platform cut',
              bg: '#344F76',
              Icon: Percent,
            },
            {
              label: 'ADMIN COMMISSION EARNED',
              val: `₹${formatInrPrice(stats.totalCommissionEarned)}`,
              sub:
                stats.totalPendingDue > 0
                  ? `${stats.creditedCount} orders credited · ₹${formatInrPrice(stats.totalPendingDue)} pending due`
                  : `${stats.creditedCount} orders credited`,
              bg: '#385E58',
              Icon: IndianRupee,
            },
            {
              label: 'TOTAL DRIVER WALLETS',
              val: `₹${formatInrPrice(stats.totalDriverWalletBalance)}`,
              sub:
                stats.totalUnsplitOrdersCount > 0
                  ? `${stats.fundedDriversCount} drivers with balance · ${stats.totalUnsplitOrdersCount} COD (₹${formatInrPrice(stats.totalUnsplitNet)} net)`
                  : `${stats.fundedDriversCount} drivers with balance`,
              bg: '#065F46',
              Icon: Wallet,
            },
            {
              label: 'AWAITING WALLET SPLIT',
              val: stats.pendingSplitCount,
              sub: 'Active orders ready to settle',
              bg: '#51446F',
              Icon: Truck,
            },
            {
              label: 'CUSTOM DRIVER RATES',
              val: stats.customRateCount,
              sub: 'Drivers overriding global %',
              bg: '#7C2D12',
              Icon: Edit3,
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

      {/* Rules & Live Split Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Global Commission Form */}
        <form
          onSubmit={handleSaveRules}
          className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4 text-sm"
        >
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-[#0c182c] font-['Outfit'] flex items-center gap-2">
                <Percent className="w-5 h-5 text-[#1D4ED8]" />
                <span>Commission Rules</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Default commission cut applied when customer pays for an accepted order.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">Global Commission (%)</label>
              <input
                type="number"
                step="any"
                min="0"
                max="100"
                required
                value={rulesForm.commissionPercent}
                onChange={(e) =>
                  setRulesForm({ ...rulesForm, commissionPercent: e.target.value })
                }
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-bold text-slate-800 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1.5">
                Max Pending Due Limit (₹)
              </label>
              <input
                type="number"
                step="any"
                min="0"
                required
                value={rulesForm.maxPendingDue}
                onChange={(e) =>
                  setRulesForm({ ...rulesForm, maxPendingDue: e.target.value })
                }
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-bold text-slate-800 outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              disabled={savingRules}
              className="px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold flex items-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              <span>{savingRules ? 'Saving...' : 'Save Commission Rules'}</span>
            </button>
          </div>
        </form>

        {/* Live Order Split Simulator */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4 text-sm flex flex-col justify-between">
          <div className="space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-base sm:text-lg font-bold text-[#0c182c] font-['Outfit'] flex items-center gap-2">
                <Wallet className="w-5 h-5 text-[#1D4ED8]" />
                <span>Order Split Preview</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Preview how a paid customer order splits between the Driver Wallet and Admin Wallet.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block font-bold text-slate-700 mb-1.5">
                  Customer Order Amount (₹)
                </label>
                <input
                  type="number"
                  step="any"
                  min="0"
                  value={simAmount}
                  onChange={(e) => setSimAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-bold text-slate-800 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1.5">
                  Driver Rate Context
                </label>
                <select
                  value={simDriverId}
                  onChange={(e) => setSimDriverId(e.target.value)}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-slate-800 outline-none focus:border-blue-500"
                >
                  <option value="">Global Rate ({globalPct}%)</option>
                  {drivers.map((d) => (
                    <option key={d.uid || d.id} value={d.uid || d.id}>
                      {d.driverName} (
                      {d.commissionPercent != null
                        ? `${d.commissionPercent}% Custom`
                        : `${globalPct}% Global`}
                      )
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-xs font-bold uppercase text-slate-500 block">
                  Customer Pays
                </span>
                <strong className="text-lg sm:text-xl font-black text-slate-900 block mt-1">
                  ₹{formatInrPrice(simBreakdown.gross)}
                </strong>
                <span className="text-xs text-slate-500">Order value</span>
              </div>

              <div className="p-3.5 rounded-xl bg-[#EFF6FF] border border-blue-200">
                <span className="text-xs font-bold uppercase text-[#1D4ED8] block">
                  Admin Wallet ({simBreakdown.pct}%)
                </span>
                <strong className="text-lg sm:text-xl font-black text-[#1D4ED8] block mt-1">
                  +₹{formatInrPrice(simBreakdown.comm)}
                </strong>
                <span className="text-xs text-blue-700">Commission cut</span>
              </div>

              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200">
                <span className="text-xs font-bold uppercase text-emerald-700 block">
                  Driver Wallet
                </span>
                <strong className="text-lg sm:text-xl font-black text-emerald-700 block mt-1">
                  +₹{formatInrPrice(simBreakdown.net)}
                </strong>
                <span className="text-xs text-emerald-700">Net payout</span>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={() => openSplitForOrder(null)}
              className="px-4 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold flex items-center gap-2 cursor-pointer"
            >
              <span>Process This Split</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Sub-tabs: Customer Orders & Splits | Driver Commission Rates */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex items-center rounded-full p-1 bg-white border border-slate-200 w-fit">
          <button
            type="button"
            onClick={() => setSubTab('orders')}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold cursor-pointer transition-colors ${
              subTab === 'orders'
                ? 'bg-[#0c182c] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Truck className="w-4 h-4" />
            <span>Orders &amp; Splits</span>
            <span className="px-2 py-0.5 rounded-full text-xs bg-white/20">
              {bookings.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('drivers')}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold cursor-pointer transition-colors ${
              subTab === 'drivers'
                ? 'bg-[#0c182c] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Wallet className="w-4 h-4" />
            <span>Driver Wallets &amp; Rates</span>
            <span
              className={`px-2 py-0.5 rounded-full text-xs ${
                subTab === 'drivers' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
              }`}
            >
              {drivers.length}
            </span>
          </button>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {subTab === 'orders' && (
            <select
              value={orderFilter}
              onChange={(e) => setOrderFilter(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-slate-700 outline-none cursor-pointer"
            >
              <option value="All">All Orders</option>
              <option value="Pending Split">Awaiting Split</option>
              <option value="Credited">Wallet Credited</option>
            </select>
          )}

          {onSearchChange && (
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={
                  subTab === 'orders'
                    ? 'Search order, customer, driver...'
                    : 'Search driver name, truck...'
                }
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-800 outline-none focus:border-blue-500"
              />
            </div>
          )}
        </div>
      </div>

      {/* Table 1: Orders & Wallet Splits */}
      {subTab === 'orders' && (
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden text-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  {[
                    'ORDER ID',
                    'CUSTOMER & ROUTE',
                    'DRIVER & TRUCK',
                    'ORDER FARE',
                    'WALLET SPLIT',
                    'STATUS',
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
                {filteredBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-4 px-4">
                      <span className="font-mono font-bold text-slate-700 text-xs sm:text-sm block">{b.id}</span>
                      <span className="text-xs text-slate-400 mt-0.5 block">
                        {formatEpochDate(b.timestamp ?? b.createdAt)}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="font-bold text-slate-900">{b.customerName || 'Customer'}</div>
                      <div className="text-xs text-slate-500 truncate max-w-[220px] mt-0.5">
                        {b.fromAddr} → {b.toAddr}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="font-bold text-slate-900">{b.driverName || 'Unassigned'}</div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {b.truckNumber || '—'} · {b.driverPhone || '—'}
                      </div>
                      {b.driverId && (
                        <div className="text-xs font-bold text-emerald-700 mt-0.5">
                          Wallet: ₹{formatInrPrice(getDriverWallet(b.driverRecord || { uid: b.driverId }).balance)}
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-4 font-extrabold text-slate-900 whitespace-nowrap">
                      ₹{formatInrPrice(b.gross)}
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <div className="text-[#1D4ED8] font-bold">
                        Admin ({b.pct}%): ₹{formatInrPrice(b.comm)}
                      </div>
                      <div className="text-emerald-700 font-bold mt-0.5">
                        Driver: ₹{formatInrPrice(b.net)}
                      </div>
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      {b.walletCredited ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Split Credited
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                          {b.status || 'pending'} · {b.paymentStatus || 'unpaid'}
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      {b.walletCredited ? (
                        <span className="text-xs font-semibold text-slate-400">Settled</span>
                      ) : b.status === 'cancelled' || b.status === 'rejected' ? (
                        <span className="text-xs font-semibold text-slate-400">—</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openSplitForOrder(b)}
                          className="px-3.5 py-2 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold text-xs cursor-pointer"
                        >
                          Pay &amp; Split
                        </button>
                      )}
                    </td>
                  </tr>
                ))}

                {filteredBookings.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-slate-400 text-sm">
                      No orders match the current filter. Use &ldquo;Split Paid Order&rdquo; above to process a payment split.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Table 2: Driver Commission Rates */}
      {subTab === 'drivers' && (
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden text-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  {[
                    'DRIVER',
                    'TRUCK & PHONE',
                    'COMMISSION RATE',
                    'WALLET BALANCE',
                    'EARNED / CUT',
                    'ACTION',
                  ].map(
                    (h) => (
                      <th
                        key={h}
                        className="py-4 px-4 font-bold uppercase text-xs tracking-wider text-slate-500 whitespace-nowrap"
                      >
                        {h}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredDrivers.map((d) => {
                  const hasCustom = d.commissionPercent != null;
                  const effectiveRate = hasCustom ? d.commissionPercent : stats.globalRate;
                  const w = getDriverWallet(d);
                  return (
                    <tr key={d.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-4 px-4">
                        <div className="font-bold text-slate-900">{d.driverName}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{d.city}</div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="font-mono font-bold text-slate-700">{d.truckNo}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{d.driverPhone}</div>
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${
                            hasCustom
                              ? 'bg-blue-50 text-[#1D4ED8] border-blue-200'
                              : 'bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          {effectiveRate}% ({hasCustom ? 'Custom' : 'Global'})
                        </span>
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <div className="font-extrabold text-emerald-700">
                          ₹{formatInrPrice(w.balance)}
                        </div>
                        {w.totalWithdrawn > 0 && (
                          <div className="text-xs text-slate-500 mt-0.5">
                            Withdrawn: ₹{formatInrPrice(w.totalWithdrawn)}
                          </div>
                        )}
                        {w.unsplitOrdersCount > 0 && (
                          <div className="text-[11px] font-semibold text-amber-700 mt-0.5">
                            COD net: ₹{formatInrPrice(w.unsplitEarned)}
                          </div>
                        )}
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <div className="text-xs font-bold text-slate-700">
                          Earned: ₹{formatInrPrice(w.totalEarned)}
                        </div>
                        <div className="text-xs font-semibold text-[#1D4ED8] mt-0.5">
                          Cut: ₹{formatInrPrice(w.totalCommissionCut)}
                        </div>
                        {(w.k3PendingAmount > 0 || w.totalK3Paid > 0) && (
                          <div className="text-[11px] font-semibold text-amber-700 mt-0.5">
                            Due: ₹{formatInrPrice(w.k3PendingAmount)} · Paid: ₹{formatInrPrice(w.totalK3Paid)}
                          </div>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              setRateTarget(d);
                              setRateInput(
                                d.commissionPercent != null ? String(d.commissionPercent) : ''
                              );
                            }}
                            className="px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer inline-flex items-center gap-1.5"
                          >
                            <Edit3 className="w-3.5 h-3.5" /> Set Rate
                          </button>
                          {onOpenWallet && (
                            <button
                              type="button"
                              onClick={onOpenWallet}
                              className="px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-700 hover:bg-emerald-100 cursor-pointer inline-flex items-center gap-1.5"
                            >
                              <Wallet className="w-3.5 h-3.5" /> Wallet
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {filteredDrivers.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate-400 text-sm">
                      No drivers found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal: Process Paid Order & Split to Wallets */}
      {splitModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleConfirmSplit}
            className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl border border-slate-200 space-y-4 text-sm animate-fadeIn"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-[#0c182c] font-['Outfit']">
                  {splitModal.isExisting
                    ? `Split Order Payment (${splitModal.bookingId})`
                    : 'Process Paid Order & Split to Wallets'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Deducts commission into Admin Wallet and credits remaining net earnings to Driver Wallet.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSplitModal(null)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {splitError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{splitError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Driver *</label>
                <select
                  required
                  disabled={splitModal.isExisting && Boolean(splitModal.driverId)}
                  value={splitModal.driverId}
                  onChange={(e) => {
                    const drv = driverMap[e.target.value];
                    setSplitModal({
                      ...splitModal,
                      driverId: e.target.value,
                      driverName: drv?.driverName || '',
                      driverPhone: drv?.driverPhone || '',
                      truckNumber: drv?.truckNo || '',
                    });
                  }}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-blue-400 disabled:bg-slate-100"
                >
                  <option value="">Select Driver</option>
                  {drivers.map((d) => (
                    <option key={d.uid || d.id} value={d.uid || d.id}>
                      {d.driverName} — {d.truckNo}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Order Amount Paid (₹) *
                </label>
                <input
                  type="number"
                  step="any"
                  min="1"
                  required
                  value={splitModal.grossAmount}
                  onChange={(e) =>
                    setSplitModal({ ...splitModal, grossAmount: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-bold outline-none focus:border-blue-400"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Commission % (blank = auto)
                </label>
                <input
                  type="number"
                  step="any"
                  min="0"
                  max="100"
                  placeholder={`Auto (${splitPreview.pct}%)`}
                  value={splitModal.commissionOverride}
                  onChange={(e) =>
                    setSplitModal({ ...splitModal, commissionOverride: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-blue-400"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Payment Method</label>
                <select
                  value={splitModal.paymentMethod}
                  onChange={(e) =>
                    setSplitModal({ ...splitModal, paymentMethod: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-blue-400"
                >
                  <option value="UPI">UPI</option>
                  <option value="Card">Card</option>
                  <option value="Net Banking">Net Banking</option>
                  <option value="Wallet">Wallet</option>
                  <option value="Cash">Cash</option>
                </select>
              </div>

              {!splitModal.isExisting && (
                <>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Pickup City</label>
                    <input
                      type="text"
                      value={splitModal.pickupAddress}
                      onChange={(e) =>
                        setSplitModal({ ...splitModal, pickupAddress: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-blue-400"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Drop City</label>
                    <input
                      type="text"
                      value={splitModal.dropAddress}
                      onChange={(e) =>
                        setSplitModal({ ...splitModal, dropAddress: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-blue-400"
                    />
                  </div>
                </>
              )}
            </div>

            {/* Live Split Confirmation Box */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div>
                <span className="text-xs font-bold uppercase text-slate-500 block">
                  Order Total
                </span>
                <strong className="text-base font-black text-slate-900 mt-0.5 block">
                  ₹{formatInrPrice(splitPreview.gross)}
                </strong>
              </div>
              <div>
                <span className="text-xs font-bold uppercase text-[#1D4ED8] block">
                  Admin Wallet ({splitPreview.pct}%)
                </span>
                <strong className="text-base font-black text-[#1D4ED8] mt-0.5 block">
                  +₹{formatInrPrice(splitPreview.comm)}
                </strong>
              </div>
              <div>
                <span className="text-xs font-bold uppercase text-emerald-700 block">
                  Driver Wallet
                </span>
                <strong className="text-base font-black text-emerald-700 mt-0.5 block">
                  +₹{formatInrPrice(splitPreview.net)}
                </strong>
              </div>
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="submit"
                disabled={splitSubmitting}
                className="flex-1 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold cursor-pointer disabled:opacity-60"
              >
                {splitSubmitting ? 'Processing Split...' : 'Confirm Payment & Split'}
              </button>
              <button
                type="button"
                onClick={() => setSplitModal(null)}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Set Driver Commission Override */}
      {rateTarget && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveDriverRate}
            className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 space-y-3.5 text-sm animate-fadeIn"
          >
            <h3 className="text-lg font-bold text-[#0c182c] font-['Outfit']">
              Driver Commission — {rateTarget.driverName}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500">
              Enter a custom percentage (`0` to `100`) or leave blank to use the global rate ({stats.globalRate}%).
            </p>
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Custom Commission (%)
              </label>
              <input
                type="number"
                step="any"
                min="0"
                max="100"
                placeholder={`Global (${stats.globalRate}%)`}
                value={rateInput}
                onChange={(e) => setRateInput(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl font-bold outline-none focus:border-blue-400"
              />
            </div>
            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                disabled={rateSaving}
                className="flex-1 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold cursor-pointer disabled:opacity-60"
              >
                {rateSaving ? 'Saving...' : 'Save Rate'}
              </button>
              <button
                type="button"
                onClick={() => setRateTarget(null)}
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

export default CommissionTab;
