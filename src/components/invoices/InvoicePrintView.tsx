import React, { useState } from 'react';
import {
  X,
  Printer,
  MessageSquare,
  CreditCard,
  Building,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Download,
  Share2,
  FileText,
  Sparkles,
} from 'lucide-react';
import { useCRM } from '../../context/CRMContext';
import { Invoice } from '../../types/crm';
import { InvoiceStatusBadge } from '../common/Badge';
import { formatCurrency, formatDate, getDaysDifference } from '../../utils/formatters';
import { downloadInvoicePdf, downloadInvoiceLocalHtml } from '../../utils/pdfExport';

interface InvoicePrintViewProps {
  invoice: Invoice;
  isOpen: boolean;
  onClose: () => void;
  onOpenReminder: (invoice: Invoice) => void;
  onOpenRecordPayment: (invoice: Invoice) => void;
  onOpenShareModal?: (invoice: Invoice) => void;
}

export const InvoicePrintView: React.FC<InvoicePrintViewProps> = ({
  invoice,
  isOpen,
  onClose,
  onOpenReminder,
  onOpenRecordPayment,
  onOpenShareModal,
}) => {
  const { currentTenant, currentUser, permissions } = useCRM();
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  if (!isOpen) return null;

  const daysDiff = getDaysDifference(invoice.dueDate);
  const isOverdue = invoice.status === 'overdue' || (invoice.status === 'pending' && daysDiff < 0);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = () => {
    downloadInvoicePdf(invoice, currentTenant, currentUser);
    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  const handleDownloadHtml = () => {
    downloadInvoiceLocalHtml(invoice, currentTenant, currentUser);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/70 backdrop-blur-xs overflow-y-auto print:p-0 print:bg-white animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl border border-zinc-300 w-full max-w-4xl max-h-[96vh] flex flex-col overflow-hidden print:border-none print:shadow-none print:max-w-none print:max-h-none">
        {/* Top Control Bar (Hidden on print) */}
        <div className="px-6 py-3 border-b border-zinc-200 flex flex-wrap items-center justify-between gap-3 bg-zinc-900 text-white print:hidden">
          <div className="flex items-center gap-2.5">
            <span className="font-bold text-sm">Tax Invoice: #{invoice.invoiceNumber}</span>
            <InvoiceStatusBadge status={invoice.status} />
            {downloadSuccess && (
              <span className="text-[11px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full flex items-center gap-1 font-semibold animate-pulse">
                <CheckCircle2 className="w-3 h-3" /> PDF Downloaded Locally!
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {onOpenShareModal && (
              <button
                type="button"
                onClick={() => onOpenShareModal(invoice)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-colors shadow-xs"
              >
                <Share2 className="w-3.5 h-3.5" />
                Share & WhatsApp
              </button>
            )}

            {invoice.status !== 'paid' && (
              <button
                type="button"
                onClick={() => onOpenReminder(invoice)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold transition-colors"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                Reminder
              </button>
            )}

            {permissions.canRecordPayments && invoice.status !== 'paid' && (
              <button
                type="button"
                onClick={() => onOpenRecordPayment(invoice)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-colors"
              >
                <CreditCard className="w-3.5 h-3.5" />
                Record Payment
              </button>
            )}

            <button
              type="button"
              onClick={handleDownloadPdf}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-colors shadow-xs"
            >
              <Download className="w-3.5 h-3.5" />
              Download PDF
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-lg text-xs font-bold transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              Print
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-zinc-400 hover:text-white rounded-lg transition-colors ml-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div className="flex-1 overflow-y-auto p-8 sm:p-12 text-zinc-900 bg-white print:p-0 relative">
          {/* Watermark for Paid / Overdue */}
          {invoice.status === 'paid' && (
            <div className="absolute top-36 right-12 border-4 border-emerald-600/30 text-emerald-600/40 font-black text-4xl px-6 py-2 rounded-xl rotate-[-12deg] pointer-events-none select-none tracking-widest uppercase">
              PAID IN FULL
            </div>
          )}
          {isOverdue && invoice.status !== 'paid' && (
            <div className="absolute top-36 right-12 border-4 border-rose-600/30 text-rose-600/40 font-black text-4xl px-6 py-2 rounded-xl rotate-[-12deg] pointer-events-none select-none tracking-widest uppercase">
              OVERDUE PAYMENT
            </div>
          )}

          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start gap-6 border-b-2 border-zinc-900 pb-8">
            <div className="flex items-start gap-3.5">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center font-black text-xl text-white shadow-xs"
                style={{ backgroundColor: currentTenant.themeColor || '#4f46e5' }}
              >
                {currentTenant.logoInitials}
              </div>
              <div>
                <h1 className="text-xl font-black tracking-tight text-zinc-900">
                  {currentTenant.name}
                </h1>
                <p className="text-xs text-zinc-500 font-medium">{currentTenant.industry}</p>
                <p className="text-xs text-zinc-600 mt-1">
                  {currentTenant.address}, {currentTenant.city}, {currentTenant.country}
                </p>
                <p className="text-xs text-zinc-600">
                  Tax Registration: <strong className="text-zinc-800">{currentTenant.taxRegistrationNumber}</strong>
                </p>
              </div>
            </div>

            <div className="sm:text-right">
              <div className="text-2xl font-black tracking-tight text-zinc-900 uppercase">
                TAX INVOICE
              </div>
              <div className="text-sm font-bold text-indigo-700 mt-0.5">
                #{invoice.invoiceNumber}
              </div>
              <div className="text-xs text-zinc-600 mt-2 space-y-0.5">
                <div>
                  Invoice Date: <strong>{formatDate(invoice.issueDate)}</strong>
                </div>
                <div>
                  Payment Due Date: <strong className="text-rose-700">{formatDate(invoice.dueDate)}</strong>
                </div>
              </div>
            </div>
          </div>

          {/* Bill To Info */}
          <div className="grid grid-cols-2 gap-8 my-8 text-xs">
            <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-200">
              <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                Billed To Client:
              </div>
              <div className="text-sm font-bold text-zinc-900">{invoice.clientName}</div>
              <div className="font-semibold text-zinc-800 text-xs mt-0.5">
                {invoice.clientCompany}
              </div>
              <div className="text-zinc-600 mt-1">{invoice.clientAddress || 'Address on file'}</div>
              <div className="text-zinc-600 mt-0.5">WhatsApp / Phone: {invoice.clientPhone}</div>
              {invoice.clientEmail && (
                <div className="text-zinc-600">Email: {invoice.clientEmail}</div>
              )}
            </div>

            <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-200">
              <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                Issued By:
              </div>
              <div className="text-sm font-bold text-zinc-900">{currentTenant.name}</div>
              <div className="text-zinc-600 text-xs">{currentTenant.email}</div>
              <div className="text-zinc-600 mt-1">{currentTenant.phone}</div>
              <div className="text-zinc-600 mt-1">
                Account Officer: <strong>{currentUser.name}</strong>
              </div>
            </div>
          </div>

          {/* Line Items */}
          <table className="w-full text-left text-xs mb-8">
            <thead className="bg-zinc-900 text-white font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-3 rounded-l-lg">Item Description / Milestone</th>
                <th className="p-3 text-center">Qty</th>
                <th className="p-3 text-right">Rate</th>
                <th className="p-3 text-center">Disc %</th>
                <th className="p-3 text-right rounded-r-lg">Total Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200">
              {invoice.items.map((item, idx) => (
                <tr key={item.id || idx}>
                  <td className="p-3.5 font-medium text-zinc-900">{item.description}</td>
                  <td className="p-3.5 text-center text-zinc-600">{item.quantity}</td>
                  <td className="p-3.5 text-right font-medium text-zinc-700">
                    {invoice.currencySymbol}{item.unitPrice.toLocaleString()}
                  </td>
                  <td className="p-3.5 text-center text-zinc-600">
                    {item.discountPercent > 0 ? `${item.discountPercent}%` : '—'}
                  </td>
                  <td className="p-3.5 text-right font-bold text-zinc-900">
                    {invoice.currencySymbol}{item.total.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Settlement Details & Price Calculations */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 border-t border-zinc-200 pt-6 text-xs">
            <div className="space-y-4">
              <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-200">
                <div className="font-bold text-zinc-900 mb-1 flex items-center gap-1.5">
                  <Building className="w-3.5 h-3.5 text-indigo-600" /> Bank Wire Settlement Details
                </div>
                <div className="text-zinc-600 space-y-0.5 text-[11px]">
                  <div>Account Name: <strong>{currentTenant.bankDetails.accountName}</strong></div>
                  <div>Bank: <strong>{currentTenant.bankDetails.bankName}</strong></div>
                  <div>Account Number: <strong>{currentTenant.bankDetails.accountNumber}</strong></div>
                  <div>IFSC / Swift / Routing: <strong>{currentTenant.bankDetails.routingOrIfsc}</strong></div>
                  {currentTenant.bankDetails.upiId && (
                    <div>UPI Identifier: <strong>{currentTenant.bankDetails.upiId}</strong></div>
                  )}
                </div>
              </div>

              {/* Payment History Log */}
              {((invoice.paymentHistory || invoice.paymentRecords || []).length > 0) && (
                <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-950">
                  <div className="font-bold text-xs mb-1 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Recorded Payment Receipts
                  </div>
                  <div className="space-y-1 text-[11px]">
                    {(invoice.paymentHistory || invoice.paymentRecords || []).map((pm) => (
                      <div key={pm.id} className="flex justify-between border-b border-emerald-200/60 pb-1">
                        <span>{formatDate(pm.paymentDate)} via {pm.paymentMethod || pm.method || 'Transfer'}</span>
                        <span className="font-bold">
                          +{invoice.currencySymbol}{pm.amount.toLocaleString()} ({pm.transactionReference || pm.transactionRef || 'Receipt'})
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Calculations Box */}
            <div className="space-y-2 p-4 bg-zinc-100/70 rounded-xl border border-zinc-200 h-fit">
              <div className="flex justify-between text-zinc-600">
                <span>Subtotal:</span>
                <span>{invoice.currencySymbol}{invoice.subtotal.toLocaleString()}</span>
              </div>
              {invoice.discountTotal > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount:</span>
                  <span>-{invoice.currencySymbol}{invoice.discountTotal.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between text-zinc-600">
                <span>Tax ({currentTenant.defaultTaxRate}%):</span>
                <span>+{invoice.currencySymbol}{invoice.taxTotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between font-bold pt-2 border-t border-zinc-300 text-zinc-900">
                <span>Total Invoice Value:</span>
                <span>{invoice.currencySymbol}{invoice.grandTotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>Total Amount Paid:</span>
                <span>-{invoice.currencySymbol}{invoice.amountPaid.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-base font-black pt-2 border-t-2 border-zinc-900 text-rose-700">
                <span>Net Outstanding Due:</span>
                <span>{invoice.currencySymbol}{invoice.amountDue.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
