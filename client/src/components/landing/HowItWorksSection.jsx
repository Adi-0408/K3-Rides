import React, { useState } from 'react';
import {
  UserCheck,
  Search,
  PhoneCall,
  ShieldCheck,
  Truck,
  ClipboardList,
  CheckCircle2,
} from 'lucide-react';

const CUSTOMER_STEPS = [
  {
    id: 1,
    num: '01',
    stepClass: 'process-step-1',
    icon: UserCheck,
    title: 'Quick Registration',
    summary:
      'Sign up in seconds using your 10-digit mobile number and receive instant OTP verification.',
    detail:
      'No paperwork needed. Shippers and businesses can sign in with mobile OTP verification to start searching verified trucks and direct rates immediately.',
  },
  {
    id: 2,
    num: '02',
    stepClass: 'process-step-2',
    icon: Search,
    title: 'Browse Available Trucks',
    summary:
      'Filter available trucks by city, route, tonnage capacity, body type (open body or container).',
    detail:
      'Choose between 10T Open Body, 14T Closed Containers, or 16T Multi-Axle carriers. View distance, estimated travel time, and fair pricing without hidden brokerage.',
  },
  {
    id: 3,
    num: '03',
    stepClass: 'process-step-3',
    icon: PhoneCall,
    title: 'Direct Driver Connect',
    summary:
      'Call or WhatsApp verified drivers directly to confirm rates, timing, and dispatch.',
    detail:
      "Click 'Call Driver' or 'WhatsApp' on any listing to communicate directly with Aadhaar-verified drivers. Confirm cargo placement without middleman commissions.",
  },
];

const OWNER_STEPS = [
  {
    num: '01',
    icon: ShieldCheck,
    title: 'Onboarding & KYC',
    desc: 'Register mobile number and complete Aadhaar & RC verification checks.',
  },
  {
    num: '02',
    icon: Truck,
    title: 'Register Vehicle Specs',
    desc: 'Add truck number, body type, tonnage capacity, and vehicle photos for matching.',
  },
  {
    num: '03',
    icon: ClipboardList,
    title: 'Post Available Trips',
    desc: 'Publish route trips or return trips so shippers can find and contact you directly.',
  },
  {
    num: '04',
    icon: CheckCircle2,
    title: 'Receive Bookings & Bilty',
    desc: 'Accept customer requests and generate digital bilty records for completed hauls.',
  },
];

const HowItWorksSection = () => {
  const [howItWorksTab, setHowItWorksTab] = useState('customers');
  const [expandedStep, setExpandedStep] = useState(null);

  const toggleStep = (index) => {
    setExpandedStep((prev) => (prev === index ? null : index));
  };

  return (
    <section
      id="how-it-works"
      className="relative py-16 md:py-24 bg-transparent border-y border-[#CFE8FF]/60 scroll-mt-20 overflow-hidden reveal-on-scroll"
    >
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
          <div className="space-y-2">
            <span className="inline-block text-xs font-black text-[#1E40AF] uppercase tracking-wider bg-white/90 px-3.5 py-1 rounded-full border border-[#CFE8FF] shadow-2xs">
              The transportation process
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-[46px] font-black text-slate-900 font-['Outfit'] tracking-tight drop-shadow-xs">
              Simple. Direct. Verified.
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 font-medium drop-shadow-2xs">
              A simple way to connect shippers and truck owners.
            </p>
          </div>

          <div className="flex w-full sm:w-auto sm:inline-flex p-1.5 rounded-xl bg-white/90 border border-[#CFE8FF] shadow-xs shrink-0">
            <button
              type="button"
              onClick={() => setHowItWorksTab('customers')}
              className={`flex-1 sm:flex-initial px-3 sm:px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                howItWorksTab === 'customers'
                  ? 'bg-[#CFE8FF] text-black border border-[#B8DCFF] shadow-xs'
                  : 'text-slate-600 hover:text-black'
              }`}
            >
              For Customers
            </button>
            <button
              type="button"
              onClick={() => setHowItWorksTab('owners')}
              className={`flex-1 sm:flex-initial px-3 sm:px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                howItWorksTab === 'owners'
                  ? 'bg-[#CFE8FF] text-black border border-[#B8DCFF] shadow-xs'
                  : 'text-slate-600 hover:text-black'
              }`}
            >
              For Truck Owners
            </button>
          </div>
        </div>

        {howItWorksTab === 'customers' ? (
          <div className="space-y-4">
            {CUSTOMER_STEPS.map(({ id, num, stepClass, icon: Icon, title, summary, detail }) => (
              <div
                key={id}
                onClick={() => toggleStep(id)}
                className={`process-step-item ${stepClass} bg-white p-5 sm:p-7 rounded-2xl border border-[#CFE8FF] shadow-sm hover:border-[#D60000] hover:shadow-md transition-all cursor-pointer group card-hover-lift`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                  <div className="flex items-center justify-between sm:justify-start gap-3 sm:gap-6 shrink-0">
                    <div className="flex items-center gap-3 sm:gap-6">
                      <span className="text-2xl sm:text-4xl font-black text-black font-['Outfit'] tracking-tight sm:w-14 shrink-0">
                        {num}
                      </span>
                      <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#CFE8FF] border border-[#B8DCFF] flex items-center justify-center text-[#D60000] shrink-0 group-hover:scale-105 transition-transform">
                        <Icon className="w-5 h-5 text-[#D60000]" />
                      </div>
                    </div>
                    <span className="sm:hidden text-xl font-bold text-slate-400 group-hover:text-[#D60000] transition-colors shrink-0 w-6 text-center">
                      {expandedStep === id ? '−' : '+'}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base sm:text-lg font-bold text-black">{title}</h3>
                    <p className="text-xs sm:text-sm text-slate-500 mt-0.5 leading-relaxed">{summary}</p>
                  </div>
                  <span className="hidden sm:block text-xl font-bold text-slate-400 group-hover:text-[#D60000] transition-colors shrink-0 w-6 text-center">
                    {expandedStep === id ? '−' : '+'}
                  </span>
                </div>

                {expandedStep === id && (
                  <div className="mt-4 pt-4 border-t border-[#CFE8FF]/60 text-xs sm:text-sm text-slate-600 pl-0 sm:pl-20 animate-fade-up">
                    <p className="leading-relaxed">{detail}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 animate-fade-up">
            {OWNER_STEPS.map(({ num, icon: Icon, title, desc }) => (
              <div
                key={num}
                className="group relative bg-white p-7 sm:p-8 rounded-3xl border border-[#CFE8FF] shadow-xs hover:border-[#D60000] hover:shadow-md transition-all duration-300 card-hover-lift flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-5 sm:mb-6">
                    <span className="text-3xl sm:text-4xl font-black text-slate-900 font-['Outfit'] tracking-tight">
                      {num}
                    </span>
                    <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-[#EAF5FF] border border-[#CFE8FF] flex items-center justify-center text-[#1E3A8A] group-hover:scale-105 group-hover:border-[#D60000] group-hover:text-[#D60000] transition-all">
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-slate-900 font-['Outfit'] tracking-tight">
                    {title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-2 font-medium leading-relaxed">
                    {desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default HowItWorksSection;
