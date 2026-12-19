import React from 'react';
import { Eye, Edit3, Trash2, Ban } from 'lucide-react';
import { isValidImageSrc } from '../../services/adminFirestore';
import { ADMIN_THEME as T } from './adminTheme';

const CustomersTab = ({
  customerFilter,
  setCustomerFilter,
  filteredCustomers,
  onViewCustomer,
  onEditCustomer,
  onDeleteCustomer,
  onBlockCustomer,
}) => (
  <div className="space-y-5">
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
      <div className="flex items-center gap-2.5">
        <span style={{ color: T.textSec }} className="text-xs sm:text-sm font-semibold uppercase tracking-wider">
          FILTER VIEW
        </span>
        <select
          value={customerFilter}
          onChange={(e) => setCustomerFilter(e.target.value)}
          style={{ background: T.card, border: `1px solid ${T.border}`, color: T.text }}
          className="text-sm font-medium rounded-xl px-3.5 py-2 outline-none cursor-pointer shadow-xs"
        >
          <option>All Customers</option>
          <option>Active</option>
          <option>Blocked</option>
        </select>
      </div>
      <span style={{ color: T.textSec }} className="text-sm">
        Showing <strong style={{ color: T.text }}>{filteredCustomers.length}</strong> records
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
              {['CUSTOMER', 'PHONE NUMBER', 'STATUS', 'SUSPENSION REASON', 'ACTION'].map((h) => (
                <th
                  key={h}
                  style={{ color: T.textSec }}
                  className="py-4 px-5 font-bold uppercase text-xs tracking-wider"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredCustomers.map((c) => (
              <tr
                key={c.id}
                style={{ borderBottom: `1px solid ${T.border}` }}
                className="hover:bg-slate-50/80 transition-colors"
              >
                <td className="py-4 px-5">
                  <div className="flex items-center gap-3.5">
                    {isValidImageSrc(c.profilePhotoUrl) ? (
                      <img
                        src={c.profilePhotoUrl}
                        alt={c.name}
                        className="w-10 h-10 rounded-full object-cover shrink-0 border border-slate-200"
                      />
                    ) : (
                      <div
                        style={{ background: 'linear-gradient(135deg, #2563EB, #1D4ED8)' }}
                        className="w-10 h-10 rounded-full text-white flex items-center justify-center font-bold text-sm shrink-0 shadow-xs"
                      >
                        {c.name[0]}
                      </div>
                    )}
                    <div>
                      <div style={{ color: T.text }} className="font-bold text-sm sm:text-[15px]">
                        {c.name}
                      </div>
                      <div style={{ color: T.textSec }} className="text-xs sm:text-sm truncate max-w-[220px] mt-0.5">
                        {c.email}
                      </div>
                      <div style={{ color: T.textSec }} className="text-xs mt-0.5">
                        Joined {c.joined}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-5">
                  <span style={{ color: T.text }} className="font-mono text-sm font-medium">
                    {c.phone}
                  </span>
                </td>
                <td className="py-4 px-5">
                  <span
                    className={`text-xs font-bold px-3 py-1 rounded-full border ${
                      c.blocked
                        ? 'bg-red-100 text-red-800 border-red-200'
                        : 'bg-emerald-100 text-emerald-800 border-emerald-200'
                    }`}
                  >
                    ● {c.blocked ? 'Blocked' : 'Active'}
                  </span>
                </td>
                <td className="py-4 px-5">
                  <span style={{ color: T.textSec }} className="text-sm">{c.suspension}</span>
                </td>
                <td className="py-4 px-5">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onViewCustomer(c)}
                      className="p-2 rounded-lg text-blue-700 hover:bg-blue-50 transition-colors cursor-pointer"
                      title="View"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onEditCustomer({ ...c })}
                      className="p-2 rounded-lg text-blue-700 hover:bg-blue-50 transition-all duration-200 hover:scale-105 cursor-pointer"
                      title="Edit"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDeleteCustomer(c)}
                      className="p-2 rounded-lg text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                      title="Delete Customer"
                      aria-label={`Delete ${c.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onBlockCustomer(c)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition-all ${
                        c.blocked
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-100'
                          : 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100'
                      }`}
                    >
                      <Ban className="w-3.5 h-3.5" /> {c.blocked ? 'Unblock' : 'Block Customer'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredCustomers.length === 0 && (
              <tr>
                <td colSpan={5} style={{ color: T.textSec }} className="py-10 text-center text-sm">
                  No customers found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);

export default CustomersTab;
