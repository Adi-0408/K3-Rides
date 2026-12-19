import React, { useState, useEffect } from 'react';
import {
  Inbox,
  Truck,
  Calculator,
  Compass,
  LifeBuoy,
  Search,
  Filter,
  Eye,
  Trash2,
  CheckCircle2,
  Clock,
  Phone,
  Mail,
  MapPin,
  Calendar,
  IndianRupee,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  Download,
  Check,
  RefreshCw
} from 'lucide-react';

const initialNavbarSubmissions = [
  // 1. Available Trucks Submissions
  {
    id: 'TRK-REQ-101',
    page: 'Available Trucks',
    pageIcon: 'truck',
    title: 'Ashok Leyland Dost Strong Booking Inquiry',
    customer: 'Aakash Verma',
    phone: '9876512345',
    email: 'aakash.verma@gmail.com',
    details: {
      truckType: 'Mini Truck',
      truckModel: 'Ashok Leyland Dost Strong',
      capacity: '1.5 Tons',
      tariff: '₹38 / km',
      pickupCity: 'Thane',
      deliveryCity: 'Nashik',
      pickupDate: 'Tomorrow, 08:30 AM',
      cargoDescription: '50 Boxes Ceramic Floor Tiles (1,400 kg)'
    },
    status: 'Confirmed',
    date: '23 Nov 2026, 02:15 PM',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  },
  {
    id: 'TRK-REQ-102',
    page: 'Available Trucks',
    pageIcon: 'truck',
    title: 'Tata Ace Gold EV Fleet Allocation',
    customer: 'Aakash Verma',
    phone: '9876512345',
    email: 'aakash.verma@gmail.com',
    details: {
      truckType: 'Tata Ace',
      truckModel: 'Tata Ace Gold EV & Diesel',
      capacity: '750 kg',
      tariff: '₹25 / km',
      pickupCity: 'Mumbai',
      deliveryCity: 'Pune',
      pickupDate: '23 Nov 2026, 10:30 AM',
      cargoDescription: 'E-commerce Wholesale Apparel'
    },
    status: 'In Transit',
    date: '23 Nov 2026, 10:30 AM',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200'
  },

  // 2. Price Calculator Quotes
  {
    id: 'CALC-8421',
    page: 'Price Calculator',
    pageIcon: 'calculator',
    title: 'Mumbai to Pune Freight Quotation',
    customer: 'Rajesh Shah (Apex Logistics)',
    phone: '9822019988',
    email: 'rajesh.shah@apexlogistics.in',
    details: {
      pickupCity: 'Mumbai',
      deliveryCity: 'Pune',
      route: 'Mumbai → Pune (150 km)',
      goodsWeight: '2,500 kg',
      truckType: 'Light Commercial Vehicle (Tata 407)',
      estimatedFare: '₹7,665',
      locationAssistance: 'Yes (Loading / Unloading included)',
      insuranceIncluded: 'Yes (3% comprehensive transit cover)',
      gstAmount: '₹365'
    },
    status: 'Quotation Sent',
    date: 'Today, 11:20 AM',
    badgeClass: 'bg-purple-50 text-purple-700 border-purple-200'
  },
  {
    id: 'CALC-8422',
    page: 'Price Calculator',
    pageIcon: 'calculator',
    title: 'Thane to Nagpur Heavy Multi-Axle Estimate',
    customer: 'Vikas Deshmukh (Godown Supplies)',
    phone: '9845022311',
    email: 'vikas.deshmukh@supplycorp.com',
    details: {
      pickupCity: 'Thane',
      deliveryCity: 'Nagpur',
      route: 'Thane → Nagpur (810 km)',
      goodsWeight: '16,000 kg',
      truckType: 'Heavy Truck (BharatBenz 1617R)',
      estimatedFare: '₹84,500',
      locationAssistance: 'No (Direct industrial ramp load)',
      insuranceIncluded: 'Yes',
      gstAmount: '₹4,024'
    },
    status: 'Pending Callback',
    date: 'Today, 09:45 AM',
    badgeClass: 'bg-red-50 text-[#D60000] border border-red-200'
  },

  // 3. Track Vehicle Inquiries
  {
    id: 'TRK-INQ-552',
    page: 'Track Vehicle',
    pageIcon: 'compass',
    title: 'Live Telematics Query for #K3-2026-8812',
    customer: 'Aakash Verma',
    phone: '9876512345',
    email: 'aakash.verma@gmail.com',
    details: {
      bookingId: 'K3-2026-8812',
      truckRegNo: 'MH-12-KT-1045',
      driverName: 'Mohammad Imran (+91 9876543210)',
      lastLocation: 'Near Lonavala Toll Plaza (Mumbai-Pune Expressway)',
      currentStatus: 'In Transit • On Highway Corridor',
      estimatedArrival: 'Today, 04:30 PM',
      customerNote: 'Customer checked ETA and requested milestone SMS notification.'
    },
    status: 'Tracked & Active',
    date: 'Today, 01:15 PM',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200'
  },
  {
    id: 'TRK-INQ-553',
    page: 'Track Vehicle',
    pageIcon: 'compass',
    title: 'Driver Contact Assistance for #K3-2026-8815',
    customer: 'Consignee Warehouse Manager',
    phone: '9765432109',
    email: 'consignee@nashikgodown.com',
    details: {
      bookingId: 'K3-2026-8815',
      truckRegNo: 'MH-09-KT-3188',
      driverName: 'Suresh More (+91 9765432109)',
      lastLocation: 'Kasara Ghat North Corridor',
      currentStatus: 'Dispatched from Thane Terminal',
      estimatedArrival: 'Tomorrow, 06:00 AM',
      customerNote: 'Requested direct call back from assigned captain regarding unloading bay.'
    },
    status: 'Assistance Provided',
    date: 'Yesterday, 06:40 PM',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  },

  // 4. Help & Support Submissions
  {
    id: 'SUP-4819',
    page: 'Help & Support',
    pageIcon: 'lifebuoy',
    title: 'Tax Invoice & GST Input Credit Request',
    customer: 'Aakash Verma',
    phone: '9876512345',
    email: 'aakash.verma@gmail.com',
    details: {
      category: 'Billing & Invoice',
      bookingId: 'K3-2026-8812',
      subject: 'Require GST Tax Invoice with Corporate GSTIN for July Filing',
      message: 'Kindly send the official GST tax invoice for trip #K3-2026-8812 to our registered accounts email with company GSTIN 27ABCDE1234F1Z5.',
      replyHistory: [
        'Automated: Ticket #SUP-4819 created.',
        'Support Desk: Invoice dispatched to registered email. Marked resolved.'
      ]
    },
    status: 'Resolved',
    date: '23 Nov 2026, 04:10 PM',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  },
  {
    id: 'SUP-4820',
    page: 'Help & Support',
    pageIcon: 'lifebuoy',
    title: 'Express Highway Route Query',
    customer: 'Sanjay Kulkarni (Pune Trading Co.)',
    phone: '9819001234',
    email: 'sanjay.k@punetrading.com',
    details: {
      category: 'Consignment & Dispatch',
      bookingId: '',
      subject: 'Scheduled Multi-Drop Intra-City Delivery Contract',
      message: 'We require 3 Tata Ace vehicles on a daily recurring basis between Chakan MIDC and Hadapsar. Looking for monthly corporate enterprise rates.',
      replyHistory: [
        'Automated: Ticket #SUP-4820 logged. B2B Key Account Manager will contact within 2 hours.'
      ]
    },
    status: 'In Review',
    date: 'Today, 10:05 AM',
    badgeClass: 'bg-red-50 text-[#D60000] border border-red-200'
  }
];

const NavbarSubmissionsTab = () => {
  const [submissions, setSubmissions] = useState(() => {
    try {
      const saved = localStorage.getItem('k3_navbar_submissions');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('Navbar submissions load fallback:', e);
    }
    return initialNavbarSubmissions;
  });

  const [activePageFilter, setActivePageFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [deleteConfirmSub, setDeleteConfirmSub] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  // Persist to local storage
  useEffect(() => {
    try {
      localStorage.setItem('k3_navbar_submissions', JSON.stringify(submissions));
    } catch (e) {
      console.warn('Could not save submissions to local storage');
    }
  }, [submissions]);

  // Listen to cross-tab updates or custom events from user submissions
  useEffect(() => {
    const handleSync = () => {
      try {
        const saved = localStorage.getItem('k3_navbar_submissions');
        if (saved) setSubmissions(JSON.parse(saved));
      } catch (e) {}
    };

    window.addEventListener('storage', handleSync);
    window.addEventListener('k3_data_updated', handleSync);
    return () => {
      window.removeEventListener('storage', handleSync);
      window.removeEventListener('k3_data_updated', handleSync);
    };
  }, []);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 4000);
  };

  // Filter submissions
  const filteredSubmissions = submissions.filter((sub) => {
    const matchesPage = activePageFilter === 'All' || sub.page === activePageFilter;
    const matchesStatus = statusFilter === 'All' || sub.status === statusFilter;
    const matchesSearch =
      sub.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sub.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sub.phone.includes(searchTerm) ||
      sub.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sub.page.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesPage && matchesStatus && matchesSearch;
  });

  // Toggle status
  const handleToggleStatus = (id, newStatus) => {
    setSubmissions((prev) =>
      prev.map((s) =>
        s.id === id
          ? {
              ...s,
              status: newStatus,
              badgeClass:
                newStatus === 'Confirmed' || newStatus === 'Resolved' || newStatus === 'Assistance Provided'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : newStatus === 'In Transit' || newStatus === 'Tracked & Active'
                  ? 'bg-blue-50 text-blue-700 border-blue-200'
                  : 'bg-red-50 text-[#D60000] border border-red-200'
            }
          : s
      )
    );
    showToast(`Status updated to "${newStatus}".`);
    if (selectedSubmission && selectedSubmission.id === id) {
      setSelectedSubmission((prev) => ({ ...prev, status: newStatus }));
    }
  };

  // Delete submission
  const handleDeleteConfirm = () => {
    if (deleteConfirmSub) {
      setSubmissions((prev) => prev.filter((s) => s.id !== deleteConfirmSub.id));
      showToast(`Submission ${deleteConfirmSub.id} removed from records.`);
      setDeleteConfirmSub(null);
      if (selectedSubmission && selectedSubmission.id === deleteConfirmSub.id) {
        setSelectedSubmission(null);
      }
    }
  };

  // Reset defaults
  const handleResetDefaults = () => {
    setSubmissions(initialNavbarSubmissions);
    showToast('Submissions reset to standard records.');
  };

  // Send reply / note to submission
  const handleAddReply = (e) => {
    e.preventDefault();
    if (!replyText.trim() || !selectedSubmission) return;

    const replyItem = `Admin Note (${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}): ${replyText.trim()}`;
    const updated = {
      ...selectedSubmission,
      details: {
        ...selectedSubmission.details,
        replyHistory: [...(selectedSubmission.details.replyHistory || []), replyItem]
      }
    };

    setSubmissions((prev) => prev.map((s) => (s.id === selectedSubmission.id ? updated : s)));
    setSelectedSubmission(updated);
    setReplyText('');
    showToast('Admin note saved to submission history.');
  };

  const getPageIcon = (page) => {
    switch (page) {
      case 'Available Trucks':
        return <Truck className="w-4 h-4 text-emerald-600" />;
      case 'Price Calculator':
        return <Calculator className="w-4 h-4 text-purple-600" />;
      case 'Track Vehicle':
        return <Compass className="w-4 h-4 text-blue-600" />;
      case 'Help & Support':
        return <LifeBuoy className="w-4 h-4 text-[#D60000]" />;
      default:
        return <Inbox className="w-4 h-4 text-[#D60000]" />;
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-12 w-full min-w-0 max-w-full">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center justify-between shadow-sm animate-fadeIn">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> {toastMsg}
          </span>
          <button onClick={() => setToastMsg('')} className="text-emerald-700 hover:text-emerald-900 font-bold ml-4 cursor-pointer">
            ✕
          </button>
        </div>
      )}

      {/* Top Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 w-full min-w-0">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#D60000]/10 text-[#D60000] flex items-center justify-center font-bold shadow-xs shrink-0">
              <Inbox className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0c182c] font-['Outfit'] flex items-center gap-2">
                Navbar Page Submissions & Inquiries
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                  {submissions.length} Total
                </span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Centralized records of user form entries submitted across Available Trucks, Price Calculator, Track Vehicle, and Help & Support.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={handleResetDefaults}
            className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs whitespace-nowrap"
            title="Restore sample inquiries"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset Records</span>
          </button>
        </div>
      </div>

      {/* Stats Across 4 Navbar Pages */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 w-full min-w-0">
        {/* Available Trucks */}
        <div
          onClick={() => setActivePageFilter('Available Trucks')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            activePageFilter === 'Available Trucks'
              ? 'bg-emerald-50/70 border-emerald-300 ring-2 ring-emerald-200'
              : 'bg-white border-slate-200/90 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Available Trucks</span>
            <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs">
              <Truck className="w-4 h-4" />
            </div>
          </div>
          <span className="text-2xl font-black text-[#0c182c] font-['Outfit'] block">
            {submissions.filter((s) => s.page === 'Available Trucks').length}
          </span>
          <span className="text-[10px] text-slate-400 font-semibold">Fleet bookings & inquiries</span>
        </div>

        {/* Price Calculator */}
        <div
          onClick={() => setActivePageFilter('Price Calculator')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            activePageFilter === 'Price Calculator'
              ? 'bg-purple-50/70 border-purple-300 ring-2 ring-purple-200'
              : 'bg-white border-slate-200/90 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Price Calculator</span>
            <div className="w-7 h-7 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-xs">
              <Calculator className="w-4 h-4" />
            </div>
          </div>
          <span className="text-2xl font-black text-[#0c182c] font-['Outfit'] block">
            {submissions.filter((s) => s.page === 'Price Calculator').length}
          </span>
          <span className="text-[10px] text-slate-400 font-semibold">Instant fare quotes & estimates</span>
        </div>

        {/* Track Vehicle */}
        <div
          onClick={() => setActivePageFilter('Track Vehicle')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            activePageFilter === 'Track Vehicle'
              ? 'bg-blue-50/70 border-blue-300 ring-2 ring-blue-200'
              : 'bg-white border-slate-200/90 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Track Vehicle</span>
            <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs">
              <Compass className="w-4 h-4" />
            </div>
          </div>
          <span className="text-2xl font-black text-[#0c182c] font-['Outfit'] block">
            {submissions.filter((s) => s.page === 'Track Vehicle').length}
          </span>
          <span className="text-[10px] text-slate-400 font-semibold">Tracking queries & driver calls</span>
        </div>

        {/* Help & Support */}
        <div
          onClick={() => setActivePageFilter('Help & Support')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            activePageFilter === 'Help & Support'
              ? 'bg-red-50/70 border-[#D60000] ring-2 ring-[#D60000]'
              : 'bg-white border-slate-200/90 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Help & Support</span>
            <div className="w-7 h-7 rounded-lg bg-[#D60000] text-[#D60000] flex items-center justify-center font-bold text-xs">
              <LifeBuoy className="w-4 h-4" />
            </div>
          </div>
          <span className="text-2xl font-black text-[#0c182c] font-['Outfit'] block">
            {submissions.filter((s) => s.page === 'Help & Support').length}
          </span>
          <span className="text-[10px] text-slate-400 font-semibold">User tickets & inquiries</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3 w-full min-w-0">
        <div className="flex flex-wrap items-center gap-2 flex-1 w-full md:w-auto">
          {/* Page Tabs */}
          {['All', 'Available Trucks', 'Price Calculator', 'Track Vehicle', 'Help & Support'].map((pageName) => (
            <button
              key={pageName}
              onClick={() => setActivePageFilter(pageName)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                activePageFilter === pageName
                  ? 'bg-[#0c182c] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
              }`}
            >
              {pageName}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5 w-full md:w-auto justify-end">
          <div className="relative w-full md:w-60">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by ID, customer, phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#D60000]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 focus:outline-none focus:border-[#D60000] cursor-pointer"
          >
            <option value="All">All Statuses</option>
            <option value="Confirmed">Confirmed</option>
            <option value="In Transit">In Transit</option>
            <option value="Quotation Sent">Quotation Sent</option>
            <option value="Resolved">Resolved</option>
            <option value="In Review">In Review</option>
          </select>
        </div>
      </div>

      {/* Submissions Table / Cards */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden w-full min-w-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-400 font-semibold uppercase text-[10px] tracking-wider whitespace-nowrap">
                <th className="py-3 px-4 min-w-[120px]">Submission ID</th>
                <th className="py-3 px-4 min-w-[150px]">Navbar Page</th>
                <th className="py-3 px-4 min-w-[200px]">Inquiry / Title</th>
                <th className="py-3 px-4 min-w-[160px]">Customer</th>
                <th className="py-3 px-4 min-w-[140px]">Date & Time</th>
                <th className="py-3 px-4 text-center min-w-[120px]">Status</th>
                <th className="py-3 px-4 text-center min-w-[100px]">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredSubmissions.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-400">
                    <Inbox className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <span>No submissions found matching criteria</span>
                  </td>
                </tr>
              ) : (
                filteredSubmissions.map((sub) => (
                  <tr key={sub.id} className="hover:bg-slate-50/80 transition-colors">
                    {/* Submission ID */}
                    <td className="py-3 px-4 font-mono font-bold text-[#D60000] whitespace-nowrap">
                      {sub.id}
                    </td>

                    {/* Page Origin */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-semibold text-[11px]">
                        {getPageIcon(sub.page)}
                        <span>{sub.page}</span>
                      </div>
                    </td>

                    {/* Title */}
                    <td className="py-3 px-4">
                      <div className="max-w-xs">
                        <span className="font-bold text-[#0c182c] block truncate">{sub.title}</span>
                        <span className="text-[10px] text-slate-400 block truncate">
                          {sub.details.route || sub.details.cargoDescription || sub.details.subject || sub.details.currentStatus}
                        </span>
                      </div>
                    </td>

                    {/* Customer */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div>
                        <span className="font-bold text-slate-800 block">{sub.customer}</span>
                        <span className="text-[10px] text-slate-400 block font-mono">{sub.phone}</span>
                      </div>
                    </td>

                    {/* Date */}
                    <td className="py-3 px-4 whitespace-nowrap text-slate-500 font-medium text-[11px]">
                      {sub.date}
                    </td>

                    {/* Status */}
                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide border ${sub.badgeClass}`}>
                        {sub.status}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => setSelectedSubmission(sub)}
                          className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer border border-blue-100"
                          title="View Submission Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => setDeleteConfirmSub(sub)}
                          className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition-colors cursor-pointer border border-red-100"
                          title="Delete Record"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ================= MODAL: VIEW DETAILS ================= */}
      {selectedSubmission && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-fadeIn text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#D60000]/10 text-[#D60000] flex items-center justify-center font-bold">
                  {getPageIcon(selectedSubmission.page)}
                </div>
                <div>
                  <span className="text-[10px] font-bold text-[#D60000] uppercase tracking-wider block">
                    {selectedSubmission.page} • {selectedSubmission.id}
                  </span>
                  <h3 className="text-base font-bold text-[#0c182c] font-['Outfit']">
                    {selectedSubmission.title}
                  </h3>
                </div>
              </div>
              <button
                onClick={() => setSelectedSubmission(null)}
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="py-4 space-y-4 max-h-[70vh] overflow-y-auto">
              {/* Customer Contact Box */}
              <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 grid grid-cols-2 gap-3">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Customer Name</span>
                  <span className="font-bold text-[#0c182c] text-sm">{selectedSubmission.customer}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Phone Contact</span>
                  <span className="font-mono font-bold text-slate-800">+91 {selectedSubmission.phone}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Email Address</span>
                  <span className="font-mono text-slate-700">{selectedSubmission.email}</span>
                </div>
              </div>

              {/* Form Details Breakdown */}
              <div className="space-y-2">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Form Entry Details
                </span>
                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 space-y-2 text-xs">
                  {Object.entries(selectedSubmission.details).map(([key, val]) => {
                    if (key === 'replyHistory') return null;
                    return (
                      <div key={key} className="flex justify-between items-start border-b border-slate-200/60 pb-1.5 last:border-0 last:pb-0">
                        <span className="font-semibold text-slate-500 capitalize">{key.replace(/([A-Z])/g, ' $1')}:</span>
                        <span className="font-bold text-[#0c182c] text-right max-w-xs">{String(val)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Status Update Quick Buttons */}
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                  Update Submission Status
                </span>
                <div className="flex flex-wrap gap-2">
                  {['Confirmed', 'Resolved', 'In Transit', 'Quotation Sent', 'Pending Callback'].map((status) => (
                    <button
                      key={status}
                      onClick={() => handleToggleStatus(selectedSubmission.id, status)}
                      className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        selectedSubmission.status === status
                          ? 'bg-[#D60000] text-white shadow-xs'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              {/* Admin Note / Reply Log */}
              {selectedSubmission.details.replyHistory && selectedSubmission.details.replyHistory.length > 0 && (
                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Activity & Dispatch Notes
                  </span>
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 space-y-1.5 text-xs text-slate-700">
                    {selectedSubmission.details.replyHistory.map((note, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{note}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Add Note Form */}
              <form onSubmit={handleAddReply} className="space-y-2 pt-1 border-t border-slate-100">
                <label className="block text-[11px] font-bold text-slate-700">Add Dispatcher Follow-up Note</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="e.g. Called customer at 2 PM, rate accepted..."
                    className="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-xl focus:border-[#D60000] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#D60000] text-white font-bold rounded-xl text-xs cursor-pointer shadow-md hover:shadow-lg hover:shadow-red-950/20 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
                  >
                    Save Note
                  </button>
                </div>
              </form>
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setSelectedSubmission(null)}
                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-all cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: DELETE CONFIRMATION ================= */}
      {deleteConfirmSub && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 animate-fadeIn text-xs text-center">
            <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-3">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-[#0c182c] font-['Outfit']">
              Delete Submission Record?
            </h3>
            <p className="text-slate-500 mt-1.5 leading-relaxed">
              Are you sure you want to delete <strong>{deleteConfirmSub.id}</strong> ({deleteConfirmSub.title})?
            </p>

            <div className="flex gap-2.5 pt-4">
              <button
                onClick={handleDeleteConfirm}
                className="flex-1 py-2.5 bg-[#D60000] text-white font-bold rounded-xl shadow-md hover:shadow-lg hover:shadow-red-950/20 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer"
              >
                Yes, Delete
              </button>
              <button
                onClick={() => setDeleteConfirmSub(null)}
                className="flex-1 py-2.5 bg-slate-100 text-slate-700 font-bold rounded-xl shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NavbarSubmissionsTab;
