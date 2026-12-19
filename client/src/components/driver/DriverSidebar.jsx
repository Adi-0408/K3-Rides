import React from 'react';
import {
  X,
  Check,
  Home,
  Truck,
  FileText,
  Bell,
  Calendar,
  Settings,
  LogOut,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'post', label: 'Post Your Truck', icon: Truck },
  { id: 'my-posts', label: 'My Posts', icon: FileText },
  { id: 'requests', label: 'Booking Requests', icon: Bell },
  { id: 'my-bookings', label: 'My Bookings', icon: Calendar },
  { id: 'settings', label: 'Profile Settings', icon: Settings },
];

const DriverSidebar = ({
  driverName,
  driverId,
  driverAvatar,
  activeTab,
  setActiveTab,
  sidebarOpen,
  setSidebarOpen,
  myRoutesCount,
  pendingRequestsCount,
  onLogout,
}) => (
  <>
    <aside
      className={`fixed inset-y-0 left-0 z-40 w-64 md:w-68 bg-white border-r border-[#E2EAF2] p-5 flex flex-col justify-between transition-transform duration-200 md:static md:translate-x-0 md:rounded-3xl md:shadow-xs md:border ${
        sidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
      }`}
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <img
            src="/images/k3-rides-logo.png"
            alt="K3 Rides"
            className="h-12 w-auto rounded-xl object-contain"
          />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-col items-center text-center p-3 rounded-2xl bg-gradient-to-b from-[#F8FAFC] to-[#EDF5FD] border border-[#CFE4F9]/60">
          <div className="relative">
            <img
              src={driverAvatar}
              alt={driverName}
              className="w-16 h-16 rounded-full object-cover border-2 border-white shadow-sm"
              onError={(e) => {
                e.target.src = '/images/driver-avatar.png';
              }}
            />
            <span className="absolute bottom-0 right-0 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center text-white">
              <Check className="w-2.5 h-2.5 stroke-[3]" />
            </span>
          </div>

          <h3 className="mt-2 text-base font-extrabold text-[#0E284D] font-['Outfit']">
            {driverName}
          </h3>

          <span className="mt-1 px-3 py-0.5 rounded-full bg-[#EBF4FE] text-[#1D4ED8] text-xs font-bold border border-[#CFE4F9]">
            Driver ID: {driverId}
          </span>
        </div>

        <nav className="space-y-1.5">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setActiveTab(id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#D60000] text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-[#0E284D]'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </div>
                {id === 'my-posts' && myRoutesCount > 0 && (
                  <span
                    className={`text-[10px] px-2 py-0.2 rounded-full font-bold ${
                      isActive ? 'bg-black/20 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {myRoutesCount}
                  </span>
                )}
                {id === 'requests' && (
                  <span className="w-5 h-5 rounded-full bg-[#EF4444] text-white text-[10px] font-black flex items-center justify-center shadow-2xs">
                    {pendingRequestsCount > 0 ? pendingRequestsCount : 2}
                  </span>
                )}
              </button>
            );
          })}

          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl text-xs sm:text-sm font-bold text-rose-600 hover:bg-rose-50 transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </nav>
      </div>

      <div className="mt-6 pt-4 border-t border-slate-100">
        <div className="rounded-2xl overflow-hidden border border-[#CFE4F9] shadow-xs hover:shadow-sm transition-all group">
          <img
            src="/images/driver-sidebar-promo.png"
            alt="Share Your Truck Earn More!"
            className="w-full h-auto object-cover group-hover:scale-102 transition-transform duration-300"
          />
        </div>
      </div>
    </aside>

    {sidebarOpen && (
      <div
        className="fixed inset-0 z-30 bg-black/40 backdrop-blur-2xs md:hidden"
        onClick={() => setSidebarOpen(false)}
      />
    )}
  </>
);

export default DriverSidebar;
