import React, { useEffect, useState } from 'react';
import { Truck, Clock, CheckCircle2, ArrowRight } from 'lucide-react';
import { ACTIVE_CORRIDORS, scrollToDownloadApp } from './homeData';

const TruckRoutesSection = () => {
  const [activeRouteIndex, setActiveRouteIndex] = useState(2);
  const [isRouteHovered, setIsRouteHovered] = useState(false);

  const currentRoute = ACTIVE_CORRIDORS[activeRouteIndex] || ACTIVE_CORRIDORS[2];

  useEffect(() => {
    if (isRouteHovered) return;
    const routeTimer = setInterval(() => {
      setActiveRouteIndex((prev) => (prev + 1) % ACTIVE_CORRIDORS.length);
    }, 2000);
    return () => clearInterval(routeTimer);
  }, [isRouteHovered]);

  return (
    <section
      id="truck-routes"
      className="relative pt-6 pb-4 sm:pt-7 sm:pb-5 lg:pt-6 lg:pb-4 bg-transparent overflow-hidden scroll-mt-28 reveal-on-scroll"
    >
      <div className="absolute -left-4 lg:left-6 top-4 w-40 sm:w-52 h-44 pointer-events-none opacity-20 lg:opacity-30 select-none z-0">
        <svg viewBox="0 0 200 220" className="w-full h-full fill-[#BEE1FC] stroke-[#98CDFA] stroke-width-[1]">
          <path d="M75,20 C85,15 95,18 105,25 C115,20 125,28 120,40 C130,45 135,55 125,65 C135,70 145,80 155,85 C165,95 170,110 160,115 C150,118 140,112 135,120 C130,135 125,145 120,155 C115,170 105,185 95,205 C90,195 85,180 80,165 C70,150 65,140 60,135 C55,130 50,132 45,125 C40,115 45,100 50,90 C45,80 50,65 58,55 C65,45 68,30 75,20 Z" />
        </svg>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-2 sm:space-y-2.5 lg:space-y-2">
        <div className="text-center max-w-2xl mx-auto space-y-0.5 sm:space-y-1">
          <div className="flex items-center justify-center gap-1.5">
            <div className="flex items-center gap-0.5">
              <span className="w-3.5 h-0.5 bg-[#D60000] rounded-full inline-block"></span>
              <span className="w-1.5 h-0.5 bg-[#D60000] rounded-full inline-block"></span>
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white text-[#0B2545] border border-[#CFE8FF] shadow-2xs text-[9px] sm:text-[10px] font-black uppercase tracking-wider animate-float-gentle">
              <Truck className="w-2.5 h-2.5 text-[#0B2545]" />
              <span>Live Transportation Network</span>
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl lg:text-2xl font-black text-[#0B2545] font-['Outfit'] tracking-tight leading-tight">
            Trucks Moving Across <span className="text-[#D60000]">India.</span>
          </h2>

          <p className="text-[11px] sm:text-xs text-slate-600 font-medium max-w-xl mx-auto">
            See active routes connecting shippers and drivers across the state.
          </p>

          <div className="w-8 h-0.5 bg-[#D60000] rounded-full mx-auto mt-0.5" />
        </div>

        <div className="bg-white rounded-2xl sm:rounded-3xl p-3 sm:p-3.5 lg:p-4 border-2 border-[#D4E8FC] shadow-sm space-y-2 sm:space-y-2.5 card-hover-lift">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-2.5 h-2.5 rounded-full bg-[#D60000] shadow-[0_0_8px_#D60000] animate-pulse shrink-0" />
              <span className="text-[11px] sm:text-xs font-black text-slate-900 font-['Outfit'] uppercase tracking-wider leading-tight">
                ACTIVE ROUTE: {currentRoute.pickupCode} ─── {currentRoute.deliveryCode}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              <span className="inline-flex sm:hidden items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[9px] font-black text-emerald-700 tracking-wider uppercase whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full bg-[#12A150] animate-pulse" />
                Live GPS
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#DCEEFE] text-[#1E40AF] text-[9px] sm:text-[10px] font-bold border border-[#C5E1FC] uppercase tracking-wider whitespace-nowrap">
                {currentRoute.transitType}
              </span>
            </div>
          </div>

          <div className="relative w-full rounded-xl sm:rounded-2xl overflow-hidden border border-[#D5E7FC] bg-gradient-to-b from-[#F0F7FE] to-[#E2F0FD] shadow-inner p-0 aspect-[1000/270] sm:aspect-auto sm:h-[205px] md:h-[225px] lg:h-[230px] flex items-center justify-center">
            <div className="hidden sm:flex absolute top-2.5 right-3.5 z-20 items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/95 backdrop-blur-md border border-[#D60000]/40 shadow-xs pointer-events-none">
              <span className="w-1.5 h-1.5 rounded-full bg-[#12A150] animate-pulse" />
              <span className="text-[9px] sm:text-[10px] font-black text-slate-800 tracking-wider uppercase">
                Live GPS Active · In Transit
              </span>
            </div>

            <svg
              key={currentRoute.id}
              viewBox="0 0 1000 230"
              className="w-full h-full object-contain block transition-all duration-300 select-none"
              preserveAspectRatio="xMidYMid meet"
            >
              <defs>
                <radialGradient id={`radarGlow-${currentRoute.id}`} cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#C5E3FE" stopOpacity="0.8" />
                  <stop offset="60%" stopColor="#D7ECFE" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#E2F0FD" stopOpacity="0" />
                </radialGradient>
                <filter id={`hubShadow-${currentRoute.id}`} x="-30%" y="-30%" width="160%" height="180%">
                  <feDropShadow dx="0" dy="3" stdDeviation="4" floodColor="#D60000" floodOpacity="0.22" />
                </filter>
                <filter id={`pinShadow-${currentRoute.id}`} x="-40%" y="-40%" width="180%" height="180%">
                  <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#071739" floodOpacity="0.18" />
                </filter>
              </defs>

              <circle cx="500" cy="110" r="220" fill={`url(#radarGlow-${currentRoute.id})`} />
              <circle cx="500" cy="110" r="210" fill="none" stroke="#CCE4FB" strokeWidth="1.5" strokeDasharray="6 6" opacity="0.75" />
              <circle cx="500" cy="110" r="145" fill="none" stroke="#C0DDF9" strokeWidth="1.5" strokeDasharray="6 6" opacity="0.85" />
              <circle cx="500" cy="110" r="80" fill="none" stroke="#B4D7F8" strokeWidth="1.5" strokeDasharray="5 5" />

              <path
                d="M 110 165 Q 500 55 890 165"
                fill="none"
                stroke="#0E3865"
                strokeWidth="4"
                strokeDasharray="12 8"
                strokeLinecap="round"
                className="animate-route-draw"
              />
              <path
                d="M 110 165 Q 500 55 890 165"
                fill="none"
                stroke="#FF202A"
                strokeWidth="2.5"
                strokeLinecap="round"
                className="animate-route-glow-flow"
              />

              <circle cx="500" cy="110" r="28" fill="#FF202A" opacity="0.14" className="animate-marker-ripple" />
              <circle cx="500" cy="110" r="20" fill="#FF202A" opacity="0.25" className="animate-hub-glow" />
              <circle cx="500" cy="110" r="14" fill="#FF202A" opacity="0.4" />
              <circle cx="500" cy="110" r="10" fill="#FFFFFF" stroke="#FF202A" strokeWidth="3" />
              <circle cx="500" cy="110" r="4.5" fill="#FF202A" />

              <g>
                <circle cx="110" cy="165" r="16" fill="none" stroke="#FF202A" strokeWidth="2" className="animate-marker-ripple" />
                <circle cx="110" cy="165" r="10" fill="none" stroke="#0E3865" strokeWidth="1.5" className="animate-marker-ripple" style={{ animationDelay: '1.1s' }} />
                <ellipse cx="110" cy="172" rx="26" ry="8" fill="#99CDFC" opacity="0.6" />
                <ellipse cx="110" cy="170" rx="18" ry="6" fill="#C5E3FE" />
                <g transform="translate(95, 122)" filter={`url(#pinShadow-${currentRoute.id})`}>
                  <path
                    d="M15 0C6.716 0 0 6.716 0 15c0 10.5 15 25 15 25s15-14.5 15-25c0-8.284-6.716-15-15-15z"
                    fill="#071739"
                  />
                  <circle cx="15" cy="14" r="5" fill="#FFFFFF" />
                </g>
                <text
                  x="110"
                  y="204"
                  textAnchor="middle"
                  fill="#071739"
                  fontSize="18"
                  fontWeight="900"
                  fontFamily="Outfit, sans-serif"
                  letterSpacing="0.05em"
                >
                  {currentRoute.from.toUpperCase()}
                </text>
              </g>

              <g>
                <circle cx="890" cy="165" r="16" fill="none" stroke="#FF202A" strokeWidth="2" className="animate-marker-ripple" />
                <circle cx="890" cy="165" r="10" fill="none" stroke="#0E3865" strokeWidth="1.5" className="animate-marker-ripple" style={{ animationDelay: '1.1s' }} />
                <ellipse cx="890" cy="172" rx="26" ry="8" fill="#99CDFC" opacity="0.6" />
                <ellipse cx="890" cy="170" rx="18" ry="6" fill="#C5E3FE" />
                <g transform="translate(875, 122)" filter={`url(#pinShadow-${currentRoute.id})`}>
                  <path
                    d="M15 0C6.716 0 0 6.716 0 15c0 10.5 15 25 15 25s15-14.5 15-25c0-8.284-6.716-15-15-15z"
                    fill="#071739"
                  />
                  <circle cx="15" cy="14" r="5" fill="#FFFFFF" />
                </g>
                <text
                  x="890"
                  y="204"
                  textAnchor="middle"
                  fill="#071739"
                  fontSize="18"
                  fontWeight="900"
                  fontFamily="Outfit, sans-serif"
                  letterSpacing="0.05em"
                >
                  {currentRoute.to.toUpperCase()}
                </text>
              </g>
            </svg>

            <div className="absolute top-[33%] sm:top-[30%] left-1/2 -translate-x-1/2 -translate-y-full z-20 pointer-events-none flex flex-col items-center max-w-[90%]">
              <div className="px-2.5 sm:px-3.5 py-0.5 sm:py-1 rounded-full bg-white border border-[#FF202A] shadow-[0_4px_18px_rgba(255,32,42,0.32)] text-[9px] sm:text-xs font-black text-slate-900 tracking-wider uppercase font-['Outfit'] flex items-center gap-1.5 animate-hub-glow select-none whitespace-nowrap">
                <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[#FF202A] shadow-[0_0_10px_#FF202A] animate-pulse shrink-0" />
                <span className="text-[#0B1528] font-black">{currentRoute.hubName}</span>
              </div>
              <div className="w-0 h-0 border-l-[4px] sm:border-l-[5px] border-l-transparent border-r-[4px] sm:border-r-[5px] border-r-transparent border-t-[5px] sm:border-t-[6px] border-t-[#FF202A]" />
            </div>
          </div>
        </div>

        <div className="relative z-10 grid grid-cols-1 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-2.5">
          {ACTIVE_CORRIDORS.map((c, idx) => {
            const isSelected = activeRouteIndex === idx;
            return (
              <div
                key={c.id}
                onClick={() => setActiveRouteIndex(idx)}
                onMouseEnter={() => {
                  setIsRouteHovered(true);
                  setActiveRouteIndex(idx);
                }}
                onMouseLeave={() => setIsRouteHovered(false)}
                className={`relative rounded-xl p-2 sm:p-2.5 transition-all duration-300 cursor-pointer flex flex-col justify-between space-y-1 card-neon-hover premium-card-stagger card-stagger-${idx + 1} ${
                  isSelected
                    ? 'bg-[#EAF5FE] border-2 border-[#FF202A] shadow-[0_6px_22px_rgba(255,32,42,0.28),0_0_14px_rgba(255,32,42,0.2)] scale-[1.01]'
                    : 'bg-white border border-[#D5E7FC] hover:border-[#FF202A] hover:shadow-[0_8px_20px_rgba(255,32,42,0.18)]'
                }`}
              >
                {isSelected && (
                  <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-b-[6px] border-b-[#FF202A]" />
                )}

                <span className="text-[9px] font-extrabold text-[#1E40AF] uppercase tracking-wider block">
                  {c.transitType}
                </span>

                <div>
                  <h4 className="text-xs sm:text-[13px] font-black text-slate-900 font-['Outfit']">
                    {c.from} ── {c.to}
                  </h4>
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-600 font-medium mt-0.5">
                    <Truck className="w-3 h-3 text-slate-400 shrink-0" />
                    <span>{c.tonnage}</span>
                  </div>
                </div>

                <div className="flex items-center gap-1 text-[10px] font-bold text-[#FF202A] pt-0.5">
                  <Clock className="w-3 h-3 text-[#FF202A] shrink-0 animate-icon-pulse" />
                  <span>
                    {c.distance} • {c.duration}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="!mt-6 sm:!mt-8 md:!mt-10 bg-white rounded-2xl sm:rounded-3xl p-3 sm:p-3.5 lg:p-4 border-2 border-[#D4E8FC] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2 py-0.5 rounded-md bg-[#EDF3F8] border border-[#CFDFEC] text-[#34516D] text-[9px] sm:text-[10px] font-black uppercase tracking-wider">
                FEATURED ROUTE HAUL
              </span>
              <span className="px-2 py-0.5 rounded-md bg-[#E6F8EF] border border-[#B1F2D0] text-[#0A8A4A] text-[9px] sm:text-[10px] font-black uppercase tracking-wider flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-[#0A8A4A]" />
                <span>VERIFIED TRUCK</span>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-slate-900">
              <div className="flex items-center gap-1.5">
                <svg className="w-4 h-4 text-slate-700 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <circle cx="12" cy="12" r="9" />
                  <circle cx="12" cy="12" r="3" fill="currentColor" />
                </svg>
                <span className="text-sm sm:text-base lg:text-lg font-black text-[#0B2545] font-['Outfit']">
                  {currentRoute.pickupCode}
                </span>
              </div>

              <div className="flex items-center text-slate-500 mx-1">
                <span className="w-6 sm:w-10 h-[2px] bg-slate-600 inline-block"></span>
                <span className="w-0 h-0 border-t-[4px] border-t-transparent border-b-[4px] border-b-transparent border-l-[6px] border-l-slate-600 inline-block"></span>
              </div>

              <div className="flex items-center gap-1.5">
                <svg className="w-4 h-4 text-slate-700 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <circle cx="12" cy="12" r="9" />
                  <circle cx="12" cy="12" r="3" fill="currentColor" />
                </svg>
                <span className="text-sm sm:text-base lg:text-lg font-black text-[#0B2545] font-['Outfit']">
                  {currentRoute.deliveryCode}
                </span>
              </div>
            </div>

            <p className="text-[11px] sm:text-xs text-slate-500 font-medium">
              {currentRoute.tonnage} · Aadhaar &amp; RC Verified Driver · Direct Connect
            </p>
          </div>

          <div className="flex items-center md:justify-end shrink-0 pt-2 md:pt-0">
            <button
              type="button"
              onClick={scrollToDownloadApp}
              className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3 sm:py-3.5 rounded-xl sm:rounded-2xl bg-[#D60000] hover:bg-[#B80000] active:bg-[#990000] text-white font-black text-sm sm:text-base shadow-md hover:shadow-lg transition-all cursor-pointer btn-lift"
            >
              <span>Book Now</span>
              <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TruckRoutesSection;
