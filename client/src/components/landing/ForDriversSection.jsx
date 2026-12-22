import React from 'react';
import { ArrowRight, CheckCircle, Truck, ChevronRight, Bell } from 'lucide-react';
import { scrollToDownloadApp } from './homeData';
import AdvertiseBannerStrip from '../common/AdvertiseBannerStrip';

const DRIVER_STEPS = [
  {
    num: '1',
    title: 'Register Your Truck',
    desc: 'Add vehicle details and RC documents to get approved on the platform.',
  },
  {
    num: '2',
    title: 'Post Your Trips',
    desc: 'State available routes and dates to attract direct shipper queries.',
  },
  {
    num: '3',
    title: 'Get Booking Requests',
    desc: 'Shippers can WhatsApp you directly to negotiate and finalize orders.',
  },
  {
    num: '4',
    title: 'Digital Pay',
    desc: 'Collect payments directly into your account with zero commission cuts.',
  },
];

const QUICK_ACTION_LABELS = [
  '+ Post Route / Trip',
  '+ Find Loads / Trips',
  'My Active Trips',
  'Trip History',
];

const ForDriversSection = () => (
  <section
    id="for-drivers"
    className="relative py-16 md:py-24 bg-transparent overflow-hidden scroll-mt-20 reveal-on-scroll"
  >
    <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      <AdvertiseBannerStrip audience="driver" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        <div className="lg:col-span-6 space-y-6 bg-white/90 backdrop-blur-md p-6 sm:p-8 rounded-3xl border border-white/80 shadow-md card-hover-lift card-slide-left">
          <div>
            <span className="text-xs font-black text-[#1D4ED8] uppercase tracking-wider block">
              FOR DRIVERS &amp; FLEET OWNERS
            </span>
            <div className="w-12 h-1 bg-[#D60000] rounded-full mt-1.5" />

            <h2 className="text-3xl sm:text-4xl md:text-[44px] font-black text-slate-900 font-['Outfit'] tracking-tight leading-[1.15] mt-3">
              Put your truck to work
              <br />
              with verified bookings.
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-2 font-medium">
              List your truck, post your trips, and get bookings — all in one place.
            </p>
          </div>

          <div className="space-y-4 pt-1">
            {DRIVER_STEPS.map(({ num, title, desc }) => (
              <div key={num} className="flex items-start gap-3.5">
                <div className="w-7 h-7 rounded-full bg-white border border-[#CFE8FF] flex items-center justify-center text-xs font-black text-[#1D4ED8] shrink-0 mt-0.5 shadow-2xs">
                  {num}
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-900 font-['Outfit']">{title}</h4>
                  <p className="text-xs text-slate-600 font-medium">{desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2">
            <a
              href="#download-app"
              onClick={scrollToDownloadApp}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-[#D60000] hover:bg-[#B80000] active:bg-[#990000] text-white text-sm font-bold shadow-md hover:shadow-lg transition-all cursor-pointer btn-lift"
            >
              <span>Register as Driver</span>
              <ArrowRight className="w-4 h-4 text-white" />
            </a>
          </div>
        </div>

        <div className="lg:col-span-6 flex justify-center lg:justify-end card-slide-right">
          <div className="bg-white/95 backdrop-blur-md rounded-3xl p-5 sm:p-7 shadow-[0_20px_50px_rgba(0,0,0,0.35)] border border-white/60 space-y-4 max-w-lg w-full card-hover-lift">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
              <div className="min-w-0">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                  DRIVER OPERATION STUDIO
                </span>
                <h3 className="text-base sm:text-lg font-black text-slate-900 font-['Outfit']">
                  Active Fleet Portal
                </h3>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#EAFBF3] text-[#12A150] text-xs font-bold border border-[#BFF0D7] flex items-center gap-1 shrink-0 animate-float-gentle whitespace-nowrap">
                <CheckCircle className="w-3.5 h-3.5 text-[#12A150] shrink-0" />
                <span>97% Approval</span>
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F0F7FE] border border-[#D5E7FC] flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-10 h-10 rounded-xl bg-white border border-[#D5E7FC] flex items-center justify-center text-[#D60000] shadow-2xs shrink-0">
                  <Truck className="w-5 h-5 text-[#D60000]" />
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="text-sm font-black text-slate-900 leading-tight">MH 10 AB 1234</h4>
                  <p className="text-xs text-slate-500 font-medium leading-snug">14-ton Closed Body · 160 Trips</p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[#10B981] text-white text-[11px] font-bold flex items-center gap-0.5 shrink-0">
                <span>Active</span>
                <ChevronRight className="w-3 h-3 text-white" />
              </span>
            </div>

            <div className="space-y-2 pt-1">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#1E40AF] block">
                QUICK ACTIONS
              </span>
              <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-2.5 text-xs">
                {QUICK_ACTION_LABELS.map((label) => (
                  <a
                    key={label}
                    href="#download-app"
                    onClick={scrollToDownloadApp}
                    className="p-3 rounded-xl bg-white border border-slate-200 hover:border-[#D60000] text-slate-900 font-bold flex items-center justify-between gap-2 shadow-2xs hover:shadow-xs transition-all cursor-pointer"
                  >
                    <span className="min-w-0 truncate">{label}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  </a>
                ))}
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F0F7FE] border border-[#D5E7FC] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-9 h-9 rounded-xl bg-white border border-[#D5E7FC] flex items-center justify-center text-[#3B82F6] shrink-0 shadow-2xs">
                  <Bell className="w-4 h-4 text-[#3B82F6]" />
                </div>
                <div className="min-w-0">
                  <h5 className="text-xs font-black text-slate-900">New Booking Request!</h5>
                  <p className="text-[11px] text-slate-500 font-medium">
                    Sangli to Pune, 10 Tonnes load
                  </p>
                </div>
              </div>
              <a
                href="#download-app"
                onClick={scrollToDownloadApp}
                className="w-full min-[400px]:w-auto text-center px-4 py-1.5 rounded-full bg-[#D60000] hover:bg-[#B80000] active:bg-[#990000] text-white text-xs font-bold shadow-xs transition-colors shrink-0 btn-lift cursor-pointer"
              >
                Review
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default ForDriversSection;
