import React from 'react';
import { Receipt, Plus, Search, Printer } from 'lucide-react';
import { ADMIN_THEME as T } from './adminTheme';

const GoodsReceiptTab = ({
  goodsReceipts,
  grSearchTerm,
  setGrSearchTerm,
  grStatusFilter,
  setGrStatusFilter,
  onOpenNewGr,
  onViewGr,
}) => (
  <div className="space-y-6">
    <div
      style={{ background: T.card, border: `1px solid ${T.border}` }}
      className="rounded-2xl p-5 sm:p-6 shadow-xs"
    >
      <div
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4"
        style={{ borderBottom: `1px solid ${T.border}` }}
      >
        <div>
          <h2 style={{ color: T.text }} className="text-xl font-bold flex items-center gap-2.5">
            <Receipt className="w-6 h-6 text-[#1D4ED8]" /> Goods Receipt (GR / e-LR) Management
          </h2>
          <p style={{ color: T.textSec }} className="text-sm mt-1">
            Generate, inspect, and issue electronic Lorry Receipts (e-LR), consignment notes, and proof of deliveries.
          </p>
        </div>
        <button
          onClick={onOpenNewGr}
          className="px-4 py-2.5 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-bold rounded-xl shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 flex items-center gap-2 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" /> Create Goods Receipt
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-5">
        {[
          { label: 'Total GRs Issued', val: 148, sub: 'Official consignment notes', cls: 'text-slate-900', bg: 'bg-slate-50 border-slate-200' },
          {
            label: 'Active In Transit',
            val: goodsReceipts.filter((g) => g.status === 'In Transit').length,
            sub: 'On-road dispatches',
            cls: 'text-blue-700',
            bg: 'bg-blue-50 border-blue-200',
          },
          {
            label: 'Delivered & Signed',
            val: goodsReceipts.filter((g) => g.status === 'Delivered').length,
            sub: 'Signed e-POD on file',
            cls: 'text-emerald-700',
            bg: 'bg-emerald-50 border-emerald-200',
          },
          { label: 'Total Freight Value', val: '₹18.4L', sub: 'Current month volume', cls: 'text-purple-700', bg: 'bg-purple-50 border-purple-200' },
        ].map((m, i) => (
          <div
            key={i}
            className={`p-4 sm:p-5 rounded-xl border ${m.bg}`}
          >
            <span style={{ color: T.textSec }} className="text-xs sm:text-sm font-semibold block">
              {m.label}
            </span>
            <strong className={`text-2xl sm:text-3xl font-extrabold mt-1.5 block ${m.cls}`}>{m.val}</strong>
            <span style={{ color: T.textSec }} className="text-xs mt-1 block">
              {m.sub}
            </span>
          </div>
        ))}
      </div>

      <div
        className="mt-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4"
        style={{ borderTop: `1px solid ${T.border}` }}
      >
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
            style={{ color: T.textSec }}
          />
          <input
            type="text"
            value={grSearchTerm}
            onChange={(e) => setGrSearchTerm(e.target.value)}
            placeholder="Search by GR No, Consignor, Consignee, Truck..."
            style={{ background: T.bg, border: `1px solid ${T.border}`, color: T.text }}
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 placeholder-slate-400"
          />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {['All', 'In Transit', 'Delivered', 'Generated'].map((f) => (
            <button
              key={f}
              onClick={() => setGrStatusFilter(f)}
              style={
                grStatusFilter === f
                  ? { background: '#1D4ED8', color: '#fff', border: '1px solid #1D4ED8' }
                  : { background: T.bg, color: T.textSec, border: `1px solid ${T.border}` }
              }
              className="px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap hover:opacity-90"
            >
              {f === 'All' ? 'All Status' : f}
            </button>
          ))}
        </div>
      </div>
    </div>

    <div
      style={{ background: T.card, border: `1px solid ${T.border}` }}
      className="rounded-2xl shadow-xs overflow-hidden"
    >
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead style={{ background: T.bg, borderBottom: `1px solid ${T.border}` }}>
            <tr>
              {[
                'GR Number & Date',
                'Consignor (Sender)',
                'Consignee (Receiver)',
                'Vehicle & Driver',
                'Cargo & Weight',
                'Freight Amount',
                'Status',
                'Action',
              ].map((h) => (
                <th
                  key={h}
                  style={{ color: T.textSec }}
                  className="py-4 px-4 font-bold uppercase text-xs tracking-wider whitespace-nowrap"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {goodsReceipts
              .filter((g) => {
                const ms =
                  !grSearchTerm ||
                  g.id.toLowerCase().includes(grSearchTerm.toLowerCase()) ||
                  g.consignor.toLowerCase().includes(grSearchTerm.toLowerCase()) ||
                  g.consignee.toLowerCase().includes(grSearchTerm.toLowerCase()) ||
                  g.truckNo.toLowerCase().includes(grSearchTerm.toLowerCase());
                const mf = grStatusFilter === 'All' || g.status === grStatusFilter;
                return ms && mf;
              })
              .map((g) => (
                <tr
                  key={g.id}
                  style={{ borderBottom: `1px solid ${T.border}` }}
                  className="hover:bg-slate-50/80 transition-colors"
                >
                  <td className="py-4 px-4">
                    <span style={{ color: T.text }} className="font-bold text-sm block">
                      {g.id}
                    </span>
                    <span style={{ color: T.textSec }} className="text-xs mt-0.5 block">
                      {g.date}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <strong style={{ color: T.text }} className="block truncate max-w-[170px] text-sm">
                      {g.consignor}
                    </strong>
                    <span style={{ color: T.textSec }} className="text-xs mt-0.5 block truncate max-w-[170px]">
                      {g.source}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <strong style={{ color: T.text }} className="block truncate max-w-[170px] text-sm">
                      {g.consignee}
                    </strong>
                    <span style={{ color: T.textSec }} className="text-xs mt-0.5 block truncate max-w-[170px]">
                      {g.destination}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <span style={{ color: T.text }} className="font-bold text-sm block">
                      {g.truckNo}
                    </span>
                    <span style={{ color: T.textSec }} className="text-xs mt-0.5 block">
                      {g.driverName}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <span style={{ color: T.text }} className="block truncate max-w-[160px] text-sm">
                      {g.goodsDesc}
                    </span>
                    <span style={{ color: T.textSec }} className="text-xs font-bold mt-0.5 block">
                      {g.weight} · {g.packages}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <span className="font-bold text-emerald-700 text-sm block">{g.freightAmount}</span>
                    <span style={{ color: T.textSec }} className="text-xs font-medium block mt-0.5">
                      {g.paymentStatus}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${g.statusColor}`}>
                      {g.status}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <button
                      onClick={() => onViewGr(g)}
                      className="px-3.5 py-2 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5 shadow-xs"
                    >
                      <Printer className="w-3.5 h-3.5" /> View GR
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);

export default GoodsReceiptTab;
