import React from 'react';
import { Globe, ShieldCheck, Navigation } from 'lucide-react';
import PanIndiaRoad from './PanIndiaRoad';
import { INDIA_MAP_PINS } from './homeData';

const PanIndiaSection = () => (
  <section
    id="pan-india"
    className="relative py-16 md:py-24 bg-transparent overflow-hidden scroll-mt-20 reveal-on-scroll"
  >
    <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center max-w-3xl mx-auto space-y-3 mb-12 sm:mb-16">
        <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-black bg-white px-3.5 py-1.5 rounded-full border border-[#CFE8FF] shadow-xs animate-float-gentle">
          <Globe className="w-3.5 h-3.5 text-[#D60000]" />
          <span>Coverage &amp; Logistics</span>
        </span>
        <h2 className="text-3xl sm:text-4xl md:text-[44px] font-black text-black font-['Outfit'] tracking-tight">
          Pan India Delivery Network
        </h2>
        <p className="text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed font-normal">
          Our nationwide delivery and logistics network spans across India, ensuring seamless access no matter where you are. From major metropolitan industrial corridors to regional agricultural hubs, our platform enables fast, verified vehicle dispatch and real-time tracking effortlessly.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        <div className="lg:col-span-6 bg-white p-3 sm:p-4 rounded-3xl border-2 border-[#FF202A] shadow-md shadow-[#FF202A]/15 map-image-box-premium card-neon-hover card-slide-left flex flex-col items-center justify-center relative overflow-hidden">
          <div className="relative w-full max-w-[520px] aspect-square flex items-center justify-center">
            <img
              src="/images/coverage-logistics-map.jpg"
              alt="Pan India Delivery Network - Areas Surveyed"
              className="w-full h-full object-contain rounded-2xl drop-shadow-xs transition-transform duration-300 hover:scale-[1.01]"
            />

            {INDIA_MAP_PINS.map((pin) => (
              <div
                key={pin.name}
                className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-auto group/pin z-20 cursor-pointer"
                style={{ left: pin.left, top: pin.top }}
              >
                <div className="animate-float-pin flex flex-col items-center" style={{ animationDelay: pin.delay }}>
                  <span
                    className="absolute w-5 h-5 rounded-full animate-pin-ripple pointer-events-none"
                    style={{
                      backgroundColor:
                        pin.type === 'mini-metro'
                          ? 'rgba(239, 68, 68, 0.45)'
                          : pin.type === 'metro'
                          ? 'rgba(245, 158, 11, 0.45)'
                          : 'rgba(37, 99, 235, 0.45)',
                      top: '-2px',
                    }}
                  />

                  <span
                    className="relative flex items-center justify-center w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full shadow-md transition-transform duration-200 group-hover/pin:scale-125"
                    style={{
                      backgroundColor:
                        pin.type === 'mini-metro'
                          ? '#FF202A'
                          : pin.type === 'metro'
                          ? '#F59E0B'
                          : '#2563EB',
                      boxShadow:
                        pin.type === 'mini-metro'
                          ? '0 0 10px rgba(255, 32, 42, 0.95), 0 0 2px #FF202A'
                          : pin.type === 'metro'
                          ? '0 0 10px rgba(245, 158, 11, 0.95), 0 0 2px #F59E0B'
                          : '0 0 10px rgba(37, 99, 235, 0.95), 0 0 2px #2563EB',
                    }}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-white shadow-2xs" />
                  </span>

                  <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 opacity-0 group-hover/pin:opacity-100 transition-all duration-200 pointer-events-none whitespace-nowrap px-2 py-0.5 rounded-md bg-slate-900/90 text-white text-[10px] font-bold shadow-lg border border-white/20 backdrop-blur-xs z-30">
                    {pin.name}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4 sm:space-y-5 card-slide-right">
          <div className="bg-white p-4 sm:p-5 rounded-[22px] border border-slate-100 shadow-[4px_3px_0px_0px_#0066FF,0_10px_22px_-2px_rgba(0,102,255,0.20)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[7px_4px_0px_0px_#0066FF,0_16px_28px_-2px_rgba(0,102,255,0.30)] flex items-center gap-3.5 sm:gap-5 premium-card-stagger card-stagger-1 group">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#EBF4FE] border border-[#D0E4FD] flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
              <Globe className="w-6 h-6 sm:w-7 sm:h-7 text-[#0055FF] stroke-[2.2]" />
            </div>
            <div className="w-[3px] self-stretch my-0.5 rounded-full bg-[#0066FF] shrink-0" />
            <div className="space-y-1 min-w-0 flex-1">
              <h3 className="text-base sm:text-lg font-black text-[#0B1528] font-['Outfit'] tracking-tight">
                Nationwide Coverage
              </h3>
              <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed font-normal">
                From metropolitan hubs to rural areas, get the lowest and best fleet routes for local / pan-India cargo covering e-commerce, agriculture, construction materials, and more.
              </p>
            </div>
          </div>

          <div className="bg-white p-4 sm:p-5 rounded-[22px] border border-slate-100 shadow-[4px_3px_0px_0px_#F59E0B,0_10px_22px_-2px_rgba(245,158,11,0.20)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[7px_4px_0px_0px_#F59E0B,0_16px_28px_-2px_rgba(245,158,11,0.30)] flex items-center gap-3.5 sm:gap-5 premium-card-stagger card-stagger-2 group">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#FEF3C7] border border-[#FDE68A] flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
              <ShieldCheck className="w-6 h-6 sm:w-7 sm:h-7 text-[#EA580C] stroke-[2.2]" />
            </div>
            <div className="w-[3px] self-stretch my-0.5 rounded-full bg-[#F59E0B] shrink-0" />
            <div className="space-y-1 min-w-0 flex-1">
              <h3 className="text-base sm:text-lg font-black text-[#0B1528] font-['Outfit'] tracking-tight">
                Trusted Network
              </h3>
              <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed font-normal">
                Direct network of small commercial vehicles (SCV), light commercial vehicles (LCV), and heavy commercial vehicles (HCV), including open-body, closed-body container, and trailer options across key industrial corridors.
              </p>
            </div>
          </div>

          <div className="bg-white p-4 sm:p-5 rounded-[22px] border border-slate-100 shadow-[4px_3px_0px_0px_#FF202A,0_10px_22px_-2px_rgba(255,32,42,0.20)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[7px_4px_0px_0px_#FF202A,0_16px_28px_-2px_rgba(255,32,42,0.30)] flex items-center gap-3.5 sm:gap-5 premium-card-stagger card-stagger-3 group">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#FFEBEB] border border-[#FECACA] flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
              <Navigation className="w-6 h-6 sm:w-7 sm:h-7 text-[#FF202A] fill-[#FF202A] stroke-[1.8]" />
            </div>
            <div className="w-[3px] self-stretch my-0.5 rounded-full bg-[#FF202A] shrink-0" />
            <div className="space-y-1 min-w-0 flex-1">
              <h3 className="text-base sm:text-lg font-black text-[#0B1528] font-['Outfit'] tracking-tight">
                Real-time Tracking
              </h3>
              <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed font-normal">
                Live GPS / SIM based trip monitoring and route progress updates for verified fleet bookings.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <PanIndiaRoad />
  </section>
);

export default PanIndiaSection;
