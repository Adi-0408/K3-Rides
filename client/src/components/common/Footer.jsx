import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="relative z-10 bg-transparent text-slate-800 pt-10 pb-6 border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10 pb-8 border-b border-slate-200/70">
          {/* Col 1: K3 TRANSPORT BRANDING */}
          <div className="space-y-4">
            <Link to="/" className="inline-block group">
              <img
                src="/images/k3-rides-logo.png"
                alt="K3 Rides"
                className="h-16 w-auto rounded-xl object-contain transition-transform duration-300 group-hover:scale-105"
              />
            </Link>

            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-normal max-w-sm">
              A smart truck booking platform connecting shippers and verified truck drivers across India for inter-city route trips, return trips, and freight transportation.
            </p>
          </div>

          {/* Col 2: PLATFORM */}
          <div className="space-y-3">
            <h4 className="text-xs sm:text-sm font-extrabold text-[#FF202A] uppercase tracking-wider font-['Outfit'] drop-shadow-[0_0_8px_rgba(255,32,42,0.35)]">
              PLATFORM
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-800">
              <li>
                <Link
                  to="/#truck-routes"
                  className="inline-block hover:text-[#FF202A] hover:drop-shadow-[0_0_8px_rgba(255,32,42,0.65)] hover:translate-x-0.5 transition-all duration-200"
                >
                  Find Trucks
                </Link>
              </li>
              <li>
                <Link
                  to="/#for-customers"
                  className="inline-block hover:text-[#FF202A] hover:drop-shadow-[0_0_8px_rgba(255,32,42,0.65)] hover:translate-x-0.5 transition-all duration-200"
                >
                  For Customers
                </Link>
              </li>
              <li>
                <Link
                  to="/#for-drivers"
                  className="inline-block hover:text-[#FF202A] hover:drop-shadow-[0_0_8px_rgba(255,32,42,0.65)] hover:translate-x-0.5 transition-all duration-200"
                >
                  For Drivers
                </Link>
              </li>
              <li>
                <Link
                  to="/#trust-verification"
                  className="inline-block hover:text-[#FF202A] hover:drop-shadow-[0_0_8px_rgba(255,32,42,0.65)] hover:translate-x-0.5 transition-all duration-200"
                >
                  Verification
                </Link>
              </li>
              <li>
                <Link
                  to="/#truck-routes"
                  className="inline-block hover:text-[#FF202A] hover:drop-shadow-[0_0_8px_rgba(255,32,42,0.65)] hover:translate-x-0.5 transition-all duration-200"
                >
                  Truck Routes
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: QUICK LINKS */}
          <div className="space-y-3">
            <h4 className="text-xs sm:text-sm font-extrabold text-[#FF202A] uppercase tracking-wider font-['Outfit'] drop-shadow-[0_0_8px_rgba(255,32,42,0.35)]">
              QUICK LINKS
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-800">
              <li>
                <Link
                  to="/#how-it-works"
                  className="inline-block hover:text-[#FF202A] hover:drop-shadow-[0_0_8px_rgba(255,32,42,0.65)] hover:translate-x-0.5 transition-all duration-200"
                >
                  How it Works
                </Link>
              </li>
              <li>
                <Link
                  to="/#for-customers"
                  className="inline-block hover:text-[#FF202A] hover:drop-shadow-[0_0_8px_rgba(255,32,42,0.65)] hover:translate-x-0.5 transition-all duration-200"
                >
                  Smart Rates
                </Link>
              </li>
              <li>
                <Link
                  to="/admin/login"
                  className="inline-block hover:text-[#FF202A] hover:drop-shadow-[0_0_8px_rgba(255,32,42,0.65)] hover:translate-x-0.5 transition-all duration-200"
                >
                  Admin Panel
                </Link>
              </li>
              <li>
                <Link
                  to="/#trust-verification"
                  className="inline-block hover:text-[#FF202A] hover:drop-shadow-[0_0_8px_rgba(255,32,42,0.65)] hover:translate-x-0.5 transition-all duration-200"
                >
                  Contact Support
                </Link>
              </li>
              <li>
                <Link
                  to="/#trust-verification"
                  className="inline-block hover:text-[#FF202A] hover:drop-shadow-[0_0_8px_rgba(255,32,42,0.65)] hover:translate-x-0.5 transition-all duration-200"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  to="/#trust-verification"
                  className="inline-block hover:text-[#FF202A] hover:drop-shadow-[0_0_8px_rgba(255,32,42,0.65)] hover:translate-x-0.5 transition-all duration-200"
                >
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: CONTACT & ADDRESS */}
          <div className="space-y-3">
            <h4 className="text-xs sm:text-sm font-extrabold text-[#FF202A] uppercase tracking-wider font-['Outfit'] drop-shadow-[0_0_8px_rgba(255,32,42,0.35)]">
              CONTACT & ADDRESS
            </h4>
            <div className="space-y-3 text-xs sm:text-sm text-slate-800">
              <div className="flex items-start gap-2.5">
                <div className="w-5 h-5 rounded-full bg-red-50 flex items-center justify-center shrink-0 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-[#FF202A] fill-[#FF202A]" />
                </div>
                <span className="leading-relaxed">
                  Market Yard, Opposite Vasant Market, Sangli, Maharashtra 416416, India
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="w-5 h-5 rounded-full bg-red-50 flex items-center justify-center shrink-0">
                  <Phone className="w-3.5 h-3.5 text-[#FF202A] fill-[#FF202A]" />
                </div>
                <a
                  href="tel:+919156676555"
                  className="font-semibold hover:text-[#FF202A] hover:drop-shadow-[0_0_8px_rgba(255,32,42,0.65)] transition-all duration-200"
                >
                  +91 91566 76555
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="w-5 h-5 rounded-full bg-red-50 flex items-center justify-center shrink-0">
                  <Mail className="w-3.5 h-3.5 text-[#FF202A]" />
                </div>
                <a
                  href="mailto:support@k3transport.com"
                  className="font-medium break-all sm:break-normal hover:text-[#FF202A] hover:drop-shadow-[0_0_8px_rgba(255,32,42,0.65)] transition-all duration-200"
                >
                  support@k3transport.com
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 pb-12 sm:pb-0 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 text-xs text-slate-600 text-center sm:text-left sm:pr-14">
          <p>© 2026 K3 Transport. All rights reserved.</p>

          <div className="flex items-center gap-4">
            <span className="hover:text-[#FF202A] transition-colors cursor-pointer">
              Terms & Policies
            </span>
            <span className="text-slate-400">·</span>
            <span className="hover:text-[#FF202A] transition-colors cursor-pointer">
              Security Guarantee
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
