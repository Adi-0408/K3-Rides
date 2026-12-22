import React from 'react';
import { X, Printer } from 'lucide-react';
import { ADMIN_THEME as T } from '../adminTheme';

/**
 * Goods Receipt (e-LR) inspection/print and creation modals.
 */
const GoodsReceiptModals = ({
  selectedGrModal,
  setSelectedGrModal,
  newGrModalOpen,
  setNewGrModalOpen,
  goodsReceipts,
  setGoodsReceipts,
  onToast,
}) => (
  <>
    {selectedGrModal && (
      <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
        <div
          style={{ background: '#fff', color: '#1e293b' }}
          className="rounded-2xl shadow-2xl w-full max-w-3xl p-6 sm:p-8 relative animate-fadeIn my-6"
        >
          <button
            onClick={() => setSelectedGrModal(null)}
            className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer print:hidden"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="border-b-2 border-slate-800 pb-4 mb-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src="/images/k3-rides-logo.png"
                  alt="K3 Rides"
                  className="h-11 w-auto rounded-lg object-contain"
                />
                <div>
                  <h2 className="text-lg font-black text-slate-900 tracking-tight">
                    K3 TRANSPORT CO.
                  </h2>
                  <p className="text-xs text-slate-500 font-medium">
                    Head Office: Market Yard, Pune - 411037
                  </p>
                  <p className="text-xs text-slate-500 font-medium">
                    GSTIN: 27AAECK3026K1Z9 · Ph: +91 98765 43210
                  </p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-xs font-bold px-3 py-1 rounded-md bg-slate-900 text-white uppercase tracking-wider inline-block">
                  LORRY RECEIPT (e-LR)
                </span>
                <p className="text-sm font-bold text-red-600 mt-1">{selectedGrModal.id}</p>
                <p className="text-xs text-slate-500">{selectedGrModal.date}</p>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm mb-4">
            {[
              {
                label: 'CONSIGNOR (SENDER)',
                name: selectedGrModal.consignor,
                addr: selectedGrModal.consignorAddress,
                gst: selectedGrModal.consignorGst,
              },
              {
                label: 'CONSIGNEE (RECEIVER)',
                name: selectedGrModal.consignee,
                addr: selectedGrModal.consigneeAddress,
                gst: selectedGrModal.consigneeGst,
              },
            ].map((p) => (
              <div
                key={p.label}
                className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 space-y-1"
              >
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                  {p.label}
                </span>
                <strong className="text-slate-900 block text-base">{p.name}</strong>
                <p className="text-slate-600 text-xs sm:text-sm">{p.addr}</p>
                <p className="text-slate-500 text-xs sm:text-sm">
                  GSTIN: <span className="font-semibold text-slate-700">{p.gst}</span>
                </p>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-xl bg-blue-50/60 border border-blue-100 text-sm mb-4">
            {[
              ['Vehicle', selectedGrModal.truckNo],
              ['Driver', selectedGrModal.driverName],
              ['DL No', selectedGrModal.driverLicense],
              ['e-Way Bill', selectedGrModal.ewayBill],
            ].map(([k, v]) => (
              <div key={k}>
                <span className="text-xs text-slate-500 block">{k}:</span>
                <strong className="text-slate-800">{v}</strong>
              </div>
            ))}
          </div>
          <div className="border border-slate-200 rounded-xl overflow-hidden mb-4">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-100 font-bold text-slate-600 border-b border-slate-200 text-xs">
                <tr>
                  {['Goods Description', 'Packages', 'Actual Weight', 'Freight Rate', 'Total Freight'].map(
                    (h) => (
                      <th key={h} className="p-3">
                        {h}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="p-3 font-semibold text-slate-800">
                    {selectedGrModal.goodsDesc}
                  </td>
                  <td className="p-3 text-slate-600">{selectedGrModal.packages}</td>
                  <td className="p-3 font-semibold text-slate-600">{selectedGrModal.weight}</td>
                  <td className="p-3 text-slate-600">{selectedGrModal.rate}</td>
                  <td className="p-3 font-bold text-emerald-700">
                    {selectedGrModal.freightAmount}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3 print:hidden">
            <span className="text-xs text-slate-500">
              Generated under GST Rule 138A · e-LR valid for transit inspection
            </span>
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => setSelectedGrModal(null)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-sm font-bold cursor-pointer hover:bg-slate-200 transition-colors"
              >
                Close
              </button>
              <button
                onClick={() => window.print()}
                className="px-4 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-bold shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer flex items-center gap-1.5"
              >
                <Printer className="w-4 h-4" /> Print LR
              </button>
            </div>
          </div>
        </div>
      </div>
    )}

    {newGrModalOpen && (
      <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
        <div
          style={{ background: T.card, border: `1px solid ${T.border}` }}
          className="rounded-2xl shadow-2xl w-full max-w-lg p-6 relative animate-fadeIn"
        >
          <button
            onClick={() => setNewGrModalOpen(false)}
            style={{ color: T.textSec }}
            className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <h3 style={{ color: T.text }} className="text-lg font-bold mb-1 font-['Outfit']">
            Create Goods Receipt (e-LR)
          </h3>
          <p style={{ color: T.textSec }} className="text-sm mb-4">
            Generate an official electronic consignment note for a freight dispatch.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const form = e.target;
              const newId = `GR-2026-${8804 + goodsReceipts.length}`;
              setGoodsReceipts([
                {
                  id: newId,
                  date: 'Just now',
                  consignor: form.consignor.value,
                  consignorAddress: `${form.consignor.value} Depot`,
                  consignorGst: '27AAACG9921K1ZZ',
                  consignee: form.consignee.value,
                  consigneeAddress: `${form.consignee.value} Warehouse`,
                  consigneeGst: '27AAACB4412L1ZY',
                  truckNo: form.truckNo.value,
                  truckType: 'Commercial Freight Vehicle',
                  driverName: 'Rohit Patil',
                  driverPhone: '9876543210',
                  driverLicense: 'MH-12-2015-004589',
                  goodsDesc: form.goodsDesc.value,
                  packages: '45 Cartons',
                  weight: `${form.weight.value} Tonnes`,
                  rate: '₹2,200 / Ton',
                  freightAmount: form.freight.value,
                  paymentStatus: 'Paid (Online)',
                  status: 'Generated',
                  statusColor: 'bg-amber-100 text-amber-800 border-amber-200',
                  ewayBill: `EWB-${Math.floor(100000000000 + Math.random() * 900000000000)}`,
                  source: 'Pune',
                  destination: 'Mumbai',
                },
                ...goodsReceipts,
              ]);
              onToast(`Goods Receipt ${newId} issued successfully!`);
              setNewGrModalOpen(false);
            }}
            className="space-y-3.5 text-sm"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                ['consignor', 'Consignor (Sender)', 'e.g. Tata Motors Hub'],
                ['consignee', 'Consignee (Receiver)', 'e.g. Godrej Logistics'],
              ].map(([name, label, ph]) => (
                <div key={name}>
                  <label style={{ color: T.text }} className="block font-bold mb-1.5">
                    {label}
                  </label>
                  <input
                    name={name}
                    type="text"
                    required
                    placeholder={ph}
                    style={{ background: T.bg, border: `1px solid ${T.border}`, color: T.text }}
                    className="w-full px-3.5 py-2.5 rounded-xl outline-none focus:border-blue-500 placeholder-slate-400"
                  />
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                ['truckNo', 'Assigned Vehicle', 'e.g. MH12AB1234'],
                ['weight', 'Total Weight (Tons)', 'e.g. 12'],
              ].map(([name, label, ph]) => (
                <div key={name}>
                  <label style={{ color: T.text }} className="block font-bold mb-1.5">
                    {label}
                  </label>
                  <input
                    name={name}
                    type="text"
                    required
                    placeholder={ph}
                    style={{ background: T.bg, border: `1px solid ${T.border}`, color: T.text }}
                    className="w-full px-3.5 py-2.5 rounded-xl outline-none focus:border-blue-500 placeholder-slate-400"
                  />
                </div>
              ))}
            </div>
            {[
              ['goodsDesc', 'Cargo / Goods Description', 'text', 'e.g. Auto Spare Parts & Assemblies'],
              ['freight', 'Freight Amount', 'text', 'e.g. ₹28,000'],
            ].map(([name, label, type, ph]) => (
              <div key={name}>
                <label style={{ color: T.text }} className="block font-bold mb-1.5">
                  {label}
                </label>
                <input
                  name={name}
                  type={type}
                  required
                  placeholder={ph}
                  style={{ background: T.bg, border: `1px solid ${T.border}`, color: T.text }}
                  className="w-full px-3.5 py-2.5 rounded-xl outline-none focus:border-blue-500 placeholder-slate-400"
                />
              </div>
            ))}
            <div className="pt-3 flex justify-end gap-2.5" style={{ borderTop: `1px solid ${T.border}` }}>
              <button
                type="button"
                onClick={() => setNewGrModalOpen(false)}
                style={{ background: T.bg, color: T.text, border: `1px solid ${T.border}` }}
                className="px-4 py-2.5 rounded-xl font-bold cursor-pointer hover:bg-slate-200 transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-bold cursor-pointer shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
              >
                Issue GR
              </button>
            </div>
          </form>
        </div>
      </div>
    )}
  </>
);

export default GoodsReceiptModals;
