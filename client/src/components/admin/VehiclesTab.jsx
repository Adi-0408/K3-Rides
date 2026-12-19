import React, { useMemo, useRef, useState } from 'react';
import {
  Truck,
  Plus,
  Edit3,
  Trash2,
  Upload,
  Image as ImageIcon,
  Check,
  X,
  AlertCircle,
  Eye,
  EyeOff,
  Link as LinkIcon,
} from 'lucide-react';
import {
  PRESET_VEHICLE_LOGOS,
  filterPresetLogos,
} from '../../constants/vehicles';
import {
  isValidImageSrc,
  saveVehicleType,
  deleteVehicleType,
} from '../../services/adminFirestore';

const MAX_FILE_BYTES = 10 * 1024 * 1024;
const MAX_COMPRESSED_LENGTH = 200000;

/**
 * Compresses an uploaded image file onto an aspect-preserving <=160px canvas
 * so custom vehicle images store cleanly inside Firestore without external storage.
 */
function compressVehicleLogoFile(file) {
  return new Promise((resolve, reject) => {
    if (!file || !String(file.type || '').startsWith('image/')) {
      reject(new Error('Please select a valid image file (PNG, JPG, WebP, or GIF).'));
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      reject(new Error('Image file is too large (max 10 MB).'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error('Invalid image content. Please pick another file.'));
      img.onload = () => {
        const trySizes = [160, 128, 96];
        for (const maxSide of trySizes) {
          const scale = Math.min(1, maxSide / Math.max(img.width || 1, img.height || 1));
          const w = Math.max(1, Math.round((img.width || maxSide) * scale));
          const h = Math.max(1, Math.round((img.height || maxSide) * scale));

          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.clearRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);

          const pngUri = canvas.toDataURL('image/png');
          if (pngUri.length <= MAX_COMPRESSED_LENGTH) {
            resolve(pngUri);
            return;
          }

          const webpUri = canvas.toDataURL('image/webp', 0.85);
          if (webpUri.startsWith('data:image/webp') && webpUri.length <= MAX_COMPRESSED_LENGTH) {
            resolve(webpUri);
            return;
          }

          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          const jpgUri = canvas.toDataURL('image/jpeg', 0.82);
          if (jpgUri.length <= MAX_COMPRESSED_LENGTH) {
            resolve(jpgUri);
            return;
          }
        }
        reject(new Error('Compressed image is still too complex. Please choose a simpler logo.'));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

const VehiclesTab = ({
  vehicles = [],
  searchTerm = '',
  onToast,
}) => {
  const [statusFilter, setStatusFilter] = useState('All'); // 'All' | 'Active' | 'Hidden'
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [modalError, setModalError] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [compressingImage, setCompressingImage] = useState(false);
  const fileInputRef = useRef(null);

  const stats = useMemo(() => {
    const total = vehicles.length;
    const active = vehicles.filter((v) => v.isActive !== false).length;
    const hidden = total - active;
    return { total, active, hidden };
  }, [vehicles]);

  const filteredVehicles = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return vehicles.filter((v) => {
      const isAct = v.isActive !== false;
      if (statusFilter === 'Active' && !isAct) return false;
      if (statusFilter === 'Hidden' && isAct) return false;
      if (!q) return true;

      return (
        String(v.name || '').toLowerCase().includes(q) ||
        String(v.id || '').toLowerCase().includes(q)
      );
    });
  }, [vehicles, statusFilter, searchTerm]);

  // Logos filtered live by the Vehicle Name input (when user types e.g. "truck")
  const nameFilteredLogos = useMemo(() => {
    if (!editingVehicle?.name) return [];
    return filterPresetLogos(editingVehicle.name);
  }, [editingVehicle?.name]);

  const openCreateModal = () => {
    setModalError('');
    setShowUrlInput(false);
    setEditingVehicle({
      isNew: true,
      id: '',
      name: '',
      logoUrl: '',
      presetLogoKey: '',
      logoType: 'preset',
      isActive: true,
      sortOrder: vehicles.length + 1,
    });
  };

  const openEditModal = (v) => {
    setModalError('');
    setShowUrlInput(v.logoType === 'url' || String(v.logoUrl || '').startsWith('http'));
    setEditingVehicle({
      ...v,
      isNew: false,
    });
  };

  const handleNameChange = (value) => {
    setEditingVehicle((prev) => (prev ? { ...prev, name: value } : prev));
  };

  const handleSelectPresetLogo = (preset) => {
    setModalError('');
    setShowUrlInput(false);
    setEditingVehicle((prev) =>
      prev
        ? {
            ...prev,
            logoUrl: preset.path,
            presetLogoKey: preset.key,
            logoType: 'preset',
          }
        : prev
    );
  };

  const handleCustomLogoFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setModalError('');
    setShowUrlInput(false);
    setCompressingImage(true);
    try {
      const dataUrl = await compressVehicleLogoFile(file);
      setEditingVehicle((prev) =>
        prev
          ? {
              ...prev,
              logoUrl: dataUrl,
              presetLogoKey: '',
              logoType: 'upload',
            }
          : prev
      );
    } catch (err) {
      setModalError(err?.message || 'Could not process image.');
    } finally {
      setCompressingImage(false);
    }
  };

  const handleSaveVehicle = async (e) => {
    e.preventDefault();
    if (!editingVehicle) return;
    setModalError('');
    setErrorMsg('');

    const cleanName = String(editingVehicle.name || '').trim();
    if (!cleanName) {
      setModalError('Please enter a vehicle name.');
      return;
    }
    if (!String(editingVehicle.logoUrl || '').trim()) {
      setModalError('Please choose a matching logo or upload a vehicle type image.');
      return;
    }

    const targetId = editingVehicle.isNew ? '' : editingVehicle.id;

    const dup = vehicles.find(
      (v) =>
        String(v.name || '').trim().toLowerCase() === cleanName.toLowerCase() &&
        v.id !== targetId
    );
    if (editingVehicle.isNew && dup) {
      setModalError(`A vehicle named "${dup.name}" already exists.`);
      return;
    }

    setSaving(true);
    try {
      const saved = await saveVehicleType({
        ...editingVehicle,
        id: targetId,
        name: cleanName,
      });
      setEditingVehicle(null);
      if (onToast) {
        onToast(
          editingVehicle.isNew
            ? `Added vehicle "${saved.name}" to Firestore.`
            : `Updated vehicle "${saved.name}".`
        );
      }
    } catch (err) {
      setModalError(err?.message || 'Failed to save vehicle.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (v) => {
    setErrorMsg('');
    setTogglingId(v.id);
    try {
      const nextActive = v.isActive === false;
      await saveVehicleType({
        ...v,
        isActive: nextActive,
      });
      if (onToast) {
        onToast(
          `"${v.name}" is now ${nextActive ? 'visible for drivers' : 'hidden from driver selection'}.`
        );
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to update vehicle status.');
      if (onToast) onToast(`Failed to update status: ${err.message}`);
    } finally {
      setTogglingId('');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setErrorMsg('');
    setDeleting(true);
    try {
      await deleteVehicleType(deleteTarget);
      if (onToast) {
        onToast(`Deleted vehicle "${deleteTarget.name}" (${deleteTarget.id}).`);
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to delete vehicle.');
      if (onToast) onToast(`Delete failed: ${err.message}`);
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  const selectedPreset = editingVehicle
    ? PRESET_VEHICLE_LOGOS.find((p) => p.path === editingVehicle.logoUrl)
    : null;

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

      {/* Header & Summary Card */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#EFF6FF] border border-blue-200 text-[#1D4ED8] flex items-center justify-center shrink-0">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#0c182c] font-['Outfit']">
                Vehicles Catalog
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Add new vehicle types with a name and image so drivers can select newly launched vehicles. Synced via Firestore{' '}
                <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-700">vehicles</code>.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="px-4 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-bold shadow-sm flex items-center gap-2 cursor-pointer transition-all self-start md:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Vehicle</span>
          </button>
        </div>

        {/* 4 Summary Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            {
              label: 'ADDED VEHICLES',
              val: stats.total,
              sub: 'Saved in Firestore vehicles',
              bg: '#344F76',
              Icon: Truck,
            },
            {
              label: 'ACTIVE FOR DRIVERS',
              val: stats.active,
              sub: 'Shown in driver selection',
              bg: '#385E58',
              Icon: Check,
            },
            {
              label: 'HIDDEN',
              val: stats.hidden,
              sub: 'Paused from selection',
              bg: '#51446F',
              Icon: EyeOff,
            },
            {
              label: 'PRESET LOGOS',
              val: PRESET_VEHICLE_LOGOS.length,
              sub: 'Selectable + custom upload',
              bg: '#7C2D12',
              Icon: ImageIcon,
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
            { key: 'Active', label: `Active (${stats.active})` },
            { key: 'Hidden', label: `Hidden (${stats.hidden})` },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`px-4 py-2 rounded-full text-sm font-bold cursor-pointer transition-all ${
                statusFilter === tab.key
                  ? 'bg-[#0c182c] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <span className="text-sm text-slate-500">
          Showing <strong className="text-slate-800">{filteredVehicles.length}</strong>{' '}
          {filteredVehicles.length === 1 ? 'vehicle' : 'vehicles'}
        </span>
      </div>

      {/* Vehicle Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredVehicles.map((v) => {
          const isAct = v.isActive !== false;
          const hasLogo = isValidImageSrc(v.logoUrl);
          return (
            <div
              key={v.id}
              className={`bg-white rounded-2xl border p-4 sm:p-5 flex flex-col justify-between gap-3.5 shadow-xs transition-all ${
                isAct
                  ? 'border-slate-200 hover:border-blue-300'
                  : 'border-slate-200/70 bg-slate-50/70 opacity-80'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-16 h-14 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center p-1.5 shrink-0 overflow-hidden">
                    {hasLogo ? (
                      <img
                        src={v.logoUrl}
                        alt={v.name}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <Truck className="w-6 h-6 text-slate-400" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-extrabold text-base sm:text-lg text-[#0c182c] font-['Outfit'] truncate">
                      {v.name}
                    </h3>
                    <p className="text-xs font-mono text-slate-400 mt-1">
                      ID: {v.id}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={togglingId === v.id}
                  onClick={() => handleToggleActive(v)}
                  title={isAct ? 'Click to hide from driver selection' : 'Click to enable for drivers'}
                  className={`shrink-0 px-3 py-1 rounded-full text-xs font-bold border cursor-pointer transition-colors flex items-center gap-1 disabled:opacity-60 ${
                    isAct
                      ? 'bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-200'
                      : 'bg-slate-200 text-slate-600 border-slate-300 hover:bg-slate-300'
                  }`}
                >
                  {isAct ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{togglingId === v.id ? 'Saving...' : isAct ? 'Active' : 'Hidden'}</span>
                </button>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => openEditModal(v)}
                  className="px-3.5 py-2 rounded-lg bg-white border border-slate-200 text-xs sm:text-sm font-bold text-slate-700 hover:bg-slate-100 cursor-pointer flex items-center gap-1.5"
                >
                  <Edit3 className="w-4 h-4" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(v)}
                  className="px-3.5 py-2 rounded-lg bg-red-50 border border-red-200 text-xs sm:text-sm font-bold text-red-600 hover:bg-red-100 cursor-pointer flex items-center gap-1.5"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </button>
              </div>
            </div>
          );
        })}

        {filteredVehicles.length === 0 && (
          <div className="col-span-full py-12 px-4 text-center rounded-2xl border border-dashed border-slate-300 bg-white space-y-3">
            <Truck className="w-9 h-9 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-500">
              {vehicles.length === 0
                ? 'No vehicles added yet. Add a newly launched vehicle for drivers to select.'
                : 'No vehicles match the current search or filter.'}
            </p>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1D4ED8] text-white text-sm font-bold cursor-pointer hover:bg-[#1E40AF]"
            >
              <Plus className="w-4 h-4" /> Add New Vehicle
            </button>
          </div>
        )}
      </div>

      {/* Add / Edit Vehicle Modal: Preview ABOVE Name -> Name Filter -> Upload Vehicle Type Image */}
      {editingVehicle && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs overflow-y-auto flex items-center justify-center p-3 sm:p-4">
          <form
            onSubmit={handleSaveVehicle}
            className="bg-white rounded-2xl max-w-md w-full my-auto max-h-[90vh] overflow-y-auto p-5 sm:p-6 shadow-2xl border border-slate-200 space-y-4 text-sm animate-fadeIn"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-[#0c182c] font-['Outfit']">
                  {editingVehicle.isNew
                    ? 'Add New Vehicle'
                    : `Edit Vehicle (${editingVehicle.name})`}
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Saved to Firestore{' '}
                  <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">
                    {editingVehicle.isNew ? 'vehicles (auto-ID)' : `vehicles/${editingVehicle.id}`}
                  </code>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingVehicle(null)}
                aria-label="Close modal"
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

            {/* 1. Preview ABOVE Vehicle Name */}
            <div className="p-3.5 rounded-2xl border border-blue-200/80 bg-blue-50/40 flex flex-col items-center text-center gap-2">
              <div className="w-24 h-20 rounded-xl bg-white border border-blue-200 shadow-2xs flex items-center justify-center p-2 overflow-hidden">
                {isValidImageSrc(editingVehicle.logoUrl) ? (
                  <img
                    src={editingVehicle.logoUrl}
                    alt={editingVehicle.name || 'Selected vehicle preview'}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <ImageIcon className="w-8 h-8 text-slate-300" />
                )}
              </div>
              <div>
                <p className="font-bold text-base text-[#0c182c] font-['Outfit']">
                  {editingVehicle.name.trim() || 'Vehicle Preview'}
                </p>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  {selectedPreset
                    ? `Preset Logo: ${selectedPreset.label}`
                    : editingVehicle.logoType === 'upload' && editingVehicle.logoUrl
                    ? 'Custom Uploaded Image'
                    : editingVehicle.logoType === 'url' && editingVehicle.logoUrl
                    ? 'Custom Image URL'
                    : 'Type a vehicle name below to show logos, or upload an image'}
                </p>
              </div>
            </div>

            {/* 2. Vehicle Name (Also Filters Preset Logos Live) */}
            <div className="space-y-2">
              <label className="block font-bold text-slate-700">
                Vehicle Name *
              </label>
              <input
                type="text"
                required
                autoFocus
                maxLength={80}
                value={editingVehicle.name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="e.g. Truck, Pickup, Tata Intra V30"
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-semibold text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

              {/* Live Name-Filtered Preset Logos (only appears when typed name matches presets) */}
              {editingVehicle.name.trim() && nameFilteredLogos.length > 0 && (
                <div className="p-3 rounded-xl border border-slate-200 bg-slate-50/80 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-700">
                      Matching Logos for &quot;{editingVehicle.name.trim()}&quot;
                    </span>
                    <span className="text-slate-500 font-semibold">
                      {nameFilteredLogos.length} found
                    </span>
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-40 overflow-y-auto pr-0.5">
                    {nameFilteredLogos.map((preset) => {
                      const isSelected = editingVehicle.logoUrl === preset.path;
                      return (
                        <button
                          key={preset.key}
                          type="button"
                          onClick={() => handleSelectPresetLogo(preset)}
                          className={`p-2 rounded-lg border text-center transition-all cursor-pointer flex flex-col items-center gap-1 bg-white ${
                            isSelected
                              ? 'border-[#1D4ED8] ring-2 ring-blue-300 shadow-xs'
                              : 'border-slate-200 hover:border-blue-300'
                          }`}
                        >
                          <img
                            src={preset.path}
                            alt={preset.label}
                            className="w-10 h-8 object-contain"
                          />
                          <span className="text-xs font-bold text-slate-700 leading-tight truncate w-full">
                            {preset.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* 3. Upload Vehicle Type Image */}
            <div className="space-y-2">
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleCustomLogoFile}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={compressingImage}
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#0c182c] hover:bg-slate-800 text-white font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <Upload className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {compressingImage ? 'Processing...' : 'Upload Vehicle Type Image'}
                  </span>
                </button>
              </div>

              {/* Optional external URL toggle */}
              <div className="flex items-center justify-between pt-0.5">
                <button
                  type="button"
                  onClick={() => setShowUrlInput((s) => !s)}
                  className="text-xs sm:text-sm font-semibold text-blue-700 hover:underline flex items-center gap-1.5 cursor-pointer"
                >
                  <LinkIcon className="w-3.5 h-3.5" />
                  <span>{showUrlInput ? 'Hide image URL input' : 'Or paste image URL'}</span>
                </button>
              </div>

              {showUrlInput && (
                <input
                  type="url"
                  value={
                    String(editingVehicle.logoUrl || '').startsWith('http')
                      ? editingVehicle.logoUrl
                      : ''
                  }
                  onChange={(e) =>
                    setEditingVehicle((prev) =>
                      prev
                        ? {
                            ...prev,
                            logoUrl: e.target.value,
                            presetLogoKey: '',
                            logoType: 'url',
                          }
                        : prev
                    )
                  }
                  placeholder="https://example.com/vehicle-logo.png"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-blue-400"
                />
              )}
            </div>

            <div className="flex gap-2.5 pt-3 border-t border-slate-100">
              {!editingVehicle.isNew && (
                <button
                  type="button"
                  onClick={() => {
                    const target = editingVehicle;
                    setEditingVehicle(null);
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
                  : editingVehicle.isNew
                  ? 'Add Vehicle'
                  : 'Save Changes'}
              </button>
              <button
                type="button"
                onClick={() => setEditingVehicle(null)}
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
              Delete Vehicle?
            </h3>
            <p className="text-slate-500 leading-relaxed">
              Permanently delete &quot;{deleteTarget.name}&quot; ({deleteTarget.id}) from Firestore?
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

export default VehiclesTab;
