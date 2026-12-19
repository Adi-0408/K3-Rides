import React from 'react';
import { MapPin, Phone, Truck, Eye, ShieldCheck } from 'lucide-react';
import { isValidImageSrc } from '../../services/adminFirestore';
import { ADMIN_THEME as T } from './adminTheme';

const getStatusBadgeStyle = (kycVerified) => {
  if (kycVerified === 'SUBSCRIBED') {
    return {
      background: '#DBEAFE',
      color: '#1E40AF',
      border: '1px solid #93C5FD',
    };
  }
  if (kycVerified === 'VERIFIED') {
    return {
      background: '#FEF3C7',
      color: '#92400E',
      border: '1px solid #FCD34D',
    };
  }
  if (kycVerified === 'NEW USER') {
    return {
      background: '#E0F2FE',
      color: '#0369A1',
      border: '1px solid #7DD3FC',
    };
  }
  return {
    background: '#F1F5F9',
    color: '#475569',
    border: '1px solid #CBD5E1',
  };
};

const DriverKycTab = ({
  kycStatusFilter,
  setKycStatusFilter,
  filteredKycDrivers,
  onSelectDriver,
}) => (
  <div className="space-y-5">
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <span style={{ color: T.textSec }} className="text-xs sm:text-sm font-bold tracking-wide">
          FILTER VIEW
        </span>
        <select
          value={kycStatusFilter}
          onChange={(e) => setKycStatusFilter(e.target.value)}
          style={{ background: T.card, border: `1px solid ${T.border}`, color: T.text }}
          className="text-sm font-semibold rounded-xl px-3.5 py-2 outline-none cursor-pointer"
        >
          <option>All Drivers</option>
          <option>VERIFIED</option>
          <option>SUBSCRIBED</option>
          <option>PENDING</option>
          <option>NEW USER</option>
        </select>
      </div>
      <span style={{ color: T.textSec }} className="text-sm">
        Showing <strong style={{ color: T.text }} className="font-bold">{filteredKycDrivers.length}</strong>{' '}
        {filteredKycDrivers.length === 1 ? 'record' : 'records'}
      </span>
    </div>

    <div
      style={{ background: T.card, border: `1px solid ${T.border}` }}
      className="rounded-2xl overflow-hidden shadow-xs"
    >
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead style={{ background: T.bg, borderBottom: `1px solid ${T.border}` }}>
            <tr>
              {['DRIVER NAME', 'PHONE & VEHICLE', 'ACTION', 'STATUS'].map((h) => (
                <th
                  key={h}
                  style={{ color: T.textSec }}
                  className="py-4 px-5 font-bold uppercase text-xs tracking-wider whitespace-nowrap"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredKycDrivers.map((d) => {
              const badgeStyle = getStatusBadgeStyle(d.kycVerified);
              const hasActivePlan =
                d.subscriptionActive &&
                d.subscriptionPlanName &&
                d.subscriptionPlanName !== 'None';
              return (
                <tr
                  key={d.id}
                  style={{ borderBottom: `1px solid ${T.border}` }}
                  className="hover:bg-slate-50/80 transition-colors"
                >
                  <td className="py-4 px-5">
                    <div className="flex items-start gap-3.5">
                      {isValidImageSrc(d.profilePhotoUrl) ? (
                        <img
                          src={d.profilePhotoUrl}
                          alt={d.name}
                          className="w-11 h-11 rounded-full object-cover shrink-0 border border-slate-200 mt-0.5"
                        />
                      ) : (
                        <div className="w-11 h-11 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 text-white flex items-center justify-center font-bold text-base shrink-0 mt-0.5 shadow-xs">
                          {(d.name || 'D').charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span style={{ color: T.text }} className="text-sm sm:text-base font-bold leading-snug">
                            {d.name}
                          </span>
                          {d.blocked && (
                            <span
                              style={{
                                background: '#FEE2E2',
                                color: '#B91C1C',
                                border: '1px solid #FCA5A5',
                              }}
                              className="text-[11px] font-bold px-2 py-0.5 rounded-full"
                            >
                              Blocked
                            </span>
                          )}
                        </div>
                        <div style={{ color: T.textSec }} className="text-xs sm:text-[13px]">
                          Joined {d.joined}
                        </div>
                        <div
                          style={{ color: T.textSec }}
                          title={d.city}
                          className="flex items-start gap-1.5 text-xs sm:text-[13px] leading-snug max-w-md"
                        >
                          <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-blue-600" />
                          <span className="line-clamp-2 break-words">{d.city}</span>
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="py-4 px-5 whitespace-nowrap">
                    <div
                      style={{ color: T.text }}
                      className="flex items-center gap-1.5 font-mono text-sm sm:text-base font-bold"
                    >
                      <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{d.phone}</span>
                    </div>
                    <div
                      style={{ color: T.textSec }}
                      className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold mt-1"
                    >
                      <Truck className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      {d.vehicleNo !== 'Not Assigned' ? (
                        <span>
                          {d.vehicleNo}
                          {d.truckType ? ` · ${d.truckType}` : ''}
                        </span>
                      ) : (
                        <span className="italic">Not Assigned</span>
                      )}
                    </div>
                  </td>

                  <td className="py-4 px-5 whitespace-nowrap">
                    {!d.kycApproved ? (
                      <button
                        type="button"
                        onClick={() => onSelectDriver(d)}
                        style={{ background: '#1D4ED8', color: '#FFFFFF' }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold hover:opacity-95 shadow-xs transition-all cursor-pointer"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        <span>Review</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onSelectDriver(d)}
                        style={{ color: T.text, background: T.bg, border: `1px solid ${T.border}` }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold hover:bg-slate-200/70 transition-colors cursor-pointer"
                      >
                        <Eye className="w-4 h-4" />
                        <span>View Profile</span>
                      </button>
                    )}
                  </td>

                  <td className="py-4 px-5 whitespace-nowrap">
                    <div className="space-y-1">
                      <span
                        style={badgeStyle}
                        className="inline-flex items-center text-xs font-bold px-3 py-1.5 rounded-full"
                      >
                        {d.kycVerified === 'NEW USER' ? 'NEW USER' : `+ ${d.kycVerified}`}
                      </span>
                      {hasActivePlan && (
                        <div style={{ color: '#047857' }} className="text-xs font-semibold pl-1">
                          Plan: {d.subscriptionPlanName}
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
            {filteredKycDrivers.length === 0 && (
              <tr>
                <td colSpan={4} style={{ color: T.textSec }} className="py-12 text-center text-base">
                  No drivers found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);

export default DriverKycTab;
