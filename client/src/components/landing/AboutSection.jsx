import React from 'react';
import {
  CheckCircle,
  Truck,
  CheckCircle2,
  PhoneCall,
  ShieldCheck,
  ArrowRight,
  UserCheck,
} from 'lucide-react';
import { scrollToDownloadApp } from './homeData';

const AboutSection = () => (
  <section
    id="about"
    className="relative py-16 md:py-24 bg-transparent border-y border-[#CFE8FF]/60 scroll-mt-20 overflow-hidden reveal-on-scroll"
  >
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        <div className="lg:col-span-5 relative card-slide-left">
          <div className="relative rounded-3xl overflow-hidden shadow-2xl border-2 border-[#CFE8FF] bg-[#CFE8FF]/20 group h-[420px] sm:h-[500px] card-hover-lift">
            <div className="absolute top-3 left-3 sm:top-4 sm:left-4 max-w-[calc(100%-1.5rem)] z-20 bg-white/95 backdrop-blur-md px-3 sm:px-3.5 py-1.5 rounded-full shadow-md border border-white/80 flex items-center gap-2 animate-float-gentle">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              <span className="text-[10px] sm:text-[11px] font-extrabold text-slate-900 tracking-wide truncate">
                Verified Fleet · Active Operation
              </span>
            </div>

            <img
              src="/images/about-k3-truck.jpg"
              alt="K3 Transport Modern Commercial Fleet - Tata 712 SFC Truck"
              className="absolute inset-0 w-full h-full object-cover object-[center_center] group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B1528]/90 via-[#0B1528]/25 to-transparent z-10" />

            <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 z-20 flex flex-col gap-2.5">
              <div className="w-full sm:w-fit sm:max-w-xs bg-white/95 backdrop-blur-md p-3 sm:p-3.5 rounded-2xl border border-white/80 shadow-2xl flex items-center gap-3 card-hover-lift">
                <img
                  src="/images/drivers/driver-mohan-pal.jpg"
                  alt="Verified K3 Transport Commercial Driver"
                  className="w-12 h-12 sm:w-14 sm:h-14 aspect-square rounded-xl object-cover ring-2 ring-[#D60000] shrink-0 shadow-xs"
                />
                <div className="min-w-0 flex-1">
                  <h5 className="text-xs font-black text-black flex items-center justify-between gap-1.5">
                    <span className="truncate">Mohan Pal</span>
                    <span className="text-[10px] font-extrabold text-[#D60000] bg-[#FEE2E2] px-1.5 py-0.5 rounded shrink-0">
                      4.9 ★
                    </span>
                  </h5>
                  <p className="text-[11px] text-slate-500 font-medium truncate">
                    Commercial Fleet Driver
                  </p>
                  <span className="inline-flex items-center gap-1 text-[10px] text-emerald-600 font-bold mt-0.5 truncate max-w-full">
                    <CheckCircle className="w-3 h-3 text-emerald-600 shrink-0" /> Aadhaar &amp; DL Verified
                  </span>
                </div>
              </div>

              <div className="bg-white/95 backdrop-blur-md p-2.5 sm:p-3 rounded-2xl border border-white/80 shadow-xl flex items-center gap-2.5 sm:gap-3 card-hover-lift">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#CFE8FF] border border-[#B8DCFF] flex items-center justify-center text-[#D60000] shrink-0 shadow-2xs">
                  <Truck className="w-4 h-4 sm:w-5 sm:h-5 text-[#D60000]" strokeWidth={2.5} />
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="text-xs font-black text-black font-['Outfit'] uppercase tracking-wide leading-tight">
                    K3 TRANSPORT
                  </h4>
                  <p className="text-[10px] text-slate-500 font-medium leading-tight">
                    SMART TRUCK BOOKING PLATFORM
                  </p>
                </div>
                <div className="flex items-center gap-1 bg-emerald-50 text-emerald-700 px-2 sm:px-2.5 py-1 rounded-full text-[9px] font-black border border-emerald-200 shrink-0 shadow-2xs">
                  <CheckCircle className="w-3 h-3 text-emerald-600 shrink-0" />
                  <span>VERIFIED</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-5 card-slide-right">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#1E40AF] bg-[#EAF5FF] px-4 py-1.5 rounded-full border border-[#CFE8FF] shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-[#D60000]" />
              ABOUT K3 TRANSPORT
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-[42px] font-black text-black tracking-tight leading-tight font-['Outfit'] mt-3">
              One platform.
              <br />
              <span className="text-[#D60000]">Moving India's freight forward.</span>
            </h2>
          </div>

          <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-normal">
            K3 Transport is a smart truck booking platform connecting businesses that need transportation with truck owners looking for their next load.
          </p>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
            We bring booking, discovery, and real-world road transportation together through one simple platform making it easier for businesses to move goods and for truck owners to keep their vehicles moving.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <div className="p-3 rounded-2xl bg-[#F0F7FE] border border-[#D5E7FC] flex items-center gap-2.5 shadow-2xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="text-xs font-bold text-slate-800">Zero Commission</span>
            </div>
            <div className="p-3 rounded-2xl bg-[#F0F7FE] border border-[#D5E7FC] flex items-center gap-2.5 shadow-2xs">
              <PhoneCall className="w-4 h-4 text-[#1E40AF] shrink-0" />
              <span className="text-xs font-bold text-slate-800">Direct WhatsApp</span>
            </div>
            <div className="p-3 rounded-2xl bg-[#F0F7FE] border border-[#D5E7FC] flex items-center gap-2.5 shadow-2xs">
              <ShieldCheck className="w-4 h-4 text-[#D60000] shrink-0" />
              <span className="text-xs font-bold text-slate-800">100% Verified DL/RC</span>
            </div>
          </div>

          <div className="bg-[#CFE8FF] text-black p-6 sm:p-7 rounded-2xl sm:rounded-3xl shadow-xs border-l-4 border-[#D60000] relative card-hover-lift">
            <div className="text-2xl text-[#D60000] font-serif leading-none mb-2">“</div>
            <p className="text-xs sm:text-sm text-slate-800 leading-relaxed italic font-medium">
              Transportation works best when people can communicate directly. We built K3 Transport to simplify how goods move by connecting shippers directly with truck owners — bringing clarity, reliability, and trust to every trip.
            </p>
            <div className="mt-4 pt-3 border-t border-[#B8DCFF] flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] sm:text-xs font-black uppercase tracking-wider text-[#D60000] font-['Outfit']">
                — MR. SANTOSH HARUGADE, FOUNDER &amp; DIRECTOR
              </span>
              <span className="text-[10px] text-slate-600 font-semibold hidden sm:inline-block">
                SANGLI, MAHARASHTRA
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sm:gap-4 pt-1">
            <a
              href="#download-app"
              onClick={scrollToDownloadApp}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#D60000] hover:bg-[#B80000] active:bg-[#990000] text-white text-sm font-bold shadow-xs hover:shadow transition-all cursor-pointer btn-lift"
            >
              <span>Book a Truck</span>
              <ArrowRight className="w-4 h-4 text-white" />
            </a>

            <a
              href="#download-app"
              onClick={scrollToDownloadApp}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#CFE8FF] hover:bg-[#B8DCFF] text-black border border-[#B8DCFF] text-sm font-bold shadow-2xs transition-all cursor-pointer btn-lift"
            >
              <UserCheck className="w-4 h-4 text-[#D60000]" />
              <span>Join as Driver</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default AboutSection;
