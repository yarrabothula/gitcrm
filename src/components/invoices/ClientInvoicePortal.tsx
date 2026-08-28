import React, { useState, useEffect } from 'react';
import {
  FileText,
  Printer,
  Download,
  Building,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ArrowLeft,
  DollarSign,
  CreditCard,
  Send,
  MessageSquare,
  Copy,
  Check,
} from 'lucide-react';
import { useCRM } from '../../context/CRMContext';
import { Invoice } from '../../types/crm';
import { formatDate, formatCurrency, getDaysDifference } from '../../utils/formatters';
import { downloadInvoicePdf, downloadInvoiceLocalHtml } from '../../utils/pdfExport';

interface ClientInvoicePortalProps {
  invoiceIdOrNumber: string;
  onClose?: () => void;
  onBackToCRM?: () => void;
}

export const ClientInvoicePortal: React.FC<ClientInvoicePortalProps> = ({
  invoiceIdOrNumber,
  onClose,
  onBackToCRM,
}) => {
  const { invoices, allTenants, currentUser } = useCRM();

  const [copiedAccount, setCopiedAccount] = useState(false);
  const [paymentRefNote, setPaymentRefNote] = useState('');
  const [refSubmitted, setRefSubmitted] = useState(false);

  const handleExit = () => {
    if (onBackToCRM) onBackToCRM();
    else if (onClose) onClose();
    window.location.hash = '';
  };

  // Find invoice by ID or Number
  const invoice = invoices.find(
    (inv) =>
      inv.id === invoiceIdOrNumber ||
      inv.invoiceNumber === invoiceIdOrNumber ||
      invoiceIdOrNumber.includes(inv.id) ||
      (inv.invoiceNumber && invoiceIdOrNumber.includes(inv.invoiceNumber))
  );

  const tenant = allTenants.find((t) => t.id === invoice?.tenantId) || allTenants[0];

  if (!invoice) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-xs">
        <div className="bg-white rounded-2xl p-8 max-w-md w-full text-center shadow-2xl">
          <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-slate-900">Invoice Not Found</h2>
          <p className="text-xs text-slate-500 mt-1">
            The invoice link you followed may be invalid or expired.
          </p>
          <button
            type="button"
            onClick={handleExit}
            className="mt-6 px-4 py-2 bg-slate-800 text-white rounded-lg text-xs font-semibold hover:bg-slate-700 transition-colors"
          >
            Return to App
          </button>
        </div>
      </div>
    );
  }

  const daysDiff = getDaysDifference(invoice.dueDate);
  const isOverdue = invoice.status === 'overdue' || (invoice.status === 'pending' && daysDiff < 0);

  const handleCopyBank = () => {
    navigator.clipboard.writeText(
      `Bank: ${tenant.bankDetails.bankName}\nAccount: ${tenant.bankDetails.accountNumber}\nIFSC/Routing: ${tenant.bankDetails.routingOrIfsc}\nAccount Name: ${tenant.bankDetails.accountName}`
    );
    setCopiedAccount(true);
    setTimeout(() => setCopiedAccount(false), 2500);
  };

  const handleDownloadPdf = () => {
    downloadInvoicePdf(invoice, tenant, currentUser);
  };

  const handleDownloadHtml = () => {
    downloadInvoiceLocalHtml(invoice, tenant, currentUser);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-900/90 backdrop-blur-xs overflow-y-auto print:bg-white print:p-0">
      {/* Top Client Portal Navigation Bar */}
      <header className="sticky top-0 z-30 bg-slate-900 border-b border-slate-800 px-4 sm:px-8 py-3 text-white flex items-center justify-between shadow-md print:hidden">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleExit}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to CRM
          </button>

          <div className="flex items-center gap-2">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs text-white"
              style={{ backgroundColor: tenant.themeColor || '#2563eb' }}
            >
              {tenant.logoInitials}
            </div>
            <div>
              <div className="text-xs font-bold text-white flex items-center gap-1.5">
                {tenant.name}
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-medium flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" /> Official Invoice Portal
                </span>
              </div>
              <div className="text-[10px] text-slate-400">
                Invoice #{invoice.invoiceNumber} • Billed to {invoice.clientCompany}
              </div>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold shadow-sm transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Local PDF</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Print</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <div className="flex-1 max-w-5xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Invoice Document Sheet */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden flex flex-col print:border-none print:shadow-none print:max-w-none">
          {/* Status Banners */}
          {invoice.status === 'paid' && (
            <div className="bg-emerald-50 border-b border-emerald-200 px-6 py-3 flex items-center gap-2 text-emerald-800 text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              This invoice is marked as PAID IN FULL. Thank you for your business!
            </div>
          )}

          {isOverdue && invoice.status !== 'paid' && (
            <div className="bg-rose-50 border-b border-rose-200 px-6 py-3 flex items-center gap-2 text-rose-800 text-xs font-semibold">
              <AlertTriangle className="w-4 h-4 text-rose-600" />
              This invoice is currently overdue ({Math.abs(daysDiff)} days). Please settle the outstanding balance promptly.
            </div>
          )}

          <div className="p-8 sm:p-12 space-y-8 flex-1">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start gap-6 border-b-2 border-slate-900 pb-8">
              <div className="flex items-start gap-3.5">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center font-black text-xl text-white shadow-sm shrink-0"
                  style={{ backgroundColor: tenant.themeColor || '#2563eb' }}
                >
                  {tenant.logoInitials}
                </div>
                <div>
                  <h1 className="text-xl font-black tracking-tight text-slate-900">
                    {tenant.name}
                  </h1>
                  <p className="text-xs text-slate-500 font-medium">{tenant.industry}</p>
                  <p className="text-xs text-slate-600 mt-1">
                    {tenant.address}, {tenant.city}, {tenant.country}
                  </p>
                  <p className="text-xs text-slate-600">
                    Tax Registration: <strong className="text-slate-800">{tenant.taxRegistrationNumber}</strong>
                  </p>
                </div>
              </div>

              <div className="sm:text-right">
                <div className="text-2xl font-black tracking-tight text-slate-900 uppercase">
                  TAX INVOICE
                </div>
                <div className="text-sm font-bold text-blue-600 mt-0.5">
                  #{invoice.invoiceNumber}
                </div>
                <div className="text-xs text-slate-600 mt-2 space-y-0.5">
                  <div>Date: <strong>{formatDate(invoice.issueDate)}</strong></div>
                  <div>
                    Due Date:{' '}
                    <strong className={isOverdue ? 'text-rose-600' : 'text-slate-800'}>
                      {formatDate(invoice.dueDate)}
                    </strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Bill To Info */}
            <div className="grid grid-cols-2 gap-6 text-xs">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Billed To Client:
                </div>
                <div className="text-sm font-bold text-slate-900">{invoice.clientName}</div>
                <div className="font-semibold text-slate-700">{invoice.clientCompany}</div>
                <div className="text-slate-500 mt-1">{invoice.clientAddress || 'Address on record'}</div>
                <div className="text-slate-500 mt-0.5">Phone: {invoice.clientPhone}</div>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Issued By:
                </div>
                <div className="text-sm font-bold text-slate-900">{tenant.name}</div>
                <div className="text-slate-500">{tenant.email}</div>
                <div className="text-slate-500 mt-1">{tenant.phone}</div>
              </div>
            </div>

            {/* Line Items Table */}
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900 text-white font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="p-3 rounded-l-lg">Item Description / Milestone</th>
                  <th className="p-3 text-center">Qty</th>
                  <th className="p-3 text-right">Unit Price</th>
                  <th className="p-3 text-center">Disc %</th>
                  <th className="p-3 text-right rounded-r-lg">Total Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoice.items.map((item, idx) => (
                  <tr key={item.id || idx}>
                    <td className="p-3.5 font-medium text-slate-900">{item.description}</td>
                    <td className="p-3.5 text-center text-slate-600">{item.quantity}</td>
                    <td className="p-3.5 text-right text-slate-700">
                      {invoice.currencySymbol}{item.unitPrice.toLocaleString()}
                    </td>
                    <td className="p-3.5 text-center text-slate-600">
                      {item.discountPercent > 0 ? `${item.discountPercent}%` : '—'}
                    </td>
                    <td className="p-3.5 text-right font-bold text-slate-900">
                      {invoice.currencySymbol}{item.total.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Totals Summary */}
            <div className="flex justify-end pt-4 border-t border-slate-200">
              <div className="w-72 space-y-2 p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal:</span>
                  <span>{invoice.currencySymbol}{invoice.subtotal.toLocaleString()}</span>
                </div>
                {invoice.discountTotal > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Discount:</span>
                    <span>-{invoice.currencySymbol}{invoice.discountTotal.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <span>Tax ({tenant.defaultTaxRate}%):</span>
                  <span>+{invoice.currencySymbol}{invoice.taxTotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between font-bold pt-2 border-t border-slate-300 text-slate-900">
                  <span>Grand Total:</span>
                  <span>{invoice.currencySymbol}{invoice.grandTotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-emerald-600 font-semibold">
                  <span>Amount Paid:</span>
                  <span>-{invoice.currencySymbol}{invoice.amountPaid.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm font-black pt-2 border-t-2 border-slate-900 text-rose-600">
                  <span>Amount Due:</span>
                  <span>{invoice.currencySymbol}{invoice.amountDue.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right 1 Col: Settlement Details & Download Hub */}
        <div className="space-y-6 print:hidden">
          {/* Quick Download Card */}
          <div className="p-5 bg-white rounded-2xl shadow-lg border border-slate-200 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
              <Download className="w-4 h-4 text-blue-600" />
              Download & Offline Options
            </h3>
            <p className="text-[11px] text-slate-500">
              Save a local copy of this invoice directly to your device.
            </p>

            <button
              type="button"
              onClick={handleDownloadPdf}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold shadow-xs transition-colors"
            >
              <Download className="w-4 h-4" />
              Download Local PDF (.pdf)
            </button>

            <button
              type="button"
              onClick={handleDownloadHtml}
              className="w-full flex items-center justify-center gap-2 py-2 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold transition-colors"
            >
              <FileText className="w-4 h-4 text-slate-600" />
              Download Offline Document (.html)
            </button>
          </div>

          {/* Bank Transfer Wire Details */}
          <div className="p-5 bg-white rounded-2xl shadow-lg border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                <Building className="w-4 h-4 text-indigo-600" />
                Bank Wire Settlement
              </h3>
              <button
                type="button"
                onClick={handleCopyBank}
                className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                {copiedAccount ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                {copiedAccount ? 'Copied Details' : 'Copy'}
              </button>
            </div>

            <div className="space-y-2 text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <div>
                <span className="text-slate-400 block text-[10px]">Beneficiary Name</span>
                <strong className="text-slate-800">{tenant.bankDetails.accountName}</strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Bank Name</span>
                <strong className="text-slate-800">{tenant.bankDetails.bankName}</strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Account Number</span>
                <strong className="text-slate-900 font-mono text-sm">{tenant.bankDetails.accountNumber}</strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">IFSC / Routing / Swift</span>
                <strong className="text-slate-800 font-mono">{tenant.bankDetails.routingOrIfsc}</strong>
              </div>
              {tenant.bankDetails.upiId && (
                <div>
                  <span className="text-slate-400 block text-[10px]">UPI VPA</span>
                  <strong className="text-emerald-700 font-mono">{tenant.bankDetails.upiId}</strong>
                </div>
              )}
            </div>

            {/* Notify Rep of Payment */}
            <div className="pt-2 border-t border-slate-100">
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Already paid? Submit UTR / Reference No.
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. UTR-9820198 or Bank Ref"
                  value={paymentRefNote}
                  onChange={(e) => setPaymentRefNote(e.target.value)}
                  className="flex-1 px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (paymentRefNote.trim()) {
                      setRefSubmitted(true);
                      setPaymentRefNote('');
                    }
                  }}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
              {refSubmitted && (
                <p className="text-[10px] text-emerald-600 font-medium mt-1 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Reference submitted to accounts desk!
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
