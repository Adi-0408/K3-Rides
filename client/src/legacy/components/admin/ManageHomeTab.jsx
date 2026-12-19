import React, { useState, useEffect, useRef } from 'react';
import {
  Home,
  Eye,
  Edit3,
  Trash2,
  Plus,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ArrowRight,
  RotateCcw,
  Layers,
  Image as ImageIcon,
  CheckCircle,
  Truck,
  Phone,
  ShieldCheck,
  Star,
  ExternalLink,
  ChevronRight,
  Save,
  X,
  Upload,
  FolderOpen,
  Maximize2
} from 'lucide-react';

export const initialHomeSections = [
  {
    id: 'hero-banner',
    title: 'Hero Banner',
    sectionCode: 'Section #1 • Hero Banner',
    badge: "India's Most Trusted Freight Network",
    headline: 'Move Your Goods Safely & On Time.',
    description: 'Fast, Reliable and Secure Transport Services. From intra-city Tata Ace pickups to multi-axle 40ft highway container trailers across 500+ commercial routes.',
    image: '/images/hero-truck.jpg',
    images: [
      { id: 'img-hero-1', title: 'Main Tata Commercial Cargo Truck', caption: 'High-definition sunset highway truck', src: '/images/hero-truck.jpg' },
      { id: 'img-hero-2', title: 'Heavy Multi-Axle Fleet', caption: 'National interstate highway hauler', src: '/images/heavy-truck.jpg' },
      { id: 'img-hero-3', title: 'Commercial Dispatch Trailer', caption: 'Terminal operations & container trailer', src: '/images/admin-truck.jpg' }
    ],
    status: 'Active',
    lastModified: 'Today, 2:30 PM',
    ctaText: 'Book Transport',
    secondaryCta: 'Track Vehicle',
    tertiaryCta: 'Calculate Price',
    metrics: ['50,000+ Trips Completed', '99.4% On-Time Arrival', '100% Verified Drivers'],
    keyFeatures: [
      'High-Definition Tata Commercial Truck Hero Visual',
      'Quick Route & Date Freight Estimator Input',
      'Live Consignment Tracking Input Field',
      '3 Direct Conversion Action Buttons'
    ]
  },
  {
    id: 'cargo-features',
    title: 'Cargo Features',
    sectionCode: 'Section #2 • Cargo Features',
    badge: 'Comprehensive Logistics Solutions',
    headline: 'Engineered For Every Cargo Requirement',
    description: 'End-to-end digital logistics services built to deliver maximum transit speed, zero cargo damage, and transparent flat pricing across full truckloads and regional freight.',
    image: '/images/mini-truck.jpg',
    images: [
      { id: 'img-cg-1', title: 'Full Truckload (FTL) Transport', caption: 'Dedicated Point-to-Point Carrier', src: '/images/heavy-truck.jpg' },
      { id: 'img-cg-2', title: 'Intra-City & Local Delivery', caption: 'Ashok Leyland Dost & Tata Ace', src: '/images/mini-truck.jpg' },
      { id: 'img-cg-3', title: 'Weatherproof Container Transit', caption: '32ft High-Cube Sealed Freight', src: '/images/hero-truck.jpg' }
    ],
    status: 'Active',
    lastModified: 'Yesterday, 5:15 PM',
    ctaText: 'Explore Logistics Services',
    secondaryCta: 'View Rates',
    tertiaryCta: '',
    metrics: ['2hr Guaranteed Dispatch', '24x7 Entry Permits', '100% Waterproof'],
    keyFeatures: [
      'Full Truckload (FTL) Transport with tamper-proof digital seals',
      'Intra-City & Local Delivery with 24x7 city entry permits',
      'All-Weather Heavy Container Transit (100% waterproof & insulated)'
    ]
  },
  {
    id: 'truck-categories',
    title: 'Truck Categories',
    sectionCode: 'Section #3 • Truck Categories',
    badge: 'Fleet Variety',
    headline: 'Explore Available Truck Categories',
    description: 'Choose the exact commercial vehicle engineered for your specific tonnage and volumetric cargo dimensions from 8 available vehicle classes.',
    image: '/images/heavy-truck.jpg',
    images: [
      { id: 'img-tc-1', title: 'Tata Ace (850 kg)', caption: 'Base Tariff ₹22/km • Intra-city pickup', src: '/images/mini-truck.jpg' },
      { id: 'img-tc-2', title: 'Pickup Truck (1.25 Tons)', caption: 'Base Tariff ₹26/km • Bolero Maxi Truck', src: 'https://images.unsplash.com/photo-1559297434-fae8a1916a79?auto=format&fit=crop&w=1920&q=85' },
      { id: 'img-tc-3', title: 'Mini Truck (1.5 Tons)', caption: 'Base Tariff ₹30/km • Ashok Leyland Dost', src: '/images/mini-truck.jpg' },
      { id: 'img-tc-4', title: 'LCV Tata 407 (2.5 Tons)', caption: 'Base Tariff ₹38/km • Industrial carrier', src: 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=1920&q=85' },
      { id: 'img-tc-5', title: 'Medium Truck (6.5 Tons)', caption: 'Base Tariff ₹48/km • Eicher Pro Hauler', src: '/images/medium-truck.jpg' },
      { id: 'img-tc-6', title: 'Heavy Truck (12 Tons)', caption: 'Base Tariff ₹65/km • BharatBenz 1617R', src: '/images/heavy-truck.jpg' },
      { id: 'img-tc-7', title: 'Container Truck (18 Tons)', caption: 'Base Tariff ₹82/km • 32ft Weatherproof', src: '/images/hero-truck.jpg' },
      { id: 'img-tc-8', title: 'Trailer Truck (32 Tons)', caption: 'Base Tariff ₹115/km • 40ft Articulated', src: 'https://images.unsplash.com/photo-1501700493788-fa1a4fc9fe62?auto=format&fit=crop&w=1920&q=85' }
    ],
    status: 'Active',
    lastModified: '2 days ago',
    ctaText: 'View All 8 Categories',
    secondaryCta: 'Compare Specs',
    tertiaryCta: '',
    metrics: ['8 Vehicle Types', '850kg to 32 Tons', '₹22/km Base Tariff'],
    keyFeatures: [
      'Tata Ace (850 kg, ₹22/km) • Bolero Pickup (1.25 T, ₹26/km)',
      'Mini Truck (1.5 T, ₹30/km) • LCV Tata 407 (2.5 T, ₹38/km)',
      'Medium Truck Eicher (6.5 T, ₹48/km) • Heavy Truck (12 T, ₹65/km)',
      'Container Truck 32ft (18 T, ₹82/km) • Trailer Truck 40ft (32 T, ₹115/km)'
    ]
  },
  {
    id: 'why-k3',
    title: 'Why K3',
    sectionCode: 'Section #4 • Why K3',
    badge: 'The K3 Advantage',
    headline: 'Why Shippers & Enterprises Rely on K3 Transport',
    description: 'We eliminate traditional transport broker markups, unexpected delays, and untraceable shipments. Our proprietary digital ecosystem guarantees transparency and dedicated verified drivers.',
    image: 'https://images.unsplash.com/photo-1519003722824-194d4455a60c?auto=format&fit=crop&w=1920&q=85',
    images: [
      { id: 'img-wk-1', title: 'Highway Logistics Network', caption: '500+ National Freight Corridors', src: 'https://images.unsplash.com/photo-1519003722824-194d4455a60c?auto=format&fit=crop&w=1920&q=85' },
      { id: 'img-wk-2', title: 'Operations Control Center', caption: '24/7 Telematics & ISO Certification', src: '/images/auth-bg.jpg' }
    ],
    status: 'Active',
    lastModified: '3 days ago',
    ctaText: 'Why Choose K3',
    secondaryCta: 'Explore Network',
    tertiaryCta: '',
    metrics: ['4.9 / 5.0 Rating', '50,000+ Completed Trips', '500+ Active Corridors'],
    keyFeatures: [
      '100% Certified Drivers: Police-verified with minimum 5+ yrs highway haulage',
      'Accurate Route Telematics: Live map GPS tracking with realistic arrival estimates',
      'Predictable Standard Tariffs: Tiered rates based strictly on payload tonnage',
      'Dedicated Dispatch Support: 24/7 helpline and active WhatsApp tracking notifications'
    ]
  },
  {
    id: 'how-it-works',
    title: 'How It Works',
    sectionCode: 'Section #5 • How It Works',
    badge: 'Simple 4-Step Process',
    headline: 'How K3 Transport Works',
    description: 'Book and dispatch heavy shipments in under 2 minutes with our seamless step-by-step workflow tailored for enterprises and local merchants.',
    image: '/images/step-1-hd.png',
    images: [
      { id: 'img-hw-1', title: 'Step 1: Select Pickup & Drop', caption: 'Enter origin address & destination', src: '/images/step-1-hd.png' },
      { id: 'img-hw-2', title: 'Step 2: Choose Truck Category', caption: 'Instant fare quotation with tax breakdown', src: '/images/step-2-hd.png' },
      { id: 'img-hw-3', title: 'Step 3: Verified Driver Assigned', caption: 'Police-verified Captain assigned in 15 mins', src: '/images/step-3-hd.png' },
      { id: 'img-hw-4', title: 'Step 4: Safe Delivery with Live Map', caption: 'Live telematics & digital proof of delivery', src: '/images/step-4-hd.png' }
    ],
    status: 'Active',
    lastModified: '4 days ago',
    ctaText: 'Book in 4 Steps',
    secondaryCta: 'See Live Demo',
    tertiaryCta: '',
    metrics: ['< 2 Mins Booking', '15 Min Assignment', '100% Digital POD'],
    keyFeatures: [
      'Step 1: Select Pickup & Drop (Enter origin, destination & desired pickup date)',
      'Step 2: Choose Truck Category & Get Instant Fare Estimate',
      'Step 3: Verified Driver Assigned in under 15 minutes',
      'Step 4: Safe Delivery with Live Map Tracking & digital confirmation'
    ]
  },
  {
    id: 'testimonials',
    title: 'Testimonials',
    sectionCode: 'Section #6 • Testimonials',
    badge: 'Client Testimonials',
    headline: 'What Our Shippers Say',
    description: 'Real feedback and verified ratings from manufacturing businesses, e-commerce shippers, and distributors moving cargo across India with K3 Transport.',
    image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=85',
    images: [
      { id: 'img-tm-1', title: 'Priya Sharma (Retail Supply)', caption: 'Verified Enterprise Shipper • 5.0 Rating', src: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=85' },
      { id: 'img-tm-2', title: 'Mohammad Imran (Commercial Captain)', caption: 'Senior Highway Hauler • 142 Completed Trips', src: '/images/drivers/driver-mohammad-imran.jpg' },
      { id: 'img-tm-3', title: 'Mohan Pal (Heavy Multi-Axle Captain)', caption: 'National Corridor Driver • 52 Completed Trips', src: '/images/drivers/driver-mohan-pal.jpg' }
    ],
    status: 'Active',
    lastModified: '5 days ago',
    ctaText: 'Read Verified Reviews',
    secondaryCta: 'Submit Review',
    tertiaryCta: '',
    metrics: ['4.9 / 5 Stars', '1,200+ Reviews', '98% Retention Rate'],
    keyFeatures: [
      'Sunil Mehta (Mumbai-Delhi FTL): "Exceptional precision in delivery times and live GPS updates"',
      'Rajesh Aggarwal (Industrial Freight): "Direct driver allocation without broker markups"',
      'Priya Sharma (Retail Supply Chain): "Tamper-proof container sealing and punctual arrival"'
    ]
  },
  {
    id: 'cta-section',
    title: 'CTA Section',
    sectionCode: 'Section #7 • CTA Section',
    badge: '24/7 Logistics Hotline',
    headline: 'Ready to Dispatch Your Consignment?',
    description: 'Join thousands of businesses moving goods safely across India with K3 Transport. Contact our instant emergency dispatch desk for custom enterprise contracts.',
    image: '/images/admin-truck.jpg',
    images: [
      { id: 'img-cta-1', title: 'Emergency Dispatch Logistics Desk', caption: '24/7 Toll-Free Commercial Hotline', src: '/images/admin-truck.jpg' },
      { id: 'img-cta-2', title: 'Highway Transit Container', caption: 'Express Industrial Fleet', src: '/images/hero-truck.jpg' }
    ],
    status: 'Active',
    lastModified: '1 week ago',
    ctaText: 'Call Dispatcher (+91 1800-202-3000)',
    secondaryCta: 'Book Transport Now',
    tertiaryCta: '',
    metrics: ['24/7 Availability', 'Zero Toll Charges', 'Instant Quote'],
    keyFeatures: [
      '24/7 Toll-Free Logistics Hotline: +91 1800-202-3000',
      'Direct WhatsApp Dispatch Concierge',
      'Instant Fare Quote for Multi-City Fleets',
      'Express Contract Sign-Up for Regular B2B Freight'
    ]
  },
  {
    id: 'footer',
    title: 'Footer',
    sectionCode: 'Section #8 • Footer',
    badge: 'Brand & Portal Navigation',
    headline: 'K3 Transport Footer & Navigation',
    description: 'Public portal footer featuring corporate identity, quick navigation links, fleet categories, 24/7 contact desk, certifications (ISO 9001:2015), and legal disclaimer.',
    image: '/images/auth-bg.jpg',
    images: [
      { id: 'img-ft-1', title: 'Corporate Headquarters & Transit Hub', caption: 'Plot 104, K3 Freight Towers, Mumbai', src: '/images/auth-bg.jpg' },
      { id: 'img-ft-2', title: 'Nationwide Delivery Pin Map', caption: 'All-India Corridors & Waypoints', src: '/images/bottom-pin.png' }
    ],
    status: 'Active',
    lastModified: '1 week ago',
    ctaText: 'Manage Footer Links',
    secondaryCta: 'Edit Contact Info',
    tertiaryCta: '',
    metrics: ['8 Navigation Links', '6 Fleet Categories', 'ISO 9001:2015 Certified'],
    keyFeatures: [
      'Brand Identity: K3 Transport logo, mission & insurance badges',
      'Quick Navigation: Fleet, Price Calculator, Track Vehicle, Book, Support',
      'Truck Categories: 6 Quick filter links for commercial shippers',
      '24/7 Logistics Desk: +91 1800-202-3000, support@k3transport.com, Mumbai Office',
      'Copyright & Legal: ISO 9001:2015, Terms of Service, Privacy Policy'
    ]
  }
];

const ManageHomeTab = ({ selectedSectionId, onSelectSection }) => {
  const [sections, setSections] = useState(() => {
    try {
      const saved = localStorage.getItem('k3_homepage_sections');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    return initialHomeSections;
  });

  const [currentTab, setCurrentTab] = useState(selectedSectionId || 'all');
  const [viewSection, setViewSection] = useState(null);
  const [editSection, setEditSection] = useState(null);
  const [deleteConfirmSection, setDeleteConfirmSection] = useState(null);
  const [addModalOpen, setAddModalOpen] = useState(false);

  // Multiple Image Management States
  const [viewImageModal, setViewImageModal] = useState(null);
  const [editImageModal, setEditImageModal] = useState(null);
  const [deleteConfirmImage, setDeleteConfirmImage] = useState(null);
  const [addImageModalOpen, setAddImageModalOpen] = useState(false);

  const [toastMsg, setToastMsg] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  // Hidden File Inputs for Local Image Upload
  const mainImageUploadRef = useRef(null);
  const galleryImageUploadRef = useRef(null);
  const [activeUploadTargetImageId, setActiveUploadTargetImageId] = useState(null);

  // Persist sections changes to local storage
  useEffect(() => {
    try {
      localStorage.setItem('k3_homepage_sections', JSON.stringify(sections));
    } catch (e) {}
  }, [sections]);

  // Synchronize when selectedSectionId prop changes from sidebar
  useEffect(() => {
    if (selectedSectionId) {
      setCurrentTab(selectedSectionId);
    }
  }, [selectedSectionId]);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 4000);
  };

  // Switch tab and notify parent if callback provided
  const handleTabChange = (tabId) => {
    setCurrentTab(tabId);
    if (onSelectSection) {
      onSelectSection(tabId === 'all' ? null : tabId);
    }
  };

  // Find active single section if viewing a specific section page
  const singleSection = sections.find((s) => s.id === currentTab);

  // Filter sections for overview list
  const filteredSections = sections.filter((s) => {
    const matchesFilter = filterStatus === 'All' || s.status === filterStatus;
    const matchesSearch =
      s.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.sectionCode.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  // Handle Edit Save
  const handleSaveEdit = (e) => {
    e.preventDefault();
    setSections((prev) =>
      prev.map((s) =>
        s.id === editSection.id
          ? {
              ...editSection,
              lastModified: 'Just now'
            }
          : s
      )
    );
    showToast(`Section "${editSection.title}" updated successfully!`);
    setEditSection(null);
  };

  // Handle Delete Confirmation
  const handleDeleteConfirm = () => {
    if (deleteConfirmSection) {
      setSections((prev) => prev.filter((s) => s.id !== deleteConfirmSection.id));
      showToast(`Section "${deleteConfirmSection.title}" deleted.`);
      if (currentTab === deleteConfirmSection.id) {
        handleTabChange('all');
      }
      setDeleteConfirmSection(null);
    }
  };

  // Reset to original 8 sections
  const handleResetDefaults = () => {
    setSections(initialHomeSections);
    try {
      localStorage.removeItem('k3_homepage_sections');
    } catch (e) {}
    showToast('All 8 homepage sections reset to default!');
  };

  // Handle Add New Section
  const handleAddSection = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newSec = {
      id: `custom-${Date.now()}`,
      title: formData.get('title'),
      sectionCode: `Custom • Section #${sections.length + 1}`,
      badge: formData.get('badge') || 'Custom Section',
      headline: formData.get('headline') || formData.get('title'),
      description: formData.get('description'),
      image: formData.get('image') || '/images/hero-truck.jpg',
      images: [
        { id: `img-c-${Date.now()}`, title: formData.get('title'), caption: 'Custom Asset', src: formData.get('image') || '/images/hero-truck.jpg' }
      ],
      status: formData.get('status') || 'Active',
      lastModified: 'Just now',
      ctaText: formData.get('ctaText') || 'Learn More',
      secondaryCta: '',
      tertiaryCta: '',
      metrics: ['Newly Added', '100% Functional'],
      keyFeatures: [
        'Custom interactive element',
        'Direct responsive display on public portal'
      ]
    };
    setSections((prev) => [...prev, newSec]);
    showToast(`New section "${newSec.title}" added to homepage!`);
    setAddModalOpen(false);
  };

  // Toggle status for a section directly
  const handleToggleStatus = (secId) => {
    setSections((prev) =>
      prev.map((s) => {
        if (s.id === secId) {
          const nextStatus = s.status === 'Active' ? 'Draft' : 'Active';
          showToast(`Section "${s.title}" status changed to ${nextStatus}.`);
          return { ...s, status: nextStatus, lastModified: 'Just now' };
        }
        return s;
      })
    );
  };

  // =========================================================================
  // IMAGE MANAGEMENT: UPLOAD, REPLACE, EDIT, DELETE
  // =========================================================================

  // Trigger main image local upload
  const triggerMainImageUpload = () => {
    if (mainImageUploadRef.current) {
      mainImageUploadRef.current.click();
    }
  };

  // Trigger gallery image local replace
  const triggerGalleryImageUpload = (imgId) => {
    setActiveUploadTargetImageId(imgId);
    if (galleryImageUploadRef.current) {
      galleryImageUploadRef.current.click();
    }
  };

  // Handle Local File Upload from disk/upload folder
  const handleFileChange = (e, isMainImage = false) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Read the local file using FileReader
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target.result;

      if (isMainImage && singleSection) {
        // Replace main image
        setSections((prev) =>
          prev.map((s) => (s.id === singleSection.id ? { ...s, image: dataUrl, lastModified: 'Just now' } : s))
        );
        showToast(`Main image for "${singleSection.title}" replaced from local folder!`);
      } else if (activeUploadTargetImageId && singleSection) {
        // Replace specific gallery item
        setSections((prev) =>
          prev.map((s) => {
            if (s.id === singleSection.id) {
              const updatedImages = (s.images || []).map((img) =>
                img.id === activeUploadTargetImageId ? { ...img, src: dataUrl } : img
              );
              return { ...s, images: updatedImages, lastModified: 'Just now' };
            }
            return s;
          })
        );
        showToast(`Image asset replaced from local folder!`);
        setActiveUploadTargetImageId(null);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = ''; // reset so same file can be selected again
  };

  // Handle Edit Gallery Image Save
  const handleSaveImageEdit = (e) => {
    e.preventDefault();
    if (!editImageModal || !singleSection) return;

    setSections((prev) =>
      prev.map((s) => {
        if (s.id === singleSection.id) {
          const updated = (s.images || []).map((img) =>
            img.id === editImageModal.id ? { ...editImageModal } : img
          );
          return { ...s, images: updated, lastModified: 'Just now' };
        }
        return s;
      })
    );
    showToast(`Image "${editImageModal.title}" updated.`);
    setEditImageModal(null);
  };

  // Handle Delete Gallery Image
  const handleDeleteImageConfirm = () => {
    if (deleteConfirmImage && singleSection) {
      setSections((prev) =>
        prev.map((s) => {
          if (s.id === singleSection.id) {
            const updated = (s.images || []).filter((img) => img.id !== deleteConfirmImage.id);
            return { ...s, images: updated, lastModified: 'Just now' };
          }
          return s;
        })
      );
      showToast(`Image "${deleteConfirmImage.title}" deleted.`);
      setDeleteConfirmImage(null);
    }
  };

  // Handle Add New Image to Gallery
  const handleAddNewImage = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const newImg = {
      id: `img-${Date.now()}`,
      title: fd.get('title') || 'New Image Asset',
      caption: fd.get('caption') || '',
      src: fd.get('src') || '/images/hero-truck.jpg'
    };

    setSections((prev) =>
      prev.map((s) => {
        if (s.id === singleSection.id) {
          return {
            ...s,
            images: [...(s.images || []), newImg],
            lastModified: 'Just now'
          };
        }
        return s;
      })
    );
    showToast(`New image "${newImg.title}" added to section!`);
    setAddImageModalOpen(false);
  };

  return (
    <div className="space-y-5 animate-fadeIn pb-12 w-full min-w-0 max-w-full">
      {/* Hidden File Inputs for Local Image Uploads */}
      <input
        type="file"
        ref={mainImageUploadRef}
        onChange={(e) => handleFileChange(e, true)}
        accept="image/*"
        className="hidden"
      />
      <input
        type="file"
        ref={galleryImageUploadRef}
        onChange={(e) => handleFileChange(e, false)}
        accept="image/*"
        className="hidden"
      />

      {/* Toast Notification */}
      {toastMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center justify-between shadow-sm animate-fadeIn w-full">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> {toastMsg}
          </span>
          <button
            onClick={() => setToastMsg('')}
            className="text-emerald-700 hover:text-emerald-900 font-bold ml-4 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Main Top Header */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 w-full min-w-0">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#D60000]/10 text-[#D60000] flex items-center justify-center font-bold shadow-xs shrink-0">
              <Home className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-base sm:text-lg font-bold text-[#0c182c] font-['Outfit'] flex flex-wrap items-center gap-2">
                <span>Manage Home Content</span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 whitespace-nowrap">
                  {sections.length} Sections
                </span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5 line-clamp-1 sm:line-clamp-none">
                Customize images, headlines, text descriptions, and actions for each section of the User Panel Home page.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Reset Defaults */}
          <button
            onClick={handleResetDefaults}
            className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs whitespace-nowrap"
            title="Restore original 8 sections matching Home.jsx"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>

          {/* Add Section Button */}
          <button
            onClick={() => setAddModalOpen(true)}
            className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#D60000] shadow-md hover:shadow-lg hover:shadow-red-950/20 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Add Section</span>
          </button>
        </div>
      </div>

      {/* 8 Short Menu Navigation Pills (Matches Sidebar 8 items + All Overview) */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-2 shadow-xs w-full min-w-0">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs font-medium scroll-smooth scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
          <button
            onClick={() => handleTabChange('all')}
            className={`px-3 py-1.5 rounded-xl whitespace-nowrap font-bold transition-all flex items-center gap-1.5 cursor-pointer shrink-0 ${
              currentTab === 'all'
                ? 'bg-[#0c182c] text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-[#D60000]" />
            <span>All Sections</span>
          </button>

          {initialHomeSections.map((sec, idx) => {
            const isTabActive = currentTab === sec.id;
            const exists = sections.some((s) => s.id === sec.id);
            return (
              <button
                key={sec.id}
                onClick={() => handleTabChange(sec.id)}
                className={`px-2.5 sm:px-3 py-1.5 rounded-xl whitespace-nowrap font-semibold transition-all flex items-center gap-1.5 cursor-pointer text-xs shrink-0 ${
                  isTabActive
                    ? 'bg-[#D60000] text-white font-bold shadow-sm shadow-[#D60000]/30'
                    : exists
                    ? 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                    : 'text-slate-400 opacity-60 hover:opacity-100'
                }`}
              >
                <span className="w-4 h-4 rounded-full bg-black/10 text-[10px] flex items-center justify-center font-bold">
                  {idx + 1}
                </span>
                <span>{sec.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* VIEW MODE 1: SINGLE SEPARATE MANAGEABLE SECTION PAGE */}
      {/* ========================================================================= */}
      {currentTab !== 'all' && singleSection ? (
        <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 p-5 sm:p-6 lg:p-7 shadow-xs space-y-7 w-full min-w-0 max-w-full">
          {/* Top Bar of Single Page */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-5 border-b border-slate-100 gap-4 w-full min-w-0">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 text-xs font-bold text-[#D60000] uppercase tracking-wider mb-1">
                <span>{singleSection.sectionCode}</span>
                <span>•</span>
                <span>User Panel Home Page</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-[#0c182c] font-['Outfit'] truncate">
                {singleSection.title} Management
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Manage copy, headlines, buttons, and visual assets used in this section.
              </p>
            </div>

            {/* Actions: View, Edit, Delete Icons + Status Toggle */}
            <div className="flex items-center gap-2 shrink-0">
              {/* Status Toggle Badge */}
              <button
                onClick={() => handleToggleStatus(singleSection.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold uppercase tracking-wide cursor-pointer border transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                  singleSection.status === 'Active'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                    : 'bg-red-50 text-[#D60000] border border-red-200'
                }`}
                title="Click to toggle status"
              >
                <span className={`w-2 h-2 rounded-full ${singleSection.status === 'Active' ? 'bg-emerald-500' : 'bg-[#D60000]'}`} />
                <span>{singleSection.status}</span>
              </button>

              {/* View Icon */}
              <button
                onClick={() => setViewSection(singleSection)}
                className="p-2 sm:p-2.5 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors cursor-pointer border border-blue-200/60 shadow-2xs"
                title="View Full Preview Modal"
              >
                <Eye className="w-4 h-4" />
              </button>

              {/* Edit Icon */}
              <button
                onClick={() => setEditSection({ ...singleSection })}
                className="p-2 sm:p-2.5 rounded-xl bg-red-50 text-[#D60000] hover:bg-red-100 transition-colors cursor-pointer border border-red-200/60 shadow-2xs"
                title="Edit Section Content"
              >
                <Edit3 className="w-4 h-4" />
              </button>

              {/* Delete Icon */}
              <button
                onClick={() => setDeleteConfirmSection(singleSection)}
                className="p-2 sm:p-2.5 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 transition-colors cursor-pointer border border-red-200/60 shadow-2xs"
                title="Delete Section"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Section Content & Live Preview Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start w-full min-w-0">
            {/* Left 7 Columns: Content details */}
            <div className="lg:col-span-7 space-y-5 min-w-0 w-full">
              {/* Badge & Headline */}
              <div className="bg-slate-50/70 p-4 sm:p-5 rounded-2xl border border-slate-200/80 space-y-3 w-full min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Pill Badge / Tagline
                  </span>
                  <span className="text-[10px] text-slate-400 whitespace-nowrap">
                    Last modified: {singleSection.lastModified}
                  </span>
                </div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D60000]/10 text-[#D60000] text-xs font-bold border border-[#D60000]/30 max-w-full">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{singleSection.badge}</span>
                </div>

                <div className="pt-2">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Section Headline
                  </span>
                  <h3 className="text-lg sm:text-xl font-black text-[#0c182c] font-['Outfit'] leading-snug break-words">
                    {singleSection.headline}
                  </h3>
                </div>

                <div className="pt-2 border-t border-slate-200/60">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Description & Text Copy
                  </span>
                  <p className="text-xs text-slate-700 leading-relaxed font-normal break-words">
                    {singleSection.description}
                  </p>
                </div>
              </div>

              {/* Key Features / Components List */}
              <div className="bg-slate-50/70 p-4 sm:p-5 rounded-2xl border border-slate-200/80 w-full min-w-0">
                <h4 className="text-xs font-bold text-[#0c182c] uppercase tracking-wider mb-3 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                  Key Components & Highlights
                </h4>
                <div className="space-y-2">
                  {singleSection.keyFeatures && singleSection.keyFeatures.map((feat, i) => (
                    <div
                      key={i}
                      className="text-xs text-slate-700 bg-white p-3 rounded-xl border border-slate-200/60 flex items-start gap-2.5 shadow-2xs"
                    >
                      <span className="w-5 h-5 rounded-full bg-emerald-50 text-emerald-600 font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <span className="break-words min-w-0 flex-1">{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions & Metrics Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full min-w-0">
                <div className="bg-slate-50/70 p-4 rounded-2xl border border-slate-200/80 min-w-0">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                    Primary CTA Button
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-[#D60000] px-3.5 py-2 rounded-xl shadow-2xs max-w-full">
                    <span className="truncate">{singleSection.ctaText}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </span>
                </div>

                <div className="bg-slate-50/70 p-4 rounded-2xl border border-slate-200/80 min-w-0">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                    Display Metrics
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {singleSection.metrics && singleSection.metrics.map((m, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] font-bold px-2.5 py-1 rounded-md bg-white border border-slate-200 text-[#0c182c] whitespace-nowrap"
                      >
                        {m}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right 5 Columns: Primary Image Asset & Quick Replace */}
            <div className="lg:col-span-5 space-y-4 min-w-0 w-full">
              <div className="bg-[#0c182c] p-4 sm:p-5 rounded-2xl sm:rounded-3xl text-white shadow-xl w-full min-w-0 overflow-hidden">
                <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-3 gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 shrink-0">
                    <ImageIcon className="w-3.5 h-3.5 text-[#D60000]" />
                    Primary Visual Asset
                  </span>
                  <span className="text-[10px] text-emerald-400 font-bold whitespace-nowrap">
                    ✓ Live on User Panel
                  </span>
                </div>

                {/* High quality Image Frame */}
                <div className="relative h-56 sm:h-64 rounded-2xl overflow-hidden bg-slate-900 border border-white/10 shadow-inner group w-full">
                  <img
                    src={singleSection.image}
                    alt={singleSection.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = '/images/hero-truck.jpg';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent flex flex-col justify-end p-4">
                    <span className="text-[10px] font-extrabold text-[#D60000] uppercase tracking-wider truncate">
                      {singleSection.badge}
                    </span>
                    <h4 className="text-sm font-bold text-white font-['Outfit'] truncate">
                      {singleSection.headline}
                    </h4>
                    <p className="text-[11px] text-slate-300 line-clamp-2 mt-0.5">
                      {singleSection.description}
                    </p>
                  </div>
                </div>

                {/* Upload / Replace Actions on Primary Image */}
                <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-slate-400 gap-2 w-full min-w-0">
                  <span className="truncate min-w-0 flex-1 text-[11px] font-mono text-slate-400" title={singleSection.image}>
                    {singleSection.image}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={triggerMainImageUpload}
                      className="text-emerald-400 hover:text-emerald-300 font-bold text-xs cursor-pointer flex items-center gap-1 bg-white/10 px-2.5 py-1 rounded-lg hover:bg-white/15 transition-colors"
                      title="Upload and replace from your local folder"
                    >
                      <Upload className="w-3 h-3" /> Upload Local
                    </button>
                    <button
                      onClick={() => setEditSection({ ...singleSection })}
                      className="text-[#D60000] hover:underline font-bold text-xs cursor-pointer flex items-center gap-1"
                    >
                      <Edit3 className="w-3 h-3" /> Edit
                    </button>
                  </div>
                </div>
              </div>

              {/* Action Toolbar on Bottom */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 flex items-center justify-between gap-2 w-full min-w-0">
                <button
                  onClick={() => handleTabChange('all')}
                  className="text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <ArrowRight className="w-3.5 h-3.5 rotate-180" /> Back to All Sections
                </button>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => setEditSection({ ...singleSection })}
                    className="px-4 py-2 bg-[#D60000] text-white text-xs font-bold rounded-xl shadow-md hover:shadow-lg hover:shadow-red-950/20 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit Section
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* ========================================================================= */}
          {/* SECTION IMAGES MANAGEMENT: MULTIPLE SMALL PREVIEW BOXES WITH ACTIONS */}
          {/* ========================================================================= */}
          <div className="pt-6 border-t border-slate-200/80 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-[#0c182c] font-['Outfit'] flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-[#D60000]" />
                  Section Image Gallery & Preview Assets ({singleSection.images ? singleSection.images.length : 1})
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Small preview boxes of all images used in this section. View, edit, delete, or upload & replace from local folder.
                </p>
              </div>

              {/* Add New Image to Section */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setAddImageModalOpen(true)}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-white bg-[#D60000] shadow-md hover:shadow-lg hover:shadow-red-950/20 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Image Asset</span>
                </button>
              </div>
            </div>

            {/* Small Preview Boxes Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {(singleSection.images || [
                { id: 'single-1', title: singleSection.title, caption: 'Primary Asset', src: singleSection.image }
              ]).map((imgItem, idx) => (
                <div
                  key={imgItem.id || idx}
                  className="bg-slate-50 rounded-2xl border border-slate-200/80 p-3 flex flex-col justify-between shadow-2xs hover:shadow-md transition-all group overflow-hidden"
                >
                  {/* Thumbnail Preview Box */}
                  <div className="relative h-28 sm:h-32 rounded-xl overflow-hidden bg-slate-200 border border-slate-200/80 mb-2.5">
                    <img
                      src={imgItem.src}
                      alt={imgItem.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = '/images/hero-truck.jpg';
                      }}
                    />
                    <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-xs text-white text-[9px] font-bold px-2 py-0.5 rounded-md">
                      #{idx + 1}
                    </div>
                  </div>

                  {/* Title & Caption */}
                  <div className="mb-2">
                    <span className="font-bold text-slate-800 text-xs block truncate" title={imgItem.title}>
                      {imgItem.title}
                    </span>
                    <span className="text-[10px] text-slate-400 block truncate" title={imgItem.caption || imgItem.src}>
                      {imgItem.caption || imgItem.src}
                    </span>
                  </div>

                  {/* Working Action Icons: View, Edit, Upload Replace, Delete */}
                  <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between">
                    <span className="text-[10px] text-slate-400 font-medium">Actions:</span>
                    <div className="flex items-center gap-1">
                      {/* View Icon */}
                      <button
                        onClick={() => setViewImageModal(imgItem)}
                        className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-100 transition-colors cursor-pointer"
                        title="View Full Resolution Image"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>

                      {/* Edit Icon */}
                      <button
                        onClick={() => setEditImageModal({ ...imgItem })}
                        className="p-1.5 rounded-lg text-[#D60000] hover:bg-red-50 transition-colors cursor-pointer"
                        title="Edit Image Label & URL"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>

                      {/* Upload / Replace Icon from Local Folder */}
                      <button
                        onClick={() => triggerGalleryImageUpload(imgItem.id)}
                        className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-100 transition-colors cursor-pointer"
                        title="Upload & Replace from Local Folder"
                      >
                        <Upload className="w-3.5 h-3.5" />
                      </button>

                      {/* Delete Icon */}
                      <button
                        onClick={() => setDeleteConfirmImage(imgItem)}
                        className="p-1.5 rounded-lg text-red-500 hover:bg-red-100 transition-colors cursor-pointer"
                        title="Delete Image"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* ========================================================================= */}
      {/* VIEW MODE 2: ALL 8 SECTIONS OVERVIEW GRID (WHEN "ALL SECTIONS" SELECTED) */}
      {/* ========================================================================= */}
      {currentTab === 'all' && (
        <div className="space-y-5 w-full min-w-0">
          {/* Search and Filters Bar */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3 w-full min-w-0">
            <div className="w-full sm:w-80 min-w-0">
              <input
                type="text"
                placeholder="Search home sections, text, or code..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:border-[#D60000] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
              <span className="text-xs font-bold text-slate-500 whitespace-nowrap">Filter Status:</span>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-[#D60000] cursor-pointer"
              >
                <option value="All">All ({sections.length})</option>
                <option value="Active">Active Only</option>
                <option value="Draft">Draft Only</option>
              </select>
            </div>
          </div>

          {/* Sections Cards Grid - Clean, Responsive and Smoothly Scrollable */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 w-full min-w-0">
            {filteredSections.map((sec, idx) => (
              <div
                key={sec.id}
                className="bg-white rounded-2xl border border-slate-200/90 hover:border-slate-300 transition-all duration-200 p-4 sm:p-5 flex flex-col justify-between shadow-xs hover:shadow-md group w-full min-w-0 overflow-hidden"
              >
                <div>
                  {/* Top Info & Status */}
                  <div className="flex items-center justify-between pb-3 gap-2">
                    <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase flex items-center gap-1.5 truncate">
                      <span className="w-4 h-4 rounded-full bg-[#D60000]/10 text-[#D60000] flex items-center justify-center text-[10px] shrink-0 font-bold">
                        {idx + 1}
                      </span>
                      <span className="truncate">{sec.sectionCode}</span>
                    </span>
                    <button
                      onClick={() => handleToggleStatus(sec.id)}
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide cursor-pointer transition-colors shrink-0 ${
                        sec.status === 'Active'
                          ? 'bg-emerald-50 text-emerald-600 border border-emerald-200 hover:bg-emerald-100'
                          : 'bg-red-50 text-[#D60000] border border-red-200'
                      }`}
                      title="Click to toggle status"
                    >
                      {sec.status}
                    </button>
                  </div>

                  {/* Section Preview Thumbnail Image with Hover Glow */}
                  <div
                    onClick={() => handleTabChange(sec.id)}
                    className="relative h-44 rounded-xl overflow-hidden bg-slate-100 border border-slate-100 mb-3.5 cursor-pointer group/img w-full"
                  >
                    <img
                      src={sec.image}
                      alt={sec.title}
                      className="w-full h-full object-cover group-hover/img:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = '/images/hero-truck.jpg';
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent flex flex-col justify-end p-3">
                      <span className="text-[10px] font-bold text-[#D60000] uppercase tracking-wider truncate">
                        {sec.badge}
                      </span>
                      <span className="text-[11px] font-bold text-white truncate drop-shadow-sm">
                        CTA: {sec.ctaText}
                      </span>
                    </div>
                  </div>

                  {/* Title & Description */}
                  <div
                    onClick={() => handleTabChange(sec.id)}
                    className="cursor-pointer"
                  >
                    <h3 className="text-sm font-bold text-[#0c182c] font-['Outfit'] mb-1.5 group-hover:text-[#D60000] transition-colors leading-snug truncate">
                      {sec.title}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed break-words">
                      {sec.description}
                    </p>
                  </div>
                </div>

                {/* Bottom Row: Last modified + Action Icons (View, Edit, Delete) */}
                <div className="pt-4 mt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="text-[10px] text-slate-400 font-medium truncate">
                    {sec.lastModified}
                  </span>

                  {/* Working View, Edit, Delete Icons */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    {/* View Icon Button */}
                    <button
                      onClick={() => setViewSection(sec)}
                      className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer border border-blue-100"
                      title={`View ${sec.title} Details`}
                    >
                      <Eye className="w-4 h-4" />
                    </button>

                    {/* Edit Icon Button */}
                    <button
                      onClick={() => setEditSection({ ...sec })}
                      className="p-1.5 rounded-lg text-[#D60000] hover:bg-red-50 transition-colors cursor-pointer border border-[#D60000]"
                      title={`Edit ${sec.title}`}
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>

                    {/* Delete Icon Button */}
                    <button
                      onClick={() => setDeleteConfirmSection(sec)}
                      className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition-colors cursor-pointer border border-red-100"
                      title={`Delete ${sec.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: VIEW SECTION DETAILS */}
      {/* ========================================================================= */}
      {viewSection && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-fadeIn text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-bold text-[#D60000] uppercase tracking-wider block">
                  {viewSection.sectionCode}
                </span>
                <h3 className="text-base font-bold text-[#0c182c] font-['Outfit']">
                  {viewSection.title}
                </h3>
              </div>
              <button
                onClick={() => setViewSection(null)}
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="py-4 space-y-4 max-h-[70vh] overflow-y-auto">
              {/* High-res Image Preview */}
              <div className="h-48 rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 relative shadow-inner">
                <img
                  src={viewSection.image}
                  alt={viewSection.title}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = '/images/hero-truck.jpg';
                  }}
                />
                <div className="absolute top-3 right-3 bg-black/70 backdrop-blur-xs text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
                  Status: {viewSection.status}
                </div>
                <div className="absolute bottom-3 left-3 bg-black/70 backdrop-blur-xs text-[#D60000] text-[10px] font-bold px-2.5 py-1 rounded-full">
                  Badge: {viewSection.badge}
                </div>
              </div>

              {/* Headline */}
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Headline
                </label>
                <div className="text-sm font-bold text-[#0c182c] font-['Outfit'] bg-slate-50 p-3 rounded-xl border border-slate-100">
                  {viewSection.headline}
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Description & Content Copy
                </label>
                <p className="text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                  {viewSection.description}
                </p>
              </div>

              {/* Features List */}
              {viewSection.keyFeatures && viewSection.keyFeatures.length > 0 && (
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Key Features / Highlights
                  </label>
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 space-y-1.5">
                    {viewSection.keyFeatures.map((f, i) => (
                      <div key={i} className="flex items-center gap-2 text-slate-700 text-xs">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>{f}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Info Badges */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">CTA Action Button</span>
                  <span className="font-bold text-[#0c182c]">{viewSection.ctaText}</span>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Last Modified</span>
                  <span className="font-bold text-slate-700">{viewSection.lastModified}</span>
                </div>
              </div>
            </div>

            <div className="flex gap-2 pt-3 border-t border-slate-100">
              <button
                onClick={() => {
                  setEditSection({ ...viewSection });
                  setViewSection(null);
                }}
                className="flex-1 py-2.5 bg-[#D60000] text-white font-bold rounded-xl shadow-md hover:shadow-lg hover:shadow-red-950/20 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" /> Edit Section
              </button>
              <button
                onClick={() => setViewSection(null)}
                className="px-5 py-2.5 bg-slate-100 text-slate-700 font-bold rounded-xl shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: EDIT SECTION CONTENT & MAIN IMAGE UPLOAD */}
      {/* ========================================================================= */}
      {editSection && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-fadeIn text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-[#0c182c] font-['Outfit'] flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-[#D60000]" /> Edit Section: {editSection.title}
              </h3>
              <button
                onClick={() => setEditSection(null)}
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4 pt-4 max-h-[70vh] overflow-y-auto pr-1">
              {/* Title & Badge */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Section Menu Name</label>
                  <input
                    type="text"
                    required
                    value={editSection.title}
                    onChange={(e) => setEditSection({ ...editSection, title: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:border-[#D60000] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Pill Badge / Tagline</label>
                  <input
                    type="text"
                    value={editSection.badge || ''}
                    onChange={(e) => setEditSection({ ...editSection, badge: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:border-[#D60000] focus:outline-none"
                  />
                </div>
              </div>

              {/* Headline */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">Headline Text</label>
                <input
                  type="text"
                  required
                  value={editSection.headline || ''}
                  onChange={(e) => setEditSection({ ...editSection, headline: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:border-[#D60000] focus:outline-none font-bold"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">Description / Copy</label>
                <textarea
                  rows="3"
                  required
                  value={editSection.description}
                  onChange={(e) => setEditSection({ ...editSection, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:border-[#D60000] focus:outline-none resize-none"
                />
              </div>

              {/* Image URL & Upload Local Button */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-bold text-slate-700">Image Asset URL / Path</label>
                  <button
                    type="button"
                    onClick={triggerMainImageUpload}
                    className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 cursor-pointer"
                  >
                    <FolderOpen className="w-3.5 h-3.5" /> Pick from Local Folder
                  </button>
                </div>
                <input
                  type="text"
                  required
                  value={editSection.image}
                  onChange={(e) => setEditSection({ ...editSection, image: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:border-[#D60000] focus:outline-none font-mono text-xs"
                />
              </div>

              {/* Status */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">Status</label>
                <select
                  value={editSection.status}
                  onChange={(e) => setEditSection({ ...editSection, status: e.target.value })}
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl bg-white focus:border-[#D60000] focus:outline-none cursor-pointer"
                >
                  <option value="Active">Active (Published)</option>
                  <option value="Draft">Draft (Hidden)</option>
                </select>
              </div>

              {/* CTA Button Text */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">Action Button Text</label>
                <input
                  type="text"
                  value={editSection.ctaText}
                  onChange={(e) => setEditSection({ ...editSection, ctaText: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:border-[#D60000] focus:outline-none"
                />
              </div>

              <div className="flex gap-2 pt-3 border-t border-slate-100">
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-[#D60000] text-white font-bold rounded-xl shadow-md hover:shadow-lg hover:shadow-red-950/20 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Save className="w-4 h-4" /> Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => setEditSection(null)}
                  className="px-5 py-2.5 bg-slate-100 text-slate-700 font-bold rounded-xl shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: VIEW SINGLE GALLERY IMAGE (FULL RESOLUTION) */}
      {/* ========================================================================= */}
      {viewImageModal && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-fadeIn text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-[#0c182c] font-['Outfit']">
                  {viewImageModal.title}
                </h3>
                <span className="text-[10px] text-slate-400">{viewImageModal.caption}</span>
              </div>
              <button
                onClick={() => setViewImageModal(null)}
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="py-4 space-y-3">
              <div className="h-64 rounded-2xl overflow-hidden bg-slate-900 border border-slate-200 shadow-inner flex items-center justify-center">
                <img
                  src={viewImageModal.src}
                  alt={viewImageModal.title}
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = '/images/hero-truck.jpg';
                  }}
                />
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Image Asset Path / URL</span>
                <span className="font-mono text-slate-700 text-xs break-all">{viewImageModal.src}</span>
              </div>
            </div>

            <div className="flex gap-2 pt-2 border-t border-slate-100 justify-end">
              <button
                onClick={() => {
                  setEditImageModal({ ...viewImageModal });
                  setViewImageModal(null);
                }}
                className="px-4 py-2 bg-[#D60000] text-white font-bold rounded-xl shadow-md hover:shadow-lg hover:shadow-red-950/20 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer flex items-center gap-1.5"
              >
                <Edit3 className="w-3.5 h-3.5" /> Edit Asset
              </button>
              <button
                onClick={() => setViewImageModal(null)}
                className="px-4 py-2 bg-slate-100 text-slate-700 font-bold rounded-xl shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: EDIT GALLERY IMAGE */}
      {/* ========================================================================= */}
      {editImageModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-fadeIn text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-[#0c182c] font-['Outfit'] flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-[#D60000]" /> Edit Image Asset
              </h3>
              <button
                onClick={() => setEditImageModal(null)}
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveImageEdit} className="space-y-3.5 pt-4">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Image Title / Name</label>
                <input
                  type="text"
                  required
                  value={editImageModal.title}
                  onChange={(e) => setEditImageModal({ ...editImageModal, title: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-[#D60000] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Caption / Subtitle</label>
                <input
                  type="text"
                  value={editImageModal.caption || ''}
                  onChange={(e) => setEditImageModal({ ...editImageModal, caption: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-[#D60000] focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-bold text-slate-700">Image Asset URL</label>
                  <button
                    type="button"
                    onClick={() => triggerGalleryImageUpload(editImageModal.id)}
                    className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" /> Upload from Local Folder
                  </button>
                </div>
                <input
                  type="text"
                  required
                  value={editImageModal.src}
                  onChange={(e) => setEditImageModal({ ...editImageModal, src: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-[#D60000] focus:outline-none font-mono text-xs"
                />
              </div>

              <div className="h-32 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 relative">
                <img
                  src={editImageModal.src}
                  alt={editImageModal.title}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = '/images/hero-truck.jpg';
                  }}
                />
              </div>

              <div className="flex gap-2 pt-2 border-t border-slate-100">
                <button
                  type="submit"
                  className="flex-1 py-2 bg-[#D60000] text-white font-bold rounded-xl shadow-md hover:shadow-lg hover:shadow-red-950/20 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer"
                >
                  Save Asset
                </button>
                <button
                  type="button"
                  onClick={() => setEditImageModal(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 font-bold rounded-xl shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: ADD NEW IMAGE ASSET TO SECTION */}
      {/* ========================================================================= */}
      {addImageModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-fadeIn text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-[#0c182c] font-['Outfit'] flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#D60000]" /> Add Image to {singleSection?.title}
              </h3>
              <button
                onClick={() => setAddImageModalOpen(false)}
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddNewImage} className="space-y-3.5 pt-4">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Image Asset Title</label>
                <input
                  type="text"
                  name="title"
                  required
                  placeholder="e.g. 32ft Weatherproof Container"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-[#D60000] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Caption / Subtitle</label>
                <input
                  type="text"
                  name="caption"
                  placeholder="e.g. Sealed commercial transit unit"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-[#D60000] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Image Source (Preset or URL)</label>
                <select
                  name="src"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white focus:border-[#D60000] focus:outline-none cursor-pointer mb-2"
                >
                  <option value="/images/hero-truck.jpg">Tata Commercial Truck (/images/hero-truck.jpg)</option>
                  <option value="/images/heavy-truck.jpg">Heavy Multi-Axle (/images/heavy-truck.jpg)</option>
                  <option value="/images/mini-truck.jpg">Mini Carrier Dost (/images/mini-truck.jpg)</option>
                  <option value="/images/medium-truck.jpg">Medium Hauler Eicher (/images/medium-truck.jpg)</option>
                  <option value="/images/admin-truck.jpg">Logistics Desk Trailer (/images/admin-truck.jpg)</option>
                  <option value="/images/auth-bg.jpg">Operations Hub (/images/auth-bg.jpg)</option>
                  <option value="/images/step-1-hd.png">Step 1 HD Map (/images/step-1-hd.png)</option>
                  <option value="/images/step-2-hd.png">Step 2 HD Fare (/images/step-2-hd.png)</option>
                  <option value="/images/step-3-hd.png">Step 3 HD Driver (/images/step-3-hd.png)</option>
                  <option value="/images/step-4-hd.png">Step 4 HD Delivery (/images/step-4-hd.png)</option>
                </select>
              </div>

              <div className="flex gap-2 pt-2 border-t border-slate-100">
                <button
                  type="submit"
                  className="flex-1 py-2 bg-[#D60000] text-white font-bold rounded-xl shadow-md hover:shadow-lg hover:shadow-red-950/20 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer"
                >
                  Add Image
                </button>
                <button
                  type="button"
                  onClick={() => setAddImageModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 font-bold rounded-xl shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: DELETE GALLERY IMAGE CONFIRMATION */}
      {/* ========================================================================= */}
      {deleteConfirmImage && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 animate-fadeIn text-xs text-center">
            <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-3">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-[#0c182c] font-['Outfit']">
              Delete Image Asset?
            </h3>
            <p className="text-slate-500 mt-1.5 leading-relaxed">
              Are you sure you want to remove <strong>"{deleteConfirmImage.title}"</strong> from this section's gallery?
            </p>

            <div className="flex gap-2.5 pt-4">
              <button
                onClick={handleDeleteImageConfirm}
                className="flex-1 py-2.5 bg-[#D60000] text-white font-bold rounded-xl shadow-md hover:shadow-lg hover:shadow-red-950/20 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer"
              >
                Yes, Delete
              </button>
              <button
                onClick={() => setDeleteConfirmImage(null)}
                className="flex-1 py-2.5 bg-slate-100 text-slate-700 font-bold rounded-xl shadow-sm hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: DELETE SECTION CONFIRMATION */}
      {/* ========================================================================= */}
      {deleteConfirmSection && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 animate-fadeIn text-xs text-center">
            <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-3">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-[#0c182c] font-['Outfit']">
              Delete Homepage Section?
            </h3>
            <p className="text-slate-500 mt-1.5 leading-relaxed">
              Are you sure you want to remove <strong>"{deleteConfirmSection.title}"</strong> from the homepage? You can always restore it using "Reset Defaults".
            </p>

            <div className="flex gap-2.5 pt-5">
              <button
                onClick={handleDeleteConfirm}
                className="flex-1 py-2.5 bg-[#D60000] text-white font-bold rounded-xl shadow-md hover:shadow-lg hover:shadow-red-950/20 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer"
              >
                Yes, Delete
              </button>
              <button
                onClick={() => setDeleteConfirmSection(null)}
                className="flex-1 py-2.5 bg-slate-100 text-slate-700 font-bold rounded-xl shadow-sm hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: ADD SECTION */}
      {/* ========================================================================= */}
      {addModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-fadeIn text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-[#0c182c] font-['Outfit'] flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#D60000]" /> Add Landing Page Section
              </h3>
              <button
                onClick={() => setAddModalOpen(false)}
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddSection} className="space-y-4 pt-4">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Section Menu Name</label>
                <input
                  type="text"
                  name="title"
                  required
                  placeholder="e.g. Festival Logistics Offer Banner"
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:border-[#D60000] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Headline</label>
                <input
                  type="text"
                  name="headline"
                  placeholder="e.g. Special Festive Transit Discounts"
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:border-[#D60000] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  name="description"
                  rows="3"
                  required
                  placeholder="Describe the content of this promotional or informational section..."
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:border-[#D60000] focus:outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Image Asset</label>
                  <select
                    name="image"
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl bg-white focus:border-[#D60000] focus:outline-none cursor-pointer"
                  >
                    <option value="/images/hero-truck.jpg">Tata Freight Truck (/hero-truck.jpg)</option>
                    <option value="/images/heavy-truck.jpg">Heavy Multi-Axle (/heavy-truck.jpg)</option>
                    <option value="/images/mini-truck.jpg">Mini Carrier (/mini-truck.jpg)</option>
                    <option value="/images/admin-truck.jpg">Admin Transport (/admin-truck.jpg)</option>
                    <option value="/images/auth-bg.jpg">Highway Sunset (/auth-bg.jpg)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Status</label>
                  <select
                    name="status"
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl bg-white focus:border-[#D60000] focus:outline-none cursor-pointer"
                  >
                    <option value="Active">Active</option>
                    <option value="Draft">Draft</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Call to Action (CTA) Button Label</label>
                <input
                  type="text"
                  name="ctaText"
                  defaultValue="Book Now"
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl focus:border-[#D60000] focus:outline-none"
                />
              </div>

              <div className="flex gap-2 pt-2 border-t border-slate-100">
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-[#D60000] text-white font-bold rounded-xl shadow-md hover:shadow-lg hover:shadow-red-950/20 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer"
                >
                  Publish Section
                </button>
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="px-5 py-2.5 bg-slate-100 text-slate-700 font-bold rounded-xl shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageHomeTab;
