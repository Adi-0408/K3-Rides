import React from 'react';
import { ShieldCheck, UserCheck, CreditCard } from 'lucide-react';

const VERIFICATION_CARDS = [
  {
    icon: UserCheck,
    title: 'Driver Identity Verification',
    desc: "We check every driver's identity before they can post a trip.",
    checks: ['Aadhaar verified', 'Mobile number confirmed', 'Response time tracked on account'],
  },
  {
    icon: CreditCard,
    title: 'Vehicle & RC Validation',
    desc: 'We check RC document to confirm truck details and ownership.',
    checks: ['RC verified', 'Tonnage confirmed', 'Truck details audit checks'],
  },
  {
    icon: ShieldCheck,
    title: 'Platform Governance & KYC',
    desc: 'Our team reviews KYC and driver activity to keep the platform reliable.',
    checks: ['KYC approved by our team', 'Activity monitored', 'Dedicated support'],
  },
];

const TrustVerificationSection = () => (
  <section
    id="trust-verification"
    className="relative py-16 md:py-24 bg-transparent overflow-hidden scroll-mt-20 reveal-on-scroll"
  >
    <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center max-w-3xl mx-auto space-y-3 mb-12 sm:mb-16">
        <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-black bg-white px-3.5 py-1.5 rounded-full border border-[#CFE8FF] shadow-xs animate-float-gentle">
          <ShieldCheck className="w-3.5 h-3.5 text-[#D60000]" />
          <span>Verification</span>
        </span>
        <h2 className="text-3xl sm:text-4xl md:text-[46px] font-black text-black font-['Outfit'] tracking-tight">
          Verified Drivers.
          <br />
          Confirmed Vehicles.
        </h2>
        <div>
          <p className="text-xs sm:text-sm md:text-base text-slate-800 font-medium inline-block bg-white/85 backdrop-blur-xs px-4 py-1.5 rounded-2xl sm:rounded-full border border-white/60 shadow-2xs">
            We verify every driver and truck, so you can book with confidence.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 lg:gap-8">
        {VERIFICATION_CARDS.map(({ icon: Icon, title, desc, checks }) => (
          <div
            key={title}
            className="bg-white p-5 sm:p-7 rounded-3xl border border-[#CFE8FF] shadow-sm hover:border-[#D60000] hover:shadow-md transition-all space-y-5 flex flex-col justify-between card-hover-lift"
          >
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#CFE8FF] border border-[#B8DCFF] flex items-center justify-center text-[#D60000]">
                <Icon className="w-6 h-6 text-[#D60000]" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-black font-['Outfit']">{title}</h3>
                <p className="text-xs text-slate-500 mt-1">{desc}</p>
              </div>
            </div>

            <div className="pt-4 border-t border-[#CFE8FF] space-y-2.5 text-xs text-slate-600">
              {checks.map((item) => (
                <div key={item} className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default TrustVerificationSection;
