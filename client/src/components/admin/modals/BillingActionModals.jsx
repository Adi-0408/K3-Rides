import React from 'react';
import { X } from 'lucide-react';
import { formatInrPrice, revokeDriverSubscription } from '../../../services/adminFirestore';
import { ADMIN_THEME as T } from '../adminTheme';

/**
 * Action modals for adding a driver, settling K3 commission dues,
 * granting/revoking subscriptions, and confirming back-navigation logout.
 */
const BillingActionModals = ({
  addDriverModalOpen,
  setAddDriverModalOpen,
  settleDuesTarget,
  setSettleDuesTarget,
  settleAmount,
  setSettleAmount,
  settleMethod,
  setSettleMethod,
  settleRef,
  setSettleRef,
  settleNote,
  setSettleNote,
  settleSubmitting,
  onSettleDuesSubmit,
  grantSubTarget,
  setGrantSubTarget,
  grantDriverId,
  setGrantDriverId,
  grantPlanId,
  setGrantPlanId,
  grantMethod,
  setGrantMethod,
  grantRef,
  setGrantRef,
  grantSubmitting,
  onGrantSubSubmit,
  kycDrivers,
  fsPlans,
  backLogoutConfirmOpen,
  onCancelBackLogout,
  onConfirmBackLogout,
  onToast,
}) => (
  <>
    {addDriverModalOpen && (
      <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
        <div
          style={{ background: T.card, border: `1px solid ${T.border}` }}
          className="rounded-2xl shadow-2xl w-full max-w-md p-6 relative animate-fadeIn"
        >
          <button
            onClick={() => setAddDriverModalOpen(false)}
            style={{ color: T.textSec }}
            className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <h3 style={{ color: T.text }} className="text-lg font-bold mb-1 font-['Outfit']">
            Add New Driver
          </h3>
          <p style={{ color: T.textSec }} className="text-sm mb-4">
            Add a commercial driver with verified KYC credentials.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onToast('Driver profile saved successfully!');
              setAddDriverModalOpen(false);
            }}
            className="space-y-3.5 text-sm"
          >
            <div>
              <label style={{ color: T.text }} className="block font-bold mb-1.5">
                Driver Full Name
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Ramesh Kulkarni"
                style={{ background: T.bg, border: `1px solid ${T.border}`, color: T.text }}
                className="w-full px-3.5 py-2.5 rounded-xl outline-none focus:border-blue-500 placeholder-slate-400"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label style={{ color: T.text }} className="block font-bold mb-1.5">
                  Phone Number
                </label>
                <input
                  type="tel"
                  required
                  placeholder="10-digit number"
                  style={{ background: T.bg, border: `1px solid ${T.border}`, color: T.text }}
                  className="w-full px-3.5 py-2.5 rounded-xl outline-none focus:border-blue-500 placeholder-slate-400"
                />
              </div>
              <div>
                <label style={{ color: T.text }} className="block font-bold mb-1.5">
                  Experience
                </label>
                <input
                  type="text"
                  placeholder="e.g. 7 Years"
                  style={{ background: T.bg, border: `1px solid ${T.border}`, color: T.text }}
                  className="w-full px-3.5 py-2.5 rounded-xl outline-none focus:border-blue-500 placeholder-slate-400"
                />
              </div>
            </div>
            <div>
              <label style={{ color: T.text }} className="block font-bold mb-1.5">
                Commercial Driving License No.
              </label>
              <input
                type="text"
                required
                placeholder="e.g. MH-12-2016-009988"
                style={{ background: T.bg, border: `1px solid ${T.border}`, color: T.text }}
                className="w-full px-3.5 py-2.5 rounded-xl outline-none focus:border-blue-500 placeholder-slate-400"
              />
            </div>
            <div className="pt-3 flex justify-end gap-2.5" style={{ borderTop: `1px solid ${T.border}` }}>
              <button
                type="button"
                onClick={() => setAddDriverModalOpen(false)}
                style={{ background: T.bg, color: T.text, border: `1px solid ${T.border}` }}
                className="px-4 py-2.5 rounded-xl font-bold cursor-pointer hover:bg-slate-200 transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold cursor-pointer shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
              >
                Save Driver
              </button>
            </div>
          </form>
        </div>
      </div>
    )}

    {settleDuesTarget && (
      <div className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
        <form
          onSubmit={onSettleDuesSubmit}
          style={{ background: T.card, border: `1px solid ${T.border}` }}
          className="rounded-2xl shadow-2xl w-full max-w-sm p-6 text-sm animate-fadeIn space-y-3.5"
        >
          <h3 style={{ color: T.text }} className="text-lg font-bold font-['Outfit']">
            Settle K3 Dues — {settleDuesTarget.driverName}
          </h3>
          <p style={{ color: T.textSec }}>
            Pending Balance:{' '}
            <strong style={{ color: T.text }}>
              ₹{Number(settleDuesTarget.k3PendingAmount || 0)}
            </strong>
          </p>
          <div>
            <label style={{ color: T.text }} className="block font-bold mb-1.5">
              Amount Paid (₹)
            </label>
            <input
              type="number"
              step="0.01"
              min="1"
              max={Number(settleDuesTarget.k3PendingAmount || 0)}
              required
              value={settleAmount}
              onChange={(e) => setSettleAmount(e.target.value)}
              style={{ background: T.bg, border: `1px solid ${T.border}`, color: T.text }}
              className="w-full px-3.5 py-2.5 rounded-xl outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label style={{ color: T.text }} className="block font-bold mb-1.5">
              Payment Method
            </label>
            <select
              value={settleMethod}
              onChange={(e) => setSettleMethod(e.target.value)}
              style={{ background: T.bg, border: `1px solid ${T.border}`, color: T.text }}
              className="w-full px-3.5 py-2.5 rounded-xl outline-none focus:border-blue-500"
            >
              <option value="UPI">UPI</option>
              <option value="Cash">Cash</option>
              <option value="Bank Transfer">Bank Transfer</option>
            </select>
          </div>
          <div>
            <label style={{ color: T.text }} className="block font-bold mb-1.5">
              UTR / Payment Reference
            </label>
            <input
              type="text"
              value={settleRef}
              onChange={(e) => setSettleRef(e.target.value)}
              placeholder="UTR / K3FEE..."
              style={{ background: T.bg, border: `1px solid ${T.border}`, color: T.text }}
              className="w-full px-3.5 py-2.5 rounded-xl outline-none focus:border-blue-500 placeholder-slate-400"
            />
          </div>
          <div>
            <label style={{ color: T.text }} className="block font-bold mb-1.5">
              Note
            </label>
            <input
              type="text"
              value={settleNote}
              onChange={(e) => setSettleNote(e.target.value)}
              placeholder="Optional settlement note"
              style={{ background: T.bg, border: `1px solid ${T.border}`, color: T.text }}
              className="w-full px-3.5 py-2.5 rounded-xl outline-none focus:border-blue-500 placeholder-slate-400"
            />
          </div>
          <div className="flex gap-2.5 pt-2">
            <button
              type="submit"
              disabled={settleSubmitting}
              className="flex-1 py-2.5 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold rounded-xl cursor-pointer disabled:opacity-60 transition-colors"
            >
              {settleSubmitting ? 'Settling...' : 'Confirm Settlement'}
            </button>
            <button
              type="button"
              onClick={() => setSettleDuesTarget(null)}
              style={{ background: T.bg, color: T.text, border: `1px solid ${T.border}` }}
              className="flex-1 py-2.5 font-bold rounded-xl cursor-pointer hover:bg-slate-200 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    )}

    {grantSubTarget && (
      <div className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
        <form
          onSubmit={onGrantSubSubmit}
          style={{ background: T.card, border: `1px solid ${T.border}` }}
          className="rounded-2xl shadow-2xl w-full max-w-sm p-6 text-sm animate-fadeIn space-y-3.5"
        >
          <h3 style={{ color: T.text }} className="text-lg font-bold font-['Outfit']">
            {grantSubTarget.selectDriver
              ? 'Grant Driver Subscription'
              : `Grant Subscription — ${grantSubTarget.driverName}`}
          </h3>
          {grantSubTarget.selectDriver && (
            <div>
              <label style={{ color: T.text }} className="block font-bold mb-1.5">
                Select Driver
              </label>
              <select
                value={grantDriverId}
                onChange={(e) => setGrantDriverId(e.target.value)}
                required
                style={{ background: T.bg, border: `1px solid ${T.border}`, color: T.text }}
                className="w-full px-3.5 py-2.5 rounded-xl outline-none focus:border-blue-500"
              >
                {kycDrivers.map((d) => (
                  <option key={d.uid || d.id} value={d.uid || d.id}>
                    {d.driverName} ({d.driverPhone}) — {d.truckNo}
                  </option>
                ))}
                {kycDrivers.length === 0 && <option value="">No drivers found in users</option>}
              </select>
            </div>
          )}
          <div>
            <label style={{ color: T.text }} className="block font-bold mb-1.5">
              Select Plan
            </label>
            <select
              value={grantPlanId}
              onChange={(e) => setGrantPlanId(e.target.value)}
              required
              style={{ background: T.bg, border: `1px solid ${T.border}`, color: T.text }}
              className="w-full px-3.5 py-2.5 rounded-xl outline-none focus:border-blue-500"
            >
              {fsPlans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — ₹{formatInrPrice(p.price)} ({p.durationDays} days)
                </option>
              ))}
              {fsPlans.length === 0 && <option value="">No plans in subscription_plans</option>}
            </select>
          </div>
          <div>
            <label style={{ color: T.text }} className="block font-bold mb-1.5">
              Payment Method
            </label>
            <select
              value={grantMethod}
              onChange={(e) => setGrantMethod(e.target.value)}
              style={{ background: T.bg, border: `1px solid ${T.border}`, color: T.text }}
              className="w-full px-3.5 py-2.5 rounded-xl outline-none focus:border-blue-500"
            >
              <option value="UPI">UPI</option>
              <option value="Cash">Cash</option>
              <option value="Bank Transfer">Bank Transfer</option>
            </select>
          </div>
          <div>
            <label style={{ color: T.text }} className="block font-bold mb-1.5">
              Payment Reference
            </label>
            <input
              type="text"
              value={grantRef}
              onChange={(e) => setGrantRef(e.target.value)}
              placeholder="K3SUB..."
              style={{ background: T.bg, border: `1px solid ${T.border}`, color: T.text }}
              className="w-full px-3.5 py-2.5 rounded-xl outline-none focus:border-blue-500 placeholder-slate-400"
            />
          </div>
          <div className="flex gap-2.5 pt-2">
            <button
              type="submit"
              disabled={
                grantSubmitting ||
                fsPlans.length === 0 ||
                (grantSubTarget.selectDriver && kycDrivers.length === 0)
              }
              className="flex-1 py-2.5 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold rounded-xl cursor-pointer disabled:opacity-60 transition-colors"
            >
              {grantSubmitting ? 'Granting...' : 'Grant Plan'}
            </button>
            {grantSubTarget.subscriptionActive && (
              <button
                type="button"
                onClick={async () => {
                  try {
                    await revokeDriverSubscription(grantSubTarget.uid || grantSubTarget.id);
                    onToast(`Subscription revoked for ${grantSubTarget.driverName}.`);
                    setGrantSubTarget(null);
                  } catch (err) {
                    onToast(`Failed to revoke subscription: ${err.message}`);
                  }
                }}
                className="px-3.5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl cursor-pointer transition-colors"
              >
                Revoke
              </button>
            )}
            <button
              type="button"
              onClick={() => setGrantSubTarget(null)}
              style={{ background: T.bg, color: T.text, border: `1px solid ${T.border}` }}
              className="px-4 py-2.5 font-bold rounded-xl cursor-pointer hover:bg-slate-200 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    )}

    {backLogoutConfirmOpen && (
      <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="back-logout-confirm-title"
          style={{ background: T.card, border: `1px solid ${T.border}` }}
          className="rounded-2xl shadow-2xl w-full max-w-sm p-6 animate-fadeIn"
        >
          <h2 id="back-logout-confirm-title" style={{ color: T.text }} className="text-lg font-bold font-['Outfit']">
            Are you sure you want to logout?
          </h2>
          <div className="mt-5 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={onCancelBackLogout}
              style={{ background: T.bg, color: T.text, border: `1px solid ${T.border}` }}
              className="px-4 py-2.5 rounded-xl text-sm font-bold cursor-pointer hover:bg-slate-200 transition-all"
            >
              No
            </button>
            <button
              type="button"
              onClick={onConfirmBackLogout}
              className="px-4 py-2.5 rounded-xl text-sm font-bold bg-[#1D4ED8] hover:bg-[#1E40AF] text-white cursor-pointer shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all"
            >
              Yes
            </button>
          </div>
        </div>
      </div>
    )}
  </>
);

export default BillingActionModals;
