import React from 'react';
import { Menu, Calendar, Search, Bell, User, ChevronDown, Settings, LogOut } from 'lucide-react';
import { ADMIN_THEME as T, TAB_TITLES, TAB_SEARCH_PLACEHOLDERS } from './adminTheme';

const AdminHeader = ({
  activeTab,
  setSidebarOpen,
  searchValue,
  onSearchChange,
  unreadCount,
  setUnreadCount,
  notificationOpen,
  setNotificationOpen,
  userDropdownOpen,
  setUserDropdownOpen,
  notificationRef,
  userDropdownRef,
  activityLogs,
  navigateToTab,
  onLogout,
}) => (
  <header
    style={{ background: 'transparent' }}
    className="px-4 sm:px-6 lg:px-8 py-4 sm:py-5 flex items-center justify-between gap-2 shrink-0"
  >
    <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
      <button
        onClick={() => setSidebarOpen(true)}
        style={{ color: T.text }}
        className="lg:hidden p-2 rounded-xl hover:bg-slate-200/70 cursor-pointer shrink-0"
        aria-label="Open admin menu"
      >
        <Menu className="w-5 h-5" />
      </button>
      <div className="min-w-0">
        <h1
          style={{ color: T.text }}
          className="text-lg sm:text-2xl lg:text-3xl font-black tracking-tight font-['Outfit'] truncate"
        >
          {TAB_TITLES[activeTab] || 'Admin Dashboard'}
        </h1>
        <div style={{ background: '#1D4ED8' }} className="w-12 h-1 rounded-full mt-1" />
        <p style={{ color: T.textSec }} className="text-xs sm:text-sm mt-1.5 font-medium flex items-center gap-1.5">
          <Calendar className="w-4 h-4" />{' '}
          {new Intl.DateTimeFormat('en-US', {
            weekday: 'long',
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          }).format(new Date())}
        </p>
      </div>
    </div>

    <div className="flex items-center gap-2 sm:gap-4 shrink-0">
      <div className="relative hidden md:block w-64 lg:w-80">
        <Search
          className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
          style={{ color: T.textSec }}
        />
        <input
          type="text"
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={TAB_SEARCH_PLACEHOLDERS[activeTab] || 'Search drivers, customers, trips...'}
          style={{ background: T.card, border: `1px solid ${T.border}`, color: T.text }}
          className="w-full pl-10 pr-4 py-2 rounded-full text-sm outline-none focus:border-blue-500"
        />
      </div>

      <div className="relative" ref={notificationRef}>
        <button
          onClick={() => {
            setNotificationOpen(!notificationOpen);
            setUserDropdownOpen(false);
          }}
          style={{ background: T.card, border: `1px solid ${T.border}`, color: T.text }}
          className="w-10 h-10 rounded-full flex items-center justify-center transition-colors relative cursor-pointer hover:bg-slate-100"
        >
          <Bell className="w-4 h-4" />
          {unreadCount > 0 && (
            <span style={{ background: '#1D4ED8' }} className="absolute top-2 right-2 w-2 h-2 rounded-full" />
          )}
        </button>
        {notificationOpen && (
          <div
            style={{ background: T.card, border: `1px solid ${T.border}` }}
            className="fixed left-3 right-3 top-[72px] sm:absolute sm:left-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-80 rounded-2xl shadow-xl py-3 z-50 animate-fadeIn"
          >
            <div
              style={{ borderBottom: `1px solid ${T.border}` }}
              className="px-4 pb-2.5 flex items-center justify-between"
            >
              <span style={{ color: T.text }} className="text-sm font-bold">
                Notifications ({activityLogs.length > 0 ? Math.min(unreadCount, activityLogs.length) : 0})
              </span>
              <button
                onClick={() => setUnreadCount(0)}
                className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
              >
                Mark all read
              </button>
            </div>
            <div className="divide-y text-sm max-h-64 overflow-y-auto" style={{ '--tw-divide-opacity': 1 }}>
              {activityLogs.slice(0, 5).map((n) => (
                <div key={n.id} className="px-4 py-3 hover:bg-slate-50 cursor-pointer">
                  <p style={{ color: T.text }} className="font-semibold text-sm">
                    {n.action}
                  </p>
                  <p style={{ color: T.textSec }} className="text-xs truncate mt-0.5">
                    {n.description}
                  </p>
                </div>
              ))}
              {activityLogs.length === 0 && (
                <div className="px-4 py-4 text-center text-sm" style={{ color: T.textSec }}>
                  No recent activity
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="relative" ref={userDropdownRef}>
        <button
          onClick={() => {
            setUserDropdownOpen(!userDropdownOpen);
            setNotificationOpen(false);
          }}
          style={{ background: T.card, border: `1px solid ${T.border}` }}
          className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-full hover:bg-slate-100 transition-all cursor-pointer"
        >
          <div
            style={{ background: '#1D4ED8' }}
            className="w-7 h-7 rounded-full text-white flex items-center justify-center font-bold text-xs"
          >
            <User className="w-4 h-4 text-white" />
          </div>
          <span style={{ color: T.text }} className="text-sm font-bold hidden sm:inline-block">
            Admin
          </span>
          <ChevronDown style={{ color: T.textSec }} className="w-4 h-4" />
        </button>
        {userDropdownOpen && (
          <div
            style={{ background: T.card, border: `1px solid ${T.border}` }}
            className="absolute right-0 mt-2 w-56 rounded-2xl shadow-xl py-2 z-50 text-sm animate-fadeIn"
          >
            <div style={{ borderBottom: `1px solid ${T.border}` }} className="px-4 py-2.5">
              <p style={{ color: T.text }} className="font-bold text-sm">
                Administrator
              </p>
              <p style={{ color: T.textSec }} className="text-xs truncate">
                k3transport@26.com
              </p>
            </div>
            <button
              onClick={() => {
                setUserDropdownOpen(false);
                navigateToTab('settings');
              }}
              style={{ color: T.textSec }}
              className="w-full px-4 py-2.5 text-left hover:bg-slate-100 flex items-center gap-2 cursor-pointer font-semibold"
            >
              <Settings className="w-4 h-4" /> Settings
            </button>
            <button
              onClick={onLogout}
              className="w-full px-4 py-2.5 text-left text-red-600 hover:bg-red-50 flex items-center gap-2 border-t cursor-pointer font-semibold"
              style={{ borderColor: T.border }}
            >
              <LogOut className="w-4 h-4" /> Logout Session
            </button>
          </div>
        )}
      </div>
    </div>
  </header>
);

export default AdminHeader;
