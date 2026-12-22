import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  XCircle,
  KeyRound,
  Download,
  Search,
  AlertCircle,
  RefreshCw,
  Clock,
  Truck,
  ShieldCheck,
  Send,
  Eye,
  X,
  RotateCcw,
} from 'lucide-react';
import {
  buildRcadharCsv,
  formatEpochDate,
  formatRelativeTime,
  getKycProviderMeta,
  getKycTypeMeta,
  normalizeRcadharSummary,
  toMillis,
} from '../../services/adminFirestore';

const PAGE_SIZE = 25;

const KycUsageTab = ({
  summaryDoc = null,
  logs = [],
  drivers = [],
  loading = false,
  error = '',
  searchTerm = '',
  onSearchChange,
  onToast,
}) => {
  const [typeFilter, setTypeFilter] = useState('All');
  const [providerFilter, setProviderFilter] = useState('All');
  const [modeFilter, setModeFilter] = useState('All'); // 'All' | 'live' | 'sandbox'
  const [statusFilter, setStatusFilter] = useState('All'); // 'All' | 'success' | 'failed'
  const [page, setPage] = useState(1);
  const [selectedLog, setSelectedLog] = useState(null);

  const driverById = useMemo(() => {
    const map = {};
    drivers.forEach((d) => {
      if (d.uid) map[d.uid] = d;
      if (d.id) map[d.id] = d;
    });
    return map;
  }, [drivers]);

  const summary = useMemo(
    () => normalizeRcadharSummary(summaryDoc, logs),
    [summaryDoc, logs]
  );

  const providerOptions = useMemo(() => {
    const defaults = ['quickekyc', 'unifers_ai', 'sandbox'];
    const extras = new Set(
      logs.map((l) => l.provider).filter((p) => p && !defaults.includes(p))
    );
    return [...defaults, ...Array.from(extras)];
  }, [logs]);

  const filteredLogs = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return logs.filter((log) => {
      if (typeFilter !== 'All' && log.type !== typeFilter) return false;
      if (providerFilter !== 'All' && log.provider !== providerFilter) return false;
      if (modeFilter === 'live' && !log.isLive) return false;
      if (modeFilter === 'sandbox' && log.isLive) return false;
      if (statusFilter !== 'All' && log.status !== statusFilter) return false;
      if (!q) return true;

      const driver = driverById[log.driverId];
      const haystack = [
        log.id,
        log.type,
        log.provider,
        log.status,
        log.driverId,
        log.driverPhone,
        driver?.driverName,
        driver?.name,
        log.documentNumber,
        log.verifiedName,
        log.requestId,
        log.vehicleClass,
        log.rcStatus,
        log.errorMessage,
        log.createdAtIso,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [logs, typeFilter, providerFilter, modeFilter, statusFilter, searchTerm, driverById]);

  const hasActiveFilters = Boolean(
    typeFilter !== 'All' ||
      providerFilter !== 'All' ||
      modeFilter !== 'All' ||
      statusFilter !== 'All' ||
      searchTerm.trim()
  );

  useEffect(() => {
    setPage(1);
  }, [typeFilter, providerFilter, modeFilter, statusFilter, searchTerm]);

  const totalPages = Math.max(1, Math.ceil(filteredLogs.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedLogs = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredLogs.slice(start, start + PAGE_SIZE);
  }, [filteredLogs, safePage]);

  const filteredCreditsTotal = useMemo(
    () => filteredLogs.reduce((sum, l) => sum + Number(l.creditsUsed ?? 0), 0),
    [filteredLogs]
  );

  const successRate =
    summary.totalCalls > 0
      ? ((summary.totalSuccess / summary.totalCalls) * 100).toFixed(1)
      : '0.0';

  const handleResetFilters = () => {
    setTypeFilter('All');
    setProviderFilter('All');
    setModeFilter('All');
    setStatusFilter('All');
    if (onSearchChange) onSearchChange('');
  };

  const handleExportCsv = () => {
    const csv = buildRcadharCsv(filteredLogs, driverById);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `k3-kyc-usage-logs-${Date.now()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    if (onToast) {
      onToast(`Exported ${filteredLogs.length} KYC usage log(s) to CSV.`);
    }
  };

  const formatLogTime = (log) => {
    const source = log?.createdAt ?? log?.createdAtIso;
    const formatted = formatEpochDate(source);
    return formatted === '—' && log?.createdAtIso ? log.createdAtIso : formatted;
  };

  const selectedDriver = selectedLog ? driverById[selectedLog.driverId] : null;

  return (
    <div className="space-y-5">
      {error && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm font-bold flex items-center gap-2 shadow-xs">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Top Summary Card (rcadhar/_summary) */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#EFF6FF] border border-blue-200 text-[#1D4ED8] flex items-center justify-center shrink-0">
              <Activity className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#0c182c] font-['Outfit']">
                KYC Usage &amp; API Credits
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Live Aadhaar OTP &amp; Vehicle RC verification API consumption, credit burn, and audit logs.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-600">
              <Clock className="w-3.5 h-3.5 text-[#1D4ED8]" />
              <span>
                Updated:{' '}
                <strong className="text-[#0c182c]">
                  {summary.updatedAt
                    ? `${formatEpochDate(summary.updatedAt)} (${formatRelativeTime(summary.updatedAt)})`
                    : 'Not synced yet'}
                </strong>
              </span>
            </span>

            <button
              type="button"
              disabled={filteredLogs.length === 0}
              onClick={handleExportCsv}
              className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[#0c182c] text-sm font-bold flex items-center gap-2 cursor-pointer transition-all disabled:opacity-50"
            >
              <Download className="w-4 h-4 text-[#1D4ED8]" />
              <span>Export CSV ({filteredLogs.length})</span>
            </button>
          </div>
        </div>

        {/* 4 Primary Summary KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
          {[
            {
              label: 'TOTAL API CALLS',
              val: summary.totalCalls.toLocaleString('en-IN'),
              sub: `Success rate: ${successRate}%`,
              bg: '#1E3A8A',
              Icon: Activity,
            },
            {
              label: 'LIVE CREDITS USED',
              val: summary.totalLiveCreditsUsed.toLocaleString('en-IN'),
              sub: '1 credit per live API call · 0 for sandbox',
              bg: '#51446F',
              Icon: KeyRound,
            },
            {
              label: 'SUCCESSFUL VERIFICATIONS',
              val: summary.totalSuccess.toLocaleString('en-IN'),
              sub: `${summary.totalSuccess.toLocaleString('en-IN')} completed calls`,
              bg: '#385E58',
              Icon: CheckCircle2,
            },
            {
              label: 'FAILED VERIFICATIONS',
              val: summary.totalFailed.toLocaleString('en-IN'),
              sub: `${summary.totalFailed.toLocaleString('en-IN')} rejected or errored calls`,
              bg: '#7C2D12',
              Icon: XCircle,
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

        {/* Breakdown Counters Row (from rcadhar/_summary) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            {
              title: 'Aadhaar OTP Send',
              code: 'aadhaar_otp_send',
              count: summary.totalAadhaarOtpSend,
              Icon: Send,
              iconBg: 'bg-blue-50 text-[#1D4ED8] border-blue-200',
            },
            {
              title: 'Aadhaar OTP Verify',
              code: 'aadhaar_otp_verify',
              count: summary.totalAadhaarVerify,
              Icon: ShieldCheck,
              iconBg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
            },
            {
              title: 'Vehicle RC Verify',
              code: 'rc_verify',
              count: summary.totalRcVerify,
              Icon: Truck,
              iconBg: 'bg-purple-50 text-purple-700 border-purple-200',
            },
          ].map((item) => (
            <div
              key={item.code}
              className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200/80"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${item.iconBg}`}
                >
                  <item.Icon className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#0c182c]">{item.title}</p>
                  <code className="text-[11px] font-mono text-slate-500">{item.code}</code>
                </div>
              </div>
              <strong className="text-xl font-extrabold font-['Outfit'] text-[#0c182c]">
                {item.count.toLocaleString('en-IN')}
              </strong>
            </div>
          ))}
        </div>

        {!summary.hasSummaryDoc && !loading && (
          <p className="text-xs text-slate-500">
            Summary counters doc has not been initialized yet; displaying zeros or totals calculated directly from available usage logs.
          </p>
        )}
      </div>

      {/* Filters & Search Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs space-y-3">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 flex-wrap">
            <select
              aria-label="Filter by verification type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-slate-700 outline-none cursor-pointer"
            >
              <option value="All">All Types</option>
              <option value="aadhaar_otp_send">Aadhaar OTP Send</option>
              <option value="aadhaar_otp_verify">Aadhaar OTP Verify</option>
              <option value="rc_verify">Vehicle RC Verify</option>
            </select>

            <select
              aria-label="Filter by provider"
              value={providerFilter}
              onChange={(e) => setProviderFilter(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-slate-700 outline-none cursor-pointer"
            >
              <option value="All">All Providers</option>
              {providerOptions.map((prov) => (
                <option key={prov} value={prov}>
                  {getKycProviderMeta(prov).label}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by mode"
              value={modeFilter}
              onChange={(e) => setModeFilter(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-slate-700 outline-none cursor-pointer"
            >
              <option value="All">All Modes (Live &amp; Sandbox)</option>
              <option value="live">Live Only</option>
              <option value="sandbox">Sandbox Only</option>
            </select>

            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-slate-700 outline-none cursor-pointer"
            >
              <option value="All">All Statuses</option>
              <option value="success">Success Only</option>
              <option value="failed">Failed Only</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>

          {onSearchChange && (
            <div className="relative w-full xl:w-80">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search phone, Aadhaar/RC no, driver, error..."
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-800 outline-none focus:border-blue-500"
              />
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 pt-1 border-t border-slate-100">
          <span>
            Showing <strong className="text-[#0c182c]">{filteredLogs.length}</strong> of{' '}
            <strong className="text-[#0c182c]">{logs.length}</strong> usage logs
            {hasActiveFilters ? ' (filtered)' : ''}
          </span>
          <span>
            Credits in current view:{' '}
            <strong className="text-[#0c182c]">{filteredCreditsTotal.toLocaleString('en-IN')}</strong>
          </span>
        </div>
      </div>

      {/* Individual Usage Logs Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden text-sm">
        {loading && logs.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <RefreshCw className="w-7 h-7 text-[#1D4ED8] animate-spin mx-auto" />
            <p className="text-sm font-bold text-slate-700">Loading KYC API usage logs...</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    {[
                      'TIMESTAMP & LOG ID',
                      'TYPE & PROVIDER',
                      'DRIVER',
                      'DOCUMENT & RESPONSE DETAILS',
                      'MODE & CREDITS',
                      'STATUS',
                      'INSPECT',
                    ].map((header) => (
                      <th
                        key={header}
                        className="py-4 px-4 font-bold uppercase text-xs tracking-wider text-slate-500 whitespace-nowrap"
                      >
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedLogs.map((log) => {
                    const typeMeta = getKycTypeMeta(log.type);
                    const providerMeta = getKycProviderMeta(log.provider);
                    const driver = driverById[log.driverId];
                    const isSuccess = log.status === 'success';
                    const isLive = Boolean(log.isLive);

                    return (
                      <tr key={log.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="font-semibold text-slate-800 text-xs sm:text-sm block">
                            {formatLogTime(log)}
                          </span>
                          <span
                            className="font-mono text-[11px] text-slate-400 block mt-0.5 truncate max-w-[165px]"
                            title={log.id}
                          >
                            {log.id}
                          </span>
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="flex flex-col gap-1 items-start">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${typeMeta.badgeClass}`}
                            >
                              {typeMeta.label}
                            </span>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span
                                className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border ${providerMeta.badgeClass}`}
                              >
                                {providerMeta.label}
                              </span>
                              {log.requestId && (
                                <span
                                  className="text-[11px] font-mono text-slate-500 truncate max-w-[120px]"
                                  title={`Request ID: ${log.requestId}`}
                                >
                                  #{log.requestId}
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <p className="font-bold text-slate-800 text-xs sm:text-sm">
                            {driver?.driverName || driver?.name || 'Driver'}
                          </p>
                          <p className="text-xs text-slate-600 font-medium">
                            {log.driverPhone || driver?.driverPhone || '—'}
                          </p>
                          <p
                            className="text-[11px] font-mono text-slate-400 truncate max-w-[140px]"
                            title={log.driverId || ''}
                          >
                            {log.driverId || '—'}
                          </p>
                        </td>

                        <td className="py-3.5 px-4 min-w-[230px] max-w-[320px]">
                          <p className="font-mono font-bold text-[#0c182c] text-xs sm:text-sm">
                            {log.documentNumber || '—'}
                          </p>
                          {log.verifiedName && (
                            <p className="text-xs text-emerald-700 font-semibold mt-0.5">
                              Verified: {log.verifiedName}
                            </p>
                          )}
                          {(log.vehicleClass || log.rcStatus) && (
                            <div className="flex items-center gap-1.5 flex-wrap mt-1">
                              {log.vehicleClass && (
                                <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px] font-medium">
                                  Class: {log.vehicleClass}
                                </span>
                              )}
                              {log.rcStatus && (
                                <span className="px-2 py-0.5 rounded bg-blue-50 text-[#1D4ED8] text-[11px] font-semibold">
                                  RC: {log.rcStatus}
                                </span>
                              )}
                            </div>
                          )}
                          {log.status === 'failed' && log.errorMessage && (
                            <p
                              className="text-xs text-red-600 font-medium mt-1 line-clamp-2"
                              title={log.errorMessage}
                            >
                              {log.errorMessage}
                            </p>
                          )}
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border inline-block ${
                              isLive
                                ? 'bg-amber-50 text-amber-800 border-amber-200'
                                : 'bg-slate-100 text-slate-600 border-slate-200'
                            }`}
                          >
                            {isLive ? 'LIVE API' : 'SANDBOX'}
                          </span>
                          <span className="block text-xs font-bold text-slate-700 mt-1">
                            {Number(log.creditsUsed ?? 0)}{' '}
                            {Number(log.creditsUsed ?? 0) === 1 ? 'credit' : 'credits'}
                          </span>
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border ${
                              isSuccess
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-red-50 text-red-700 border-red-200'
                            }`}
                          >
                            {isSuccess ? (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            ) : (
                              <XCircle className="w-3.5 h-3.5" />
                            )}
                            <span>{isSuccess ? 'Success' : 'Failed'}</span>
                          </span>
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setSelectedLog(log)}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs font-bold text-[#0c182c] inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5 text-[#1D4ED8]" />
                            <span>View</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}

                  {paginatedLogs.length === 0 && (
                    <tr>
                      <td colSpan={7} className="p-10 text-center text-slate-500">
                        {logs.length === 0
                          ? 'No KYC API usage logs recorded in rcadhar yet.'
                          : 'No KYC usage logs match the active filters.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {filteredLogs.length > PAGE_SIZE && (
              <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between gap-3 bg-slate-50/50 text-xs">
                <span className="text-slate-600 font-medium">
                  Page <strong className="text-[#0c182c]">{safePage}</strong> of{' '}
                  <strong className="text-[#0c182c]">{totalPages}</strong> ({filteredLogs.length} rows)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Log Details Modal */}
      {selectedLog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedLog(null);
          }}
        >
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-[#0c182c] font-['Outfit']">
                  KYC API Call Details
                </h3>
                <p className="text-xs font-mono text-slate-500 mt-0.5">{selectedLog.id}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3 text-xs max-h-[75vh] overflow-y-auto">
              {[
                ['Verification Type', `${getKycTypeMeta(selectedLog.type).label} (${selectedLog.type || '—'})`],
                ['Provider', `${getKycProviderMeta(selectedLog.provider).label} (${selectedLog.provider || '—'})`],
                ['Execution Mode', selectedLog.isLive ? 'Live API Call (isLive: true)' : 'Sandbox Call (isLive: false)'],
                ['Credits Used', String(selectedLog.creditsUsed ?? 0)],
                ['Status', String(selectedLog.status || '—').toUpperCase()],
                ['Driver Name', selectedDriver?.driverName || selectedDriver?.name || '—'],
                ['Driver UID', selectedLog.driverId || '—'],
                ['Driver Phone', selectedLog.driverPhone || '—'],
                ['Document Number', selectedLog.documentNumber || '—'],
                ['Verified Name', selectedLog.verifiedName || '—'],
                ['Vehicle Class', selectedLog.vehicleClass || '—'],
                ['RC Status', selectedLog.rcStatus || '—'],
                ['Request ID', selectedLog.requestId || '—'],
                ['Timestamp', formatLogTime(selectedLog)],
                ['Timestamp (ISO)', selectedLog.createdAtIso || (toMillis(selectedLog.createdAt) ? new Date(toMillis(selectedLog.createdAt)).toISOString() : '—')],
              ].map(([label, val]) => (
                <div
                  key={label}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 py-1.5 border-b border-slate-100"
                >
                  <span className="font-semibold text-slate-500">{label}</span>
                  <span className="font-mono font-semibold text-[#0c182c] break-all text-right">
                    {val}
                  </span>
                </div>
              ))}

              {selectedLog.errorMessage && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 space-y-1">
                  <span className="font-bold block">Error Details</span>
                  <p className="font-mono break-words">{selectedLog.errorMessage}</p>
                </div>
              )}
            </div>

            <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className="px-4 py-2 rounded-xl bg-[#0c182c] text-white text-xs font-bold cursor-pointer hover:opacity-90"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default KycUsageTab;
