import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../../context/NotificationContext';
import {
  Bell,
  CheckCircle,
  Truck,
  CreditCard,
  Radio,
  FileCheck,
  CheckCheck,
  ArrowRight
} from 'lucide-react';

const NotificationsPage = () => {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const navigate = useNavigate();

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'delivery':
        return <CheckCircle className="w-5 h-5 text-emerald-600" />;
      case 'transit':
        return <Radio className="w-5 h-5 text-blue-600" />;
      case 'payment':
        return <CreditCard className="w-5 h-5 text-secondary" />;
      case 'truck':
        return <Truck className="w-5 h-5 text-primary" />;
      default:
        return <FileCheck className="w-5 h-5 text-secondary" />;
    }
  };

  return (
    <div className="space-y-8 pb-10 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-darkNavy font-['Outfit']">
            Notifications & Alerts
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time milestones, dispatch alerts, payment confirmations, and tracking updates.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={markAllAsRead}
            className="flex items-center gap-1.5 text-xs font-bold text-secondary hover:underline bg-lightOrange border border-secondary/30 px-3.5 py-2 rounded-xl"
          >
            <CheckCheck className="w-4 h-4" />
            <span>Mark All as Read</span>
          </button>
        )}
      </div>

      <div className="bg-white rounded-3xl border border-softBlue shadow-soft divide-y divide-softBlue/60 overflow-hidden">
        {notifications.length === 0 ? (
          <div className="p-16 text-center space-y-3">
            <Bell className="w-12 h-12 text-slate-300 mx-auto" />
            <h4 className="text-base font-bold text-darkNavy">No Notifications Yet</h4>
            <p className="text-xs text-slate-500 max-w-xs mx-auto">
              You'll be notified immediately whenever your booked truck is dispatched, goods are loaded, or transit updates arrive.
            </p>
          </div>
        ) : (
          notifications.map((n) => (
            <div
              key={n._id}
              onClick={() => {
                if (!n.read) markAsRead(n._id);
                if (n.bookingId) navigate(`/track?id=${n.bookingId}`);
              }}
              className={`p-5 sm:p-6 flex items-start gap-4 transition-colors cursor-pointer hover:bg-lightBlue/30 ${
                !n.read ? 'bg-lightOrange/40' : ''
              }`}
            >
              <div className="p-2.5 rounded-2xl bg-lightBlue/60 shrink-0 mt-0.5">
                {getNotificationIcon(n.type)}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-bold text-darkNavy truncate">{n.title}</h4>
                  <span className="text-[11px] text-slate-400 whitespace-nowrap">
                    {new Date(n.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                    , {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{n.message}</p>
                {n.bookingId && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-secondary mt-2">
                    <span>Track Consignment #{n.bookingId}</span>
                    <ArrowRight className="w-3 h-3" />
                  </span>
                )}
              </div>

              {!n.read && (
                <span className="w-2.5 h-2.5 rounded-full bg-secondary shrink-0 mt-2"></span>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;
