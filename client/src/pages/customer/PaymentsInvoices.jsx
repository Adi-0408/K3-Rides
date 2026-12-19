import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import InvoiceModal from '../../components/modals/InvoiceModal';
import PaymentModal from '../../components/modals/PaymentModal';
import {
  CreditCard,
  FileText,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  ShieldCheck,
  Receipt,
  Download,
  AlertCircle,
  Loader2,
  Calendar
} from 'lucide-react';

const PaymentsInvoices = () => {
  const [payments, setPayments] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [activePaymentBooking, setActivePaymentBooking] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [paymentsRes, bookingsRes] = await Promise.all([
        api.getPaymentHistory(),
        api.getBookings(),
      ]);

      if (paymentsRes.success) setPayments(paymentsRes.payments || []);
      if (bookingsRes.success) setBookings(bookingsRes.bookings || []);
    } catch (err) {
      console.error('Error fetching payments & invoices:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDownloadInvoice = async (bookingId) => {
    try {
      const res = await api.getInvoice(bookingId);
      if (res.success && res.invoice) {
        setSelectedInvoice(res.invoice);
      }
    } catch (err) {
      alert('Could not retrieve invoice.');
    }
  };

  const pendingPayments = bookings.filter((b) => b.paymentStatus === 'Pending');

  return (
    <div className="space-y-8 pb-10">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-darkNavy font-['Outfit']">
          Payments & Invoices
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Review transaction receipts, clear pending freight payments, and download official GST tax invoices.
        </p>
      </div>

      {/* Pending Payments Alert Card if any */}
      {pendingPayments.length > 0 && (
        <div className="bg-lightOrange border border-secondary/35 rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <Clock className="w-5 h-5 text-secondary" />
            <h3 className="text-sm font-bold text-darkNavy font-['Outfit']">
              Action Required: {pendingPayments.length} Pending Booking Payment(s)
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {pendingPayments.map((pb) => (
              <div
                key={pb._id}
                className="bg-white p-4 rounded-2xl border border-softBlue flex items-center justify-between"
              >
                <div>
                  <span className="font-mono font-bold text-xs text-primary">#{pb.bookingId}</span>
                  <p className="text-xs font-semibold text-darkNavy mt-0.5">
                    {pb.pickupLocation} → {pb.deliveryLocation}
                  </p>
                  <p className="text-xs font-bold text-secondary mt-1">
                    ₹{pb.totalPrice?.toLocaleString('en-IN')}
                  </p>
                </div>
                <button
                  onClick={() => setActivePaymentBooking(pb)}
                  className="bg-secondary hover:bg-secondary-hover text-white text-xs font-bold px-4 py-2 rounded-xl shadow-sm transition-all flex items-center gap-1.5"
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Pay Now</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Payment History Table */}
      <div className="bg-white rounded-3xl border border-softBlue shadow-soft overflow-hidden">
        <div className="p-6 border-b border-softBlue/60 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-lightOrange text-secondary flex items-center justify-center">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-darkNavy font-['Outfit']">Transaction History</h3>
              <p className="text-xs text-slate-500">Verified payment settlements and gateway references</p>
            </div>
          </div>
          <span className="text-xs font-bold text-slate-400">
            {payments.length} Transactions Recorded
          </span>
        </div>

        {loading ? (
          <div className="p-16 flex flex-col items-center justify-center space-y-3">
            <Loader2 className="w-8 h-8 text-secondary animate-spin" />
            <p className="text-xs font-bold text-slate-400">Loading payment records...</p>
          </div>
        ) : payments.length === 0 ? (
          <div className="p-16 text-center space-y-3">
            <CreditCard className="w-12 h-12 text-slate-300 mx-auto" />
            <h4 className="text-base font-bold text-darkNavy">No Payment Records Found</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Transactions processed through the payment gateway will appear here with downloadable GST receipts.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-lightBlue text-darkNavy uppercase text-[10px] font-bold tracking-wider">
                <tr>
                  <th className="py-3.5 px-5">Transaction ID</th>
                  <th className="py-3.5 px-5">Booking ID</th>
                  <th className="py-3.5 px-5">Payment Method</th>
                  <th className="py-3.5 px-5">Date & Time</th>
                  <th className="py-3.5 px-5">Amount</th>
                  <th className="py-3.5 px-5">Status</th>
                  <th className="py-3.5 px-5 text-right">Invoice</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-softBlue/60 font-medium">
                {payments.map((p) => (
                  <tr key={p._id} className="hover:bg-lightBlue/30 transition-colors">
                    <td className="py-4 px-5 font-mono font-bold text-primary">
                      {p.transactionId}
                    </td>
                    <td className="py-4 px-5 font-mono text-darkNavy">
                      #{p.bookingNumber}
                    </td>
                    <td className="py-4 px-5 text-slate-600">
                      {p.paymentMethod}
                    </td>
                    <td className="py-4 px-5 text-slate-500">
                      {new Date(p.paidAt).toLocaleDateString([], {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                      , {new Date(p.paidAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="py-4 px-5 font-black text-darkNavy">
                      ₹{p.amount?.toLocaleString('en-IN')}
                    </td>
                    <td className="py-4 px-5">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3" /> {p.status}
                      </span>
                    </td>
                    <td className="py-4 px-5 text-right">
                      <button
                        onClick={() => handleDownloadInvoice(p.bookingNumber)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-secondary hover:underline"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>PDF</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Invoice Modal */}
      {selectedInvoice && (
        <InvoiceModal
          invoiceData={selectedInvoice}
          onClose={() => setSelectedInvoice(null)}
        />
      )}

      {/* Payment Gateway Modal */}
      {activePaymentBooking && (
        <PaymentModal
          booking={activePaymentBooking}
          onClose={() => setActivePaymentBooking(null)}
          onSuccess={() => {
            setActivePaymentBooking(null);
            loadData();
          }}
        />
      )}
    </div>
  );
};

export default PaymentsInvoices;
