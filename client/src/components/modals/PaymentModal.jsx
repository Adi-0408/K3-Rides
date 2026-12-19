import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { api } from '../../services/api';
import { X, CreditCard, QrCode, Building, CheckCircle2, ShieldCheck, AlertCircle, Loader2 } from 'lucide-react';

const RAZORPAY_CHECKOUT_URL = 'https://checkout.razorpay.com/v1/checkout.js';

function loadRazorpayCheckoutScript() {
  if (typeof window !== 'undefined' && window.Razorpay) {
    return Promise.resolve(true);
  }
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${RAZORPAY_CHECKOUT_URL}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve(true), { once: true });
      existing.addEventListener('error', () => reject(new Error('Failed to load Razorpay Checkout SDK.')), { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = RAZORPAY_CHECKOUT_URL;
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => reject(new Error('Failed to load Razorpay Checkout SDK.'));
    document.body.appendChild(script);
  });
}

function openRazorpayCheckout({ keyId, amountPaise, currency = 'INR', orderId, booking, method }) {
  return new Promise((resolve, reject) => {
    const options = {
      key: keyId,
      amount: amountPaise,
      currency,
      name: 'K3 Transport Co.',
      description: `Booking #${booking.bookingId}`,
      prefill: {
        name: booking.customerName || '',
        contact: booking.mobileNumber || '',
        method: method === 'UPI' ? 'upi' : method === 'Card' ? 'card' : 'netbanking',
      },
      theme: {
        color: '#1D4ED8',
      },
      modal: {
        ondismiss: () => reject(new Error('Payment window closed before completion.')),
      },
      handler: (response) => resolve(response),
    };

    if (orderId) {
      options.order_id = orderId;
    }

    const rzp = new window.Razorpay(options);
    rzp.on('payment.failed', (resp) => {
      reject(new Error(resp?.error?.description || 'Razorpay payment failed.'));
    });
    rzp.open();
  });
}

const PaymentModal = ({ booking, onClose, onSuccess }) => {
  const [method, setMethod] = useState('UPI'); // UPI, Card, NetBanking
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [cardData, setCardData] = useState({ number: '4532 8901 2345 6789', exp: '08/28', cvv: '842', name: booking.customerName });
  const [upiId, setUpiId] = useState(`${booking.customerName.toLowerCase().replace(/\s+/g, '')}@okaxis`);
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');

  const handlePay = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const preferredMethodLabel =
      method === 'UPI'
        ? `UPI (${upiId})`
        : method === 'Card'
        ? `Card ending in ${cardData.number.slice(-4)}`
        : `NetBanking (${selectedBank})`;

    try {
      await loadRazorpayCheckoutScript();
      const rzpConfig = await api.getRazorpayKeyId();
      if (!rzpConfig?.keyId) {
        throw new Error('Razorpay Key ID is not configured in Admin Settings.');
      }

      if (rzpConfig.hasBackendOrderSupport) {
        const order = await api.createRazorpayOrder({
          bookingId: booking._id || booking.bookingId,
          bookingCollection: 'bookings',
        });

        const checkoutResult = await openRazorpayCheckout({
          keyId: order.keyId,
          amountPaise: order.amount,
          currency: order.currency || 'INR',
          orderId: order.orderId,
          booking,
          method,
        });

        const verifyRes = await api.verifyRazorpayPayment({
          razorpay_order_id: checkoutResult.razorpay_order_id,
          razorpay_payment_id: checkoutResult.razorpay_payment_id,
          razorpay_signature: checkoutResult.razorpay_signature,
          paymentMethod: preferredMethodLabel,
        });

        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });

        const updatedBooking = {
          ...booking,
          paymentStatus: 'Paid',
          paymentDetails: {
            transactionId: verifyRes.transactionId,
            orderId: verifyRes.orderId,
            method: verifyRes.method || preferredMethodLabel,
            paidAt: new Date().toISOString(),
          },
        };

        if (onSuccess) onSuccess(updatedBooking);
      } else {
        const amountInr = Number(booking.totalPrice || 0);
        const amountPaise = Math.round(amountInr * 100);
        if (!Number.isFinite(amountPaise) || amountPaise <= 0) {
          throw new Error('Booking amount must be greater than zero.');
        }

        const checkoutResult = await openRazorpayCheckout({
          keyId: rzpConfig.keyId,
          amountPaise,
          currency: 'INR',
          booking,
          method,
        });

        const payRes = await api.processPayment({
          bookingId: booking._id || booking.bookingId,
          paymentMethod: preferredMethodLabel,
          paymentGateway: 'Razorpay',
          transactionId: checkoutResult?.razorpay_payment_id,
        });

        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });

        if (onSuccess) onSuccess(payRes.booking);
      }
    } catch (err) {
      setError(err.message || 'Transaction could not be completed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto animate-in fade-in duration-150"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden border border-softBlue"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#CFE8FF] text-[#0D1E38] border-b border-[#B8DCFF] p-6 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-[#9A5B08] bg-[#FEE2E2] px-2.5 py-0.5 rounded-full border border-[#D60000]/30">
              Secure Transport Checkout
            </span>
            <h3 className="text-lg font-bold font-['Outfit'] mt-1 text-[#0D1E38]">Pay for Booking #{booking.bookingId}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-[#0D1E38] hover:bg-white/50 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          {/* Price Summary Banner */}
          <div className="flex items-center justify-between p-4 bg-lightOrange rounded-2xl border border-secondary/35">
            <div>
              <p className="text-xs text-slate-600 font-medium">Total Amount Due</p>
              <p className="text-2xl font-black text-primary font-['Outfit']">
                ₹{booking.totalPrice?.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="text-right">
              <span className="text-[11px] font-bold text-secondary bg-white px-3 py-1 rounded-full border border-secondary/30 shadow-sm">
                {booking.truckType}
              </span>
              <p className="text-[10px] text-slate-500 mt-1">{booking.pickupLocation} → {booking.deliveryLocation}</p>
            </div>
          </div>

          {error && (
            <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl flex items-center gap-2 border border-red-200">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Payment Method Tabs */}
          <div>
            <label className="block text-xs font-bold text-darkNavy mb-2">Select Payment Method</label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setMethod('UPI')}
                className={`flex flex-col items-center justify-center p-3 rounded-xl border text-xs font-bold transition-all ${
                  method === 'UPI'
                    ? 'border-secondary bg-lightOrange text-secondary shadow-sm'
                    : 'border-softBlue text-slate-600 hover:bg-lightBlue/30'
                }`}
              >
                <QrCode className="w-5 h-5 mb-1 text-secondary" />
                UPI / QR
              </button>

              <button
                type="button"
                onClick={() => setMethod('Card')}
                className={`flex flex-col items-center justify-center p-3 rounded-xl border text-xs font-bold transition-all ${
                  method === 'Card'
                    ? 'border-secondary bg-lightOrange text-secondary shadow-sm'
                    : 'border-softBlue text-slate-600 hover:bg-lightBlue/30'
                }`}
              >
                <CreditCard className="w-5 h-5 mb-1 text-secondary" />
                Cards
              </button>

              <button
                type="button"
                onClick={() => setMethod('NetBanking')}
                className={`flex flex-col items-center justify-center p-3 rounded-xl border text-xs font-bold transition-all ${
                  method === 'NetBanking'
                    ? 'border-secondary bg-lightOrange text-secondary shadow-sm'
                    : 'border-softBlue text-slate-600 hover:bg-lightBlue/30'
                }`}
              >
                <Building className="w-5 h-5 mb-1 text-secondary" />
                Net Banking
              </button>
            </div>
          </div>

          {/* Method Form Area */}
          <form onSubmit={handlePay} className="space-y-4">
            {method === 'UPI' && (
              <div className="space-y-3 bg-lightBlue/30 p-4 rounded-2xl border border-softBlue">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Enter UPI VPA ID</label>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    required
                    placeholder="username@okhdfcbank"
                    className="w-full text-xs font-medium px-3.5 py-2.5 rounded-xl border border-softBlue bg-white focus:outline-none focus:ring-2 focus:ring-secondary/40 focus:border-secondary"
                  />
                </div>
                <p className="text-[11px] text-slate-500">
                  ⚡ Instant verification via PhonePe, Google Pay, Paytm, or BHIM.
                </p>
              </div>
            )}

            {method === 'Card' && (
              <div className="space-y-3 bg-lightBlue/30 p-4 rounded-2xl border border-softBlue">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Card Number</label>
                  <input
                    type="text"
                    value={cardData.number}
                    onChange={(e) => setCardData({ ...cardData, number: e.target.value })}
                    required
                    className="w-full text-xs font-medium px-3.5 py-2.5 rounded-xl border border-softBlue bg-white focus:outline-none focus:ring-2 focus:ring-secondary/40 focus:border-secondary"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Expiry (MM/YY)</label>
                    <input
                      type="text"
                      value={cardData.exp}
                      onChange={(e) => setCardData({ ...cardData, exp: e.target.value })}
                      required
                      className="w-full text-xs font-medium px-3.5 py-2.5 rounded-xl border border-softBlue bg-white focus:outline-none focus:ring-2 focus:ring-secondary/40 focus:border-secondary"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">CVV</label>
                    <input
                      type="password"
                      maxLength={4}
                      value={cardData.cvv}
                      onChange={(e) => setCardData({ ...cardData, cvv: e.target.value })}
                      required
                      className="w-full text-xs font-medium px-3.5 py-2.5 rounded-xl border border-softBlue bg-white focus:outline-none focus:ring-2 focus:ring-secondary/40 focus:border-secondary"
                    />
                  </div>
                </div>
              </div>
            )}

            {method === 'NetBanking' && (
              <div className="space-y-3 bg-lightBlue/30 p-4 rounded-2xl border border-softBlue">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Select Bank</label>
                <select
                  value={selectedBank}
                  onChange={(e) => setSelectedBank(e.target.value)}
                  className="w-full text-xs font-medium px-3.5 py-2.5 rounded-xl border border-softBlue bg-white focus:outline-none focus:ring-2 focus:ring-secondary/40 focus:border-secondary"
                >
                  <option value="HDFC Bank">HDFC Bank</option>
                  <option value="State Bank of India">State Bank of India (SBI)</option>
                  <option value="ICICI Bank">ICICI Bank</option>
                  <option value="Axis Bank">Axis Bank</option>
                  <option value="Kotak Mahindra Bank">Kotak Mahindra Bank</option>
                  <option value="Punjab National Bank">Punjab National Bank</option>
                </select>
                <p className="text-[11px] text-slate-500">
                  🔒 You will be securely redirected to your corporate or personal banking gateway.
                </p>
              </div>
            )}

            <div className="flex items-center gap-2 text-[11px] text-slate-500 pt-1">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>256-Bit SSL Encrypted & PCI-DSS Compliant Payment</span>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-secondary hover:bg-secondary-hover text-white text-sm font-bold py-3 rounded-xl shadow-md shadow-secondary/20 hover:shadow transition-all disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Processing Payment...</span>
                </>
              ) : (
                <span>Pay ₹{booking.totalPrice?.toLocaleString('en-IN')} & Confirm</span>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;
