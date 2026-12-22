import React, { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';

const PublicLayout = () => {
  const location = useLocation();
  const isAuthPage = false;
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 350);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  return (
    <div className={`min-h-screen flex flex-col bg-transparent ${isAuthPage ? 'h-screen overflow-hidden' : ''}`}>
      <Navbar />
      <main className={`flex-1 ${isAuthPage ? 'h-[calc(100vh-5rem)] overflow-hidden flex flex-col' : ''}`}>
        <Outlet />
      </main>
      {!isAuthPage && <Footer />}

      {/* Floating Back to Top Button: Red matching the new K3 logo */}
      {!isAuthPage && (
        <button
          onClick={scrollToTop}
          type="button"
          aria-label="Back to top"
          className={`fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#FF202A] hover:bg-[#D60000] active:bg-[#B80000] text-white shadow-[0_0_15px_rgba(255,32,42,0.6)] hover:shadow-[0_0_25px_rgba(255,32,42,0.95)] hover:scale-110 active:scale-95 transition-all duration-300 transform group flex items-center justify-center cursor-pointer ${
            showBackToTop
              ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
              : 'opacity-0 translate-y-6 scale-75 pointer-events-none'
          }`}
        >
          <ArrowUp className="w-5 h-5 text-white stroke-[2.5] group-hover:-translate-y-1 transition-transform duration-200" />
        </button>
      )}
    </div>
  );
};

export default PublicLayout;
