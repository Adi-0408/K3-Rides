import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  Star,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  Truck,
  User,
  Send,
  Loader2,
  Award
} from 'lucide-react';

const ReviewsPage = () => {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [deliveredBookings, setDeliveredBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Review Form State
  const [selectedBookingId, setSelectedBookingId] = useState('');
  const [serviceRating, setServiceRating] = useState(5);
  const [driverRating, setDriverRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [reviewsRes, bookingsRes] = await Promise.all([
        api.getReviews(),
        user ? api.getBookings('Delivered') : Promise.resolve({ success: true, bookings: [] }),
      ]);

      if (reviewsRes.success) setReviews(reviewsRes.reviews || []);
      if (bookingsRes.success) {
        const eligible = (bookingsRes.bookings || []).filter((b) => !b.hasReviewed);
        setDeliveredBookings(eligible);
        if (eligible.length > 0 && !selectedBookingId) {
          setSelectedBookingId(eligible[0].bookingId);
        }
      }
    } catch (err) {
      console.warn('Error loading reviews:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');

    if (!selectedBookingId) {
      return setErrorMsg('Please select a completed booking to review.');
    }

    setSubmitting(true);
    try {
      const res = await api.submitReview({
        bookingId: selectedBookingId,
        serviceRating,
        driverRating,
        comment,
      });

      if (res.success) {
        setSuccessMsg('Thank you! Your feedback has been verified and posted.');
        setComment('');
        loadData();
      } else {
        setErrorMsg(res.message || 'Error submitting review');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Review submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-10 pb-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header Banner */}
      <div className="bg-primary text-white rounded-3xl p-6 sm:p-10 relative overflow-hidden shadow-soft">
        <div className="relative z-10 max-w-2xl space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-secondary bg-secondary/20 px-3 py-1 rounded-full border border-secondary/30">
            Shipper Trust & Accountability
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold font-['Outfit'] mt-2">
            Ratings & Customer Feedback
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            Read verified shipper experiences and submit your feedback for completed freight deliveries.
          </p>
        </div>
      </div>

      {/* Submit Feedback Box (Active if user has completed deliveries) */}
      {user && deliveredBookings.length > 0 ? (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-softBlue shadow-soft space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-softBlue/60">
            <div className="w-10 h-10 rounded-xl bg-lightOrange text-secondary flex items-center justify-center">
              <Star className="w-5 h-5 fill-secondary text-secondary" />
            </div>
            <div>
              <h3 className="text-base font-bold text-darkNavy font-['Outfit']">Rate Your Recent Delivery</h3>
              <p className="text-xs text-slate-500">Only verified delivered consignments can be reviewed</p>
            </div>
          </div>

          {successMsg && (
            <div className="p-3.5 bg-emerald-50 text-emerald-800 text-xs rounded-xl flex items-center gap-2 border border-emerald-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {errorMsg && (
            <div className="p-3.5 bg-red-50 text-red-700 text-xs rounded-xl flex items-center gap-2 border border-red-200">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmitReview} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-darkNavy mb-1">Select Completed Booking</label>
              <select
                value={selectedBookingId}
                onChange={(e) => setSelectedBookingId(e.target.value)}
                className="w-full text-xs font-semibold px-3.5 py-2.5 rounded-xl border border-softBlue bg-lightBlue/20 focus:outline-none focus:ring-2 focus:ring-secondary/40"
              >
                {deliveredBookings.map((b) => (
                  <option key={b._id} value={b.bookingId}>
                    #{b.bookingId} – {b.pickupLocation} to {b.deliveryLocation} ({b.truckType})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Service Rating */}
              <div className="p-4 bg-lightBlue/40 rounded-2xl border border-softBlue">
                <label className="block text-xs font-bold text-darkNavy mb-2">Rate Transport Service</label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setServiceRating(star)}
                      className="p-1 hover:scale-110 transition-transform"
                    >
                      <Star
                        className={`w-7 h-7 ${
                          star <= serviceRating
                            ? 'text-secondary fill-secondary'
                            : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-xs font-bold text-slate-600 ml-2">{serviceRating} / 5 Stars</span>
                </div>
              </div>

              {/* Driver Rating */}
              <div className="p-4 bg-lightBlue/40 rounded-2xl border border-softBlue">
                <label className="block text-xs font-bold text-darkNavy mb-2">Rate Logistics Captain / Driver</label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setDriverRating(star)}
                      className="p-1 hover:scale-110 transition-transform"
                    >
                      <Star
                        className={`w-7 h-7 ${
                          star <= driverRating
                            ? 'text-secondary fill-secondary'
                            : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-xs font-bold text-slate-600 ml-2">{driverRating} / 5 Stars</span>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-darkNavy mb-1">Your Detailed Review & Comments</label>
              <textarea
                rows={3}
                required
                placeholder="Share your experience regarding punctuality, vehicle condition, and driver professionalism..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="w-full text-xs font-medium px-3.5 py-2.5 rounded-xl border border-softBlue bg-lightBlue/20 focus:outline-none focus:ring-2 focus:ring-secondary/40"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-2 bg-secondary hover:bg-secondary-hover text-white text-xs font-bold px-6 py-3 rounded-xl shadow transition-all disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Submitting Review...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Submit Verified Review</span>
                </>
              )}
            </button>
          </form>
        </div>
      ) : null}

      {/* Verified Reviews Showcase */}
      <div className="space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-softBlue/60">
          <div>
            <h3 className="text-xl font-bold text-darkNavy font-['Outfit']">Verified Customer Reviews</h3>
            <p className="text-xs text-slate-500">Genuine feedback from commercial shippers across national routes</p>
          </div>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-lightOrange text-secondary border border-secondary/30">
            ★ 4.9 Average Service Rating
          </span>
        </div>

        {reviews.length === 0 ? (
          <p className="text-xs text-slate-400 py-8 text-center">No reviews submitted yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reviews.map((r) => (
              <div
                key={r._id}
                className="bg-white rounded-3xl p-6 border border-softBlue shadow-soft hover:border-secondary transition-all flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-1">
                      {[...Array(r.serviceRating || 5)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-secondary text-secondary" />
                      ))}
                    </div>
                    <span className="text-[10px] font-bold text-slate-400">
                      {new Date(r.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 leading-relaxed italic">
                    "{r.comment}"
                  </p>
                </div>

                <div className="pt-3 border-t border-softBlue/60 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={r.userAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=85'}
                      alt={r.userName}
                      className="w-10 h-10 rounded-full object-cover ring-2 ring-secondary/30"
                    />
                    <div>
                      <h4 className="text-xs font-bold text-darkNavy">{r.userName}</h4>
                      <p className="text-[10px] text-slate-400">{r.route || 'Verified Shipper'}</p>
                    </div>
                  </div>
                  {r.truckType && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-lightBlue/60 text-darkNavy border border-softBlue">
                      {r.truckType}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ReviewsPage;
