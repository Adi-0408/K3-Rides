import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  LifeBuoy,
  Phone,
  Mail,
  MessageCircle,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Send,
  Clock,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Ticket,
  Headphones,
  ArrowRight,
  Calculator,
  FileText,
  Package,
  Ban,
  Download,
  CreditCard,
  Tag,
  MessageSquare,
  User,
  Radio,
  Sparkles,
  MapPin,
  Check
} from 'lucide-react';

const DEFAULT_FAQS = [
  {
    q: 'How does K3 Transport calculate booking prices?',
    a: 'Prices are computed based on actual transit distance (km), the selected truck type’s base starting fare & per-km tariff, and freight weight. With K3 Transport, there are zero broker commissions or hidden surcharges.',
    icon: Calculator,
    iconColor: 'bg-[#D60000] text-[#F59E0B]',
  },
  {
    q: 'Can I track my booked truck in real-time with K3 Transport?',
    a: 'Yes! Every active booking features a unique Tracking ID. You can view the live interactive GPS map, current highway/hub coordinates, remaining distance, ETA, and verified driver contact numbers directly in our Track Vehicle portal.',
    icon: FileText,
    iconColor: 'bg-blue-100 text-[#2563EB]',
  },
  {
    q: 'What types of goods can I transport with K3 Transport?',
    a: 'We transport FMCG, agricultural produce (such as grains, turmeric, jaggery from Sangli market yard), industrial machinery, electronics, retail packages, raw materials, construction materials, and furniture. Hazardous and illegal substances are strictly prohibited.',
    icon: Package,
    iconColor: 'bg-indigo-100 text-[#4F46E5]',
  },
  {
    q: 'When and how can I cancel a booking?',
    a: 'Free cancellation is available up to 2 hours before the scheduled pickup time via your Customer Dashboard or by contacting our 24/7 priority phone desk. Once the driver reaches for loading, nominal cancellation charges apply.',
    icon: Ban,
    iconColor: 'bg-[#D60000] text-[#EA580C]',
  },
  {
    q: 'How do I download tax invoices?',
    a: 'Official GST-compliant tax invoices and trip receipts with complete GSTIN and payment breakdown can be downloaded as PDF files anytime from your My Bookings or Payments & Invoices dashboard.',
    icon: Download,
    iconColor: 'bg-sky-100 text-[#0284C7]',
  },
  {
    q: 'What payment modes are accepted?',
    a: 'We support UPI (GPay, PhonePe, Paytm), Net Banking, Credit/Debit cards, corporate NEFT/RTGS, and pre-arranged pay-on-pickup options.',
    icon: CreditCard,
    iconColor: 'bg-slate-100 text-black',
  },
];

const HelpSupport = () => {
  const { user } = useAuth();
  const [faqs, setFaqs] = useState(DEFAULT_FAQS);
  const [openFaq, setOpenFaq] = useState(0);

  // Support Ticket Form State
  const [ticketData, setTicketData] = useState({
    subject: '',
    category: 'Booking Issue',
    bookingId: '',
    message: '',
    phone: user?.phone || '',
  });

  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [ticketSuccess, setTicketSuccess] = useState('');
  const [ticketError, setTicketError] = useState('');

  useEffect(() => {
    // Load backend FAQs if available, otherwise default FAQs remain
    api.getFaqs().then((res) => {
      if (res.success && res.faqs && res.faqs.length > 0) {
        // Merge icons into loaded faqs
        const merged = res.faqs.map((f, i) => ({
          ...f,
          icon: DEFAULT_FAQS[i % DEFAULT_FAQS.length].icon,
          iconColor: DEFAULT_FAQS[i % DEFAULT_FAQS.length].iconColor,
        }));
        setFaqs(merged);
      }
    }).catch(() => {});

    // Load user's support tickets if logged in
    if (user) {
      loadSupportHistory();
    }
  }, [user]);

  const loadSupportHistory = async () => {
    setLoadingHistory(true);
    try {
      const res = await api.getSupportHistory();
      if (res.success && res.requests) {
        setHistory(res.requests);
      }
    } catch (err) {
      console.warn('Could not load support ticket history:', err.message);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleTicketSubmit = async (e) => {
    e.preventDefault();
    setTicketSuccess('');
    setTicketError('');

    if (!user) {
      return setTicketError('Please log in to submit official support requests.');
    }

    setSubmitting(true);
    try {
      const res = await api.submitSupportTicket(ticketData);
      if (res.success) {
        setTicketSuccess(res.message || 'Support ticket submitted successfully! A support officer will follow up shortly.');

        // Store user-submitted form details from Help & Support for Admin Panel
        try {
          const ticketId = res.supportRequest?.ticketId || `SUP-${Math.floor(1000 + Math.random() * 9000)}`;
          const existing = JSON.parse(localStorage.getItem('k3_navbar_submissions') || '[]');
          const newTicket = {
            id: ticketId,
            page: 'Help & Support',
            pageIcon: 'lifebuoy',
            title: `${ticketData.category}: ${ticketData.subject}`,
            customer: user?.name || 'Aakash Verma',
            phone: ticketData.phone || user?.phone || '9876512345',
            email: user?.email || 'aakash.verma@gmail.com',
            details: {
              category: ticketData.category,
              bookingId: ticketData.bookingId || 'N/A',
              subject: ticketData.subject,
              message: ticketData.message,
              replyHistory: [
                `User Submitted: ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
              ]
            },
            status: 'In Review',
            date: 'Today, ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            badgeClass: 'bg-amber-50 text-[#D60000] border-[#D60000]'
          };
          localStorage.setItem('k3_navbar_submissions', JSON.stringify([newTicket, ...existing]));
          window.dispatchEvent(new CustomEvent('k3_data_updated'));
        } catch (e) {
          console.warn('Could not store support ticket submission:', e);
        }

        setTicketData({
          subject: '',
          category: 'Booking Issue',
          bookingId: '',
          message: '',
          phone: user?.phone || '',
        });
        loadSupportHistory();
      } else {
        setTicketError(res.message || 'Error creating ticket');
      }
    } catch (err) {
      setTicketError(err.message || 'Could not submit support ticket');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-lightBlue py-6 sm:py-8 lg:py-10 px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8 max-w-7xl mx-auto overflow-x-hidden">
      
      {/* ========================================================
          1. 24/7 LOGISTICS HELP DESK HERO BANNER
         ======================================================== */}
      <section className="relative bg-[#0A1C36] text-white rounded-3xl sm:rounded-[28px] overflow-hidden shadow-[0_20px_50px_-15px_rgba(10,28,54,0.18)] pt-8 pb-12 sm:pb-16 px-6 sm:px-10 lg:px-12">
        {/* Subtle World Map Dotted Pattern Overlay (Left Side Only) */}
        <div
          className="absolute inset-y-0 left-0 w-full lg:w-1/2 opacity-15 pointer-events-none z-0"
          style={{
            backgroundImage: `radial-gradient(#60A5FA 1px, transparent 1px)`,
            backgroundSize: '24px 24px',
          }}
        />

        {/* Right Side: High-Definition Orange K3 Transport Highway Container Truck (Crystal Clear & Sharp) */}
        <div className="absolute top-0 right-0 w-full lg:w-3/5 xl:w-1/2 h-full overflow-hidden pointer-events-none z-0">
          <img
            src="/images/hero-truck.jpg"
            alt="K3 Transport Fleet Support Highway Container Truck"
            className="w-full h-full object-cover object-[center_right] brightness-100 contrast-[1.02] filter-none"
            loading="eager"
            fetchPriority="high"
          />
          {/* Subtle edge-only fade on the far left edge of image container to blend into navy background while keeping truck 100% crystal clear */}
          <div className="absolute inset-y-0 left-0 w-20 sm:w-28 bg-gradient-to-r from-[#0A1C36] to-transparent pointer-events-none hidden lg:block" />
          <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0A1C36] via-[#0A1C36]/60 to-transparent pointer-events-none lg:hidden" />
        </div>

        {/* Center/Middle: Glowing 24/7 Support Headset Emblem Badge */}
        <div className="absolute top-1/2 left-1/2 -translate-y-1/2 hidden xl:flex flex-col items-center justify-center z-10 pointer-events-none -ml-8">
          <div className="relative">
            {/* Ambient Circular Gold Glow */}
            <span className="absolute -inset-4 rounded-full bg-secondary/25 blur-xl animate-pulse" />
            
            {/* Circular Badge Container */}
            <div className="relative w-28 h-28 rounded-full bg-gradient-to-b from-[#0F2D54] to-[#0A1C36] border-2 border-white/40 shadow-2xl flex flex-col items-center justify-center p-2 text-center">
              {/* Headset Icon */}
              <Headphones className="w-9 h-9 text-white drop-shadow-md" />
              <span className="text-xs font-black font-['Outfit'] text-white mt-1 leading-none tracking-tight">
                24/7
              </span>
              <span className="text-[10px] font-bold text-secondary uppercase tracking-wider leading-none mt-0.5">
                Support
              </span>

              {/* Surrounding Golden Rotating Arrow Ring */}
              <svg
                viewBox="0 0 100 100"
                className="absolute inset-0 w-full h-full pointer-events-none -rotate-45"
                fill="none"
              >
                <path
                  d="M 12 50 A 38 38 0 1 1 88 50"
                  stroke="#D60000"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray="14 10"
                />
                <polygon points="88,44 94,54 82,54" fill="#D60000" />
              </svg>
            </div>
          </div>
        </div>

        {/* Content Container */}
        <div className="relative z-10 max-w-xl lg:max-w-2xl space-y-3 sm:space-y-4">
          
          {/* Badge: 24/7 Logistics Help Desk */}
          <div>
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-lightOrange border border-secondary/40 text-secondary text-xs font-bold uppercase tracking-wider backdrop-blur-md shadow-sm">
              <Headphones className="w-3.5 h-3.5 text-secondary" />
              <span>24/7 Logistics Help Desk</span>
            </span>
          </div>

          {/* Headline */}
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black font-['Outfit'] tracking-tight text-white leading-tight">
            Help & Customer <span className="text-secondary drop-shadow-sm">Support</span>
          </h1>

          {/* Subtitle with Vertical Gold Bar */}
          <div className="flex items-start gap-3 max-w-lg pt-1">
            <div className="w-1.5 h-12 bg-gradient-to-b from-secondary to-[#B80000] rounded-full shrink-0 mt-0.5 shadow-sm" />
            <p className="text-xs sm:text-sm text-slate-200 font-normal leading-relaxed">
              Dedicated customer care for transport dispatch, live telematics queries, billing questions, and freight assistance.
            </p>
          </div>

        </div>
      </section>

      {/* ========================================================
          2. 3 PREMIUM CONTACT CHANNELS CARDS ROW
         ======================================================== */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
        
        {/* Card 1: Toll-Free Phone Desk (Warm Amber Theme) */}
        <a
          href="tel:+9118002023000"
          className="group relative bg-lightOrange border border-secondary/35 rounded-3xl p-5 sm:p-6 shadow-[0_10px_25px_-5px_rgba(245,158,11,0.12)] hover:shadow-[0_15px_35px_-5px_rgba(245,158,11,0.22)] hover:-translate-y-1 transition-all duration-300 flex items-center justify-between"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white text-secondary flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
              <Phone className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div>
              <span className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider text-slate-500 block">
                Direct Helpdesk Phone
              </span>
              <h3 className="text-base sm:text-lg font-black text-black font-['Outfit'] mt-0.5 tracking-tight">
                +91 9570071001
              </h3>
              <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                K3 Transport Priority Coordinator
              </p>
            </div>
          </div>

          <div className="w-8 h-8 rounded-full bg-white text-black flex items-center justify-center shadow group-hover:translate-x-1 group-hover:bg-[#0D2446] group-hover:text-white transition-all shrink-0 ml-2">
            <ArrowRight className="w-4 h-4 stroke-[2.5]" />
          </div>
        </a>

        {/* Card 2: Email Assistance (Cool Blue Theme) */}
        <a
          href="mailto:adarsh2002@gmail.com"
          className="group relative bg-lightBlue border border-softBlue rounded-3xl p-5 sm:p-6 shadow-[0_10px_25px_-5px_rgba(2,132,199,0.12)] hover:shadow-[0_15px_35px_-5px_rgba(2,132,199,0.22)] hover:-translate-y-1 transition-all duration-300 flex items-center justify-between"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white text-primary flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
              <Mail className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div className="truncate">
              <span className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider text-slate-500 block">
                Email Assistance
              </span>
              <h3 className="text-sm sm:text-base font-black text-black font-['Outfit'] mt-0.5 tracking-tight truncate">
                adarsh2002@gmail.com
              </h3>
              <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                Official Inquiries & Support
              </p>
            </div>
          </div>

          <div className="w-8 h-8 rounded-full bg-white text-black flex items-center justify-center shadow group-hover:translate-x-1 group-hover:bg-[#0D2446] group-hover:text-white transition-all shrink-0 ml-2">
            <ArrowRight className="w-4 h-4 stroke-[2.5]" />
          </div>
        </a>

        {/* Card 3: WhatsApp Instant Chat (Fresh Emerald Green Theme) */}
        <a
          href="https://wa.me/919570071001"
          target="_blank"
          rel="noopener noreferrer"
          className="group relative bg-lightOrange/60 border border-secondary/30 rounded-3xl p-5 sm:p-6 shadow-[0_10px_25px_-5px_rgba(16,185,129,0.12)] hover:shadow-[0_15px_35px_-5px_rgba(16,185,129,0.22)] hover:-translate-y-1 transition-all duration-300 flex items-center justify-between"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white text-emerald-600 flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
              <MessageCircle className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div>
              <span className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider text-slate-500 block">
                WhatsApp Instant Chat
              </span>
              <h3 className="text-base sm:text-lg font-black text-black font-['Outfit'] mt-0.5 tracking-tight">
                +91 9570071001
              </h3>
              <p className="text-[11px] text-emerald-600 font-bold mt-0.5 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>Live Route Coordinators</span>
              </p>
            </div>
          </div>

          <div className="w-8 h-8 rounded-full bg-white text-black flex items-center justify-center shadow group-hover:translate-x-1 group-hover:bg-[#0D2446] group-hover:text-white transition-all shrink-0 ml-2">
            <ArrowRight className="w-4 h-4 stroke-[2.5]" />
          </div>
        </a>

      </div>

      {/* ========================================================
          3. MAIN TWO-COLUMN SUPPORT GRID: TICKET FORM & FAQS
         ======================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
        
        {/* --------------------------------------------------------
            LEFT CARD: SUBMIT SUPPORT TICKET (COL-7)
           -------------------------------------------------------- */}
        <div className="lg:col-span-7 bg-white rounded-3xl sm:rounded-[26px] border border-softBlue shadow-[0_15px_40px_-10px_rgba(10,28,54,0.08)] overflow-hidden">
          
          {/* Card Header Strip: Deep Navy with Golden Wave Accent */}
          <div className="relative bg-[#0B2545] text-white px-5 sm:px-7 py-4.5 flex items-center justify-between overflow-hidden">
            {/* Subtle decorative gold accent arc in header */}
            <div className="absolute right-0 bottom-0 w-36 h-36 bg-secondary/15 rounded-full blur-xl pointer-events-none" />
            
            <div className="flex items-center gap-3 relative z-10">
              <div className="w-9 h-9 rounded-full bg-white/15 text-white flex items-center justify-center shadow-inner">
                <Headphones className="w-5 h-5 text-secondary" />
              </div>
              <h2 className="text-base sm:text-lg font-extrabold tracking-tight">
                Submit Support Ticket
              </h2>
            </div>

            <span className="text-xs text-slate-300 font-medium italic relative z-10 hidden sm:inline">
              We're here to help you!
            </span>
          </div>

          {/* Form Body */}
          <div className="p-5 sm:p-7 space-y-5">
            
            <p className="text-xs font-semibold text-slate-500">
              Raise issues regarding active bookings, drivers, or payments
            </p>

            {/* Alert Messages */}
            {ticketSuccess && (
              <div className="p-3.5 bg-emerald-50 text-emerald-800 text-xs sm:text-sm rounded-2xl flex items-center gap-2.5 border border-emerald-200 shadow-sm animate-in fade-in">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>{ticketSuccess}</span>
              </div>
            )}

            {ticketError && (
              <div className="p-3.5 bg-red-50 text-red-700 text-xs sm:text-sm rounded-2xl flex items-center gap-2.5 border border-red-200 shadow-sm animate-in fade-in">
                <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
                <span>{ticketError}</span>
              </div>
            )}

            <form onSubmit={handleTicketSubmit} className="space-y-4">
              
              {/* Row 1: Issue Category & Related Booking ID */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Issue Category */}
                <div>
                  <label className="block text-xs font-bold text-black mb-1.5 flex items-center gap-1.5">
                    <LifeBuoy className="w-3.5 h-3.5 text-secondary" />
                    <span>Issue Category</span>
                  </label>
                  <div className="relative rounded-2xl border border-softBlue bg-lightBlue/20 hover:border-secondary focus-within:border-secondary focus-within:ring-2 focus-within:ring-secondary/20 transition-all shadow-sm">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-lightOrange text-secondary flex items-center justify-center pointer-events-none">
                      <User className="w-4 h-4" />
                    </div>
                    <select
                      value={ticketData.category}
                      onChange={(e) => setTicketData({ ...ticketData, category: e.target.value })}
                      className="appearance-none w-full text-xs sm:text-sm font-semibold text-black pl-12 pr-10 py-3.5 rounded-2xl bg-transparent focus:outline-none cursor-pointer"
                      style={{ backgroundImage: 'none' }}
                    >
                      <option value="Booking Issue">Booking Issue</option>
                      <option value="Payment Query">Payment Query</option>
                      <option value="Tracking Help">Tracking Help</option>
                      <option value="Driver Feedback">Driver Feedback</option>
                      <option value="Vehicle Condition">Vehicle Condition</option>
                      <option value="Other">Other Query</option>
                    </select>
                    <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  </div>
                </div>

                {/* Related Booking ID (Optional) */}
                <div>
                  <label className="block text-xs font-bold text-black mb-1.5 flex items-center gap-1.5">
                    <Ticket className="w-3.5 h-3.5 text-secondary" />
                    <span>Related Booking ID (Optional)</span>
                  </label>
                  <div className="relative rounded-2xl border border-softBlue bg-lightBlue/20 hover:border-secondary focus-within:border-secondary focus-within:ring-2 focus-within:ring-secondary/20 transition-all shadow-sm">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-lightOrange text-secondary flex items-center justify-center pointer-events-none">
                      <Ticket className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      placeholder="E.g. K3-2026-7892"
                      value={ticketData.bookingId}
                      onChange={(e) => setTicketData({ ...ticketData, bookingId: e.target.value })}
                      className="w-full text-xs sm:text-sm font-semibold text-black pl-12 pr-4 py-3.5 rounded-2xl bg-transparent focus:outline-none uppercase"
                    />
                  </div>
                </div>

              </div>

              {/* Row 2: Subject */}
              <div>
                <label className="block text-xs font-bold text-black mb-1.5 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-secondary" />
                  <span>Subject</span>
                </label>
                <div className="relative rounded-2xl border border-softBlue bg-lightBlue/20 hover:border-secondary focus-within:border-secondary focus-within:ring-2 focus-within:ring-secondary/20 transition-all shadow-sm">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs pointer-events-none">
                    @
                  </div>
                  <input
                    type="text"
                    placeholder="Brief summary of your query"
                    value={ticketData.subject}
                    onChange={(e) => setTicketData({ ...ticketData, subject: e.target.value })}
                    required
                    className="w-full text-xs sm:text-sm font-semibold text-black pl-9 pr-4 py-3.5 rounded-2xl bg-transparent focus:outline-none"
                  />
                </div>
              </div>

              {/* Row 3: Detailed Message */}
              <div>
                <label className="block text-xs font-bold text-black mb-1.5 flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-secondary" />
                  <span>Detailed Message</span>
                </label>
                <div className="relative rounded-2xl border border-softBlue bg-lightBlue/20 hover:border-secondary focus-within:border-secondary focus-within:ring-2 focus-within:ring-secondary/20 transition-all shadow-sm">
                  <textarea
                    rows={4}
                    placeholder="Please describe the issue in detail so our support staff can resolve it quickly..."
                    value={ticketData.message}
                    onChange={(e) => setTicketData({ ...ticketData, message: e.target.value })}
                    required
                    className="w-full text-xs sm:text-sm font-semibold text-black p-4 rounded-2xl bg-transparent focus:outline-none leading-relaxed"
                  />
                </div>
              </div>

              {/* Row 4: Submit Button & Graphic Illustration */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
                
                {/* Submit Action Button */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto relative group bg-secondary hover:bg-secondary-hover text-white text-xs sm:text-sm font-extrabold px-8 py-4 rounded-full shadow-[0_10px_25px_-5px_rgba(245,166,35,0.45)] hover:shadow-orange-glow transition-all duration-300 flex items-center justify-center gap-3 shrink-0 disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                      <span>Submitting Request...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 text-white group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform" />
                      <span>Submit Support Request</span>
                      <span className="w-6 h-6 rounded-full bg-white text-secondary flex items-center justify-center shadow ml-1">
                        <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
                      </span>
                    </>
                  )}
                </button>

                {/* Bottom Route & Fleet Illustration (Matching Reference Image) */}
                <div className="w-full sm:w-60 h-16 relative overflow-hidden flex items-center justify-end select-none pointer-events-none">
                  <svg
                    viewBox="0 0 240 70"
                    className="w-full h-full"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    {/* Highway Path Curve */}
                    <path
                      d="M10 50 C50 45, 90 60, 140 45 C170 35, 200 48, 230 42"
                      stroke="#FDBA74"
                      strokeWidth="2.5"
                      strokeDasharray="5 4"
                      strokeLinecap="round"
                    />

                    {/* Orange Route Pin 1 */}
                    <circle cx="20" cy="48" r="4.5" fill="#F97316" />
                    <circle cx="20" cy="48" r="2" fill="#FFFFFF" />

                    {/* Orange Route Pin 2 */}
                    <circle cx="120" cy="48" r="4.5" fill="#F97316" />
                    <circle cx="120" cy="48" r="2" fill="#FFFFFF" />

                    {/* Blue/Grey Highway Transport Container Truck */}
                    <g transform="translate(145, 12)">
                      {/* Truck Container */}
                      <rect x="0" y="8" width="48" height="24" rx="2" fill="#3B82F6" opacity="0.8" />
                      <line x1="8" y1="8" x2="8" y2="32" stroke="#FFFFFF" strokeWidth="1" opacity="0.4" />
                      <line x1="16" y1="8" x2="16" y2="32" stroke="#FFFFFF" strokeWidth="1" opacity="0.4" />
                      <line x1="24" y1="8" x2="24" y2="32" stroke="#FFFFFF" strokeWidth="1" opacity="0.4" />
                      <line x1="32" y1="8" x2="32" y2="32" stroke="#FFFFFF" strokeWidth="1" opacity="0.4" />
                      <line x1="40" y1="8" x2="40" y2="32" stroke="#FFFFFF" strokeWidth="1" opacity="0.4" />
                      
                      {/* Truck Cab */}
                      <path d="M48 14 L62 14 L68 24 L68 32 L48 32 Z" fill="#2563EB" />
                      <path d="M52 17 L60 17 L64 23 L52 23 Z" fill="#93C5FD" />
                      
                      {/* Wheels */}
                      <circle cx="12" cy="34" r="4.5" fill="#1E293B" />
                      <circle cx="24" cy="34" r="4.5" fill="#1E293B" />
                      <circle cx="60" cy="34" r="4.5" fill="#1E293B" />
                    </g>
                  </svg>
                </div>

              </div>

            </form>

            {/* User's Support Ticket History (When Logged In) */}
            {user && history.length > 0 && (
              <div className="pt-6 border-t border-slate-100 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Your Recent Support Tickets ({history.length})
                </h4>
                <div className="space-y-3">
                  {history.map((t) => (
                    <div key={t._id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-xs text-black">#{t.ticketId}</span>
                        <span
                          className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                            t.status === 'Resolved'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-[#D60000] text-[#D60000]'
                          }`}
                        >
                          {t.status}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-black">{t.subject}</p>
                      <p className="text-[11px] text-slate-500">{t.message}</p>
                      {t.replies && t.replies.length > 0 && (
                        <div className="pt-2 border-t border-slate-200 text-[11px] text-slate-600 bg-white/70 p-2.5 rounded-xl">
                          <span className="font-bold text-[#F97316]">K3 Helpdesk: </span>
                          <span>{t.replies[t.replies.length - 1].message}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>

        {/* --------------------------------------------------------
            RIGHT CARD: FREQUENTLY ASKED QUESTIONS (COL-5)
           -------------------------------------------------------- */}
        <div className="lg:col-span-5 bg-white rounded-3xl sm:rounded-[26px] border border-softBlue shadow-[0_15px_40px_-10px_rgba(10,28,54,0.08)] overflow-hidden space-y-0">
          
          {/* Card Header Strip: Deep Navy */}
          <div className="relative bg-[#0B2545] text-white px-5 sm:px-7 py-4.5 flex items-center justify-between overflow-hidden">
            <div className="flex items-center gap-3 relative z-10">
              <div className="w-8 h-8 rounded-full bg-secondary text-white flex items-center justify-center font-black text-sm shadow">
                ?
              </div>
              <h2 className="text-base sm:text-lg font-extrabold tracking-tight">
                Frequently Asked Questions
              </h2>
            </div>

            <span className="text-xs text-slate-300 font-medium italic relative z-10 hidden sm:inline">
              Find quick answers
            </span>
          </div>

          {/* FAQ Accordion List Body */}
          <div className="p-5 sm:p-7 space-y-3">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              const IconComponent = faq.icon || HelpCircle;

              return (
                <div
                  key={idx}
                  className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                    isOpen
                      ? 'border-secondary/60 bg-lightOrange/40 shadow-sm'
                      : 'border-softBlue bg-white hover:bg-lightBlue/30'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full p-3.5 sm:p-4 text-left flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      {/* Individual Colored Icon Badge */}
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 shadow-sm ${
                          faq.iconColor || 'bg-lightOrange text-secondary'
                        }`}
                      >
                        <IconComponent className="w-4 h-4 stroke-[2.2]" />
                      </div>
                      
                      {/* Question Text */}
                      <span className="text-xs sm:text-sm font-bold text-black leading-snug">
                        {faq.q}
                      </span>
                    </div>

                    {/* Animated Chevron Down / Up */}
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center transition-transform duration-200 shrink-0 ${
                        isOpen ? 'rotate-180 text-secondary' : 'text-slate-400'
                      }`}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </div>
                  </button>

                  {/* Accordion Expandable Answer Body */}
                  {isOpen && (
                    <div className="px-4 pb-4 pt-1 text-xs text-slate-600 leading-relaxed border-t border-softBlue/60 animate-in fade-in duration-200">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

        </div>

      </div>

    </div>
  );
};

export default HelpSupport;
