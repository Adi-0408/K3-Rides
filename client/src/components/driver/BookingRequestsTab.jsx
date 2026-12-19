import React from 'react';
import {
  RefreshCw,
  Bell,
  Truck,
  Package,
  Phone,
  MapPin,
  Flag,
  XCircle,
  Loader2,
  CheckCircle,
} from 'lucide-react';

const BookingRequestsTab = ({
  bookingRequests,
  loadingRoutes,
  actionInProgress,
  onRefresh,
  onBookingAction,
  onGoToPost,
}) => (
  <div className="space-y-5 animate-in fade-in duration-200">
    <div className="bg-white rounded-3xl p-6 border border-[#E2EAF2] shadow-xs flex items-center justify-between">
      <div>
        <h2 className="text-2xl font-black text-[#0E284D] font-['Outfit']">
          Incoming Booking Requests
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
          Review part-load booking requests submitted by customers for your trucks
        </p>
      </div>
      <button
        type="button"
        onClick={onRefresh}
        className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 flex items-center gap-2 text-xs font-bold cursor-pointer"
      >
        <RefreshCw className={`w-4 h-4 ${loadingRoutes ? 'animate-spin' : ''}`} />
        <span className="hidden sm:inline">Refresh</span>
      </button>
    </div>

    {bookingRequests.length === 0 ? (
      <div className="bg-white rounded-3xl p-12 text-center border border-[#E2EAF2] shadow-xs space-y-3">
        <div className="w-16 h-16 rounded-full bg-[#EBF4FE] text-[#1D4ED8] flex items-center justify-center mx-auto">
          <Bell className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-bold text-[#0E284D]">No Booking Requests Yet</h3>
        <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
          When customers view your available truck space and send booking requests, they will appear here with instant Accept / Reject controls.
        </p>
        <button
          type="button"
          onClick={onGoToPost}
          className="mt-2 px-6 py-2.5 rounded-xl bg-[#D60000] hover:bg-[#E68A0B] text-white text-xs font-bold inline-flex items-center gap-2 shadow-xs"
        >
          <Truck className="w-4 h-4" />
          <span>Post Another Truck</span>
        </button>
      </div>
    ) : (
      <div className="grid grid-cols-1 gap-4">
        {bookingRequests.map((b) => {
          const isPending = b.bookingStatus === 'Pending';
          const isAccepted = b.bookingStatus === 'Accepted';
          const isRejected = b.bookingStatus === 'Rejected';

          return (
            <div
              key={b._id || b.bookingId}
              className="bg-white rounded-2xl p-5 border border-[#E2EAF2] shadow-xs hover:border-[#CFE4F9] transition-all space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-[#CFE8FF] border border-[#B8DCFF] flex items-center justify-center text-[#1D4ED8] shrink-0 font-bold">
                    <Package className="w-5 h-5 text-[#1D4ED8]" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-extrabold text-[#0E284D]">
                        {b.customerName || 'Customer'}
                      </span>
                      <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                        #{b.bookingId}
                      </span>
                    </div>
                    <span className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      <span>{b.customerPhone}</span>
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider border ${
                      isAccepted
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                        : isRejected
                        ? 'bg-rose-50 text-rose-700 border-rose-300'
                        : 'bg-amber-50 text-[#D60000] border-[#D60000] animate-pulse'
                    }`}
                  >
                    {b.bookingStatus}
                  </span>

                  <div className="text-right">
                    <span className="text-[11px] text-slate-400 block">Total Fare</span>
                    <span className="text-base font-black text-[#D60000]">₹{b.totalFare}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                <div>
                  <span className="text-slate-400 font-semibold block text-[11px]">Trip Route:</span>
                  <span className="font-bold text-slate-800">
                    {b.pickupCity} → {b.destinationCity}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold block text-[11px]">Cargo Weight:</span>
                  <span className="font-extrabold text-[#1D4ED8]">
                    {b.cargoWeight} {b.weightUnit || 'KG'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold block text-[11px]">Goods Type:</span>
                  <span className="font-bold text-slate-800 truncate block">
                    {b.goodsType || 'General Freight'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold block text-[11px]">Truck Assigned:</span>
                  <span className="font-bold text-slate-800">
                    {b.truckNumber} ({b.truckType})
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600">
                <div className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-[#D60000] mt-0.5 shrink-0" />
                  <span><strong>Pickup:</strong> {b.pickupAddress}</span>
                </div>
                <div className="flex items-start gap-2">
                  <Flag className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                  <span><strong>Delivery:</strong> {b.deliveryAddress}</span>
                </div>
              </div>

              {isPending && (
                <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    disabled={actionInProgress === b.bookingId}
                    onClick={() => onBookingAction(b.bookingId, 'reject')}
                    className="px-5 py-2 rounded-xl bg-white hover:bg-rose-50 border border-rose-300 text-rose-700 text-xs font-bold transition-all cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                  >
                    <XCircle className="w-3.5 h-3.5 text-rose-600" />
                    <span>Reject Request</span>
                  </button>

                  <button
                    type="button"
                    disabled={actionInProgress === b.bookingId}
                    onClick={() => onBookingAction(b.bookingId, 'accept')}
                    className="px-6 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs hover:shadow transition-all cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                  >
                    {actionInProgress === b.bookingId ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                    ) : (
                      <CheckCircle className="w-3.5 h-3.5 text-white" />
                    )}
                    <span>Accept Booking</span>
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    )}
  </div>
);

export default BookingRequestsTab;
