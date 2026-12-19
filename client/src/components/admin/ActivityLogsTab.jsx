import React from 'react';
import { Activity, Download, ShieldCheck, Receipt, Truck, Users, Clock } from 'lucide-react';
import { ADMIN_THEME as T } from './adminTheme';

const ActivityLogsTab = ({ activityLogs, activityFilter, setActivityFilter, onExport }) => (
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
            <Activity className="w-6 h-6 text-[#1D4ED8]" /> System Activity Logs &amp; Audit Trail
          </h2>
          <p style={{ color: T.textSec }} className="text-sm mt-1">
            Chronological record of driver KYC approvals, dispatches, consignment receipts, and admin portal events.
          </p>
        </div>
        <button
          onClick={onExport}
          style={{ background: T.bg, border: `1px solid ${T.border}`, color: T.text }}
          className="px-4 py-2 text-sm font-bold rounded-xl transition-all flex items-center gap-2 cursor-pointer hover:bg-slate-100"
        >
          <Download className="w-4 h-4" /> Export Logs
        </button>
      </div>
      <div className="flex items-center gap-2 overflow-x-auto pt-4 pb-1">
        {['All', 'Driver KYC', 'Goods Receipt', 'Trips & Bookings', 'Customers', 'Security'].map((cat) => (
          <button
            key={cat}
            onClick={() => setActivityFilter(cat)}
            style={
              activityFilter === cat
                ? { background: '#1D4ED8', color: '#fff', border: '1px solid #1D4ED8' }
                : { background: T.bg, color: T.textSec, border: `1px solid ${T.border}` }
            }
            className="px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap hover:opacity-90"
          >
            {cat === 'All' ? 'All Activity' : cat}
          </button>
        ))}
      </div>
    </div>

    <div style={{ background: T.card, border: `1px solid ${T.border}` }} className="rounded-2xl shadow-xs">
      {activityLogs
        .filter((a) => activityFilter === 'All' || a.category === activityFilter)
        .map((item, i, arr) => (
          <div
            key={item.id}
            style={i < arr.length - 1 ? { borderBottom: `1px solid ${T.border}` } : {}}
            className="p-4 sm:p-5 hover:bg-slate-50/80 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start gap-3.5">
              <div
                className="w-10 h-10 rounded-xl bg-blue-50 text-[#1D4ED8] border border-blue-100 flex items-center justify-center shrink-0 mt-0.5"
              >
                {item.category === 'Driver KYC' && <ShieldCheck className="w-5 h-5" />}
                {item.category === 'Goods Receipt' && <Receipt className="w-5 h-5" />}
                {item.category === 'Trips & Bookings' && <Truck className="w-5 h-5" />}
                {item.category === 'Customers' && <Users className="w-5 h-5" />}
                {item.category === 'Security' && <Clock className="w-5 h-5" />}
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span style={{ color: T.text }} className="font-bold text-sm sm:text-base">
                    {item.action}
                  </span>
                  <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${item.badgeColor}`}>
                    {item.badge}
                  </span>
                </div>
                <p style={{ color: T.textSec }} className="text-sm">
                  {item.description}
                </p>
                <div className="flex items-center gap-3 text-xs sm:text-sm pt-0.5" style={{ color: T.textSec }}>
                  <span>
                    Actor: <strong style={{ color: T.text }}>{item.actor}</strong>
                  </span>
                  <span>·</span>
                  <span>Source: {item.ip}</span>
                </div>
              </div>
            </div>
            <span style={{ color: T.textSec }} className="text-xs sm:text-sm font-bold shrink-0 self-end sm:self-center">
              {item.time}
            </span>
          </div>
        ))}
    </div>
  </div>
);

export default ActivityLogsTab;
