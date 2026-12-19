import React, { useMemo, useRef, useState } from 'react';
import {
  Megaphone,
  Plus,
  Edit3,
  Trash2,
  Upload,
  Link as LinkIcon,
  Image as ImageIcon,
  Eye,
  EyeOff,
  Check,
  X,
  AlertCircle,
  Users,
  Truck,
} from 'lucide-react';
import {
  isValidImageSrc,
  saveAdvertiseBanner,
  deleteAdvertiseBanner,
} from '../../services/adminFirestore';
import BannerFrameEditor, { renderBannerTo1024x500 } from './BannerFrameEditor';

const MAX_BANNER_FILE_BYTES = 10 * 1024 * 1024;

/**
 * Reads a selected image file into a full-resolution local data URI so zoom/pan stays sharp
 * before exporting onto the final 1024x500 canvas on save.
 */
function readBannerFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    if (!file || !String(file.type || '').startsWith('image/')) {
      reject(new Error('Please select a valid image file (PNG, JPG, WebP, or GIF).'));
      return;
    }
    if (file.size > MAX_BANNER_FILE_BYTES) {
      reject(new Error('Banner image file is too large (max 10 MB).'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected banner image.'));
    reader.onload = () => resolve(String(reader.result || ''));
    reader.readAsDataURL(file);
  });
}

/**
 * Admin Advertise Banners workspace: upload/manage banners with Customer & Driver visibility toggles (no description).
 */
const AdvertiseBannersTab = ({ banners = [], searchTerm = '', onToast }) => {
  const [audienceFilter, setAudienceFilter] = useState('All'); // 'All' | 'Customer' | 'Driver' | 'Active' | 'Hidden'
  const [editingBanner, setEditingBanner] = useState(null);
  const [imageMode, setImageMode] = useState('upload'); // 'upload' | 'url'
  const [modalError, setModalError] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [compressingImage, setCompressingImage] = useState(false);
  const fileInputRef = useRef(null);

  const stats = useMemo(() => {
    const total = banners.length;
    const customerVisible = banners.filter(
      (b) => b.isActive !== false && b.visibleToCustomer === true
    ).length;
    const driverVisible = banners.filter(
      (b) => b.isActive !== false && b.visibleToDriver === true
    ).length;
    const active = banners.filter((b) => b.isActive !== false).length;
    return { total, customerVisible, driverVisible, active };
  }, [banners]);

  const filteredBanners = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return banners.filter((b) => {
      const isAct = b.isActive !== false;
      if (audienceFilter === 'Customer' && b.visibleToCustomer !== true) return false;
      if (audienceFilter === 'Driver' && b.visibleToDriver !== true) return false;
      if (audienceFilter === 'Active' && !isAct) return false;
      if (audienceFilter === 'Hidden' && isAct) return false;

      if (!q) return true;
      const tags = [
        b.id,
        b.visibleToCustomer ? 'customer' : '',
        b.visibleToDriver ? 'driver' : '',
        isAct ? 'active' : 'hidden',
      ]
        .join(' ')
        .toLowerCase();
      return tags.includes(q);
    });
  }, [banners, audienceFilter, searchTerm]);

  const openCreateModal = () => {
    setModalError('');
    setImageMode('upload');
    setEditingBanner({
      isNew: true,
      id: '',
      imageUrl: '',
      sourceImageUrl: '',
      imageType: 'upload',
      zoom: 1,
      panX: 0,
      panY: 0,
      bgColor: '#ffffff',
      needsExport: false,
      visibleToCustomer: true,
      visibleToDriver: true,
      isActive: true,
      sortOrder: banners.length + 1,
    });
  };

  const openEditModal = (banner) => {
    setModalError('');
    const detectedMode =
      banner.imageType === 'upload' || String(banner.imageUrl || '').startsWith('data:image/')
        ? 'upload'
        : 'url';
    setImageMode(detectedMode);
    setEditingBanner({
      ...banner,
      isNew: false,
      originalImageUrl: banner.imageUrl || '',
      sourceImageUrl: banner.imageUrl || '',
      zoom: 1,
      panX: 0,
      panY: 0,
      bgColor: '#ffffff',
      needsExport: false,
      visibleToCustomer: Boolean(banner.visibleToCustomer),
      visibleToDriver: Boolean(banner.visibleToDriver),
      isActive: banner.isActive !== false,
    });
  };

  const handleBannerFileSelect = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setModalError('');
    setCompressingImage(true);
    try {
      const rawDataUrl = await readBannerFileAsDataUrl(file);
      setImageMode('upload');
      setEditingBanner((prev) =>
        prev
          ? {
              ...prev,
              imageUrl: rawDataUrl,
              sourceImageUrl: rawDataUrl,
              imageType: 'upload',
              zoom: 1,
              panX: 0,
              panY: 0,
              bgColor: '#ffffff',
              needsExport: true,
            }
          : prev
      );
    } catch (err) {
      setModalError(err?.message || 'Could not process banner image.');
    } finally {
      setCompressingImage(false);
    }
  };

  const handleSaveBanner = async (e) => {
    e.preventDefault();
    if (!editingBanner) return;
    setModalError('');

    const sourceSrc = String(
      editingBanner.sourceImageUrl || editingBanner.imageUrl || ''
    ).trim();
    if (!sourceSrc) {
      setModalError('Please upload a banner image or provide a valid image URL.');
      return;
    }

    setSaving(true);
    try {
      let finalImageUrl = sourceSrc;
      let finalImageType = editingBanner.imageType === 'url' ? 'url' : 'upload';

      const zoom = Number(editingBanner.zoom ?? 1);
      const panX = Number(editingBanner.panX ?? 0);
      const panY = Number(editingBanner.panY ?? 0);
      const bgColor = editingBanner.bgColor || '#ffffff';
      const hasTransform =
        Math.abs(zoom - 1) > 0.001 ||
        Math.abs(panX) > 0.001 ||
        Math.abs(panY) > 0.001 ||
        bgColor !== '#ffffff';

      if (editingBanner.needsExport || hasTransform || sourceSrc.startsWith('data:')) {
        try {
          finalImageUrl = await renderBannerTo1024x500({
            src: sourceSrc,
            zoom,
            panX,
            panY,
            bgColor,
          });
          finalImageType = 'upload';
        } catch (exportErr) {
          if (exportErr?.code === 'CORS_BLOCKED' && !hasTransform && finalImageType === 'url') {
            finalImageUrl = sourceSrc;
          } else {
            throw exportErr;
          }
        }
      }

      await saveAdvertiseBanner({
        ...editingBanner,
        imageUrl: finalImageUrl,
        imageType: finalImageType,
        previousImageUrl: editingBanner.isNew ? null : editingBanner.originalImageUrl,
      });
      setEditingBanner(null);
      if (onToast) {
        onToast(
          editingBanner.isNew
            ? 'Advertise banner added and published!'
            : 'Advertise banner updated.'
        );
      }
    } catch (err) {
      setModalError(err?.message || 'Failed to save advertise banner.');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickPatch = async (banner, patch, feedbackText) => {
    setErrorMsg('');
    setBusyId(banner.id);
    try {
      await saveAdvertiseBanner({
        ...banner,
        ...patch,
      });
      if (onToast) onToast(feedbackText);
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to update banner.');
      if (onToast) onToast(`Failed to update banner: ${err.message}`);
    } finally {
      setBusyId('');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setErrorMsg('');
    setDeleting(true);
    try {
      await deleteAdvertiseBanner(deleteTarget);
      if (onToast) onToast('Advertise banner deleted.');
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to delete banner.');
      if (onToast) onToast(`Delete failed: ${err.message}`);
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-5">
      {errorMsg && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm font-bold flex items-center justify-between shadow-xs">
          <span className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" /> {errorMsg}
          </span>
          <button
            type="button"
            onClick={() => setErrorMsg('')}
            className="font-black hover:text-red-900 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Header & Summary */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#EFF6FF] border border-blue-200 text-[#1D4ED8] flex items-center justify-center shrink-0">
              <Megaphone className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#0c182c] font-['Outfit']">
                Advertise Banners
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Add 1024 × 500 image-only mobile advertise banners and control visibility independently
                for <strong>Customer</strong> and <strong>Driver</strong>.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="px-4 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-bold shadow-sm flex items-center gap-2 cursor-pointer transition-all self-start md:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Add Advertise Banner</span>
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            {
              label: 'TOTAL BANNERS',
              val: stats.total,
              sub: 'Saved in advertise_banners',
              bg: '#344F76',
              Icon: ImageIcon,
            },
            {
              label: 'VISIBLE TO CUSTOMER',
              val: stats.customerVisible,
              sub: 'Active on customer screens',
              bg: '#385E58',
              Icon: Users,
            },
            {
              label: 'VISIBLE TO DRIVER',
              val: stats.driverVisible,
              sub: 'Active on driver screens',
              bg: '#51446F',
              Icon: Truck,
            },
            {
              label: 'ACTIVE BANNERS',
              val: stats.active,
              sub: 'Currently published',
              bg: '#7C2D12',
              Icon: Eye,
            },
          ].map((card) => (
            <div
              key={card.label}
              style={{ background: card.bg }}
              className="p-4 rounded-xl text-white shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-white/95">
                  {card.label}
                </span>
                <card.Icon className="w-5 h-5 text-white/85" />
              </div>
              <strong className="text-2xl sm:text-3xl font-extrabold font-['Outfit'] block mt-2">
                {card.val}
              </strong>
              <span className="text-xs sm:text-sm text-white/90 mt-1 block">{card.sub}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex items-center rounded-full p-1 bg-white border border-slate-200 w-fit flex-wrap">
          {[
            { key: 'All', label: `All (${stats.total})` },
            {
              key: 'Customer',
              label: `Visible to Customer (${banners.filter((b) => b.visibleToCustomer === true).length})`,
            },
            {
              key: 'Driver',
              label: `Visible to Driver (${banners.filter((b) => b.visibleToDriver === true).length})`,
            },
            { key: 'Active', label: `Active (${stats.active})` },
            { key: 'Hidden', label: `Hidden (${stats.total - stats.active})` },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setAudienceFilter(tab.key)}
              className={`px-4 py-2 rounded-full text-sm font-bold cursor-pointer transition-all ${
                audienceFilter === tab.key
                  ? 'bg-[#0c182c] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <span className="text-sm text-slate-500">
          Showing <strong className="text-slate-800">{filteredBanners.length}</strong> banner(s)
        </span>
      </div>

      {/* Banner Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredBanners.map((b) => {
          const isAct = b.isActive !== false;
          const isBusy = busyId === b.id;
          const hasImg = isValidImageSrc(b.imageUrl);

          return (
            <div
              key={b.id}
              className={`bg-white rounded-2xl border overflow-hidden flex flex-col justify-between shadow-xs transition-all ${
                isAct
                  ? 'border-slate-200 hover:border-blue-300'
                  : 'border-slate-200/70 bg-slate-50/70 opacity-80'
              }`}
            >
              {/* Pure 1024 x 500 Banner Preview (Image only — no description) */}
              <div className="bg-slate-100 border-b border-slate-200/80 aspect-[1024/500] w-full flex items-center justify-center overflow-hidden">
                {hasImg ? (
                  <img
                    src={b.imageUrl}
                    alt="Advertise banner preview"
                    className="w-full h-full object-contain block"
                  />
                ) : (
                  <ImageIcon className="w-8 h-8 text-slate-400" />
                )}
              </div>

              {/* Audience Visibility & Status Controls */}
              <div className="p-4 space-y-3 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() =>
                      handleQuickPatch(
                        b,
                        { visibleToCustomer: !b.visibleToCustomer },
                        !b.visibleToCustomer
                          ? 'Banner enabled for Customer view.'
                          : 'Banner hidden from Customer view.'
                      )
                    }
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer flex items-center gap-1.5 transition-colors disabled:opacity-60 ${
                      b.visibleToCustomer
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                        : 'bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200'
                    }`}
                  >
                    {b.visibleToCustomer ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <X className="w-3.5 h-3.5" />
                    )}
                    <span>Visible to Customer</span>
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() =>
                      handleQuickPatch(
                        b,
                        { visibleToDriver: !b.visibleToDriver },
                        !b.visibleToDriver
                          ? 'Banner enabled for Driver view.'
                          : 'Banner hidden from Driver view.'
                      )
                    }
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer flex items-center gap-1.5 transition-colors disabled:opacity-60 ${
                      b.visibleToDriver
                        ? 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
                        : 'bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200'
                    }`}
                  >
                    {b.visibleToDriver ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <X className="w-3.5 h-3.5" />
                    )}
                    <span>Visible to Driver</span>
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-100">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        handleQuickPatch(
                          b,
                          { isActive: !isAct },
                          !isAct ? 'Advertise banner activated.' : 'Advertise banner hidden.'
                        )
                      }
                      className={`px-3 py-1 rounded-full text-xs font-bold border cursor-pointer flex items-center gap-1 disabled:opacity-60 ${
                        isAct
                          ? 'bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-200'
                          : 'bg-slate-200 text-slate-600 border-slate-300 hover:bg-slate-300'
                      }`}
                    >
                      {isAct ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      <span>{isAct ? 'Active' : 'Hidden'}</span>
                    </button>
                    <span className="text-xs font-mono text-slate-400">
                      1024×500 · #{b.sortOrder ?? 1}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditModal(b)}
                      className="px-3.5 py-2 rounded-lg bg-white border border-slate-200 text-xs sm:text-sm font-bold text-slate-700 hover:bg-slate-100 cursor-pointer flex items-center gap-1.5"
                    >
                      <Edit3 className="w-4 h-4" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(b)}
                      className="px-3.5 py-2 rounded-lg bg-red-50 border border-red-200 text-xs sm:text-sm font-bold text-red-600 hover:bg-red-100 cursor-pointer flex items-center gap-1.5"
                    >
                      <Trash2 className="w-4 h-4" /> Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {filteredBanners.length === 0 && (
          <div className="col-span-full py-12 px-4 text-center rounded-2xl border border-dashed border-slate-300 bg-white space-y-3">
            <Megaphone className="w-9 h-9 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-500">
              {banners.length === 0
                ? 'No advertise banners added yet. Upload a banner and choose Customer or Driver visibility.'
                : 'No advertise banners match the current filter.'}
            </p>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1D4ED8] text-white text-sm font-bold cursor-pointer hover:bg-[#1E40AF]"
            >
              <Plus className="w-4 h-4" /> Add Advertise Banner
            </button>
          </div>
        )}
      </div>

      {/* Add / Edit Banner Modal */}
      {editingBanner && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <form
            onSubmit={handleSaveBanner}
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto p-5 sm:p-6 shadow-2xl border border-slate-200 space-y-4 text-sm animate-fadeIn"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-[#0c182c] font-['Outfit']">
                  {editingBanner.isNew ? 'Add Advertise Banner' : 'Edit Advertise Banner'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Only the banner image is displayed to users (no description text).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingBanner(null)}
                aria-label="Close banner modal"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {modalError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            {/* Banner Image Picker */}
            <div className="p-4 rounded-2xl border border-blue-200/80 bg-blue-50/40 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-sm font-bold text-[#0c182c]">Banner Image *</span>
                <div className="inline-flex rounded-xl p-1 bg-white border border-slate-200 self-start">
                  <button
                    type="button"
                    onClick={() => setImageMode('upload')}
                    className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold cursor-pointer flex items-center gap-1.5 ${
                      imageMode === 'upload'
                        ? 'bg-[#1D4ED8] text-white'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Upload className="w-4 h-4" /> Upload Image
                  </button>
                  <button
                    type="button"
                    onClick={() => setImageMode('url')}
                    className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold cursor-pointer flex items-center gap-1.5 ${
                      imageMode === 'url'
                        ? 'bg-[#1D4ED8] text-white'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <LinkIcon className="w-4 h-4" /> Image URL
                  </button>
                </div>
              </div>

              {/* 1024 x 500 Mobile Banner Preview + Zoom & Pan Adjustment */}
              <BannerFrameEditor
                src={editingBanner.sourceImageUrl || editingBanner.imageUrl}
                zoom={editingBanner.zoom ?? 1}
                panX={editingBanner.panX ?? 0}
                panY={editingBanner.panY ?? 0}
                bgColor={editingBanner.bgColor || '#ffffff'}
                onChangeTransform={(patch) =>
                  setEditingBanner((prev) =>
                    prev
                      ? {
                          ...prev,
                          ...patch,
                          needsExport: true,
                        }
                      : prev
                  )
                }
              />

              {imageMode === 'upload' ? (
                <div className="bg-white rounded-xl border border-dashed border-blue-300 p-3.5 text-center space-y-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleBannerFileSelect}
                    className="hidden"
                  />
                  <p className="text-xs sm:text-sm font-medium text-slate-600">
                    Upload a banner image (PNG, JPG, WebP, or GIF), then use Zoom In / Out above to frame for 1024 × 500 mobile display.
                  </p>
                  <button
                    type="button"
                    disabled={compressingImage}
                    onClick={() => fileInputRef.current?.click()}
                    className="px-4 py-2 rounded-xl bg-[#0c182c] hover:bg-slate-800 text-white font-bold cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-60"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{compressingImage ? 'Loading banner...' : 'Choose Banner Image'}</span>
                  </button>
                </div>
              ) : (
                <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-1.5">
                  <label className="block font-bold text-slate-700">
                    Banner Image URL (https://... or /images/...)
                  </label>
                  <input
                    type="text"
                    value={
                      String(
                        editingBanner.sourceImageUrl || editingBanner.imageUrl || ''
                      ).startsWith('data:')
                        ? ''
                        : editingBanner.sourceImageUrl || editingBanner.imageUrl || ''
                    }
                    onChange={(e) =>
                      setEditingBanner((prev) =>
                        prev
                          ? {
                              ...prev,
                              imageUrl: e.target.value,
                              sourceImageUrl: e.target.value,
                              imageType: 'url',
                              zoom: 1,
                              panX: 0,
                              panY: 0,
                              needsExport: false,
                            }
                          : prev
                      )
                    }
                    placeholder="https://example.com/promo-banner.jpg"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-blue-400"
                  />
                </div>
              )}
            </div>

            {/* Audience Visibility Options */}
            <div className="space-y-2">
              <span className="block font-bold text-slate-700">Visibility Options</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label
                  className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                    editingBanner.visibleToCustomer
                      ? 'bg-emerald-50/70 border-emerald-300 text-emerald-900'
                      : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  <span className="flex items-center gap-2 font-bold">
                    <Users className="w-4 h-4 shrink-0" />
                    <span>Visible to Customer</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={Boolean(editingBanner.visibleToCustomer)}
                    onChange={(e) =>
                      setEditingBanner((prev) =>
                        prev ? { ...prev, visibleToCustomer: e.target.checked } : prev
                      )
                    }
                    className="accent-emerald-600 w-4 h-4"
                  />
                </label>

                <label
                  className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                    editingBanner.visibleToDriver
                      ? 'bg-blue-50/70 border-blue-300 text-blue-900'
                      : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  <span className="flex items-center gap-2 font-bold">
                    <Truck className="w-4 h-4 shrink-0" />
                    <span>Visible to Driver</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={Boolean(editingBanner.visibleToDriver)}
                    onChange={(e) =>
                      setEditingBanner((prev) =>
                        prev ? { ...prev, visibleToDriver: e.target.checked } : prev
                      )
                    }
                    className="accent-[#1D4ED8] w-4 h-4"
                  />
                </label>
              </div>
            </div>

            {/* Active & Display Order */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center pt-1">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Display Order</label>
                <input
                  type="number"
                  min="0"
                  value={editingBanner.sortOrder ?? 1}
                  onChange={(e) =>
                    setEditingBanner((prev) =>
                      prev ? { ...prev, sortOrder: Number(e.target.value) } : prev
                    )
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-blue-400"
                />
              </div>

              <label className="flex items-center gap-2 font-bold text-slate-700 cursor-pointer sm:pt-5">
                <input
                  type="checkbox"
                  checked={editingBanner.isActive !== false}
                  onChange={(e) =>
                    setEditingBanner((prev) =>
                      prev ? { ...prev, isActive: e.target.checked } : prev
                    )
                  }
                  className="accent-[#1D4ED8] w-4 h-4"
                />
                <span>Active (publish banner immediately)</span>
              </label>
            </div>

            <div className="flex gap-2.5 pt-3 border-t border-slate-100">
              {!editingBanner.isNew && (
                <button
                  type="button"
                  onClick={() => {
                    const target = editingBanner;
                    setEditingBanner(null);
                    setDeleteTarget(target);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-red-50 border border-red-200 hover:bg-red-100 text-red-600 font-bold cursor-pointer flex items-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              )}
              <button
                type="submit"
                disabled={saving || compressingImage}
                className="flex-1 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold cursor-pointer disabled:opacity-60"
              >
                {saving
                  ? 'Saving...'
                  : editingBanner.isNew
                  ? 'Add Banner'
                  : 'Save Banner Changes'}
              </button>
              <button
                type="button"
                onClick={() => setEditingBanner(null)}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 text-sm text-center space-y-3.5 animate-fadeIn">
            <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-[#0c182c] font-['Outfit']">
              Delete Advertise Banner?
            </h3>
            <p className="text-slate-500 leading-relaxed">
              This will permanently remove this banner from Customer and Driver screens.
            </p>
            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold cursor-pointer disabled:opacity-60"
              >
                {deleting ? 'Deleting...' : 'Yes, Delete'}
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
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

export default AdvertiseBannersTab;
