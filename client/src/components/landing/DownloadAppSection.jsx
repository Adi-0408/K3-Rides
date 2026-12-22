import React, { useEffect, useState } from 'react';
import { Download, ArrowUpRight, Truck, ShieldCheck, MapPin, PhoneCall } from 'lucide-react';
import { APP_SCREENSHOTS } from './homeData';

const APP_FEATURES = [
  {
    icon: Truck,
    title: 'Manage Freight Loads',
    desc: 'Post and manage your shipments on the go.',
  },
  {
    icon: ShieldCheck,
    title: 'Find Verified Trucks',
    desc: 'Filter trucks by tonnage, route, and rating.',
  },
  {
    icon: MapPin,
    title: 'Track Active Trips',
    desc: 'Track your trips and access live receipts.',
  },
  {
    icon: PhoneCall,
    title: 'Direct Driver Connect',
    desc: 'Call or WhatsApp drivers directly — no markup.',
  },
];

const StoreButtons = ({ compact = false }) => (
  <div className={`flex flex-wrap items-center gap-3 ${compact ? '' : 'justify-center w-full'}`}>
    <a
      href="#download-android"
      onClick={(e) => {
        e.preventDefault();
        alert('K3 Transport Android App download started! (APK v2.4)');
      }}
      className={`inline-flex items-center gap-2.5 ${
        compact ? 'px-3.5 py-2 btn-lift group cursor-pointer hover:shadow-lg' : 'px-4 py-2.5'
      } rounded-xl bg-black hover:bg-slate-900 text-white shadow-md transition-all border border-slate-800`}
    >
      <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none">
        <path d="M3.609 1.814L13.792 12 3.61 22.186a2.03 2.03 0 0 1-.61-1.464V3.278c0-.573.226-1.1.61-1.464z" fill="#00D2FF" />
        <path d="M17.18 8.613L4.998.577C4.542.277 4.02.164 3.609.35l10.183 10.183 3.388-1.92z" fill="#00F076" />
        <path d="M17.18 15.387l-3.388-1.92L3.609 23.65c.411.186.933.073 1.389-.227l12.182-8.036z" fill="#FF3A44" />
        <path d="M21.05 10.825l-3.87-2.212-3.388 3.387 3.388 3.387 3.87-2.212c1.267-.724 1.267-2.626 0-3.35z" fill="#FFC800" />
      </svg>
      <div className="text-left">
        <div className="text-[8px] uppercase tracking-wider text-slate-300 font-bold leading-none">
          GET IT ON
        </div>
        <div className="text-xs font-bold text-white tracking-tight leading-tight mt-0.5 font-['Outfit']">
          Google Play
        </div>
      </div>
    </a>

    <a
      href="#download-ios"
      onClick={(e) => {
        e.preventDefault();
        alert('Opening Apple App Store: K3 Transport Mobile App!');
      }}
      className={`inline-flex items-center gap-2.5 ${
        compact ? 'px-3.5 py-2 btn-lift group cursor-pointer hover:shadow-lg' : 'px-4 py-2.5'
      } rounded-xl bg-black hover:bg-slate-900 text-white shadow-md transition-all border border-slate-800`}
    >
      <svg className="w-5 h-5 shrink-0 fill-current text-white" viewBox="0 0 24 24">
        <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.84c.64-.78 1.08-1.86.96-2.95-1 .04-2.18.66-2.88 1.48-.61.71-1.14 1.83-1 2.9 1.11.09 2.25-.59 2.92-1.43z" />
      </svg>
      <div className="text-left">
        <div className="text-[8px] uppercase tracking-wider text-slate-300 font-bold leading-none">
          DOWNLOAD ON THE
        </div>
        <div className="text-xs font-bold text-white tracking-tight leading-tight mt-0.5 font-['Outfit']">
          App Store
        </div>
      </div>
    </a>
  </div>
);

const DownloadAppSection = () => {
  const [currentAppScreen, setCurrentAppScreen] = useState(0);

  useEffect(() => {
    const appTimer = setInterval(() => {
      setCurrentAppScreen((prev) => (prev + 1) % APP_SCREENSHOTS.length);
    }, 3000);
    return () => clearInterval(appTimer);
  }, []);

  return (
    <section
      id="download-app"
      className="relative w-full overflow-hidden bg-transparent py-12 xl:py-0 scroll-mt-20 reveal-on-scroll"
    >
      <div className="hidden xl:block relative w-full m-0 p-0">
        <div className="relative w-full aspect-[1454/728] select-none overflow-hidden">
          <img
            src="/images/k3-app-section-clean-hd.jpg"
            alt="K3 Transport Platform"
            className="w-full h-full object-cover pointer-events-none select-none block"
          />

          <div
            className="absolute flex flex-col justify-center text-left z-10"
            style={{ left: '3.8%', top: '6.5%', width: '46%', bottom: '6.5%' }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#D5E7FC] shadow-2xs mb-2.5 w-fit animate-float-gentle">
              <Download className="w-3.5 h-3.5 text-[#1E40AF]" />
              <span className="text-xs font-bold text-slate-800 tracking-tight">
                Download the K3 Transport App
              </span>
              <span className="w-4 h-4 rounded-full bg-[#D60000] flex items-center justify-center text-white shadow-2xs">
                <ArrowUpRight className="w-2.5 h-2.5 stroke-[2.5]" />
              </span>
            </div>

            <h2 className="text-2xl xl:text-3xl font-black text-[#0B1528] tracking-tight leading-[1.12] font-['Outfit'] mb-2">
              Everything you need,
              <br />
              <span className="text-[#D60000] relative inline-block">
                on your phone.
                <svg
                  className="absolute -bottom-1 left-0 w-full h-2 overflow-visible pointer-events-none"
                  viewBox="0 0 250 12"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M2 3.5C45 8 135 10.5 248 2.5C185 6.5 95 8 2 3.5Z" fill="#D60000" />
                  <path d="M10 6C65 9.5 155 10 238 5C175 7.5 85 8 10 6Z" fill="#D60000" />
                </svg>
              </span>
            </h2>

            <p className="text-xs xl:text-sm text-slate-600 font-medium max-w-md mb-3 leading-relaxed">
              Book trucks, post loads, and track trips — right from your phone.
            </p>

            <div className="space-y-2 mb-4">
              {APP_FEATURES.map(({ icon: Icon, title, desc }) => (
                <div key={title} className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-[#EBF4FE] border border-[#D5E7FC] flex items-center justify-center text-[#1E40AF] shrink-0 shadow-2xs">
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <h4 className="text-xs xl:text-sm font-bold text-slate-900 leading-snug">
                      {title}
                    </h4>
                    <p className="text-[11px] text-slate-500 font-medium">{desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <StoreButtons compact />
          </div>

          <div
            className="absolute z-10 overflow-hidden bg-[#040D1D] shadow-inner"
            style={{
              left: '74.2%',
              top: '7.5%',
              width: '18.9%',
              height: '79.1%',
              borderRadius: 'clamp(12px, 1.3vw, 20px)',
              transform: 'perspective(1200px) rotateY(-0.8deg) rotate(-1deg)',
              transformOrigin: 'center',
            }}
          >
            {APP_SCREENSHOTS.map((src, idx) => (
              <div
                key={idx}
                className={`absolute inset-0 transition-opacity duration-700 ease-in-out flex items-center justify-center ${
                  idx === currentAppScreen ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                }`}
              >
                <img
                  src={src}
                  alt={`K3 Transport App Screen ${idx + 1}`}
                  className="block w-full h-full object-cover object-top select-none"
                />
              </div>
            ))}
            <div
              className="absolute left-1/2 -translate-x-1/2 bg-black rounded-full z-20 pointer-events-none flex items-center justify-end pr-1.5 gap-1 shadow-sm"
              style={{ top: '2.46%', width: '28.78%', height: '3.16%' }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#101827] border border-slate-800" />
              <span className="w-1 h-1 rounded-full bg-[#052e16] border border-emerald-500/60" />
            </div>
          </div>
        </div>
      </div>

      <div className="xl:hidden max-w-xl mx-auto px-4 sm:px-6 w-full flex flex-col items-center gap-7 sm:gap-8 text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#D5E7FC] shadow-2xs max-w-full">
          <Download className="w-3.5 h-3.5 text-[#1E40AF] shrink-0" />
          <span className="text-xs font-bold text-slate-800 tracking-tight truncate">
            Download the K3 Transport App
          </span>
          <span className="w-4 h-4 rounded-full bg-[#D60000] flex items-center justify-center text-white shadow-2xs shrink-0">
            <ArrowUpRight className="w-2.5 h-2.5 stroke-[2.5]" />
          </span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-black text-[#0B1528] tracking-tight leading-tight font-['Outfit']">
          Everything you need,
          <br />
          <span className="text-[#D60000] relative inline-block">on your phone.</span>
        </h2>

        <p className="text-sm text-slate-600 font-medium max-w-md -mt-4 leading-relaxed">
          Book trucks, post loads, and track trips — right from your phone.
        </p>

        <div className="w-full space-y-3 text-left">
          {APP_FEATURES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[#EBF4FE] border border-[#D5E7FC] flex items-center justify-center text-[#1E40AF] shrink-0 shadow-2xs">
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 leading-snug">{title}</h4>
                <p className="text-xs text-slate-500 font-medium">{desc}</p>
              </div>
            </div>
          ))}
        </div>

        <StoreButtons />

        <div className="relative w-full max-w-[270px] sm:max-w-[300px] aspect-[9/18.8] bg-[#0A101D] rounded-[40px] sm:rounded-[44px] p-2.5 shadow-2xl border-[4px] border-slate-700/80 ring-1 ring-black/40 mt-2">
          <div className="absolute top-4 left-1/2 -translate-x-1/2 w-24 h-5 bg-black rounded-full z-30 flex items-center justify-end pr-2 gap-1.5 pointer-events-none">
            <span className="w-2.5 h-2.5 rounded-full bg-[#101827] border border-slate-800" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#052e16] border border-emerald-500/60" />
          </div>

          <div className="relative w-full h-full bg-[#040D1D] rounded-[34px] overflow-hidden">
            {APP_SCREENSHOTS.map((src, idx) => (
              <div
                key={idx}
                className={`absolute inset-0 transition-opacity duration-700 ease-in-out flex items-center justify-center ${
                  idx === currentAppScreen ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                }`}
              >
                <img
                  src={src}
                  alt={`K3 Transport App Screen ${idx + 1}`}
                  className="w-full h-full object-cover object-top select-none"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default DownloadAppSection;
