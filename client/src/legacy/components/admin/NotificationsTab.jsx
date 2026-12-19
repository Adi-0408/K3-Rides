import React, { useState } from 'react';
import {
  Bell,
  Send,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Info,
  Clock,
  Users,
  Filter,
  Check
} from 'lucide-react';

const initialNotifications = [
  {
    id: 'NOTIF-01',
    title: 'New Booking #K3-2026-8812 Confirmed',
    description: 'Tata Ace Gold assigned to Mumbai-Pune corridor. Verified driver Ramesh Pawar scheduled for pickup at 10:30 AM.',
    type: 'Booking',
    target: 'All Customers',
    date: '23 Nov 2026, 10:32 AM',
    read: false,
    priority: 'Normal'
  },
  {
    id: 'NOTIF-02',
    title: 'Driver Check-in Complete: Ramesh Pawar',
    description: 'Pre-trip telematics inspection verified. Vehicle MH-12-TA-4491 passed safety checklist.',
    type: 'Dispatch',
    target: 'Dispatchers Only',
    date: '23 Nov 2026, 08:15 AM',
    read: false,
    priority: 'Normal'
  },
  {
    id: 'NOTIF-03',
    title: 'Payment Received: ₹4,020',
    description: 'Digital online settlement confirmed for consignment #K3-2026-8812. Invoice generated automatically.',
    type: 'Billing',
    target: 'All Customers',
    date: '23 Nov 2026, 06:40 PM',
    read: false,
    priority: 'Normal'
  },
  {
    id: 'NOTIF-04',
    title: 'Highway Weather Advisory: Mumbai-Pune Expressway',
    description: 'Monsoon ghat fog reported between Lonavala and Khandala. Advise drivers to maintain safe stopping distances.',
    type: 'Advisory',
    target: 'Verified Drivers',
    date: '23 Sep 2025, 05:00 AM',
    read: true,
    priority: 'High'
  },
  {
    id: 'NOTIF-05',
    title: 'Scheduled System Maintenance Notice',
    description: 'Server telematics database backup scheduled for Sunday at 02:00 AM IST. GPS tracking will remain live.',
    type: 'System',
    target: 'All Users',
    date: '22 Sep 2025, 11:00 PM',
    read: true,
    priority: 'Low'
  }
];

const NotificationsTab = ({ onUnreadChange }) => {
  const [notifications, setNotifications] = useState(initialNotifications);
  const [toastMsg, setToastMsg] = useState('');
  const [composeOpen, setComposeOpen] = useState(false);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 4000);
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    if (onUnreadChange) onUnreadChange(0);
    showToast('All notifications marked as read.');
  };

  const handleDelete = (id) => {
    setNotifications((prev) => {
      const updated = prev.filter((n) => n.id !== id);
      const unreadCount = updated.filter((n) => !n.read).length;
      if (onUnreadChange) onUnreadChange(unreadCount);
      return updated;
    });
    showToast('Notification deleted from broadcast logs.');
  };

  const handleCompose = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const newNotif = {
      id: `NOTIF-${String(notifications.length + 1).padStart(2, '0')}`,
      title: fd.get('title'),
      description: fd.get('description'),
      type: fd.get('type') || 'Dispatch',
      target: fd.get('target') || 'All Users',
      date: 'Just now',
      read: false,
      priority: fd.get('priority') || 'Normal'
    };
    setNotifications((prev) => [newNotif, ...prev]);
    showToast(`Broadcast "${newNotif.title}" sent successfully!`);
    setComposeOpen(false);
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-6">
      {/* Toast Alert */}
      {toastMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center justify-between shadow-sm animate-fadeIn">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" /> {toastMsg}
          </span>
          <button onClick={() => setToastMsg('')} className="text-emerald-700 hover:text-emerald-900 font-bold">✕</button>
        </div>
      )}

      {/* Header & Controls */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#D60000]/10 text-[#D60000] flex items-center justify-center font-bold">
              <Bell className="w-4 h-4" />
            </div>
            <h2 className="text-lg font-bold text-[#0c182c] font-['Outfit']">
              Dispatch & System Notifications
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Broadcast emergency highway alerts, route changes, tariff announcements, and system alerts to drivers & customers.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllRead}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Mark All as Read</span>
            </button>
          )}

          <button
            onClick={() => setComposeOpen(true)}
            className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#D60000] shadow-md hover:shadow-lg hover:shadow-red-950/20 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 flex items-center gap-2 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Compose Broadcast</span>
          </button>
        </div>
      </div>

      {/* Notifications List */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs divide-y divide-slate-100 overflow-hidden">
        {notifications.map((n) => (
          <div
            key={n.id}
            className={`p-4 sm:p-5 flex items-start justify-between gap-4 transition-colors hover:bg-slate-50/70 ${
              !n.read ? 'bg-red-50/40' : ''
            }`}
          >
            <div className="flex items-start gap-3.5">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                  n.priority === 'High'
                    ? 'bg-red-50 text-red-600'
                    : n.type === 'Booking'
                    ? 'bg-blue-50 text-blue-600'
                    : 'bg-red-50 text-[#D60000]'
                }`}
              >
                <Bell className="w-4 h-4" />
              </div>

              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="text-xs sm:text-sm font-bold text-[#0c182c]">
                    {n.title}
                  </h4>
                  {!n.read && (
                    <span className="w-2 h-2 rounded-full bg-[#D60000] shrink-0" />
                  )}
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-600">
                    {n.target}
                  </span>
                  {n.priority === 'High' && (
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-red-100 text-red-700">
                      High Priority
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {n.description}
                </p>

                <div className="flex items-center gap-3 text-[11px] text-slate-400 mt-2 font-medium">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {n.date}
                  </span>
                  <span>•</span>
                  <span>Category: {n.type}</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => handleDelete(n.id)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer shrink-0"
              title="Delete Notification"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      {/* ================= MODAL: COMPOSE NOTIFICATION ================= */}
      {composeOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-fadeIn text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-[#0c182c] font-['Outfit'] flex items-center gap-2">
                <Send className="w-4 h-4 text-[#D60000]" /> Broadcast Live Notification
              </h3>
              <button
                onClick={() => setComposeOpen(false)}
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCompose} className="space-y-3 pt-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Notification Title</label>
                <input
                  type="text"
                  name="title"
                  required
                  placeholder="e.g. Traffic Alert: Expressway Toll Gate Slowdown"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-[#D60000] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Target Audience</label>
                  <select
                    name="target"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                  >
                    <option value="All Users">All Users (Fleet & Clients)</option>
                    <option value="Verified Drivers">Verified Drivers Only</option>
                    <option value="All Customers">Customers Only</option>
                    <option value="Dispatchers Only">Dispatchers Only</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Priority Level</label>
                  <select
                    name="priority"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                  >
                    <option value="Normal">Normal</option>
                    <option value="High">High (Red Alert)</option>
                    <option value="Low">Low Info</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Message Body</label>
                <textarea
                  name="description"
                  rows="3"
                  required
                  placeholder="Enter full announcement details..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-[#D60000] focus:outline-none resize-none"
                />
              </div>

              <div className="flex gap-2 pt-2 border-t border-slate-100">
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-[#D60000] text-white font-bold rounded-xl shadow-md hover:shadow-lg hover:shadow-red-950/20 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer"
                >
                  Send Broadcast
                </button>
                <button
                  type="button"
                  onClick={() => setComposeOpen(false)}
                  className="px-5 py-2.5 bg-slate-100 text-slate-700 font-bold rounded-xl shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationsTab;
