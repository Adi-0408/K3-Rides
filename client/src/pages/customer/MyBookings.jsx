import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../../services/api';
import InvoiceModal from '../../components/modals/InvoiceModal';
import PaymentModal from '../../components/modals/PaymentModal';
import {
  CalendarDays,
  Truck,
  Navigation,
  FileText,
  XCircle,
  CreditCard,
  Eye,
  RotateCcw,
  AlertCircle,
  Loader2,
  CheckCircle2,
  Clock,
  Radio,
  PlusCircle,
  Filter,
  Phone,
  Scale,
  Sparkles,
  Package
} from 'lucide-react';

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [partLoadBookings, setPartLoadBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('All');
  const [serviceType, setServiceType] = useState('all'); // 'all', 'full', 'part_load'
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [paymentBooking, setPaymentBooking] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const filterTabs = [
    'All',
    'Pending',
    'Confirmed',
    'In Transit',
    'Delivered',
    'Cancelled',
  ];

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      const [regularRes, partLoadRes] = await Promise.all([
        api.getBookings().catch(() => ({ success: false, bookings: [] })),
        api.getMyPartLoadBookings().catch(() => ({ success: false, bookings: [] })),
      ]);

      if (regularRes.success) {
        setBookings(regularRes.bookings || []);
      }
      if (partLoadRes.success) {
        setPartLoadBookings(partLoadRes.bookings || []);
      }
    } catch (err) {
      console.error('Error fetching user bookings:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();

    const handleUpdate = () => fetchBookings();
    window.addEventListener('focus', handleUpdate);
    window.addEventListener('storage', handleUpdate);
    window.addEventListener('k3_data_updated', handleUpdate);

    return () => {
      window.removeEventListener('focus', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
      window.removeEventListener('k3_data_updated', handleUpdate);
    };
  }, [fetchBookings]);

  const handleCancelBooking = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    setCancellingId(id);
    setMessage('');
    try {
      const res = await api.cancelBooking(id);
      if (res.success) {
        setMessage('Booking has been cancelled successfully.');
        fetchBookings();
      } else {
        alert(res.message || 'Could not cancel booking.');
      }
    } catch (err) {
      alert(err.message || 'Error processing cancellation.');
    } finally {
      setCancellingId(null);
    }
  };

  const handleCancelPartLoadBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this part load booking?')) return;
    setCancellingId(bookingId);
    setMessage('');
    try {
      const res = await api.cancelPartLoadBooking(bookingId);
      if (res.success) {
        setMessage('Part load booking has been cancelled successfully.');
        fetchBookings();
      } else {
        alert(res.message || 'Could not cancel part load booking.');
      }
    } catch (err) {
      alert(err.message || 'Error processing cancellation.');
    } finally {
      setCancellingId(null);
    }
  };

  const handleViewInvoice = async (bookingId) => {
    try {
      const res = await api.getInvoice(bookingId);
      if (res.success && res.invoice) {
        setSelectedInvoice(res.invoice);
      }
    } catch (err) {
      alert(err.message || 'Error generating invoice.');
    }
  };

  const isCancellable = (status) => {
    return ['Pending', 'Booking Confirmed', 'Truck Assigned', 'Accepted'].includes(status);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Delivered Successfully':
      case 'Delivered':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'In Transit':
      case 'Goods Picked Up':
      case 'Reached Destination':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Accepted':
        return 'bg-teal-100 text-teal-800 border-teal-200';
      case 'Cancelled':
      case 'Rejected':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-[#D60000] text-[#D60000] border-[#D60000]';
    }
  };

  // Combine and format for unified view
  const formattedRegular = bookings
    .filter((b) => {
      if (!activeTab || activeTab === 'All') return true;
      if (activeTab === 'In Transit') {
        return ['Goods Picked Up', 'In Transit', 'Reached Destination'].includes(b.bookingStatus);
      }
      if (activeTab === 'Confirmed') {
        return ['Booking Confirmed', 'Truck Assigned'].includes(b.bookingStatus);
      }
      if (activeTab === 'Delivered') {
        return b.bookingStatus === 'Delivered Successfully';
      }
      return b.bookingStatus === activeTab;
    })
    .map((b) => ({
      ...b,
      isPartLoad: false,
      originCity: b.pickupLocation,
      destCity: b.deliveryLocation,
      weightDisplay: `${b.totalWeight} kg`,
      fareAmount: b.totalPrice,
    }));

  const filteredPartLoad = partLoadBookings
    .filter((pb) => {
      if (activeTab === 'All') return true;
      if (activeTab === 'Pending') return pb.bookingStatus === 'Pending';
      if (activeTab === 'Confirmed') return pb.bookingStatus === 'Accepted';
      if (activeTab === 'In Transit') return pb.bookingStatus === 'In Transit';
      if (activeTab === 'Delivered') return pb.bookingStatus === 'Delivered';
      if (activeTab === 'Cancelled') return pb.bookingStatus === 'Cancelled' || pb.bookingStatus === 'Rejected';
      return true;
    })
    .map((pb) => ({
      ...pb,
      isPartLoad: true,
      pickupLocation: pb.pickupCity,
      deliveryLocation: pb.destinationCity,
      originCity: pb.pickupCity,
      destCity: pb.destinationCity,
      weightDisplay: `${pb.cargoWeight} Tons`,
      fareAmount: pb.totalFare,
    }));

  let combinedList = [];
  if (serviceType === 'all') {
    combinedList = [...formattedRegular, ...filteredPartLoad];
  } else if (serviceType === 'full') {
    combinedList = formattedRegular;
  } else {
    combinedList = filteredPartLoad;
  }

  // Sort by date newest first
  combinedList.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return (
    <div className="space-y-8 pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-darkNavy font-['Outfit']">
            My Bookings & Consignments
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Track active shipments, full truck charters, shared route part-loads, and invoices.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/#truck-routes"
            className="inline-flex items-center gap-1.5 bg-lightOrange text-secondary hover:bg-secondary hover:text-white text-xs font-bold px-3.5 py-2.5 rounded-xl border border-secondary/30 transition-all"
          >
            <Truck className="w-4 h-4" />
            <span>Truck Routes</span>
          </Link>
          <Link
            to="/#for-customers"
            className="inline-flex items-center gap-1.5 bg-secondary hover:bg-secondary-hover text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Find Verified Trucks</span>
          </Link>
        </div>
      </div>

      {message && (
        <div className="p-4 bg-emerald-50 text-emerald-800 text-xs rounded-2xl flex items-center gap-2 border border-emerald-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {/* Shipment Type Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-white rounded-2xl border border-softBlue">
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider px-2">
            Service:
          </span>
          <button
            onClick={() => setServiceType('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              serviceType === 'all'
                ? 'bg-[#D60000] hover:bg-[#B80000] active:bg-[#990000] text-white shadow-sm'
                : 'text-slate-600 hover:bg-lightBlue'
            }`}
          >
            All Shipments ({formattedRegular.length + filteredPartLoad.length})
          </button>
          <button
            onClick={() => setServiceType('full')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              serviceType === 'full'
                ? 'bg-[#D60000] hover:bg-[#B80000] active:bg-[#990000] text-white shadow-sm'
                : 'text-slate-600 hover:bg-lightBlue'
            }`}
          >
            Full Truck Loads ({formattedRegular.length})
          </button>
          <button
            onClick={() => setServiceType('part_load')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              serviceType === 'part_load'
                ? 'bg-secondary text-white shadow-sm'
                : 'text-secondary hover:bg-lightOrange'
            }`}
          >
            Part Load / Shared Route ({filteredPartLoad.length})
          </button>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {filterTabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                activeTab === tab
                  ? 'bg-secondary text-white shadow-sm'
                  : 'bg-lightBlue/40 text-darkNavy border border-softBlue hover:bg-lightBlue'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Table & Cards Layout */}
      <div className="bg-white rounded-3xl border border-softBlue shadow-soft overflow-hidden">
        {loading ? (
          <div className="p-16 flex flex-col items-center justify-center space-y-3">
            <Loader2 className="w-8 h-8 text-secondary animate-spin" />
            <p className="text-xs text-slate-400 font-bold">Loading your consignments...</p>
          </div>
        ) : combinedList.length === 0 ? (
          <div className="p-16 text-center space-y-3">
            <Truck className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-base font-bold text-darkNavy">No Bookings Found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              You do not have any transport shipments in this category.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <Link
                to="/#truck-routes"
                className="inline-flex items-center gap-1.5 bg-lightOrange text-secondary border border-secondary/30 text-xs font-bold px-4 py-2 rounded-xl"
              >
                Browse Truck Routes
              </Link>
              <Link
                to="/#for-customers"
                className="inline-flex items-center gap-1.5 bg-secondary text-white text-xs font-bold px-4 py-2 rounded-xl"
              >
                Find Verified Trucks
              </Link>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-lightBlue text-darkNavy uppercase text-[10px] font-bold tracking-wider">
                <tr>
                  <th className="py-3.5 px-5">Booking ID & Date</th>
                  <th className="py-3.5 px-5">Service & Weight</th>
                  <th className="py-3.5 px-5">Origin → Destination</th>
                  <th className="py-3.5 px-5">Truck & Driver</th>
                  <th className="py-3.5 px-5">Total Fare</th>
                  <th className="py-3.5 px-5">Booking Status</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-softBlue/60 font-medium">
                {combinedList.map((booking) => (
                  <tr key={booking._id} className="hover:bg-lightBlue/30 transition-colors">
                    <td className="py-4 px-5">
                      <span className="font-mono font-bold text-primary block">{booking.bookingId}</span>
                      <span className="text-[10px] text-slate-400">
                        {new Date(booking.createdAt).toLocaleDateString([], {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                    </td>

                    <td className="py-4 px-5">
                      {booking.isPartLoad ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-lightOrange text-secondary border border-secondary/30">
                          <Package className="w-3 h-3" />
                          Part Load ({booking.weightDisplay})
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-lightBlue/60 text-darkNavy border border-softBlue">
                          Full Truck ({booking.weightDisplay})
                        </span>
                      )}
                      <p className="text-[10px] text-slate-400 truncate max-w-[160px] mt-0.5">
                        {booking.goodsType}
                      </p>
                    </td>

                    <td className="py-4 px-5">
                      <p className="font-bold text-darkNavy">
                        {booking.originCity} → {booking.destCity}
                      </p>
                      <p className="text-[10px] text-slate-400 truncate max-w-[180px]">
                        {booking.pickupAddress || booking.pickupLocation}
                      </p>
                    </td>

                    <td className="py-4 px-5">
                      <p className="font-semibold text-darkNavy">{booking.truckType}</p>
                      <p className="text-[10px] font-mono text-slate-400">
                        {booking.truckRegNo || booking.truckNumber} • {booking.driver?.name || booking.driverName || 'Verified Driver'}
                      </p>
                    </td>

                    <td className="py-4 px-5 font-bold text-darkNavy">
                      ₹{booking.fareAmount?.toLocaleString('en-IN')}
                    </td>

                    <td className="py-4 px-5">
                      <span
                        className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${getStatusBadge(
                          booking.bookingStatus
                        )}`}
                      >
                        {booking.bookingStatus}
                      </span>
                    </td>

                    <td className="py-4 px-5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* Part Load Tracking Shortcut */}
                        {booking.isPartLoad ? (
                          <>
                            <button
                              onClick={() => navigate(`/shared-routes?tab=my-bookings`)}
                              className="p-1.5 rounded-lg text-slate-600 hover:text-secondary hover:bg-orange-50 transition-colors"
                              title="Track Part Load Consignment"
                            >
                              <Navigation className="w-4 h-4" />
                            </button>

                            {booking.driverPhone && (
                              <a
                                href={`tel:${booking.driverPhone}`}
                                className="p-1.5 rounded-lg text-slate-600 hover:text-emerald-600 hover:bg-emerald-50 transition-colors"
                                title="Call Driver"
                              >
                                <Phone className="w-4 h-4" />
                              </a>
                            )}

                            {booking.bookingStatus === 'Pending' && (
                              <button
                                onClick={() => handleCancelPartLoadBooking(booking.bookingId)}
                                disabled={cancellingId === booking.bookingId}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                                title="Cancel Part Load Booking"
                              >
                                <XCircle className="w-4 h-4" />
                              </button>
                            )}
                          </>
                        ) : (
                          <>
                            {/* Regular Track */}
                            <button
                              onClick={() => navigate(`/track?id=${booking.bookingId}`)}
                              className="p-1.5 rounded-lg text-slate-600 hover:text-secondary hover:bg-orange-50 transition-colors"
                              title="Track Live Shipment"
                            >
                              <Navigation className="w-4 h-4" />
                            </button>

                            {/* Invoice */}
                            <button
                              onClick={() => handleViewInvoice(booking.bookingId)}
                              className="p-1.5 rounded-lg text-slate-600 hover:text-primary hover:bg-slate-100 transition-colors"
                              title="View Tax Invoice"
                            >
                              <FileText className="w-4 h-4" />
                            </button>

                            {/* Cancel */}
                            {isCancellable(booking.bookingStatus) && (
                              <button
                                onClick={() => handleCancelBooking(booking._id)}
                                disabled={cancellingId === booking._id}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                                title="Cancel Booking"
                              >
                                <XCircle className="w-4 h-4" />
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Invoices and Payments Modals */}
      {selectedInvoice && (
        <InvoiceModal invoice={selectedInvoice} onClose={() => setSelectedInvoice(null)} />
      )}

      {paymentBooking && (
        <PaymentModal
          booking={paymentBooking}
          onClose={() => setPaymentBooking(null)}
          onSuccess={() => {
            setPaymentBooking(null);
            fetchBookings();
          }}
        />
      )}
    </div>
  );
};

export default MyBookings;
