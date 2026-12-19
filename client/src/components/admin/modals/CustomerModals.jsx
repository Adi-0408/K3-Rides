import React from 'react';
import {
  Users,
  X,
  User,
  Camera,
  MapPin,
  Phone,
  CheckCircle2,
  Calendar,
  Truck,
  Ban,
  Edit3,
  MessageCircle,
  Trash2,
  Send,
  Info,
  ArrowUpRight,
} from 'lucide-react';
import { isValidImageSrc } from '../../../services/adminFirestore';
import { ADMIN_THEME as T } from '../adminTheme';

const CUSTOMER_EDIT_FIELDS = [
  ['name', 'Customer Name'],
  ['phone', 'Phone Number'],
  ['email', 'Email / Address'],
  ['joined', 'Joined'],
  ['status', 'Status'],
  ['suspension', 'Suspension'],
];

/**
 * Customer profile inspection, messaging, edit, block/delete confirmation modals.
 */
const CustomerModals = ({
  selectedCustomer,
  setSelectedCustomer,
  editCustomer,
  setEditCustomer,
  blockCustomerConfirm,
  setBlockCustomerConfirm,
  deleteCustomerConfirm,
  setDeleteCustomerConfirm,
  messageTarget,
  setMessageTarget,
  messageDraft,
  setMessageDraft,
  messageSending,
  onOpenMessageForm,
  onSendProfileMessage,
  onSaveCustomer,
  onBlockCustomer,
  onDeleteCustomer,
  onViewCustomerBookings,
}) => (
  <>
    {selectedCustomer && (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
        style={{
          background: 'rgba(0,0,0,.68)',
          backdropFilter: 'blur(6px)',
        }}
      >
        <div
          className={`grid w-full items-center gap-6 overflow-y-auto ${
            messageTarget?.type === 'Customer'
              ? 'max-w-[1040px] grid-cols-1 xl:grid-cols-[1.05fr_1fr]'
              : 'max-w-[760px] grid-cols-1'
          }`}
          style={{ maxHeight: 'calc(100vh - 48px)' }}
        >
          <section
            style={{
              background: 'linear-gradient(145deg, rgba(255,255,255,.99), rgba(239,246,255,.97))',
              border: '2px solid rgba(59,130,246,.35)',
              boxShadow: '0 20px 45px rgba(30,64,175,.22)',
              maxHeight: 'min(520px, calc(100vh - 48px))',
            }}
            className={`relative ${
              messageTarget?.type === 'Customer' ? 'hidden xl:flex' : 'flex'
            } min-h-[min(500px,calc(100vh-48px))] flex-col overflow-hidden rounded-[30px] p-2 text-slate-900 sm:p-4`}
          >
            <div
              className="flex items-center gap-2 border-b border-blue-200/80 sm:gap-4"
              style={{ paddingBottom: 'clamp(4px, 1.5vh, 12px)' }}
            >
              <div
                style={{ width: 'clamp(28px, 8vh, 64px)', height: 'clamp(28px, 8vh, 64px)' }}
                className="flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-blue-700 text-white shadow-lg"
              >
                <Users style={{ width: 'clamp(18px, 4.6vh, 36px)', height: 'clamp(18px, 4.6vh, 36px)' }} />
              </div>
              <div className="min-w-0 flex-1">
                <h3
                  style={{ fontSize: 'clamp(16px, 3.2vh, 24px)' }}
                  className="font-extrabold tracking-tight text-[#102a67]"
                >
                  Customer Profile
                </h3>
                <div className="mt-1 h-[3px] w-40 rounded-full bg-gradient-to-r from-blue-700 via-blue-400 to-transparent sm:mt-2" />
              </div>
              <button
                type="button"
                aria-label="Close customer profile"
                onClick={() => {
                  setSelectedCustomer(null);
                  if (messageTarget?.type === 'Customer') setMessageTarget(null);
                }}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#102a67] transition-colors hover:bg-blue-100 sm:h-9 sm:w-9"
              >
                <X className="h-6 w-6 sm:h-7 sm:w-7" />
              </button>
            </div>

            <div className="flex flex-1 flex-col justify-center">
              <div
                className="flex items-center gap-3 border-b border-blue-200/80 px-2 sm:gap-5 sm:px-6"
                style={{ paddingTop: 'clamp(2px, 1vh, 16px)', paddingBottom: 'clamp(2px, 1vh, 16px)' }}
              >
                <div
                  style={{ width: 'clamp(48px, 13vh, 104px)', height: 'clamp(48px, 13vh, 104px)' }}
                  className="relative flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-blue-700 text-white shadow-md overflow-hidden"
                >
                  {isValidImageSrc(selectedCustomer.profilePhotoUrl) ? (
                    <img
                      src={selectedCustomer.profilePhotoUrl}
                      alt={selectedCustomer.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User style={{ width: '60%', height: '60%' }} fill="white" strokeWidth={1.5} />
                  )}
                  <span
                    style={{
                      width: 'clamp(22px, 4.5vh, 36px)',
                      height: 'clamp(22px, 4.5vh, 36px)',
                    }}
                    className="absolute -bottom-1 -right-1 flex items-center justify-center rounded-xl border-4 border-white bg-[#102a67] shadow-md"
                  >
                    <Camera style={{ width: '55%', height: '55%' }} />
                  </span>
                </div>
                <div className="min-w-0">
                  <h4
                    style={{ fontSize: 'clamp(18px, 3.4vh, 24px)' }}
                    className="break-words font-extrabold leading-tight text-[#102a67]"
                  >
                    {selectedCustomer.name}
                  </h4>
                  <p
                    style={{ fontSize: 'clamp(12px, 2.2vh, 16px)' }}
                    className="mt-1 flex items-center gap-2 text-[#163675]"
                  >
                    <MapPin
                      style={{ width: 'clamp(16px, 3vh, 20px)', height: 'clamp(16px, 3vh, 20px)' }}
                      className="shrink-0 fill-current"
                    />
                    <span className="break-words">{selectedCustomer.email}</span>
                  </p>
                </div>
              </div>

              <div
                className="flex flex-col px-2 sm:px-6"
                style={{
                  rowGap: 'clamp(2px, 1vh, 8px)',
                  paddingTop: 'clamp(2px, 1vh, 16px)',
                  paddingBottom: 'clamp(2px, 1vh, 16px)',
                }}
              >
                {[
                  { label: 'Phone:', value: selectedCustomer.phone, icon: Phone, color: '#1557b8' },
                  {
                    label: 'Status:',
                    value: selectedCustomer.blocked ? 'Blocked' : selectedCustomer.status,
                    icon: CheckCircle2,
                    color: selectedCustomer.blocked ? '#dc2626' : '#16a34a',
                  },
                  { label: 'Joined:', value: selectedCustomer.joined, icon: Calendar, color: '#1557b8' },
                  {
                    label: 'Bookings:',
                    value: `${selectedCustomer.bookingCount || 0} Total`,
                    icon: Truck,
                    color: '#1557b8',
                  },
                  {
                    label: 'Suspension:',
                    value: selectedCustomer.suspension,
                    icon: Ban,
                    color: '#ef233c',
                  },
                ].map(({ label, value, icon: RowIcon, color }) => (
                  <div
                    key={label}
                    className="grid grid-cols-[24px_1fr_auto] items-center gap-2 sm:grid-cols-[40px_1fr_auto] sm:gap-4"
                    style={{ fontSize: 'clamp(12px, 2.2vh, 16px)' }}
                  >
                    <RowIcon
                      style={{
                        color,
                        width: 'clamp(18px, 3vh, 22px)',
                        height: 'clamp(18px, 3vh, 22px)',
                      }}
                    />
                    <span className="text-[#102a67]">{label}</span>
                    {label === 'Bookings:' && onViewCustomerBookings ? (
                      <div className="flex items-center justify-end gap-2">
                        <span className="text-right font-bold text-[#102a67]">{value}</span>
                        <button
                          type="button"
                          onClick={() => onViewCustomerBookings(selectedCustomer)}
                          aria-label={`View all bookings for ${selectedCustomer.name}`}
                          className="inline-flex items-center gap-1 rounded-full border border-blue-300 bg-blue-100/80 px-2.5 py-0.5 text-xs font-bold text-blue-700 transition-all hover:bg-blue-600 hover:text-white cursor-pointer sm:px-3 sm:py-1"
                        >
                          <span>View All</span>
                          <ArrowUpRight className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <span className="text-right font-bold text-[#102a67]">{value}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div
              className="grid grid-cols-5 gap-1 border-t border-blue-200/80 sm:gap-3"
              style={{ paddingTop: 'clamp(2px, 1vh, 12px)' }}
            >
              <button
                onClick={() => setBlockCustomerConfirm(selectedCustomer)}
                className="flex h-[clamp(36px,8vh,64px)] flex-col items-center justify-center gap-1 rounded-xl border border-rose-200 bg-rose-100/80 font-bold text-rose-600 shadow-[0_5px_12px_rgba(225,29,72,.14)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 sm:rounded-[24px]"
              >
                <Ban className="h-4 w-4 sm:h-6 sm:w-6" />
                <span className="text-[11px] sm:text-xs">
                  {selectedCustomer.blocked ? 'Unblock' : 'Block'}
                </span>
              </button>
              <button
                type="button"
                title="Edit"
                aria-label={`Edit ${selectedCustomer.name}`}
                onClick={() => setEditCustomer({ ...selectedCustomer })}
                className="flex h-[clamp(36px,8vh,64px)] flex-col items-center justify-center gap-1 rounded-xl border border-blue-200 bg-blue-50 text-blue-700 shadow-[0_5px_12px_rgba(37,99,235,.14)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg sm:rounded-[24px]"
              >
                <Edit3 className="h-4 w-4 sm:h-6 sm:w-6" />
                <span className="text-[11px] font-bold sm:text-xs">Edit</span>
              </button>
              <button
                type="button"
                title="Send SMS"
                aria-label={`Send SMS to ${selectedCustomer.name}`}
                onClick={() =>
                  onOpenMessageForm({
                    uid: selectedCustomer.uid || selectedCustomer.id,
                    name: selectedCustomer.name,
                    phone: selectedCustomer.phone,
                    type: 'Customer',
                  })
                }
                className="flex h-[clamp(36px,8vh,64px)] flex-col items-center justify-center gap-1 rounded-xl border border-emerald-200 bg-emerald-100/80 text-emerald-600 shadow-[0_5px_12px_rgba(16,185,129,.14)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg sm:rounded-[24px]"
              >
                <MessageCircle className="h-4 w-4 sm:h-6 sm:w-6" />
                <span className="text-[11px] font-bold sm:text-xs">SMS</span>
              </button>
              <button
                type="button"
                title="Delete"
                aria-label={`Delete ${selectedCustomer.name}`}
                onClick={() => setDeleteCustomerConfirm(selectedCustomer)}
                className="flex h-[clamp(36px,8vh,64px)] flex-col items-center justify-center gap-1 rounded-xl border border-pink-200 bg-pink-100/80 text-rose-600 shadow-[0_5px_12px_rgba(225,29,72,.14)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg sm:rounded-[24px]"
              >
                <Trash2 className="h-4 w-4 sm:h-6 sm:w-6" />
                <span className="text-[11px] font-bold sm:text-xs">Delete</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedCustomer(null);
                  if (messageTarget?.type === 'Customer') setMessageTarget(null);
                }}
                className="col-span-1 flex h-[clamp(36px,8vh,64px)] items-center justify-center rounded-xl border border-blue-300 bg-blue-50 text-xs font-bold text-[#102a67] shadow-[0_5px_12px_rgba(37,99,235,.12)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg sm:rounded-[24px] sm:text-base"
              >
                Close
              </button>
            </div>
          </section>

          {messageTarget?.type === 'Customer' && (
            <form
              onSubmit={onSendProfileMessage}
              style={{
                background: 'linear-gradient(145deg, rgba(255,255,255,.99), rgba(239,246,255,.97))',
                border: '2px solid rgba(59,130,246,.35)',
                boxShadow: '0 20px 45px rgba(30,64,175,.22)',
                maxHeight: 'min(520px, calc(100vh - 48px))',
              }}
              className="relative flex min-h-[min(500px,calc(100vh-48px))] w-full max-w-3xl flex-col overflow-hidden rounded-[30px] p-1 text-slate-900 sm:p-4 xl:max-w-none"
            >
              <div className="flex items-center gap-2 border-b border-blue-200/80 pb-2 sm:gap-4 sm:pb-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-blue-700 text-white shadow-lg sm:h-14 sm:w-14 xl:h-16 xl:w-16">
                  <Send className="h-6 w-6 -rotate-12 sm:h-8 sm:w-8 xl:h-9 xl:w-9" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-extrabold tracking-tight text-[#102a67] sm:text-xl xl:text-2xl">
                    Send Message
                  </h3>
                  <div className="mt-1 h-[2px] w-20 rounded-full bg-gradient-to-r from-blue-700 via-blue-400 to-transparent sm:mt-2 sm:h-[3px] sm:w-40" />
                </div>
                <button
                  type="button"
                  aria-label="Close message form"
                  onClick={() => setMessageTarget(null)}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#102a67] transition-colors hover:bg-blue-100 sm:h-9 sm:w-9"
                >
                  <X className="h-5 w-5 sm:h-7 sm:w-7" />
                </button>
              </div>

              <div className="flex flex-1 flex-col justify-center gap-2 py-2 sm:gap-4 sm:py-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#102a67] sm:gap-2 sm:text-base xl:text-lg">
                  <span>To</span>
                  <div className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-blue-100/80 px-2 py-1 text-[#102a67] sm:gap-2 sm:px-3 sm:py-2 xl:px-4">
                    <Users className="h-4 w-4 shrink-0 fill-blue-700 text-blue-700 sm:h-6 sm:w-6" />
                    <span className="truncate font-bold">
                      {messageTarget.name} <span className="px-1">·</span> {messageTarget.phone}
                    </span>
                  </div>
                </div>

                <div>
                  <div className="relative">
                    <MessageCircle className="pointer-events-none absolute left-3 top-3 h-5 w-5 text-blue-600 sm:left-4 sm:top-4 sm:h-7 sm:w-7" />
                    <textarea
                      autoFocus
                      maxLength={160}
                      rows={5}
                      value={messageDraft}
                      onChange={(e) => setMessageDraft(e.target.value)}
                      placeholder="Write your message..."
                      required
                      className="h-[clamp(64px,20vh,184px)] w-full resize-none rounded-[18px] border-2 border-blue-200 bg-white/70 py-2 pl-10 pr-3 text-sm text-[#102a67] outline-none placeholder:text-slate-500 focus:border-blue-400 sm:h-[clamp(96px,20vh,144px)] sm:rounded-[22px] sm:py-3 sm:pl-[56px] sm:pr-4 sm:text-base"
                    />
                  </div>
                  <p className="mt-0.5 text-right text-xs font-semibold text-[#163675] sm:mt-1 sm:text-sm">
                    {messageDraft.length} / 160
                  </p>
                </div>

                <div className="flex items-center gap-2 rounded-xl bg-blue-100/80 px-2.5 py-1.5 text-xs text-blue-800 sm:gap-2 sm:rounded-[18px] sm:px-3 sm:py-2 sm:text-sm">
                  <Info className="h-4 w-4 shrink-0 fill-blue-700 text-white sm:h-6 sm:w-6" />
                  <span>The recipient will receive this in their notifications.</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 sm:gap-3">
                <button
                  type="button"
                  onClick={() => setMessageTarget(null)}
                  className="flex h-10 items-center justify-center gap-1 rounded-full border-2 border-blue-200 bg-blue-50 text-xs font-bold text-[#102a67] shadow-[0_6px_14px_rgba(37,99,235,.12)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg sm:h-[60px] sm:gap-2 sm:text-base"
                >
                  <X className="h-4 w-4 sm:h-6 sm:w-6" /> Cancel
                </button>
                <button
                  type="submit"
                  disabled={messageSending || !messageDraft.trim()}
                  className="flex h-10 items-center justify-center gap-1 rounded-full bg-gradient-to-r from-blue-600 to-blue-800 text-xs font-bold text-white shadow-[0_8px_18px_rgba(37,99,235,.3)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 sm:h-[60px] sm:gap-2 sm:text-base"
                >
                  <Send className="h-4 w-4 -rotate-12 sm:h-6 sm:w-6" />
                  {messageSending ? 'Sending...' : 'Send Notification'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    )}

    {blockCustomerConfirm && (
      <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
        <div
          style={{ background: T.card, border: `1px solid ${T.border}` }}
          className="rounded-2xl shadow-2xl w-full max-w-sm p-6 text-sm text-center animate-fadeIn"
        >
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3 ${
              blockCustomerConfirm.blocked
                ? 'bg-emerald-100 text-emerald-600'
                : 'bg-red-100 text-red-600'
            }`}
          >
            <Ban className="w-6 h-6" />
          </div>
          <h3 style={{ color: T.text }} className="text-lg font-bold font-['Outfit']">
            {blockCustomerConfirm.blocked ? 'Unblock' : 'Block'} Customer?
          </h3>
          <p style={{ color: T.textSec }} className="mt-1.5 leading-relaxed">
            Are you sure you want to {blockCustomerConfirm.blocked ? 'unblock' : 'block'}{' '}
            <strong style={{ color: T.text }}>{blockCustomerConfirm.name}</strong>?
          </p>
          <div className="flex gap-2.5 pt-4">
            <button
              onClick={() => onBlockCustomer(blockCustomerConfirm)}
              className={`flex-1 py-2.5 text-white font-bold rounded-xl shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer ${
                blockCustomerConfirm.blocked
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-red-600 hover:bg-red-700'
              }`}
            >
              Yes, {blockCustomerConfirm.blocked ? 'Unblock' : 'Block'}
            </button>
            <button
              onClick={() => setBlockCustomerConfirm(null)}
              style={{ background: T.bg, color: T.text, border: `1px solid ${T.border}` }}
              className="flex-1 py-2.5 font-bold rounded-xl cursor-pointer hover:bg-slate-200 transition-all"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    )}

    {editCustomer && (
      <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
        <form
          onSubmit={onSaveCustomer}
          style={{ background: T.card, border: `1px solid ${T.border}` }}
          className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl p-6 text-sm shadow-2xl animate-fadeIn"
        >
          <h3 style={{ color: T.text }} className="text-lg font-bold mb-4 font-['Outfit']">
            Edit Customer
          </h3>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {CUSTOMER_EDIT_FIELDS.map(([field, label]) => (
              <div key={field}>
                <label style={{ color: T.text }} className="block font-bold mb-1.5">
                  {label}
                </label>
                {field === 'status' ? (
                  <select
                    value={editCustomer.status}
                    onChange={(e) => setEditCustomer((prev) => ({ ...prev, status: e.target.value }))}
                    style={{ background: T.bg, border: `1px solid ${T.border}`, color: T.text }}
                    className="w-full rounded-xl px-3.5 py-2.5 outline-none focus:border-blue-500"
                  >
                    <option value="Active">Active</option>
                    <option value="Blocked">Blocked</option>
                  </select>
                ) : (
                  <input
                    type={field === 'phone' ? 'tel' : 'text'}
                    value={editCustomer[field] || ''}
                    required={field === 'name' || field === 'phone'}
                    onChange={(e) =>
                      setEditCustomer((prev) => ({ ...prev, [field]: e.target.value }))
                    }
                    style={{ background: T.bg, border: `1px solid ${T.border}`, color: T.text }}
                    className="w-full rounded-xl px-3.5 py-2.5 outline-none focus:border-blue-500"
                  />
                )}
              </div>
            ))}
          </div>
          <div className="flex gap-2.5 pt-5">
            <button
              type="submit"
              className="flex-1 py-2.5 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold rounded-xl cursor-pointer transition-colors"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => setEditCustomer(null)}
              style={{ background: T.bg, color: T.text, border: `1px solid ${T.border}` }}
              className="flex-1 py-2.5 font-bold rounded-xl cursor-pointer hover:bg-slate-200 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    )}

    {deleteCustomerConfirm && (
      <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
        <div
          style={{ background: T.card, border: `1px solid ${T.border}` }}
          className="rounded-2xl shadow-2xl w-full max-w-sm p-6 text-sm text-center animate-fadeIn"
        >
          <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-3">
            <Trash2 className="w-6 h-6" />
          </div>
          <h3 style={{ color: T.text }} className="text-lg font-bold font-['Outfit']">
            Delete Customer?
          </h3>
          <p style={{ color: T.textSec }} className="mt-1.5 leading-relaxed">
            Permanently delete{' '}
            <strong style={{ color: T.text }}>{deleteCustomerConfirm.name}</strong>?
          </p>
          <div className="flex gap-2.5 pt-4">
            <button
              onClick={() => onDeleteCustomer(deleteCustomerConfirm)}
              className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl cursor-pointer"
            >
              Delete
            </button>
            <button
              onClick={() => setDeleteCustomerConfirm(null)}
              style={{ background: T.bg, color: T.text, border: `1px solid ${T.border}` }}
              className="flex-1 py-2.5 font-bold rounded-xl cursor-pointer hover:bg-slate-200 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    )}
  </>
);

export default CustomerModals;
