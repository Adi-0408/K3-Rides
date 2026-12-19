import React from 'react';
import { jsPDF } from 'jspdf';
import { X, Download, Printer, CheckCircle, Building2, Calendar, FileText } from 'lucide-react';

const InvoiceModal = ({ invoiceData, onClose }) => {
  if (!invoiceData) return null;

  const { invoiceNumber, invoiceDate, booking, payment, company } = invoiceData;

  const handleDownloadPDF = () => {
    const doc = new jsPDF();

    // Primary Header Background
    doc.setFillColor(207, 232, 255); // #CFE8FF
    doc.rect(0, 0, 210, 42, 'F');

    // Title & Logo Text
    doc.setTextColor(13, 30, 56); // #0D1E38
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text('K3 TRANSPORT', 14, 20);

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(245, 166, 35); // Orange
    doc.text('BOOK TRUCKS • FIND LOADS (K3TRANSPORT.COM)', 14, 27);

    // Right Header details
    doc.setTextColor(13, 30, 56);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('TAX INVOICE', 196, 18, { align: 'right' });
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text(`Invoice No: ${invoiceNumber}`, 196, 25, { align: 'right' });
    doc.text(`Date: ${new Date(invoiceDate).toLocaleDateString('en-IN')}`, 196, 31, { align: 'right' });

    // Company & Billed To Section
    doc.setTextColor(24, 38, 61);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('ISSUED BY:', 14, 52);

    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(70, 80, 95);
    doc.text(company.name, 14, 58);
    doc.text(company.address, 14, 63);
    doc.text(`GSTIN: ${company.gstin} | PAN: ${company.pan}`, 14, 68);
    doc.text(`Support: ${company.phone} | ${company.email}`, 14, 73);

    // Customer
    doc.setTextColor(24, 38, 61);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('BILLED TO (CUSTOMER):', 120, 52);

    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(70, 80, 95);
    doc.text(`Name: ${booking.customerName}`, 120, 58);
    doc.text(`Mobile: ${booking.mobileNumber}`, 120, 63);
    doc.text(`Pickup: ${booking.pickupAddress}`, 120, 68);
    doc.text(`Delivery: ${booking.deliveryAddress}`, 120, 73);

    // Divider Line
    doc.setDrawColor(220, 225, 235);
    doc.line(14, 80, 196, 80);

    // Shipment Particulars Table Header
    doc.setFillColor(244, 247, 251);
    doc.rect(14, 85, 182, 8, 'F');
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(20, 43, 79);
    doc.text('DESCRIPTION & CONSIGNMENT DETAILS', 18, 90);
    doc.text('QTY / SPECS', 115, 90);
    doc.text('AMOUNT (INR)', 190, 90, { align: 'right' });

    // Table Row 1: Freight
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(30, 41, 59);
    doc.text(`Transport Freight: ${booking.truckType} (${booking.truckName})`, 18, 102);
    doc.text(`Reg: ${booking.truckRegNo} | Goods: ${booking.goodsType}`, 18, 107);
    doc.text(`${booking.estimatedDistanceKm} km / ${booking.totalWeight} kg`, 115, 104);
    doc.text(`INR ${booking.baseFare.toLocaleString('en-IN')}`, 190, 104, { align: 'right' });

    // Table Row 2: Handling
    doc.text('Standard Loading & Securing Charges', 18, 118);
    doc.text('Standard 5%', 115, 118);
    doc.text(`INR ${booking.handlingCharges.toLocaleString('en-IN')}`, 190, 118, { align: 'right' });

    // Table Row 3: GST
    doc.text('Goods & Services Tax (GST 5% on Freight)', 18, 128);
    doc.text('CGST (2.5%) + SGST (2.5%)', 115, 128);
    doc.text(`INR ${booking.gstTax.toLocaleString('en-IN')}`, 190, 128, { align: 'right' });

    // Divider
    doc.line(14, 136, 196, 136);

    // Total Row
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(20, 43, 79);
    doc.text('TOTAL PAYABLE AMOUNT:', 115, 144);
    doc.setTextColor(242, 140, 40);
    doc.text(`INR ${booking.totalPrice.toLocaleString('en-IN')}`, 190, 144, { align: 'right' });

    // Payment Status Box
    doc.setFillColor(240, 253, 244);
    doc.roundedRect(14, 155, 182, 22, 2, 2, 'F');
    doc.setTextColor(22, 101, 52);
    doc.setFontSize(9);
    doc.text(`PAYMENT STATUS: ${booking.paymentStatus.toUpperCase()}`, 18, 163);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    const txn = payment ? payment.transactionId : (booking.paymentDetails?.transactionId || 'N/A');
    const method = payment ? payment.paymentMethod : (booking.paymentDetails?.method || 'Online');
    doc.text(`Transaction Reference: ${txn} | Mode: ${method}`, 18, 170);

    // Terms & Declaration
    doc.setTextColor(120, 130, 145);
    doc.setFontSize(7);
    doc.text('Terms & Conditions:', 14, 190);
    doc.text('1. This is a computer generated invoice and does not require physical signature.', 14, 195);
    doc.text('2. All transit operations covered under National Carrier Act and Standard Logistics Terms.', 14, 200);
    doc.text('3. For transit claims, please contact adarsh2002@gmail.com (+91 9570071001) within 48 hours.', 14, 205);

    // Save
    doc.save(`Invoice_${invoiceNumber}.pdf`);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto animate-in fade-in duration-150"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-softBlue"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="bg-[#CFE8FF] text-[#0D1E38] border-b border-[#B8DCFF] p-6 rounded-t-3xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center text-white shadow-sm">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold font-['Outfit'] text-[#0D1E38]">Official Tax Invoice</h3>
              <p className="text-xs text-slate-600">{invoiceNumber}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-[#0D1E38] hover:bg-white/50 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Invoice Body */}
        <div className="p-6 sm:p-8 space-y-6">
          {/* Company & Customer Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-lightBlue/30 p-5 rounded-2xl border border-softBlue">
            <div>
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Service Provider</p>
              <h4 className="text-sm font-bold text-primary mt-1">{company.name}</h4>
              <p className="text-xs text-slate-600 mt-1">{company.address}</p>
              <p className="text-xs text-slate-600 font-semibold mt-1">GSTIN: {company.gstin}</p>
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Customer / Consignee</p>
              <h4 className="text-sm font-bold text-darkNavy mt-1">{booking.customerName}</h4>
              <p className="text-xs text-slate-600 mt-1">Mobile: {booking.mobileNumber}</p>
              <p className="text-xs text-slate-600 mt-1">Pickup: {booking.pickupLocation}</p>
              <p className="text-xs text-slate-600 mt-1">Delivery: {booking.deliveryLocation}</p>
            </div>
          </div>

          {/* Shipment Breakdown Table */}
          <div className="border border-softBlue rounded-2xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-lightBlue text-darkNavy uppercase text-[10px] font-bold tracking-wider">
                <tr>
                  <th className="py-3 px-4">Item & Description</th>
                  <th className="py-3 px-4">Distance / Weight</th>
                  <th className="py-3 px-4 text-right">Fare</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-softBlue/60">
                <tr>
                  <td className="py-3.5 px-4 font-semibold text-darkNavy">
                    {booking.truckType} – {booking.truckName}
                    <span className="block text-[11px] text-slate-500 font-normal">
                      Registration: {booking.truckRegNo} | Goods: {booking.goodsType}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-600">
                    {booking.estimatedDistanceKm} KM / {booking.totalWeight} KG
                  </td>
                  <td className="py-3.5 px-4 text-right font-bold text-darkNavy">
                    ₹{booking.baseFare?.toLocaleString('en-IN')}
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 text-slate-600">Loading, Cargo Handling & Securing</td>
                  <td className="py-3 px-4 text-slate-500">Standard 5%</td>
                  <td className="py-3 px-4 text-right font-semibold text-darkNavy">
                    ₹{booking.handlingCharges?.toLocaleString('en-IN')}
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 text-slate-600">Goods & Service Tax (GST @ 5%)</td>
                  <td className="py-3 px-4 text-slate-500">CGST + SGST</td>
                  <td className="py-3 px-4 text-right font-semibold text-darkNavy">
                    ₹{booking.gstTax?.toLocaleString('en-IN')}
                  </td>
                </tr>
              </tbody>
              <tfoot className="bg-lightBlue/40 font-bold border-t border-softBlue">
                <tr>
                  <td colSpan="2" className="py-4 px-4 text-sm text-primary">
                    Total Amount
                  </td>
                  <td className="py-4 px-4 text-right text-base text-secondary">
                    ₹{booking.totalPrice?.toLocaleString('en-IN')}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Payment Status Ribbon */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-lightOrange border border-secondary/35">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-secondary" />
              <div>
                <p className="text-xs font-bold text-[#0B2545]">Payment Status: {booking.paymentStatus}</p>
                <p className="text-[11px] text-slate-600">
                  Transaction: {payment ? payment.transactionId : (booking.paymentDetails?.transactionId || 'N/A')}
                </p>
              </div>
            </div>
            <span className="text-xs font-bold px-3 py-1 bg-white text-secondary rounded-lg shadow-sm border border-secondary/30">
              Verified
            </span>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-6 bg-lightBlue/20 rounded-b-3xl border-t border-softBlue flex flex-col sm:flex-row items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-softBlue text-xs font-bold text-slate-700 hover:bg-lightBlue/50 transition-colors"
          >
            Close
          </button>
          <button
            onClick={handleDownloadPDF}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-secondary hover:bg-secondary-hover text-white text-xs font-bold px-6 py-2.5 rounded-xl shadow shadow-secondary/20 transition-all"
          >
            <Download className="w-4 h-4 text-white" />
            <span>Download Invoice PDF</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default InvoiceModal;
