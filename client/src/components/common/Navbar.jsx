import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import {
  Truck,
  Bell,
  User,
  LogOut,
  Menu,
  X,
  ChevronDown,
  Compass,
  Calendar,
  CreditCard,
  Download,
  Smartphone,
  CheckCircle2,
  ExternalLink
} from 'lucide-react';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [downloadModalOpen, setDownloadModalOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  // Dynamic sticky navbar scroll state
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close all dropdowns whenever route or section changes
  useEffect(() => {
    setNotifDropdownOpen(false);
    setProfileDropdownOpen(false);
    setMobileMenuOpen(false);
  }, [location.pathname, location.hash]);

  // Close dropdowns when clicking anywhere outside or on another section
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifDropdownOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    logout();
    setProfileDropdownOpen(false);
    navigate('/');
  };

  // Exactly the 5 menu items in the exact order requested
  const navLinks = [
    { name: 'How It Works', path: '#how-it-works' },
    { name: 'For Customers', path: '#for-customers' },
    { name: 'For Drivers', path: '#for-drivers' },
    { name: 'Download App', path: '#download-app' },
    { name: 'Trust & Verification', path: '#trust-verification' },
  ];

  const handleNavClick = (e, link) => {
    e.preventDefault();
    setNotifDropdownOpen(false);
    setProfileDropdownOpen(false);
    setMobileMenuOpen(false);

    const targetId = link.path.startsWith('#')
      ? link.path.substring(1)
      : link.path.replace(/^\//, '').replace(/^#/, '');

    if (location.pathname === '/') {
      const element = document.getElementById(targetId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
        window.history.pushState(null, '', `#${targetId}`);
      }
    } else {
      navigate(`/#${targetId}`);
    }
  };

  const displayName = user?.name ? user.name.split(' ')[0] : 'Sanika';
  const displayInitial = displayName.charAt(0).toUpperCase();

  return (
    <>
      <nav
        className={`sticky top-0 z-40 transition-all duration-300 ease-out border-b ${
          isScrolled
            ? 'bg-white/95 backdrop-blur-md shadow-md border-[#CFE8FF]'
            : 'bg-white/90 backdrop-blur-sm shadow-2xs border-[#CFE8FF]/60'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            className={`flex justify-between items-center transition-all duration-300 ${
              isScrolled ? 'h-16' : 'h-20'
            }`}
          >
            {/* Logo: Exact K3 Transport Logo from Image 1 */}
            <Link to="/" className="flex items-center group shrink-0 select-none py-1">
              <img
                src="/images/k3-rides-logo.png"
                alt="K3 Rides"
                className="h-10 sm:h-12 md:h-14 lg:h-16 w-auto rounded-xl object-contain transition-transform duration-200 group-hover:scale-[1.02]"
              />
            </Link>

            {/* Desktop Navigation Links - Exact 5 menu items in exact order with Red Underline Hover Effect */}
            <div className="hidden lg:flex items-center space-x-1 xl:space-x-2">
              {navLinks.map((link) => (
                <button
                  key={link.name}
                  type="button"
                  onClick={(e) => handleNavClick(e, link)}
                  className="group relative px-3.5 py-2 text-sm font-semibold text-slate-700 hover:text-[#DC2626] transition-colors duration-200 cursor-pointer whitespace-nowrap"
                >
                  <span className="relative inline-block pb-1">
                    {link.name}
                    <span className="absolute bottom-0 left-0 w-full h-[2.5px] bg-[#DC2626] rounded-full scale-x-0 group-hover:scale-x-100 transition-transform duration-250 ease-out origin-center" />
                  </span>
                </button>
              ))}
            </div>

            {/* Desktop Action Area: Download Button with warm red color matching Image 1 */}
            <div className="hidden lg:flex items-center">
              <a
                href="#download-app"
                onClick={(e) => {
                  e.preventDefault();
                  if (location.pathname === '/') {
                    const el = document.getElementById('download-app');
                    if (el) {
                      el.scrollIntoView({ behavior: 'smooth' });
                      window.history.pushState(null, '', '#download-app');
                    }
                  } else {
                    navigate('/#download-app');
                  }
                }}
                className="btn-lift inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] active:bg-[#991B1B] text-white text-sm font-bold shadow-sm hover:shadow-md transition-all cursor-pointer whitespace-nowrap"
              >
                Download App
              </a>
            </div>

            {/* Mobile Menu Button */}
            <div className="flex items-center gap-2 lg:hidden">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-xl text-black hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-[#CFE8FF]/60 border-b border-b-[#CFE8FF] shadow-lg px-4 pt-3 pb-6 space-y-3 max-h-[calc(100dvh-4rem)] overflow-y-auto animate-in slide-in-from-top-2 duration-150">
            {/* 5 Menu Options in exact order with Red Underline Hover Effect */}
            <div className="space-y-1">
              {navLinks.map((link) => (
                <button
                  key={link.name}
                  type="button"
                  onClick={(e) => handleNavClick(e, link)}
                  className="group w-full text-left block px-3.5 py-2.5 text-sm font-semibold text-slate-800 hover:text-[#DC2626] transition-colors cursor-pointer"
                >
                  <span className="relative inline-block pb-0.5">
                    {link.name}
                    <span className="absolute bottom-0 left-0 w-full h-[2px] bg-[#DC2626] rounded-full scale-x-0 group-hover:scale-x-100 transition-transform duration-250 ease-out origin-left" />
                  </span>
                </button>
              ))}
            </div>

            {/* Mobile Action Area: Download App Button */}
            <div className="pt-3 border-t border-[#CFE8FF]">
              <a
                href="#download-app"
                onClick={(e) => {
                  e.preventDefault();
                  setMobileMenuOpen(false);
                  if (location.pathname === '/') {
                    const el = document.getElementById('download-app');
                    if (el) {
                      el.scrollIntoView({ behavior: 'smooth' });
                      window.history.pushState(null, '', '#download-app');
                    }
                  } else {
                    navigate('/#download-app');
                  }
                }}
                className="w-full text-center py-2.5 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] active:bg-[#991B1B] text-white text-sm font-bold shadow-sm transition-all flex items-center justify-center cursor-pointer btn-lift"
              >
                Download App
              </a>
            </div>
          </div>
        )}
      </nav>

      {/* Download App Modal */}
      {downloadModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setDownloadModalOpen(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full max-h-[90dvh] overflow-y-auto p-5 sm:p-7 space-y-5 border-2 border-[#CFE8FF] shadow-2xl relative animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setDownloadModalOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-[#CFE8FF] border border-[#B8DCFF] flex items-center justify-center text-[#D60000] shrink-0">
                <Smartphone className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-black text-black font-['Outfit']">
                  Download K3 Transport App
                </h3>
                <p className="text-xs text-slate-500">
                  Direct truck booking & live load discovery on mobile
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#EAF5FF] border border-[#CFE8FF] space-y-2.5 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Instant OTP mobile login with zero paperwork</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>One-tap direct calling and WhatsApp to drivers</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Live GPS location telematics & route ETA alerts</span>
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              <a
                href="#download-android"
                onClick={(e) => {
                  e.preventDefault();
                  alert('K3 Transport Android APK v2.4 download started!');
                  setDownloadModalOpen(false);
                }}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-[#D60000] hover:bg-[#B80000] active:bg-[#990000] text-white text-xs font-bold shadow-sm transition-all"
              >
                <Download className="w-4 h-4 text-white" />
                <span>Download Android App (APK v2.4)</span>
              </a>

              <a
                href="#download-ios"
                onClick={(e) => {
                  e.preventDefault();
                  alert('iOS App Store link: Opening K3 Transport Mobile App!');
                  setDownloadModalOpen(false);
                }}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-white hover:bg-[#EAF5FF] text-black border border-[#CFE8FF] text-xs font-bold shadow-xs transition-all"
              >
                <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                <span>Available on Google Play & App Store</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
