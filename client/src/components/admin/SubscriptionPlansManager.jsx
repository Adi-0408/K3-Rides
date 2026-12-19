import React, { useEffect, useMemo, useState } from 'react';
import {
  CreditCard,
  Plus,
  Edit3,
  Trash2,
  Check,
  Star,
  Clock,
  Users,
  X,
  AlertCircle,
} from 'lucide-react';
import {
  formatInrPrice,
  normalizeSubscriptionPlanId,
  saveSubscriptionPlan,
  deleteSubscriptionPlan,
} from '../../services/adminFirestore';

const DURATION_PRESETS = [
  { label: '7 Days', days: 7 },
  { label: '30 Days', days: 30 },
  { label: '90 Days', days: 90 },
  { label: '180 Days', days: 180 },
  { label: '365 Days', days: 365 },
];

const DEFAULT_FEATURES_TEXT =
  'Unlimited route & local trip posts\nDirect customer booking requests\nLive truck visibility on map';

const SubscriptionPlansManager = ({
  plans = [],
  searchTerm = '',
  onToast,
  onError,
  onAssignPlan,
  createRequestKey = 0,
  title = 'Dynamic Subscription Plans',
  subtitle = 'Active plans here sync live to the Android app via Firestore collection subscription_plans (prices in INR ₹).',
}) => {
  const [statusFilter, setStatusFilter] = useState('All'); // 'All' | 'Active' | 'Inactive'
  const [editingPlan, setEditingPlan] = useState(null);
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [modalError, setModalError] = useState('');

  const generateUniquePlanId = (nameValue) => {
    const base = normalizeSubscriptionPlanId('', nameValue);
    const existingIds = new Set(plans.map((p) => p.id));
    if (!existingIds.has(base)) return base;
    let suffix = 2;
    while (true) {
      const suffixStr = `_${suffix}`;
      const candidate = `${base.slice(0, 80 - suffixStr.length)}${suffixStr}`;
      if (!existingIds.has(candidate)) return candidate;
      suffix += 1;
    }
  };

  const openCreateModal = () => {
    setModalError('');
    setEditingPlan({
      isNew: true,
      id: '',
      name: '',
      description: '',
      price: '499',
      durationDays: 30,
      badge: '',
      isPopular: false,
      isActive: true,
      sortOrder: plans.length + 1,
      featuresText: DEFAULT_FEATURES_TEXT,
    });
  };

  useEffect(() => {
    if (createRequestKey > 0) {
      openCreateModal();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [createRequestKey]);

  const openEditModal = (plan) => {
    setModalError('');
    setEditingPlan({
      ...plan,
      isNew: false,
      price: String(plan.price ?? 0),
      featuresText: Array.isArray(plan.features) ? plan.features.join('\n') : '',
    });
  };

  const filteredPlans = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return plans.filter((p) => {
      const isAct = p.isActive !== false;
      const matchesStatus =
        statusFilter === 'All' ||
        (statusFilter === 'Active' && isAct) ||
        (statusFilter === 'Inactive' && !isAct);

      if (!matchesStatus) return false;
      if (!q) return true;

      const haystack = [
        p.id,
        p.name,
        p.description,
        p.badge,
        ...(Array.isArray(p.features) ? p.features : []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [plans, searchTerm, statusFilter]);

  const handleNameChange = (value) => {
    setEditingPlan((prev) => {
      if (!prev) return prev;
      const next = { ...prev, name: value };
      if (prev.isNew) {
        next.id = value.trim() ? generateUniquePlanId(value) : '';
      }
      return next;
    });
  };

  const handleSavePlan = async (e) => {
    e.preventDefault();
    if (!editingPlan) return;
    setModalError('');
    setSaving(true);
    try {
      const featuresArr =
        typeof editingPlan.featuresText === 'string'
          ? editingPlan.featuresText
              .split('\n')
              .map((s) => s.trim())
              .filter(Boolean)
          : editingPlan.features || [];

      const parsedPrice = parseFloat(editingPlan.price);
      if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
        setModalError('Please enter a valid non-negative price (e.g. 499 or 499.99).');
        setSaving(false);
        return;
      }

      const saved = await saveSubscriptionPlan({
        ...editingPlan,
        price: parsedPrice,
        id: editingPlan.isNew
          ? generateUniquePlanId(editingPlan.name)
          : editingPlan.id,
        features: featuresArr,
      });

      if (onToast) {
        onToast(
          `Subscription plan "${saved.name}" (${saved.id}) ${
            editingPlan.isNew ? 'created' : 'updated'
          } in Firestore!`
        );
      }
      setEditingPlan(null);
    } catch (err) {
      const msg = err?.message || 'Failed to save subscription plan.';
      setModalError(msg);
      if (onError) onError(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (plan) => {
    setTogglingId(plan.id);
    try {
      const nextActive = !(plan.isActive !== false);
      await saveSubscriptionPlan({
        ...plan,
        isActive: nextActive,
      });
      if (onToast) {
        onToast(
          `Plan "${plan.name}" is now ${nextActive ? 'Active (visible on app)' : 'Inactive (hidden from app)'}.`
        );
      }
    } catch (err) {
      if (onError) onError(err?.message || 'Failed to update plan status.');
    } finally {
      setTogglingId('');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteSubscriptionPlan(deleteTarget.id);
      if (onToast) {
        onToast(`Plan "${deleteTarget.name}" deleted from Firestore.`);
      }
      setDeleteTarget(null);
    } catch (err) {
      if (onError) onError(err?.message || 'Failed to delete subscription plan.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-5 text-sm">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-[#0c182c] font-['Outfit'] flex items-center gap-2 flex-wrap">
            <CreditCard className="w-5 h-5 text-[#1D4ED8]" />
            <span>{title}</span>
            <code className="font-mono text-xs bg-slate-100 px-2 py-0.5 rounded-md text-slate-600">
              subscription_plans
            </code>
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">{subtitle}</p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="inline-flex items-center rounded-xl bg-slate-100 p-1">
            {['All', 'Active', 'Inactive'].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setStatusFilter(f)}
                className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  statusFilter === f
                    ? 'bg-white text-[#0c182c] shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="px-4 py-2 rounded-xl text-sm font-bold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] flex items-center gap-1.5 cursor-pointer shadow-xs transition-all"
          >
            <Plus className="w-4 h-4" /> Create Subscription
          </button>
        </div>
      </div>

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredPlans.map((p) => {
          const isAct = p.isActive !== false;
          const features = Array.isArray(p.features) ? p.features : [];
          return (
            <div
              key={p.id}
              className={`p-5 rounded-2xl border flex flex-col justify-between gap-4 transition-all ${
                p.isPopular
                  ? 'border-blue-300 bg-gradient-to-br from-blue-50/60 to-white shadow-xs'
                  : 'border-slate-200 bg-slate-50/50'
              }`}
            >
              <div className="space-y-3">
                {/* Title & Badges */}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-extrabold text-base sm:text-lg text-[#0c182c] font-['Outfit']">
                        {p.name}
                      </span>
                      {p.isPopular && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-700 border border-blue-200">
                          <Star className="w-3 h-3 fill-current" /> Popular
                        </span>
                      )}
                      {p.badge && (
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
                          {p.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-mono text-slate-400 mt-1">
                      ID: {p.id} · Order #{p.sortOrder ?? 1}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={togglingId === p.id}
                    onClick={() => handleToggleActive(p)}
                    title="Click to toggle visibility in Android app"
                    className={`shrink-0 px-3 py-1 rounded-full text-xs font-bold border cursor-pointer transition-colors disabled:opacity-60 ${
                      isAct
                        ? 'bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-200'
                        : 'bg-slate-200 text-slate-600 border-slate-300 hover:bg-slate-300'
                    }`}
                  >
                    {togglingId === p.id ? 'Updating...' : isAct ? '● Active' : '○ Inactive'}
                  </button>
                </div>

                {/* Price & Duration */}
                <div className="flex items-baseline gap-2">
                  <span className="font-black text-2xl sm:text-3xl text-[#1D4ED8] font-['Outfit']">
                    {Number(p.price) === 0 ? 'Free' : `₹${formatInrPrice(p.price)}`}
                  </span>
                  <span className="text-xs sm:text-sm font-semibold text-slate-500 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> / {p.durationDays} {Number(p.durationDays) === 1 ? 'day' : 'days'}
                  </span>
                </div>

                {/* Description */}
                {p.description && (
                  <p className="text-sm text-slate-600 leading-relaxed">{p.description}</p>
                )}

                {/* Features */}
                {features.length > 0 && (
                  <ul className="space-y-2 pt-2 border-t border-slate-200/70 text-sm">
                    {features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-slate-700">
                        <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Card Actions */}
              <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-200/70 flex-wrap">
                {onAssignPlan ? (
                  <button
                    type="button"
                    onClick={() => onAssignPlan(p)}
                    className="px-3.5 py-2 rounded-lg bg-blue-50 border border-blue-200 text-xs sm:text-sm font-bold text-blue-700 hover:bg-blue-100 cursor-pointer flex items-center gap-1.5"
                  >
                    <Users className="w-4 h-4" /> Assign
                  </button>
                ) : (
                  <span />
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(p)}
                    className="px-3.5 py-2 rounded-lg bg-white border border-slate-200 text-xs sm:text-sm font-bold text-slate-700 hover:bg-slate-100 cursor-pointer flex items-center gap-1.5"
                  >
                    <Edit3 className="w-4 h-4" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(p)}
                    className="px-3.5 py-2 rounded-lg bg-red-50 border border-red-200 text-xs sm:text-sm font-bold text-red-600 hover:bg-red-100 cursor-pointer flex items-center gap-1.5"
                  >
                    <Trash2 className="w-4 h-4" /> Delete
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {filteredPlans.length === 0 && (
          <div className="col-span-full py-10 px-4 text-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/60 space-y-3">
            <CreditCard className="w-9 h-9 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-500">
              {plans.length === 0
                ? 'No dynamic subscription plans found in Firestore. Android uses built-in fallback plans until you create one.'
                : 'No subscription plans match the current search or filter.'}
            </p>
            {plans.length === 0 && (
              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#1D4ED8] text-white text-sm font-bold cursor-pointer hover:bg-[#1E40AF]"
              >
                <Plus className="w-4 h-4" /> Create First Subscription Plan
              </button>
            )}
          </div>
        )}
      </div>

      {/* Create / Edit Plan Modal */}
      {editingPlan && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSavePlan}
            className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl border border-slate-200 space-y-4 text-sm animate-fadeIn"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-[#0c182c] font-['Outfit']">
                  {editingPlan.isNew
                    ? 'Create Subscription Plan'
                    : `Edit Subscription Plan (${editingPlan.id})`}
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Saved to Firestore{' '}
                  <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">subscription_plans/{editingPlan.id || '<id>'}</code>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingPlan(null)}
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-700 mb-1">Plan Name *</label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={editingPlan.name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="Monthly Pro"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-blue-400"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Price (INR ₹) *</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  inputMode="decimal"
                  required
                  placeholder="499.00"
                  value={editingPlan.price}
                  onChange={(e) =>
                    setEditingPlan({ ...editingPlan, price: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-bold outline-none focus:border-blue-400"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Duration (Days) *</label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  required
                  value={editingPlan.durationDays}
                  onChange={(e) =>
                    setEditingPlan({
                      ...editingPlan,
                      durationDays: Number(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-bold outline-none focus:border-blue-400"
                />
                <div className="flex items-center gap-1 flex-wrap mt-1.5">
                  {DURATION_PRESETS.map((preset) => (
                    <button
                      key={preset.days}
                      type="button"
                      onClick={() =>
                        setEditingPlan({ ...editingPlan, durationDays: preset.days })
                      }
                      className={`px-2.5 py-1 rounded-md text-xs font-bold border cursor-pointer ${
                        Number(editingPlan.durationDays) === preset.days
                          ? 'bg-blue-50 border-blue-300 text-blue-700'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Badge (Optional)</label>
                <input
                  type="text"
                  maxLength={60}
                  value={editingPlan.badge || ''}
                  onChange={(e) =>
                    setEditingPlan({ ...editingPlan, badge: e.target.value })
                  }
                  placeholder="MOST POPULAR"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-blue-400"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Sort Order</label>
                <input
                  type="number"
                  min="0"
                  value={editingPlan.sortOrder ?? 1}
                  onChange={(e) =>
                    setEditingPlan({
                      ...editingPlan,
                      sortOrder: Number(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-blue-400"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Description</label>
              <input
                type="text"
                maxLength={1000}
                value={editingPlan.description || ''}
                onChange={(e) =>
                  setEditingPlan({ ...editingPlan, description: e.target.value })
                }
                placeholder="Best for full-time highway fleet owners & verified drivers"
                className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-blue-400"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Features (one per line)
              </label>
              <textarea
                rows={4}
                value={editingPlan.featuresText || ''}
                onChange={(e) =>
                  setEditingPlan({ ...editingPlan, featuresText: e.target.value })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-blue-400"
              />
            </div>

            <div className="flex items-center gap-5 pt-1 flex-wrap">
              <label className="flex items-center gap-2 font-bold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editingPlan.isActive)}
                  onChange={(e) =>
                    setEditingPlan({ ...editingPlan, isActive: e.target.checked })
                  }
                  className="accent-[#1D4ED8] w-4 h-4"
                />
                Active (display on app)
              </label>
              <label className="flex items-center gap-2 font-bold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editingPlan.isPopular)}
                  onChange={(e) =>
                    setEditingPlan({ ...editingPlan, isPopular: e.target.checked })
                  }
                  className="accent-[#1D4ED8] w-4 h-4"
                />
                Mark as Popular
              </label>
            </div>

            <div className="flex gap-2.5 pt-3 border-t border-slate-100">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold cursor-pointer disabled:opacity-60"
              >
                {saving
                  ? 'Saving...'
                  : editingPlan.isNew
                  ? 'Create Plan'
                  : 'Save Changes'}
              </button>
              <button
                type="button"
                onClick={() => setEditingPlan(null)}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Plan Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 text-sm text-center space-y-3.5 animate-fadeIn">
            <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-[#0c182c] font-['Outfit']">
              Delete Subscription Plan?
            </h3>
            <p className="text-slate-500 leading-relaxed">
              Permanently remove <strong className="text-slate-900">{deleteTarget.name}</strong> (
              <code className="font-mono">{deleteTarget.id}</code>) from Firestore?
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

export default SubscriptionPlansManager;
