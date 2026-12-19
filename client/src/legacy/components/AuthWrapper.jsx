import React from 'react';
import { Truck, Package, MapPin, ShieldCheck } from 'lucide-react';

const AuthWrapper = ({ children, badgeIcon, title, subtitle }) => {
  return (
    <div className="h-full w-full relative overflow-hidden flex flex-col justify-between bg-lightBlue">
      {/* 1. HD Transport Highway Background with Orange Truck */}
      <div className="absolute inset-0 z-0">
        <img
          src="/images/auth-bg.jpg"
          alt="K3 Transport Highway Logistics"
          className="w-full h-full object-cover object-left-bottom brightness-105 contrast-[1.02]"
        />
        {/* Soft daylight sky & open road overlay for maximum clarity and form contrast */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-white/75 backdrop-blur-[0.5px]" />
        {/* World map dot grid overlay */}
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(#0B2545 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />
      </div>

      {/* 2. Top Branding Header Bar */}
      <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-2 sm:pt-2.5 pb-0.5 flex items-center justify-between shrink-0">
        {/* Left: K3 Rides Logo */}
        <div className="flex items-center gap-2.5">
          <img
            src="/images/k3-rides-logo.png"
            alt="K3 Rides"
            className="h-10 sm:h-11 w-auto rounded-xl object-contain"
          />
        </div>

        {/* Right: Slogan */}
        <div className="relative text-right hidden sm:block">
          <span className="font-['Caveat'] text-xl sm:text-2xl font-bold text-black tracking-wide block">
            Direct Connect Logistics
          </span>
          <div className="w-20 sm:w-24 h-0.5 sm:h-1 bg-gradient-to-r from-secondary to-secondary-hover rounded-full ml-auto mt-0.5" />
        </div>
      </div>

      {/* 3. Left Side Floating Connected Circular Badges (Matching Reference) */}
      <div className="hidden lg:flex flex-col items-center absolute left-[5%] xl:left-[8%] top-[50%] -translate-y-1/2 z-10 pointer-events-none select-none">
        {/* Floating Badge 1: Package */}
        <div className="w-10 h-10 xl:w-11 xl:h-11 rounded-full bg-white shadow-[0_8px_20px_rgba(11,37,69,0.15)] border border-softBlue flex items-center justify-center text-[#0B2545]">
          <Package className="w-4 h-4 text-secondary" />
        </div>
        {/* Dashed connector line */}
        <div className="w-0.5 h-8 xl:h-10 border-l-2 border-dashed border-softBlue my-1" />
        {/* Floating Badge 2: Location Pin */}
        <div className="w-10 h-10 xl:w-11 xl:h-11 rounded-full bg-white shadow-[0_8px_20px_rgba(11,37,69,0.15)] border border-softBlue flex items-center justify-center text-[#0B2545]">
          <MapPin className="w-4 h-4 text-secondary" />
        </div>
        {/* Dashed connector line */}
        <div className="w-0.5 h-8 xl:h-10 border-l-2 border-dashed border-softBlue my-1" />
        {/* Floating Badge 3: Shield Check */}
        <div className="w-10 h-10 xl:w-11 xl:h-11 rounded-full bg-white shadow-[0_8px_20px_rgba(11,37,69,0.15)] border border-softBlue flex items-center justify-center text-[#0B2545]">
          <ShieldCheck className="w-4 h-4 text-secondary" />
        </div>
      </div>

      {/* 4. Center Form Card */}
      <div className="relative z-20 flex-1 flex items-center justify-center px-4 py-1 sm:py-2 min-h-0">
        <div className="max-w-[400px] sm:max-w-[415px] w-full bg-white rounded-2xl sm:rounded-3xl shadow-[0_16px_40px_-10px_rgba(11,37,69,0.22)] border border-softBlue overflow-hidden relative shrink-0">
          {/* Overlapping Top Circular Badge */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-b from-secondary to-secondary-hover ring-3 sm:ring-4 ring-white shadow-md flex items-center justify-center text-white z-20">
            {badgeIcon}
          </div>

          {/* Deep Navy Curved Header */}
          <div className="bg-[#0B2545] pt-5 sm:pt-5.5 pb-2 px-5 text-center text-white relative">
            <h2 className="text-lg sm:text-[20px] font-bold font-['Outfit'] tracking-tight !text-white">
              {title}
            </h2>
            <p className="text-[10px] sm:text-[10.5px] text-slate-300 mt-0.5 max-w-[280px] sm:max-w-xs mx-auto leading-tight">
              {subtitle}
            </p>
          </div>

          {/* Bottom Convex Wave of Navy Header with Orange Border */}
          <div className="w-full overflow-hidden leading-none -mt-px relative z-10">
            <svg className="w-full h-2.5 sm:h-3 block" viewBox="0 0 400 14" fill="none" preserveAspectRatio="none">
              <path d="M0,0 Q200,16 400,0 L400,14 L0,14 Z" fill="#ffffff" />
              <path d="M0,0 Q200,16 400,0" stroke="#D60000" strokeWidth="2.5" />
            </svg>
          </div>

          {/* Form Body Slot */}
          <div className="bg-white">
            {children}
          </div>
        </div>
      </div>

      {/* 5. Bottom Navy & Gold Decorative Wave */}
      <div className="relative z-10 w-full overflow-hidden leading-none pointer-events-none shrink-0 mt-auto">
        <svg className="w-full h-5 sm:h-7 lg:h-8 block" viewBox="0 0 1440 60" fill="none" preserveAspectRatio="none">
          <path d="M0,25 C400,65 1040,-15 1440,25 L1440,60 L0,60 Z" fill="#0B2545" />
          <path d="M0,24 C400,64 1040,-16 1440,24" stroke="url(#bottomAuthGold)" strokeWidth="3" />
          <defs>
            <linearGradient id="bottomAuthGold" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#D60000" stopOpacity="0.4" />
              <stop offset="30%" stopColor="#D60000" />
              <stop offset="70%" stopColor="#FEE2E2" />
              <stop offset="100%" stopColor="#D60000" stopOpacity="0.3" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    </div>
  );
};

export default AuthWrapper;
