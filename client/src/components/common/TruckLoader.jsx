import React from 'react';

/**
 * Professional K3 Transport Truck Loader Component
 * Renders an animated commercial truck driving along a dashed road
 * with spinning wheels, truck cab suspension bounce, and dynamic branding progress.
 */
const TruckLoader = ({ message = "Loading K3 Transport...", fullScreen = true }) => {
  return (
    <div
      className={`flex flex-col items-center justify-center p-6 ${
        fullScreen
          ? 'fixed inset-0 z-50 bg-white/95 backdrop-blur-md transition-opacity duration-500'
          : 'w-full py-12'
      }`}
    >
      <div className="relative flex flex-col items-center">
        {/* Animated Truck Graphic */}
        <div className="relative w-48 h-28 flex items-center justify-center">
          {/* Subtle Speed Streaks Behind Truck */}
          <div className="absolute left-2 top-8 w-12 h-0.5 bg-gradient-to-l from-[#D60000]/60 to-transparent rounded-full animate-pulse" />
          <div className="absolute left-0 top-12 w-8 h-0.5 bg-gradient-to-l from-[#3B82F6]/60 to-transparent rounded-full animate-pulse" />

          {/* Truck Body SVG */}
          <div className="animate-truck-bounce">
            <svg
              className="w-36 h-20 drop-shadow-md"
              viewBox="0 0 160 80"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Cargo Container (Blue / Silver with K3 logo) */}
              <rect x="10" y="12" width="90" height="48" rx="4" fill="#CFE8FF" stroke="#93C5FD" strokeWidth="2" />
              {/* Container vertical grooves */}
              <line x1="28" y1="16" x2="28" y2="56" stroke="#93C5FD" strokeWidth="1.5" />
              <line x1="46" y1="16" x2="46" y2="56" stroke="#93C5FD" strokeWidth="1.5" />
              <line x1="64" y1="16" x2="64" y2="56" stroke="#93C5FD" strokeWidth="1.5" />
              <line x1="82" y1="16" x2="82" y2="56" stroke="#93C5FD" strokeWidth="1.5" />

              {/* K3 Branding on Container */}
              <text x="55" y="38" fill="#1E40AF" fontSize="11" fontWeight="900" fontFamily="Outfit, sans-serif" textAnchor="middle">
                K3 LOGISTICS
              </text>

              {/* Truck Cabin (Signature Orange) */}
              <path
                d="M102 24H124C128 24 132 27 135 31L145 44C147 46 148 49 148 52V60H102V24Z"
                fill="#D60000"
              />
              {/* Cabin Windshield */}
              <path
                d="M120 28H126L135 40H120V28Z"
                fill="#0B132B"
                opacity="0.85"
              />
              {/* Headlight with glow */}
              <circle cx="145" cy="54" r="3" fill="#FFFBEB" />
              <path d="M148 54L158 50V58L148 54Z" fill="#FDE047" opacity="0.35" />

              {/* Chassis / Undercarriage */}
              <rect x="8" y="58" width="142" height="6" rx="2" fill="#334155" />

              {/* Wheels */}
              {/* Rear Wheel 1 */}
              <g className="animate-wheel-spin" style={{ transformOrigin: '28px 64px' }}>
                <circle cx="28" cy="64" r="9" fill="#1E293B" stroke="#64748B" strokeWidth="2" />
                <circle cx="28" cy="64" r="4" fill="#94A3B8" />
                <line x1="28" y1="56" x2="28" y2="72" stroke="#475569" strokeWidth="1.5" />
                <line x1="20" y1="64" x2="36" y2="64" stroke="#475569" strokeWidth="1.5" />
              </g>

              {/* Rear Wheel 2 */}
              <g className="animate-wheel-spin" style={{ transformOrigin: '48px 64px' }}>
                <circle cx="48" cy="64" r="9" fill="#1E293B" stroke="#64748B" strokeWidth="2" />
                <circle cx="48" cy="64" r="4" fill="#94A3B8" />
                <line x1="48" y1="56" x2="48" y2="72" stroke="#475569" strokeWidth="1.5" />
                <line x1="40" y1="64" x2="56" y2="64" stroke="#475569" strokeWidth="1.5" />
              </g>

              {/* Front Wheel */}
              <g className="animate-wheel-spin" style={{ transformOrigin: '128px 64px' }}>
                <circle cx="128" cy="64" r="9" fill="#1E293B" stroke="#64748B" strokeWidth="2" />
                <circle cx="128" cy="64" r="4" fill="#94A3B8" />
                <line x1="128" y1="56" x2="128" y2="72" stroke="#475569" strokeWidth="1.5" />
                <line x1="120" y1="64" x2="136" y2="64" stroke="#475569" strokeWidth="1.5" />
              </g>
            </svg>
          </div>

          {/* Animated Road Line */}
          <div className="absolute -bottom-1 w-44 h-1 flex items-center justify-center overflow-hidden">
            <svg className="w-full h-full" viewBox="0 0 160 4">
              <line
                x1="0"
                y1="2"
                x2="160"
                y2="2"
                stroke="#CBD5E1"
                strokeWidth="2.5"
                strokeDasharray="12 8"
                className="animate-road-move"
              />
            </svg>
          </div>
        </div>

        {/* Branding & Status Message */}
        <div className="mt-4 text-center">
          <div className="flex items-center justify-center gap-1.5 font-['Outfit']">
            <span className="text-lg font-black text-slate-900 tracking-tight">K3</span>
            <span className="text-lg font-black text-[#D60000] tracking-tight">TRANSPORT</span>
          </div>
          <p className="text-xs font-semibold text-slate-500 mt-0.5 tracking-wide">
            {message}
          </p>

          {/* Animated Progress Track */}
          <div className="w-48 h-1.5 bg-slate-100 border border-slate-200/80 rounded-full overflow-hidden mt-3 shadow-inner">
            <div className="h-full bg-gradient-to-r from-[#D60000] via-[#D60000] to-[#F59E0B] rounded-full animate-loader-bar" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default TruckLoader;
