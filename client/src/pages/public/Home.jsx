import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { api } from '../../services/api';
import DriverRegistrationModal from '../../components/modals/DriverRegistrationModal';
import PartLoadBookingModal from '../../components/modals/PartLoadBookingModal';
import TruckLoader from '../../components/common/TruckLoader';
import HeroSection from '../../components/landing/HeroSection';
import AboutSection from '../../components/landing/AboutSection';
import PanIndiaSection from '../../components/landing/PanIndiaSection';
import HowItWorksSection from '../../components/landing/HowItWorksSection';
import FleetMonitorSection from '../../components/landing/FleetMonitorSection';
import ForDriversSection from '../../components/landing/ForDriversSection';
import TrustVerificationSection from '../../components/landing/TrustVerificationSection';
import DownloadAppSection from '../../components/landing/DownloadAppSection';
import TruckRoutesSection from '../../components/landing/TruckRoutesSection';
import PartLoadsSection from '../../components/landing/PartLoadsSection';
import DriverContactModal from '../../components/landing/DriverContactModal';

const HASH_ALIASES = {
  'available-trucks': 'for-customers',
  'find-verified-trucks': 'for-customers',
  'put-your-truck-to-work': 'for-drivers',
  verification: 'trust-verification',
  'delivery-network': 'pan-india',
  'start-transporting': 'download-app',
};

const Home = () => {
  const location = useLocation();
  const [selectedDriverModal, setSelectedDriverModal] = useState(null);
  const [isDriverModalOpen, setIsDriverModalOpen] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [selectedTruckForBooking] = useState(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);

  // Initial loader dismiss after 650ms
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsInitialLoading(false);
    }, 650);
    return () => clearTimeout(timer);
  }, []);

  // Scroll reveal Intersection Observer - repeats whenever user scrolls away and back
  useEffect(() => {
    const elements = document.querySelectorAll(
      '.reveal-on-scroll, .map-image-box-premium, .premium-card-stagger, .card-slide-left, .card-slide-right, .hero-split-container'
    );
    if (!elements.length) return;

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
            } else {
              entry.target.classList.remove('is-visible');
            }
          });
        },
        { threshold: 0.04, rootMargin: '0px 0px -10px 0px' }
      );

      elements.forEach((el) => observer.observe(el));
      return () => observer.disconnect();
    }
    elements.forEach((el) => el.classList.add('is-visible'));
  }, []);

  // Scroll to hash only on deliberate user hash navigation, NOT on page refresh
  useEffect(() => {
    const navEntries =
      typeof performance !== 'undefined' ? performance.getEntriesByType('navigation') : [];
    const isReload = navEntries.length > 0 && navEntries[0].type === 'reload';

    if (isReload) {
      if (window.location.hash) {
        window.history.replaceState(null, '', window.location.pathname);
      }
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      return;
    }

    const scrollToTarget = () => {
      const hash = window.location.hash || location.hash;
      if (!hash) return;
      const rawId = hash.replace('#', '');
      const id = HASH_ALIASES[rawId] || rawId;
      const el = document.getElementById(id);
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      }
    };

    if (window.location.hash) {
      scrollToTarget();
    }
    window.addEventListener('hashchange', scrollToTarget);
    return () => window.removeEventListener('hashchange', scrollToTarget);
  }, [location.pathname, location.hash]);

  const handleOpenWhatsApp = (truck) => {
    const text = encodeURIComponent(
      `Hello K3 Transport Driver (${truck.driverName}), I am inquiring about your ${truck.type} for the ${truck.origin} to ${truck.destination} corridor.`
    );
    window.open(`https://wa.me/919156676555?text=${text}`, '_blank');
  };

  return (
    <div className="bg-transparent text-black min-h-screen selection:bg-[#D60000] selection:text-white relative">
      {isInitialLoading && <TruckLoader message="Connecting India's Freight Network..." />}

      <HeroSection />
      <AboutSection />
      <PanIndiaSection />
      <HowItWorksSection />
      <FleetMonitorSection />
      <ForDriversSection />
      <TrustVerificationSection />
      <DownloadAppSection />
      <PartLoadsSection />
      <TruckRoutesSection />

      <DriverContactModal
        truck={selectedDriverModal}
        onClose={() => setSelectedDriverModal(null)}
        onWhatsApp={handleOpenWhatsApp}
      />

      <DriverRegistrationModal
        isOpen={isDriverModalOpen}
        onClose={() => setIsDriverModalOpen(false)}
      />

      <PartLoadBookingModal
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        truck={selectedTruckForBooking}
        onBookingSuccess={() => {
          api.getSharedRoutes().catch(() => {});
        }}
      />
    </div>
  );
};

export default Home;
