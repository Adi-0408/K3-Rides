import React from 'react';
import { Calendar, Truck, Eye, Trash2, X, Users } from 'lucide-react';
import { ADMIN_THEME as T } from './adminTheme';

const shortCity = (addr) => {
  if (!addr || addr === '—') return '—';
  return String(addr).split(',')[0].trim() || String(addr);
};

const shortTripId = (id) => {
  const s = String(id || '');
  return s.length > 10 ? `#${s.slice(-6)}` : s || '—';
};

const getStatusBadge = (status) => {
  const s = String(status || '').toLowerCase();
  if (s === 'active' || s === 'accepted') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (s === 'completed') return 'bg-blue-50 text-[#1D4ED8] border-blue-200';
  if (s === 'pending') return 'bg-amber-50 text-amber-800 border-amber-200';
  if (s === 'cancelled' || s === 'rejected' || s === 'closed') return 'bg-red-50 text-red-700 border-red-200';
  return 'bg-slate-100 text-slate-700 border-slate-200';
};

const TripsBookingsTab = ({
  tripsActiveSubTab,
  setTripsActiveSubTab,
  tripsStatusFilter,
  setTripsStatusFilter,
  postedTripsCount,
  filteredTrips,
  onSelectTrip,
  onDeletePost,
  customerBookingFilter,
  onClearCustomerBookingFilter,
}) => (
  <div className="space-y-5">
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
      <div
        style={{ background: T.bg, border: `1px solid ${T.border}` }}
        className="inline-flex max-w-full overflow-x-auto scrollbar-none items-center rounded-full p-1"
      >
        <button
          onClick={() => setTripsActiveSubTab('requests')}
          style={
            tripsActiveSubTab === 'requests'
              ? { background: T.card, color: T.text, boxShadow: '0 2px 8px rgba(15, 23, 42, 0.12)' }
              : { background: 'transparent', color: T.textSec }
          }
          className="flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer transition-all shrink-0"
        >
          <Calendar className="w-4 h-4 shrink-0" />
          <span>Booking Requests</span>
        </button>
        <button
          onClick={() => {
            setTripsActiveSubTab('posted');
            if (onClearCustomerBookingFilter) onClearCustomerBookingFilter();
          }}
          style={
            tripsActiveSubTab === 'posted'
              ? { background: T.card, color: T.text, boxShadow: '0 2px 8px rgba(15, 23, 42, 0.12)' }
              : { background: 'transparent', color: T.textSec }
          }
          className="flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer transition-all shrink-0"
        >
          <Truck className="w-4 h-4 shrink-0" />
          <span>Posted Trips</span>
          <span
            className="inline-flex h-6 min-w-6 items-center justify-center rounded-full px-2 text-xs font-black bg-slate-600 text-white"
          >
            {postedTripsCount}
          </span>
        </button>
      </div>

      <div className="flex items-center gap-2.5">
        <span style={{ color: T.textSec }} className="text-xs sm:text-sm font-semibold uppercase tracking-wider">
          STATUS
        </span>
        <select
          value={tripsStatusFilter}
          onChange={(e) => setTripsStatusFilter(e.target.value)}
          style={{ background: T.card, border: `1px solid ${T.border}`, color: T.text }}
          className="text-sm font-medium rounded-xl px-3.5 py-2 outline-none cursor-pointer shadow-xs"
        >
          <option value="All">All</option>
          <option value="Active">Active</option>
          <option value="Pending">Pending</option>
          <option value="Completed">Completed</option>
          <option value="Closed">Closed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>
    </div>

    {customerBookingFilter && tripsActiveSubTab === 'requests' && (
      <div
        style={{ background: T.card, border: `1px solid ${T.border}` }}
        className="flex flex-wrap items-center justify-between gap-2 rounded-xl px-4 py-3 text-sm shadow-xs"
      >
        <div className="flex items-center gap-2 min-w-0">
          <Users className="w-4 h-4 shrink-0 text-blue-700" />
          <span style={{ color: T.textSec }}>
            Showing bookings for{' '}
            <strong style={{ color: T.text }}>{customerBookingFilter.name}</strong>
            {customerBookingFilter.phone && customerBookingFilter.phone !== '—'
              ? ` (${customerBookingFilter.phone})`
              : ''}
            {' · '}
            <strong style={{ color: T.text }}>{filteredTrips.length}</strong>{' '}
            {filteredTrips.length === 1 ? 'booking' : 'bookings'}
          </span>
        </div>
        {onClearCustomerBookingFilter && (
          <button
            type="button"
            onClick={onClearCustomerBookingFilter}
            className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700 hover:bg-blue-100 cursor-pointer transition-colors"
          >
            <X className="w-3.5 h-3.5" />
            <span>Clear Filter</span>
          </button>
        )}
      </div>
    )}

    <div
      style={{ background: T.card, border: `1px solid ${T.border}` }}
      className="rounded-2xl overflow-hidden shadow-xs"
    >
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead style={{ background: T.bg, borderBottom: `1px solid ${T.border}` }}>
            <tr>
              {['TRIP & DATE', 'ROUTE', 'VEHICLE', 'DRIVER', 'STATUS', 'ACTIONS'].map((h) => (
                <th
                  key={h}
                  style={{ color: T.textSec }}
                  className="py-3.5 px-4 font-bold uppercase text-[11px] tracking-wider whitespace-nowrap"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredTrips.map((t) => {
              const fromCity = shortCity(t.from);
              const toCity = shortCity(t.to);
              return (
                <tr
                  key={t.id}
                  style={{ borderBottom: `1px solid ${T.border}` }}
                  className="hover:bg-slate-50/80 transition-colors"
                >
                  <td className="py-4 px-4 whitespace-nowrap">
                    <span
                      style={{ color: T.text }}
                      className="font-mono font-bold text-sm block"
                      title={t.id}
                    >
                      {shortTripId(t.id)}
                    </span>
                    <span style={{ color: T.textSec }} className="text-xs mt-0.5 block">
                      {t.createdAt}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <div
                      style={{ color: T.text }}
                      className="font-bold text-sm whitespace-nowrap"
                      title={`${t.from || '—'} → ${t.to || '—'}`}
                    >
                      {fromCity} <span className="text-slate-400 font-normal">→</span> {toCity}
                    </div>
                    {t.driverLocation && (
                      <div
                        style={{ color: T.textSec }}
                        className="text-xs mt-0.5 truncate max-w-[210px]"
                        title={t.driverLocation}
                      >
                        Via: {t.driverLocation}
                      </div>
                    )}
                  </td>
                  <td className="py-4 px-4 whitespace-nowrap">
                    <div className="font-mono font-bold text-xs sm:text-sm text-[#1D4ED8]">
                      {t.vehicleNo || '—'}
                    </div>
                    <span
                      className={`inline-block mt-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                        t.type === 'Local'
                          ? 'bg-purple-100 text-purple-800 border-purple-200'
                          : t.type === 'Ftruck' || t.type === 'Route'
                          ? 'bg-blue-100 text-blue-800 border-blue-200'
                          : 'bg-teal-100 text-teal-800 border-teal-200'
                      }`}
                    >
                      {t.type || 'Route'}
                    </span>
                  </td>
                  <td className="py-4 px-4 whitespace-nowrap">
                    <div style={{ color: T.text }} className="font-bold text-sm">
                      {t.driver || 'Unassigned'}
                    </div>
                    {t.driverPhone && (
                      <div style={{ color: T.textSec }} className="text-xs mt-0.5">
                        {t.driverPhone}
                      </div>
                    )}
                  </td>
                  <td className="py-4 px-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${getStatusBadge(
                        t.status
                      )}`}
                    >
                      {t.status || 'Active'}
                    </span>
                  </td>
                  <td className="py-4 px-4 whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => onSelectTrip(t)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition-all hover:bg-slate-100"
                        style={{ border: `1px solid ${T.border}`, color: T.text, background: '#FFFFFF' }}
                        title="View Trip Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDeletePost(t)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all bg-red-50 hover:bg-red-100"
                        style={{
                          border: '1px solid #FECACA',
                          color: '#DC2626',
                        }}
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {filteredTrips.length === 0 && (
              <tr>
                <td colSpan={6} style={{ color: T.textSec }} className="py-10 text-center text-sm">
                  No trips found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);

export default TripsBookingsTab;
