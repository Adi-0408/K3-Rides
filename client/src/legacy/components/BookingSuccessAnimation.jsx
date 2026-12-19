import React from 'react';
import { Sparkles } from 'lucide-react';

const BookingSuccessAnimation = ({ bookingId }) => {
  return (
    <div className="flex flex-col items-center justify-center text-center py-4">
      {/* Animated Circle & Checkmark */}
      <div className="relative w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center">
        {/* Expanding glowing radar rings */}
        <div className="absolute inset-0 rounded-full bg-emerald-500/20 animate-pulse-ring pointer-events-none" />
        <div className="absolute inset-2 rounded-full bg-emerald-500/30 animate-pulse pointer-events-none" />

        {/* SVG Drawing Checkmark */}
        <svg
          className="w-20 h-20 sm:w-24 sm:h-24 relative z-10 filter drop-shadow-md"
          viewBox="0 0 52 52"
        >
          <circle
            className="checkmark-circle"
            cx="26"
            cy="26"
            r="25"
            fill="none"
          />
          <path
            className="checkmark-check"
            fill="none"
            stroke="#10B981"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M14.1 27.2l7.1 7.2 16.7-16.8"
          />
        </svg>
      </div>

      <div className="mt-4 space-y-1 animate-scale-in">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-100 text-xs font-bold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5 text-secondary" />
          <span>Booking Verified & Confirmed</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-black font-['Outfit'] text-white">
          Shipment Scheduled!
        </h2>
        <p className="text-xs sm:text-sm text-emerald-100">
          Booking Reference: <span className="font-mono font-bold text-white tracking-wider">{bookingId}</span>
        </p>
      </div>
    </div>
  );
};

export default BookingSuccessAnimation;
