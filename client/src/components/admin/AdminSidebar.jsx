import React from 'react';
import { Link } from 'react-router-dom';
import { X, ExternalLink, LogOut } from 'lucide-react';
import { ADMIN_THEME as T, ADMIN_NAV_ITEMS } from './adminTheme';

const AdminSidebar = ({
  activeTab,
  navigateToTab,
  sidebarOpen,
  setSidebarOpen,
  onRequestLogout,
}) => (
  <>
    <aside
      style={{ background: T.sidebar, borderRight: `1px solid ${T.sidebarBorder}` }}
      className={`fixed inset-y-0 left-0 z-40 w-64 flex flex-col justify-between transition-transform duration-300 lg:static lg:translate-x-0 h-[100dvh] lg:h-screen shrink-0 overflow-y-auto overscroll-contain select-none ${
        sidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
      }`}
    >
      <div className="p-3.5 sm:p-4 flex-1 overflow-y-auto overscroll-contain">
        <div
          style={{ borderBottom: `1px solid ${T.sidebarBorder}` }}
          className="flex items-center justify-between mb-4 pb-2"
        >
          <Link to="/" className="inline-block">
            <img
              src="/images/k3-rides-logo.png"
              alt="K3 Rides"
              className="h-10 w-auto rounded-lg object-contain"
            />
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            style={{ color: T.sidebarText }}
            className="lg:hidden p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="space-y-1.5">
          <div className="px-3.5 pt-1 pb-1">
            <span
              style={{ color: T.textSec }}
              className="text-xs font-bold uppercase tracking-wider block"
            >
              OPERATIONS
            </span>
          </div>

          {ADMIN_NAV_ITEMS.map(({ tab, icon: Icon, label }) => (
            <button
              key={tab}
              onClick={() => {
                navigateToTab(tab);
                setSidebarOpen(false);
              }}
              style={
                activeTab === tab
                  ? { background: '#DBEAFE', color: '#1E3A8A' }
                  : { color: T.sidebarText }
              }
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all cursor-pointer text-sm ${
                activeTab === tab ? 'font-bold shadow-2xs' : 'font-medium hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </div>

      <div
        style={{ borderTop: `1px solid ${T.sidebarBorder}`, background: T.sidebar }}
        className="p-3.5 pt-2.5 space-y-1.5 shrink-0"
      >
        <Link
          to="/"
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: T.sidebarText }}
          className="flex items-center gap-2.5 px-3 py-2 text-sm font-semibold hover:bg-slate-100 rounded-xl transition-colors"
        >
          <ExternalLink className="w-4 h-4" />
          <span>View Website</span>
        </Link>
        <button
          onClick={onRequestLogout}
          style={{ color: T.sidebarText }}
          className="w-full flex items-center gap-2.5 px-3 py-2 text-sm font-semibold hover:text-red-700 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
        <div className="pt-1">
          <img
            src="/images/admin-sidebar-truck.png"
            alt="K3 Fleet Truck"
            className="w-full h-20 object-cover rounded-xl"
            style={{ opacity: 0.85 }}
          />
        </div>
      </div>
    </aside>

    {sidebarOpen && (
      <div
        onClick={() => setSidebarOpen(false)}
        className="fixed inset-0 bg-black/60 z-30 lg:hidden backdrop-blur-xs"
      />
    )}
  </>
);

export default AdminSidebar;
