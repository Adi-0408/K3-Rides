import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import {
  LayoutDashboard,
  Truck,
  PlusCircle,
  Navigation,
  CalendarDays,
  History,
  Receipt,
  Bell,
  UserCircle2,
  ShieldCheck,
  ChevronRight,
  Compass,
  LogOut
} from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Connected to latest updated User Panel pages and personal shipment dashboard
  const menuSections = [
    {
      title: 'TRANSPORT OPERATIONS',
      items: [
        { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
        { name: 'Find Verified Trucks', path: '/#for-customers', icon: Truck, badge: 'Live' },
        { name: 'Truck Routes', path: '/#truck-routes', icon: Navigation },
        { name: 'How It Works', path: '/#how-it-works', icon: Compass },
        { name: 'Put Truck to Work', path: '/#for-drivers', icon: PlusCircle },
      ],
    },
    {
      title: 'MY SHIPMENTS',
      items: [
        { name: 'My Bookings', path: '/my-bookings', icon: CalendarDays },
        { name: 'Booking History', path: '/history', icon: History },
        { name: 'Payments & Invoices', path: '/payments', icon: Receipt },
      ],
    },
    {
      title: 'ACCOUNT & ASSISTANCE',
      items: [
        { name: 'Notifications', path: '/notifications', icon: Bell, count: unreadCount },
        { name: 'My Profile', path: '/profile', icon: UserCircle2 },
        { name: 'Trust & Verification', path: '/#trust-verification', icon: ShieldCheck },
      ],
    },
  ];

  const handleItemClick = (e, item) => {
    if (item.path.startsWith('/#')) {
      const hashId = item.path.substring(2);
      if (location.pathname === '/') {
        e.preventDefault();
        const element = document.getElementById(hashId);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      } else {
        // Navigate to home with hash
        navigate(`/${item.path.substring(1)}`);
      }
    } else if (item.path.startsWith('/')) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  };

  const isItemActive = (path) => {
    if (path === '/dashboard') return location.pathname === '/dashboard';
    if (path.startsWith('/#')) {
      return location.pathname === '/' && location.hash === path.substring(1);
    }
    return location.pathname === path;
  };

  return (
    <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-softBlue h-[calc(100vh-5rem)] sticky top-20 select-none">
      {/* User Quick Info */}
      <div className="p-4 mx-3 my-3 bg-gradient-to-r from-lightBlue to-lightOrange/60 rounded-2xl border border-softBlue flex items-center gap-3">
        <div className="relative shrink-0">
          {user?.avatar && !user.avatar.includes('images.unsplash.com') ? (
            <img
              src={user.avatar}
              alt={user.name}
              className="w-11 h-11 rounded-full object-cover ring-2 ring-secondary/40 shadow-sm"
            />
          ) : (
            <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-softBlue to-lightBlue text-secondary font-black text-base flex items-center justify-center ring-2 ring-secondary/40 shadow-sm uppercase font-['Outfit'] select-none">
              {(user?.name || 'Customer').trim().charAt(0).toUpperCase()}
            </div>
          )}
          <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full"></span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-bold text-darkNavy truncate">{user?.name || 'Customer'}</p>
          <div className="flex items-center gap-1 text-[11px] text-slate-500 font-medium">
            <ShieldCheck className="w-3.5 h-3.5 text-secondary" />
            <span>Verified Customer</span>
          </div>
        </div>
      </div>

      {/* Nav Menu Items */}
      <div className="flex-1 overflow-y-auto px-3 py-1 space-y-5">
        {menuSections.map((sec, idx) => (
          <div key={idx} className="space-y-1">
            <p className="px-3 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              {sec.title}
            </p>
            {sec.items.map((item) => {
              const Icon = item.icon;
              const active = isItemActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={(e) => handleItemClick(e, item)}
                  className={`group flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    active
                      ? 'bg-secondary text-white shadow-sm'
                      : 'text-darkNavy hover:bg-lightBlue hover:text-secondary'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon
                      className={`w-4 h-4 transition-colors ${
                        active ? 'text-white' : 'text-slate-400 group-hover:text-secondary'
                      }`}
                    />
                    <span>{item.name}</span>
                  </div>

                  {item.badge && (
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        active
                          ? 'bg-white text-secondary'
                          : 'bg-lightOrange text-secondary border border-softBlue/60'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}

                  {item.count > 0 && (
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                        active
                          ? 'bg-white text-secondary'
                          : 'bg-secondary text-white'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}

                  {!item.badge && !item.count && (
                    <ChevronRight
                      className={`w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity ${
                        active ? 'text-white/80' : 'text-slate-400 group-hover:text-secondary'
                      }`}
                    />
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </div>

      {/* Footer / Logout */}
      <div className="p-3 border-t border-softBlue">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50 transition-colors"
        >
          <LogOut className="w-4 h-4 text-red-500" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
