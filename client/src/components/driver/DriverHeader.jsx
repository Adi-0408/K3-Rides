import React from 'react';
import { Menu, Bell, User } from 'lucide-react';

const DriverHeader = ({
  driverName,
  driverAvatar,
  pendingRequestsCount,
  bookingRequests,
  notificationsOpen,
  setNotificationsOpen,
  setSidebarOpen,
  setActiveTab,
}) => (
  <header className="sticky top-0 z-30 bg-white border-b border-[#E2EAF2] px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between shadow-2xs">
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={() => setSidebarOpen((prev) => !prev)}
        className="p-2 rounded-xl hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer"
        title="Toggle Sidebar"
      >
        <Menu className="w-5 h-5" />
      </button>

      <div className="md:hidden flex items-center gap-2">
        <img
          src="/images/k3-rides-logo.png"
          alt="K3 Rides"
          className="h-9 w-auto rounded-lg object-contain"
        />
      </div>
    </div>

    <div className="flex items-center gap-4">
      <div className="relative">
        <button
          type="button"
          onClick={() => setNotificationsOpen((prev) => !prev)}
          className="relative p-2.5 rounded-full hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer"
          title="Notifications"
        >
          <Bell className="w-5 h-5 text-slate-700" />
          <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#EF4444] text-white text-[10px] font-black flex items-center justify-center shadow-xs">
            {pendingRequestsCount > 0 ? pendingRequestsCount : 2}
          </span>
        </button>

        {notificationsOpen && (
          <div
            className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-slate-200 p-4 space-y-3 z-50 animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h4 className="text-sm font-bold text-[#0E284D] flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#D60000]" />
                <span>Booking Notifications</span>
              </h4>
              <span className="text-[11px] font-bold text-slate-400">
                {pendingRequestsCount} Pending
              </span>
            </div>

            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {bookingRequests.length === 0 ? (
                <div className="p-3 rounded-xl bg-slate-50 text-xs text-slate-500 text-center">
                  No notifications yet
                </div>
              ) : (
                bookingRequests.slice(0, 4).map((b) => (
                  <div
                    key={b._id || b.bookingId}
                    onClick={() => {
                      setActiveTab('requests');
                      setNotificationsOpen(false);
                    }}
                    className="p-2.5 rounded-xl bg-[#F8FAFC] hover:bg-[#EDF5FD] border border-slate-100 cursor-pointer transition-colors space-y-1"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#0E284D]">
                        {b.customerName || 'Customer'}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          b.bookingStatus === 'Pending'
                            ? 'bg-[#D60000] text-[#D60000]'
                            : b.bookingStatus === 'Accepted'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {b.bookingStatus}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600">
                      Requested <strong>{b.cargoWeight} {b.weightUnit || 'KG'}</strong> on {b.pickupCity} → {b.destinationCity}
                    </p>
                  </div>
                ))
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setActiveTab('requests');
                setNotificationsOpen(false);
              }}
              className="w-full py-2 text-center text-xs font-bold text-[#1D4ED8] hover:underline"
            >
              View All Booking Requests →
            </button>
          </div>
        )}
      </div>

      <div
        onClick={() => setActiveTab('settings')}
        className="flex items-center gap-2.5 cursor-pointer pl-1 group"
      >
        <div className="w-9 h-9 rounded-full bg-[#1D4ED8] border-2 border-white text-white flex items-center justify-center font-bold text-xs shadow-xs overflow-hidden">
          <img
            src={driverAvatar}
            alt={driverName}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
          <User className="w-5 h-5 text-white" />
        </div>
      </div>
    </div>
  </header>
);

export default DriverHeader;
