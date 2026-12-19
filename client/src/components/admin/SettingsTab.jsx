import React, { useEffect, useState } from 'react';
import {
  Settings,
  Save,
  CheckCircle2,
  Shield,
  IndianRupee,
  AlertCircle,
  KeyRound,
  ExternalLink,
} from 'lucide-react';
import {
  COLLECTIONS,
  subscribeDocument,
  subscribeCollection,
  savePricingConfig,
  saveSubscriptionConfig,
  maskRazorpayKeyId,
  saveRazorpayKeyToFirestore,
} from '../../services/adminFirestore';
import SubscriptionPlansManager from './SubscriptionPlansManager';

const SettingsTab = ({ pricingConfig = null, plans: externalPlans = null }) => {
  const [toastMsg, setToastMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [saving, setSaving] = useState(false);

  // Live Firestore config/pricing
  const [pricing, setPricing] = useState({
    commissionPercent: Number(pricingConfig?.commissionPercent ?? pricingConfig?.commission ?? 10),
    maxPendingDue: Number(pricingConfig?.maxPendingDue ?? 5000),
  });

  // Live Firestore config/subscription
  const [subConfig, setSubConfig] = useState({
    driverSubscriptionRequired: true,
    enabled: true,
  });

  // Live Firestore subscription_plans (used only when externalPlans prop is not supplied)
  const [internalPlans, setInternalPlans] = useState([]);
  const plans = externalPlans ?? internalPlans;
  const hasExternalPricing = pricingConfig !== null;
  const hasExternalPlans = externalPlans !== null;

  useEffect(() => {
    if (pricingConfig) {
      setPricing({
        commissionPercent: Number(pricingConfig.commissionPercent ?? pricingConfig.commission ?? 10),
        maxPendingDue: Number(pricingConfig.maxPendingDue ?? 5000),
      });
    }
  }, [pricingConfig]);

  // Razorpay Dynamic Key Settings
  const [rzpMaskedKeyId, setRzpMaskedKeyId] = useState('');
  const [rzpLoadingStatus, setRzpLoadingStatus] = useState(true);
  const [rzpNewKeyId, setRzpNewKeyId] = useState('');
  const [rzpNewKeySecret, setRzpNewKeySecret] = useState('');
  const [rzpSaving, setRzpSaving] = useState(false);
  const [rzpFeedback, setRzpFeedback] = useState({ type: '', message: '' });

  const showToast = (msg) => {
    setErrorMsg('');
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 4000);
  };

  useEffect(() => {
    const unsubPricing = hasExternalPricing
      ? () => {}
      : subscribeDocument(
          COLLECTIONS.CONFIG,
          'pricing',
          (data) => {
            if (data) {
              setPricing({
                commissionPercent: Number(data.commissionPercent ?? data.commission ?? 10),
                maxPendingDue: Number(data.maxPendingDue ?? 5000),
              });
            }
          },
          (err) => setErrorMsg(`Failed to load pricing config: ${err.message}`)
        );

    const unsubSub = subscribeDocument(
      COLLECTIONS.CONFIG,
      'subscription',
      (data) => {
        if (data) {
          setSubConfig({
            driverSubscriptionRequired: Boolean(data.driverSubscriptionRequired ?? true),
            enabled: Boolean(data.enabled ?? data.driverSubscriptionRequired ?? true),
          });
        }
      },
      (err) => setErrorMsg(`Failed to load subscription config: ${err.message}`)
    );

    const unsubPlans = hasExternalPlans
      ? () => {}
      : subscribeCollection(
          COLLECTIONS.SUBSCRIPTION_PLANS,
          (items) => {
            const sorted = [...items].sort((a, b) => Number(a.sortOrder || 0) - Number(b.sortOrder || 0));
            setInternalPlans(sorted);
          },
          (err) => setErrorMsg(`Failed to load subscription plans: ${err.message}`)
        );

    const unsubRazorpay = subscribeDocument(
      COLLECTIONS.SETTINGS,
      'razorpay',
      (data) => {
        setRzpMaskedKeyId(data?.keyId ? maskRazorpayKeyId(data.keyId) : '');
        setRzpLoadingStatus(false);
      },
      () => {
        setRzpLoadingStatus(false);
      }
    );

    return () => {
      unsubPricing();
      unsubSub();
      unsubPlans();
      unsubRazorpay();
    };
  }, [hasExternalPricing, hasExternalPlans]);

  const handleRazorpayUpdate = async (e) => {
    e.preventDefault();
    setRzpSaving(true);
    setErrorMsg('');
    setRzpFeedback({ type: '', message: '' });
    try {
      const res = await saveRazorpayKeyToFirestore({
        keyId: rzpNewKeyId,
        keySecret: rzpNewKeySecret,
      });
      setRzpMaskedKeyId(res.keyIdMasked || '');
      setRzpNewKeyId('');
      setRzpNewKeySecret('');
      const msg = res.secretIgnoredForSecurity
        ? 'Razorpay Key ID saved to Firestore (settings/razorpay). Key Secret was not stored in Firestore to keep it secure.'
        : 'Razorpay Key ID saved to Firestore (settings/razorpay).';
      setRzpFeedback({ type: 'success', message: msg });
      showToast(msg);
    } catch (err) {
      const msg = err?.message || 'Failed to save Razorpay Key ID to Firestore.';
      setRzpFeedback({ type: 'error', message: msg });
      setErrorMsg(msg);
    } finally {
      setRzpSaving(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');
    try {
      await Promise.all([
        savePricingConfig(pricing),
        saveSubscriptionConfig(subConfig),
      ]);
      showToast('Live Firestore pricing and subscription rules saved!');
    } catch (err) {
      setErrorMsg(err.message || 'Failed to save configuration to Firestore.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Alert */}
      {toastMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center justify-between shadow-sm animate-fadeIn">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" /> {toastMsg}
          </span>
          <button onClick={() => setToastMsg('')} className="text-emerald-700 hover:text-emerald-900 font-bold">✕</button>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold flex items-center justify-between shadow-sm">
          <span className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600" /> {errorMsg}
          </span>
          <button onClick={() => setErrorMsg('')} className="text-red-700 hover:text-red-900 font-bold">✕</button>
        </div>
      )}

      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[#D60000]/10 text-[#D60000] flex items-center justify-center font-bold">
            <Settings className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-[#0c182c] font-['Outfit']">
              Platform & Tariff Configuration
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Synced live with Android app via Firestore <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">config/pricing</code>, <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">config/subscription</code>, and <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">subscription_plans</code>.
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 1. Commission & Pricing Configuration (config/pricing) */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs space-y-4 text-sm">
          <h3 className="text-base sm:text-lg font-bold text-[#0c182c] font-['Outfit'] border-b border-slate-100 pb-3 flex items-center gap-2">
            <IndianRupee className="w-5 h-5 text-[#1D4ED8]" /> K3 Commission & Pricing Configuration (<code className="font-mono text-xs sm:text-sm bg-slate-100 px-1.5 py-0.5 rounded">config/pricing</code>)
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 mb-1.5 text-sm">Global Commission (%)</label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="100"
                required
                value={pricing.commissionPercent}
                onChange={(e) => setPricing({ ...pricing, commissionPercent: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-bold text-sm text-slate-800 outline-none focus:border-blue-500"
              />
              <span className="text-xs text-slate-500 mt-1.5 block">Mirrored to commissionPercent & commission</span>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1.5 text-sm">Max Pending Due Limit (₹)</label>
              <input
                type="number"
                min="0"
                required
                value={pricing.maxPendingDue}
                onChange={(e) => setPricing({ ...pricing, maxPendingDue: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-bold text-sm text-slate-800 outline-none focus:border-blue-500"
              />
              <span className="text-xs text-slate-500 mt-1.5 block">Max unpaid K3 dues before block</span>
            </div>
          </div>
        </div>

        {/* 2. Subscription Gate Control (config/subscription) */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs space-y-4 text-sm">
          <h3 className="text-base sm:text-lg font-bold text-[#0c182c] font-['Outfit'] border-b border-slate-100 pb-3 flex items-center gap-2">
            <Shield className="w-5 h-5 text-[#1D4ED8]" /> Driver Subscription Gate (<code className="font-mono text-xs sm:text-sm bg-slate-100 px-1.5 py-0.5 rounded">config/subscription</code>)
          </h3>

          <div className="space-y-3">
            <label className="flex items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
              <div>
                <span className="font-bold text-slate-800 text-sm sm:text-[15px] block">Require Active Driver Subscription</span>
                <span className="text-xs sm:text-sm text-slate-500 mt-0.5 block">When enabled, drivers must hold an active subscription to post trips on Android.</span>
              </div>
              <input
                type="checkbox"
                checked={subConfig.driverSubscriptionRequired}
                onChange={(e) =>
                  setSubConfig({
                    driverSubscriptionRequired: e.target.checked,
                    enabled: e.target.checked,
                  })
                }
                className="w-5 h-5 accent-[#1D4ED8] cursor-pointer shrink-0"
              />
            </label>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="py-3 px-6 rounded-xl font-bold text-sm text-white bg-[#1D4ED8] hover:bg-[#1E40AF] shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 flex items-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Live Configuration'}</span>
          </button>
        </div>
      </form>

      {/* 3. Dynamic Subscription Plans (subscription_plans) */}
      <SubscriptionPlansManager
        plans={plans}
        onToast={showToast}
        onError={(msg) => setErrorMsg(msg)}
      />

      {/* 4. Razorpay Settings */}
      <form
        onSubmit={handleRazorpayUpdate}
        className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs space-y-4 text-sm"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <h3 className="text-base sm:text-lg font-bold text-[#0c182c] font-['Outfit'] flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-[#1D4ED8]" /> Razorpay Settings
          </h3>

          <a
            href="https://dashboard.razorpay.com/app/keys"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[#0c182c] font-bold text-xs sm:text-sm transition-colors w-fit"
          >
            <span>Generate New Razorpay Keys</span>
            <ExternalLink className="w-4 h-4 text-[#1D4ED8]" />
          </a>
        </div>

        <div>
          <label className="block font-bold text-slate-700 mb-1.5 text-sm">Current Key ID (masked)</label>
          <div className="px-3.5 py-2.5 border border-slate-200 rounded-xl bg-slate-50 font-mono font-semibold text-sm text-slate-800">
            {rzpLoadingStatus
              ? 'Checking active key...'
              : rzpMaskedKeyId || 'Not configured'}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold text-slate-700 mb-1.5 text-sm">New Key ID</label>
            <input
              type="text"
              required
              autoComplete="off"
              value={rzpNewKeyId}
              onChange={(e) => setRzpNewKeyId(e.target.value)}
              placeholder="rzp_live_..."
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-mono text-sm text-slate-800 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1.5 text-sm">Key Secret</label>
            <input
              type="password"
              autoComplete="new-password"
              value={rzpNewKeySecret}
              onChange={(e) => setRzpNewKeySecret(e.target.value)}
              placeholder="Optional (not saved in Firestore)"
              className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-mono text-sm text-slate-800 outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <p className="text-xs sm:text-sm text-slate-500">
          Saves the public Key ID to Firestore (<code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">settings/razorpay</code>). For security, Key Secret is never stored in Firestore.
        </p>

        {rzpFeedback.message && (
          <div
            role="alert"
            className={`p-3.5 rounded-xl border text-xs sm:text-sm font-semibold flex items-center gap-2 ${
              rzpFeedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-700'
            }`}
          >
            {rzpFeedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            )}
            <span>{rzpFeedback.message}</span>
          </div>
        )}

        <div className="flex justify-end pt-1">
          <button
            type="submit"
            disabled={rzpSaving}
            className="py-2.5 px-5 rounded-xl font-bold text-sm text-white bg-[#1D4ED8] hover:bg-[#1E40AF] shadow-sm transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            <span>{rzpSaving ? 'Validating & Saving...' : 'Save & Update Keys'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default SettingsTab;
