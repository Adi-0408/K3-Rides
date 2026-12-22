import React, { useEffect, useRef, useState } from 'react';
import { Truck, Check, UserCheck, Radio, ArrowRight, MapPin, Search } from 'lucide-react';
import HeroRoad from './HeroRoad';
import { scrollToDownloadApp } from './homeData';

const HeroSection = () => {
  const heroVideoRef = useRef(null);
  const heroVideoContainerRef = useRef(null);
  const heroContentRef = useRef(null);
  const [, setIsVideoPlaying] = useState(true);
  const [isFullScreen, setIsFullScreen] = useState(false);

  useEffect(() => {
    if (heroVideoRef.current) {
      heroVideoRef.current.play().catch(() => {});
    }
    const handleFsChange = () => {
      setIsFullScreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  useEffect(() => {
    const el = heroContentRef.current;
    if (!el) return;

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              el.classList.add('is-visible');
            } else {
              el.classList.remove('is-visible');
            }
          });
        },
        { threshold: 0.12, rootMargin: '60px 0px -40px 0px' }
      );

      observer.observe(el);
      return () => observer.disconnect();
    }
    el.classList.add('is-visible');
  }, []);

  return (
    <section className="relative pt-0 pb-20 md:pb-28 overflow-hidden bg-transparent">
      <div
        className={`relative w-full mb-8 sm:mb-12 z-10 bg-black overflow-hidden ${
          isFullScreen
            ? 'h-screen max-h-screen'
            : 'aspect-[16/9] min-h-[210px] max-h-[58vh] sm:min-h-[300px] lg:aspect-auto lg:h-[calc(100dvh-5rem)] lg:max-h-[780px]'
        }`}
      >
        <div
          ref={heroVideoContainerRef}
          className="group relative w-full h-full overflow-hidden shadow-2xl bg-black flex items-center justify-center select-none"
        >
          <video
            ref={heroVideoRef}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            poster="/videos/truck-video-poster.jpg"
            className="w-full h-full object-cover object-top select-none pointer-events-none"
            style={{
              imageRendering: 'auto',
              WebkitBackfaceVisibility: 'hidden',
              transform: 'translateZ(0)',
            }}
            onPlay={() => setIsVideoPlaying(true)}
            onPause={() => setIsVideoPlaying(false)}
          >
            <source src="/videos/truck-video.mp4" type="video/mp4" />
            <img
              src="/videos/truck-video.gif"
              alt="K3 Transport Moving Your Business Forward - High Definition Fleet Video"
              className="w-full h-full object-cover object-top select-none"
            />
          </video>

          <div className="absolute top-4 left-4 sm:top-6 sm:left-6 z-20 flex items-center gap-2.5 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full bg-black/60 backdrop-blur-md border border-white/25 text-white shadow-xl pointer-events-none select-none">
            <span className="relative flex h-3 w-3 items-center justify-center">
              <span className="animate-live-ripple absolute inline-flex h-full w-full rounded-full bg-[#FF202A]"></span>
              <span className="animate-live-dot relative inline-flex rounded-full h-2.5 w-2.5 bg-[#FF1E27]"></span>
            </span>
            <span className="text-xs sm:text-sm font-bold tracking-wide">K3 Live Fleet</span>
          </div>
        </div>
      </div>

      <div
        ref={heroContentRef}
        className="hero-split-container max-w-4xl mx-auto px-4 sm:px-6 text-center relative z-10 space-y-6"
      >
        <div className="hero-split-top space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-2xl sm:rounded-full bg-white border border-[#CFE8FF] shadow-xs text-xs sm:text-sm font-semibold text-black max-w-full animate-float-gentle text-left sm:text-center">
            <div className="w-5 h-5 rounded-full bg-[#CFE8FF] flex items-center justify-center text-[#D60000] shrink-0">
              <Truck className="w-3.5 h-3.5" />
            </div>
            <span>India's direct network for shippers and truck owners.</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 sm:px-3 sm:py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] sm:text-xs font-semibold shadow-2xs hover:scale-105 transition-transform select-none">
              <Truck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <Check className="w-3 h-3 stroke-[2.5] text-emerald-600 shrink-0 -ml-0.5" />
              <span>Verified Trucks</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 sm:px-3 sm:py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] sm:text-xs font-semibold shadow-2xs hover:scale-105 transition-transform select-none">
              <UserCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <Check className="w-3 h-3 stroke-[2.5] text-emerald-600 shrink-0 -ml-0.5" />
              <span>Verified Drivers</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 sm:px-3 sm:py-1 rounded-full bg-[#FEE2E2] border border-[#D60000]/30 text-[#991B1B] text-[11px] sm:text-xs font-semibold shadow-2xs hover:scale-105 transition-transform select-none">
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#D60000]"></span>
              </span>
              <Radio className="w-3.5 h-3.5 text-[#D60000] shrink-0" />
              <span>Live Logistics Network</span>
            </span>
          </div>

          <div className="space-y-1 sm:space-y-2">
            <h1 className="text-[2rem] min-[380px]:text-4xl sm:text-5xl md:text-6xl lg:text-[68px] font-black text-black tracking-tight leading-[1.1] font-['Outfit']">
              Book Trucks.
              <br />
              <span className="text-black">Find Loads.</span>
            </h1>
            <p className="text-lg sm:text-2xl md:text-3xl font-bold text-black/90 font-['Outfit'] pt-1">
              Everything under one hood.
            </p>
          </div>
        </div>

        <div className="hero-split-bottom space-y-6">
          <div>
            <p className="text-sm sm:text-base md:text-lg text-slate-800 max-w-2xl mx-auto font-medium inline-block bg-white/80 backdrop-blur-xs px-4 py-1.5 rounded-2xl sm:rounded-full border border-white/60 shadow-2xs">
              Book a truck, or find a load for yours. No middlemen · no commission
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-3.5 pt-3">
            <a
              href="#download-app"
              onClick={scrollToDownloadApp}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 sm:px-7 sm:py-3.5 rounded-xl bg-[#D60000] hover:bg-[#B80000] active:bg-[#990000] text-white text-sm sm:text-[15px] font-bold shadow-md hover:shadow-lg transition-all group btn-lift cursor-pointer"
            >
              <span>Get Started / Book a Truck</span>
              <ArrowRight className="w-4 h-4 text-white group-hover:translate-x-1 transition-transform" />
            </a>

            <a
              href="#download-app"
              onClick={scrollToDownloadApp}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 sm:px-7 sm:py-3.5 rounded-xl bg-white hover:bg-[#EAF5FF] text-black border border-[#CFE8FF] hover:border-[#D60000] text-sm sm:text-[15px] font-bold shadow-xs hover:shadow transition-all btn-lift cursor-pointer"
            >
              <UserCheck className="w-4 h-4 text-[#D60000]" />
              <span>Register / Post Truck</span>
            </a>
          </div>

          <div className="pt-6 max-w-2xl mx-auto">
            <div className="bg-white/95 backdrop-blur p-2.5 sm:p-3 rounded-2xl border border-[#CFE8FF] shadow-xs flex flex-col sm:flex-row items-center gap-2.5 text-xs sm:text-sm card-hover-lift">
              <div className="flex-1 min-w-0 flex items-center gap-2 px-3 py-2 w-full bg-[#EAF5FF]/60 rounded-xl border border-[#CFE8FF]/60">
                <MapPin className="w-4 h-4 text-[#D60000] shrink-0" />
                <span className="text-slate-500 font-semibold shrink-0">Pickup:</span>
                <span className="font-bold text-black truncate">Sangli / Pune</span>
              </div>
              <div className="flex-1 min-w-0 flex items-center gap-2 px-3 py-2 w-full bg-[#EAF5FF]/60 rounded-xl border border-[#CFE8FF]/60">
                <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="text-slate-500 font-semibold shrink-0">Drop:</span>
                <span className="font-bold text-black truncate">Mumbai / Pan India</span>
              </div>
              <a
                href="#download-app"
                onClick={scrollToDownloadApp}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#D60000] hover:bg-[#B80000] active:bg-[#990000] text-white border border-[#D60000] font-bold whitespace-nowrap shadow-2xs hover:shadow transition-all flex items-center justify-center gap-1.5 btn-lift cursor-pointer"
              >
                <Search className="w-3.5 h-3.5 text-white" />
                <span>Search Fleet</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      <HeroRoad />
    </section>
  );
};

export default HeroSection;
