import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../../services/api';
import InvoiceModal from '../../components/modals/InvoiceModal';
import {
  History,
  Truck,
  CheckCircle2,
  FileText,
  RotateCcw,
  Calendar,
  CreditCard,
  Loader2,
  ArrowRight,
  Star,
  Package
} from 'lucide-react';

const BookingHistory = () => {
  const [completedBookings, setCompletedBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const [res, partLoadRes] = await Promise.all([
          api.getBookings('Delivered').catch(() => ({ success: false, bookings: [] })),
          api.getMyPartLoadBookings().catch(() => ({ success: false, bookings: [] })),
        ]);

        const regularDelivered = (res.success ? res.bookings || [] : []).map((b) => ({
          ...b,
          isPartLoad: false,
          originCity: b.pickupLocation,
          destCity: b.deliveryLocation,
          weightText: `${b.totalWeight} kg`,
          amount: b.totalPrice,
        }));

        const partLoadDelivered = (partLoadRes.success ? partLoadRes.bookings || [] : [])
          .filter((pb) => pb.bookingStatus === 'Delivered')
          .map((pb) => ({
            ...pb,
            isPartLoad: true,
            pickupLocation: pb.pickupCity,
            deliveryLocation: pb.destinationCity,
            originCity: pb.pickupCity,
            destCity: pb.destinationCity,
            weightText: `${pb.cargoWeight} Tons`,
            amount: pb.totalFare,
          }));

        const allHistory = [...regularDelivered, ...partLoadDelivered];
        allHistory.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setCompletedBookings(allHistory);
      } catch (err) {
        console.error('Error fetching booking history:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();

    const handleUpdate = () => fetchHistory();
    window.addEventListener('focus', handleUpdate);
    window.addEventListener('storage', handleUpdate);
    window.addEventListener('k3_data_updated', handleUpdate);

    return () => {
      window.removeEventListener('focus', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
      window.removeEventListener('k3_data_updated', handleUpdate);
    };
  }, []);

  const handleDownloadInvoice = async (bookingId) => {
    try {
      const res = await api.getInvoice(bookingId);
      if (res.success && res.invoice) {
        setSelectedInvoice(res.invoice);
      }
    } catch (err) {
      alert('Error loading invoice details.');
    }
  };

  const handleBookAgain = (booking) => {
    if (booking.isPartLoad) {
      navigate(`/shared-routes?pickup=${encodeURIComponent(booking.originCity)}&delivery=${encodeURIComponent(booking.destCity)}`);
    } else {
      navigate(
        `/book?truckType=${encodeURIComponent(booking.truckType)}&pickup=${encodeURIComponent(
          booking.pickupLocation
        )}&delivery=${encodeURIComponent(booking.deliveryLocation)}`
      );
    }
  };

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-darkNavy font-['Outfit']">
            Booking History & Completed Deliveries
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Review past verified deliveries, re-order frequent shipping corridors, and access historical tax invoices.
          </p>
        </div>

        <Link
          to="/#for-customers"
          className="inline-flex items-center gap-1.5 bg-secondary text-white text-xs font-bold px-4 py-2 rounded-xl self-start sm:self-auto"
        >
          <Truck className="w-4 h-4" />
          <span>Find Verified Trucks</span>
        </Link>
      </div>

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center space-y-3">
          <Loader2 className="w-8 h-8 text-secondary animate-spin" />
          <p className="text-xs font-bold text-slate-400">Loading completed history...</p>
        </div>
      ) : completedBookings.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-softBlue shadow-soft space-y-3">
          <History className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-darkNavy">No Completed Deliveries Yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Once your full truck or part load consignments are safely delivered and verified, they will automatically appear here with full invoice and re-booking access.
          </p>
          <div className="flex items-center justify-center gap-3 mt-2">
            <button
              onClick={() => navigate('/shared-routes')}
              className="bg-lightOrange text-secondary border border-secondary/30 text-xs font-bold px-4 py-2 rounded-xl"
            >
              Share Truck Route
            </button>
            <button
              onClick={() => navigate('/book')}
              className="bg-secondary text-white text-xs font-bold px-4 py-2 rounded-xl"
            >
              Schedule a Transport Trip
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {completedBookings.map((b) => (
            <div
              key={b._id}
              className="bg-white rounded-3xl p-6 border border-softBlue shadow-soft hover:shadow-premium hover:border-secondary transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-6"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono font-bold text-primary text-sm">{b.bookingId}</span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Delivered Successfully
                  </span>
                  {b.isPartLoad ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-secondary bg-lightOrange px-2.5 py-0.5 rounded-full border border-secondary/30">
                      <Package className="w-3 h-3" />
                      Part Load ({b.weightText})
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold text-darkNavy bg-lightBlue/60 border border-softBlue px-2.5 py-0.5 rounded-full">
                      Full Truck Load
                    </span>
                  )}
                  <span className="text-xs text-slate-400">
                    Delivered on {new Date(b.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-sm font-bold text-darkNavy">
                  <span>{b.originCity}</span>
                  <ArrowRight className="w-4 h-4 text-secondary" />
                  <span>{b.destCity}</span>
                  <span className="text-xs text-slate-400 font-normal">
                    ({b.truckType} • {b.truckRegNo || b.truckNumber})
                  </span>
                </div>

                <p className="text-xs text-slate-500">
                  Goods: <strong>{b.goodsType}</strong> • Driver:{' '}
                  <strong>{b.driver?.name || b.driverName || 'Verified Driver'}</strong> • Address:{' '}
                  {b.deliveryAddress || b.deliveryLocation}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 lg:self-center">
                <div className="text-left sm:text-right">
                  <p className="text-[10px] uppercase font-bold text-slate-400">Total Billed</p>
                  <p className="text-lg font-black text-darkNavy">
                    ₹{b.amount?.toLocaleString('en-IN')}
                  </p>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  {!b.isPartLoad && (
                    <button
                      onClick={() => handleDownloadInvoice(b.bookingId)}
                      className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-lightBlue/60 hover:bg-lightBlue text-darkNavy border border-softBlue text-xs font-bold rounded-xl transition-colors"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Invoice</span>
                    </button>
                  )}

                  <button
                    onClick={() => handleBookAgain(b)}
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-secondary hover:bg-secondary-hover text-white text-xs font-bold rounded-xl transition-colors shadow-sm"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Book Again</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedInvoice && (
        <InvoiceModal invoice={selectedInvoice} onClose={() => setSelectedInvoice(null)} />
      )}
    </div>
  );
};

export default BookingHistory;
