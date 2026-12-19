import React, { useState, useEffect, useCallback } from 'react';
import {
  Calendar,
  Search,
  Filter,
  Eye,
  Edit3,
  Trash2,
  CheckCircle2,
  Clock,
  Truck,
  MapPin,
  IndianRupee,
  Plus
} from 'lucide-react';
import { api } from '../../../services/api';

const defaultBookings = [
  {
    id: 'K3-2026-8812',
    customer: 'Aakash Verma',
    customerPhone: '9876512345',
    truckType: 'Tata Ace',
    truckModel: 'Tata Ace Gold Petrol / CNG',
    route: 'Mumbai → Pune',
    fromCity: 'Mumbai',
    toCity: 'Pune',
    date: '23 Nov 2026',
    time: '10:30 AM',
    fare: '₹4,020',
    totalPrice: 4020,
    status: 'In Transit',
    badgeClass: 'bg-blue-50 text-blue-600 border border-blue-200',
    paymentStatus: 'Paid (Online)'
  },
  {
    id: 'K3-2026-8815',
    customer: 'Aakash Verma',
    customerPhone: '9876512345',
    truckType: 'Mini Truck',
    truckModel: 'Ashok Leyland Dost Strong',
    route: 'Thane → Nashik',
    fromCity: 'Thane',
    toCity: 'Nashik',
    date: '23 Nov 2026',
    time: '02:15 PM',
    fare: '₹5,955',
    totalPrice: 5955,
    status: 'Booked',
    badgeClass: 'bg-red-50 text-[#D60000] border border-red-200',
    paymentStatus: 'Pending (Cash)'
  },
  {
    id: 'K3-2026-9921',
    customer: 'Parth',
    customerPhone: '9876543210',
    truckType: 'Medium Truck',
    truckModel: 'Tata 407 Gold SFC LCV',
    route: 'Pune → Mumbai',
    fromCity: 'Pune',
    toCity: 'Mumbai',
    date: '24 Nov 2026',
    time: '11:30 AM',
    fare: '₹7,166',
    totalPrice: 7166,
    status: 'In Transit',
    badgeClass: 'bg-blue-50 text-blue-600 border border-blue-200',
    paymentStatus: 'Paid (Online)'
  }
];

const ManageBookingsTab = () => {
  const [bookings, setBookings] = useState(defaultBookings);
  const [activeTab, setActiveTab] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [editBooking, setEditBooking] = useState(null);
  const [deleteConfirmBooking, setDeleteConfirmBooking] = useState(null);
  const [toastMsg, setToastMsg] = useState('');

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 4000);
  };

  const fetchBookings = useCallback(async () => {
    // 1. Read cached bookings from localStorage
    let localBookings = [];
    try {
      localBookings = JSON.parse(localStorage.getItem('k3_all_bookings') || '[]');
    } catch (e) {}

    // 2. Fetch from backend API
    let apiBookings = [];
    try {
      const res = await api.getAdminBookings();
      if (res && res.success && Array.isArray(res.bookings)) {
        apiBookings = res.bookings;
      }
    } catch (err) {
      console.warn('Admin bookings fetch notice:', err.message);
    }

    // 3. Merge: apiBookings > localBookings > defaultBookings
    const bookingMap = new Map();
    defaultBookings.forEach(b => bookingMap.set(b.id, b));

    localBookings.forEach(b => {
      if (b.id) {
        const existing = bookingMap.get(b.id) || {};
        bookingMap.set(b.id, { ...existing, ...b });
      }
    });

    apiBookings.forEach(b => {
      if (b.id) {
        bookingMap.set(b.id, b);
      }
    });

    setBookings(Array.from(bookingMap.values()));
  }, []);

  useEffect(() => {
    fetchBookings();
    const interval = setInterval(fetchBookings, 4000);

    const handleDataUpdate = () => fetchBookings();
    window.addEventListener('focus', handleDataUpdate);
    window.addEventListener('storage', handleDataUpdate);
    window.addEventListener('k3_data_updated', handleDataUpdate);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', handleDataUpdate);
      window.removeEventListener('storage', handleDataUpdate);
      window.removeEventListener('k3_data_updated', handleDataUpdate);
    };
  }, [fetchBookings]);

  const filteredBookings = bookings.filter((b) => {
    const matchesTab = activeTab === 'All' || b.status === activeTab;
    const matchesSearch =
      b.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.route.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.truckType.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    try {
      await api.updateAdminBooking(editBooking.id, editBooking);
    } catch (err) {
      console.warn('Booking update API notice:', err.message);
    }

    const badgeClass =
      editBooking.status === 'Delivered'
        ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
        : editBooking.status === 'In Transit'
        ? 'bg-blue-50 text-blue-600 border border-blue-200'
        : editBooking.status === 'Cancelled'
        ? 'bg-red-50 text-red-600 border border-red-200'
        : 'bg-red-50 text-[#D60000] border border-red-200';

    const updatedBooking = { ...editBooking, badgeClass };

    // Update in localStorage
    try {
      const existing = JSON.parse(localStorage.getItem('k3_all_bookings') || '[]');
      const updated = existing.map(b => b.id === editBooking.id ? { ...b, ...updatedBooking } : b);
      localStorage.setItem('k3_all_bookings', JSON.stringify(updated));
    } catch (e) {}

    setBookings((prev) =>
      prev.map((b) => (b.id === editBooking.id ? updatedBooking : b))
    );
    showToast(`Booking ${editBooking.id} updated successfully!`);
    setEditBooking(null);
    window.dispatchEvent(new CustomEvent('k3_data_updated'));
  };

  const handleDelete = async () => {
    if (deleteConfirmBooking) {
      try {
        await api.deleteAdminBooking(deleteConfirmBooking.id);
      } catch (err) {
        console.warn('Booking delete API notice:', err.message);
      }
      // Remove from localStorage
      try {
        const existing = JSON.parse(localStorage.getItem('k3_all_bookings') || '[]');
        const updated = existing.filter(b => b.id !== deleteConfirmBooking.id);
        localStorage.setItem('k3_all_bookings', JSON.stringify(updated));
      } catch (e) {}

      setBookings((prev) => prev.filter((b) => b.id !== deleteConfirmBooking.id));
      showToast(`Booking ${deleteConfirmBooking.id} deleted permanently.`);
      setDeleteConfirmBooking(null);
      window.dispatchEvent(new CustomEvent('k3_data_updated'));
    }
  };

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

      {/* KPI Stats Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs">
          <span className="text-[11px] font-semibold text-slate-400 block">Total Freight Bookings</span>
          <span className="text-2xl font-black text-[#0c182c] font-['Outfit']">{bookings.length} Orders</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs">
          <span className="text-[11px] font-semibold text-blue-600 block">Active In Transit</span>
          <span className="text-2xl font-black text-blue-700 font-['Outfit']">
            {bookings.filter((b) => b.status === 'In Transit').length} Trucks
          </span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs">
          <span className="text-[11px] font-semibold text-emerald-600 block">Successfully Delivered</span>
          <span className="text-2xl font-black text-emerald-700 font-['Outfit']">
            {bookings.filter((b) => b.status === 'Delivered').length} Completed
          </span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs">
          <span className="text-[11px] font-semibold text-[#D60000] block">Pending Dispatch</span>
          <span className="text-2xl font-black text-[#D60000] font-['Outfit']">
            {bookings.filter((b) => b.status === 'Booked').length} Booked
          </span>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Status Tabs */}
        <div className="flex flex-wrap items-center gap-1.5">
          {['All', 'In Transit', 'Delivered', 'Booked', 'Cancelled'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === tab
                  ? 'bg-[#0c182c] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search ID, customer, city..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#D60000]"
          />
        </div>
      </div>

      {/* Bookings Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
                <th className="py-3 px-4">Booking ID</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Truck Assigned</th>
                <th className="py-3 px-4">Route</th>
                <th className="py-3 px-4">Date & Time</th>
                <th className="py-3 px-4">Total Fare</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredBookings.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-slate-800">
                    {b.id}
                  </td>
                  <td className="py-3 px-4">
                    <span className="block font-bold text-slate-800">{b.customer}</span>
                    <span className="text-[10px] text-slate-400 font-mono">+91 {b.customerPhone}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="block font-semibold text-slate-700">{b.truckModel}</span>
                    <span className="text-[10px] text-slate-400 font-medium">{b.truckType}</span>
                  </td>
                  <td className="py-3 px-4 font-semibold text-slate-700">
                    {b.route}
                  </td>
                  <td className="py-3 px-4 text-slate-500">
                    <span className="block">{b.date}</span>
                    <span className="text-[10px] text-slate-400">{b.time}</span>
                  </td>
                  <td className="py-3 px-4 font-bold text-slate-900">
                    {b.fare}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wide ${b.badgeClass}`}>
                      {b.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      {/* View Action */}
                      <button
                        onClick={() => setSelectedBooking(b)}
                        className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      {/* Edit Action */}
                      <button
                        onClick={() => setEditBooking({ ...b })}
                        className="p-1.5 rounded-lg text-[#D60000] hover:bg-red-50 transition-colors cursor-pointer"
                        title="Edit Booking"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>

                      {/* Delete Action */}
                      <button
                        onClick={() => setDeleteConfirmBooking(b)}
                        className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                        title="Delete Booking"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredBookings.length === 0 && (
                <tr>
                  <td colSpan="8" className="py-8 text-center text-slate-400 text-xs">
                    No bookings found matching "{searchTerm}".
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ================= MODAL: VIEW BOOKING ================= */}
      {selectedBooking && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-fadeIn text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-[#0c182c] font-['Outfit']">
                Consignment {selectedBooking.id}
              </h3>
              <button
                onClick={() => setSelectedBooking(null)}
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold"
              >
                ✕
              </button>
            </div>

            <div className="py-4 space-y-3">
              <div className="flex items-center justify-between bg-slate-50 p-3 rounded-2xl border border-slate-100">
                <div>
                  <span className="text-[10px] text-slate-400 font-semibold block uppercase">Current Status</span>
                  <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${selectedBooking.badgeClass}`}>
                    {selectedBooking.status}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 font-semibold block uppercase">Total Tariff</span>
                  <span className="text-base font-black text-[#0c182c]">{selectedBooking.fare}</span>
                </div>
              </div>

              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-400">Customer:</span>
                  <span className="font-bold text-slate-800">{selectedBooking.customer}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Contact:</span>
                  <span className="font-mono text-slate-800">+91 {selectedBooking.customerPhone}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Truck Assigned:</span>
                  <span className="font-bold text-slate-800">{selectedBooking.truckModel}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Highway Route:</span>
                  <span className="font-bold text-slate-800">{selectedBooking.route}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Scheduled Time:</span>
                  <span className="text-slate-800">{selectedBooking.date} at {selectedBooking.time}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Payment Status:</span>
                  <span className="font-semibold text-emerald-700">{selectedBooking.paymentStatus}</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setSelectedBooking(null)}
              className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl transition-all cursor-pointer"
            >
              Close Details
            </button>
          </div>
        </div>
      )}

      {/* ================= MODAL: EDIT BOOKING ================= */}
      {editBooking && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-fadeIn text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-[#0c182c] font-['Outfit'] flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-[#D60000]" /> Edit Booking {editBooking.id}
              </h3>
              <button
                onClick={() => setEditBooking(null)}
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3 pt-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Customer Name</label>
                <input
                  type="text"
                  required
                  value={editBooking.customer}
                  onChange={(e) => setEditBooking({ ...editBooking, customer: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Highway Route (e.g. Pune → Mumbai)</label>
                <input
                  type="text"
                  required
                  value={editBooking.route}
                  onChange={(e) => setEditBooking({ ...editBooking, route: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Status</label>
                  <select
                    value={editBooking.status}
                    onChange={(e) => setEditBooking({ ...editBooking, status: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                  >
                    <option value="Booked">Booked</option>
                    <option value="In Transit">In Transit</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Total Fare</label>
                  <input
                    type="text"
                    required
                    value={editBooking.fare}
                    onChange={(e) => setEditBooking({ ...editBooking, fare: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2 border-t border-slate-100">
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-[#D60000] text-white font-bold rounded-xl shadow-md hover:shadow-lg hover:shadow-red-950/20 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer"
                >
                  Save Booking
                </button>
                <button
                  type="button"
                  onClick={() => setEditBooking(null)}
                  className="px-5 py-2.5 bg-slate-100 text-slate-700 font-bold rounded-xl shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: DELETE CONFIRMATION ================= */}
      {deleteConfirmBooking && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 animate-fadeIn text-xs text-center">
            <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-3">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-[#0c182c] font-['Outfit']">
              Delete Booking Record?
            </h3>
            <p className="text-slate-500 mt-1.5 leading-relaxed">
              Are you sure you want to permanently delete <strong>{deleteConfirmBooking.id}</strong> ({deleteConfirmBooking.customer})?
            </p>
            <div className="flex gap-2.5 pt-4">
              <button
                onClick={handleDelete}
                className="flex-1 py-2.5 bg-[#D60000] text-white font-bold rounded-xl shadow-md hover:shadow-lg hover:shadow-red-950/20 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer"
              >
                Yes, Delete
              </button>
              <button
                onClick={() => setDeleteConfirmBooking(null)}
                className="flex-1 py-2.5 bg-slate-100 text-slate-700 font-bold rounded-xl shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageBookingsTab;
