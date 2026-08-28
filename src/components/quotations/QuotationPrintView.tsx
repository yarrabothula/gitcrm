import React, { useState } from 'react';
import {
  X,
  Printer,
  MessageSquare,
  Receipt,
  Download,
  Building,
  CheckCircle,
  Clock,
  Send,
  ExternalLink,
  Share2,
  Phone,
  Flame,
} from 'lucide-react';
import { useCRM } from '../../context/CRMContext';
import { Quotation } from '../../types/crm';
import { QuoteStatusBadge } from '../common/Badge';
import { formatCurrency, formatDate, buildWhatsAppUrl } from '../../utils/formatters';
import { ShareQuotationModal } from './ShareQuotationModal';

interface QuotationPrintViewProps {
  quotation: Quotation;
  isOpen: boolean;
  onClose: () => void;
  onConvertToInvoice: (quoteId: string) => void;
  onOpenClientPortal?: (tokenOrId: string) => void;
}

export const QuotationPrintView: React.FC<QuotationPrintViewProps> = ({
  quotation,
  isOpen,
  onClose,
  onConvertToInvoice,
  onOpenClientPortal,
}) => {
  const { currentTenant, currentUser, permissions, openPhoneCall } = useCRM();
  const [showShareModal, setShowShareModal] = useState(false);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const handlePhoneCall = () => {
    openPhoneCall({
      name: quotation.clientName,
      phone: quotation.clientPhone,
      company: quotation.clientCompany,
      quotationNumber: quotation.quotationNumber,
      quotationId: quotation.id,
      leadId: quotation.leadId,
      dealValue: quotation.grandTotal,
      currencySymbol: quotation.currencySymbol,
      contextNote: `Quotation #${quotation.quotationNumber} (${quotation.viewTracking?.viewCount || 0} client views)`,
    });
  };

  const tracking = quotation.viewTracking || { viewCount: 0, clientNotes: [] };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/70 backdrop-blur-xs overflow-y-auto print:p-0 print:bg-white animate-in fade-in duration-150 font-sans">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[96vh] flex flex-col overflow-hidden print:border-none print:shadow-none print:max-w-none print:max-h-none">
        {/* Modal Top Bar (Hidden on print) */}
        <div className="px-6 py-3.5 border-b border-slate-800 flex items-center justify-between bg-slate-900 text-white print:hidden">
          <div className="flex items-center gap-3">
            <span className="font-bold text-sm">Proposal #{quotation.quotationNumber}</span>
            <QuoteStatusBadge status={quotation.status} />

            {tracking.viewCount > 0 && (
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-bold">
                <Flame className="w-3 h-3 text-amber-400" />
                Viewed {tracking.viewCount} {tracking.viewCount === 1 ? 'time' : 'times'}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Share & Track Button */}
            <button
              type="button"
              onClick={() => setShowShareModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold shadow-xs transition-colors"
            >
              <Share2 className="w-3.5 h-3.5" />
              Share Trackable Link
            </button>

            {/* Voice Outreach */}
            <button
              type="button"
              onClick={handlePhoneCall}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold transition-colors"
              title={`Call ${quotation.clientPhone}`}
            >
              <Phone className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Call Prospect</span>
            </button>

            {permissions.canCreateInvoices && quotation.status !== 'invoiced' && (
              <button
                type="button"
                onClick={() => onConvertToInvoice(quotation.id)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-xs transition-colors"
              >
                <Receipt className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Convert to Invoice</span>
              </button>
            )}

            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-bold transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Print / PDF</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors ml-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div className="flex-1 overflow-y-auto p-8 sm:p-12 text-slate-900 bg-white print:p-0">
          {/* Header Brand & Quotation Number */}
          <div className="flex flex-col sm:flex-row justify-between items-start gap-6 border-b-2 border-slate-900 pb-8">
            <div className="flex items-start gap-3.5">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center font-black text-xl text-white shadow-xs"
                style={{ backgroundColor: currentTenant.themeColor || '#2563eb' }}
              >
                {currentTenant.logoInitials}
              </div>
              <div>
                <h1 className="text-xl font-black tracking-tight text-slate-900">
                  {currentTenant.name}
                </h1>
                <p className="text-xs text-slate-500 font-medium">{currentTenant.industry}</p>
                <p className="text-xs text-slate-600 mt-1">
                  {currentTenant.address}, {currentTenant.city}, {currentTenant.country}
                </p>
                <p className="text-xs text-slate-600">
                  Tax ID / GST: <strong className="text-slate-800">{currentTenant.taxRegistrationNumber}</strong>
                </p>
              </div>
            </div>

            <div className="sm:text-right">
              <div className="text-2xl font-black tracking-tight text-slate-900 uppercase">
                COMMERCIAL QUOTATION
              </div>
              <div className="text-sm font-bold text-blue-600 mt-0.5">
                #{quotation.quotationNumber}
              </div>
              <div className="text-xs text-slate-600 mt-2 space-y-0.5">
                <div>
                  Issue Date: <strong>{formatDate(quotation.issueDate)}</strong>
                </div>
                <div>
                  Valid Until: <strong>{formatDate(quotation.validUntilDate)}</strong>
                </div>
              </div>
            </div>
          </div>

          {/* Billing & Client Information */}
          <div className="grid grid-cols-2 gap-8 my-8 text-xs">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Prepared For:
              </div>
              <div className="text-sm font-bold text-slate-900">{quotation.clientName}</div>
              <div className="font-semibold text-slate-800 text-xs mt-0.5">
                {quotation.clientCompany}
              </div>
              <div className="text-slate-600 mt-1">{quotation.clientAddress || 'Address on file'}</div>
              <div className="text-slate-600 mt-0.5">Phone: {quotation.clientPhone}</div>
              {quotation.clientEmail && (
                <div className="text-slate-600">Email: {quotation.clientEmail}</div>
              )}
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Prepared By:
              </div>
              <div className="text-sm font-bold text-slate-900">{currentUser.name}</div>
              <div className="text-slate-600 text-xs">{currentUser.role.replace('_', ' ')}</div>
              <div className="text-slate-600 mt-1">{currentTenant.email}</div>
              <div className="text-slate-600">{currentTenant.phone}</div>
            </div>
          </div>

          {/* Line Items Table */}
          <table className="w-full text-left text-xs mb-8">
            <thead className="bg-slate-900 text-white font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-3 rounded-l-lg">Item Description / Deliverable</th>
                <th className="p-3 text-center">Qty</th>
                <th className="p-3 text-right">Unit Price</th>
                <th className="p-3 text-center">Disc %</th>
                <th className="p-3 text-right rounded-r-lg">Total Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {quotation.items.map((item, idx) => (
                <tr key={item.id || idx}>
                  <td className="p-3.5 font-medium text-slate-900">{item.description}</td>
                  <td className="p-3.5 text-center text-slate-600">{item.quantity}</td>
                  <td className="p-3.5 text-right font-medium text-slate-700">
                    {quotation.currencySymbol}{item.unitPrice.toLocaleString()}
                  </td>
                  <td className="p-3.5 text-center text-slate-600">
                    {item.discountPercent > 0 ? `${item.discountPercent}%` : '—'}
                  </td>
                  <td className="p-3.5 text-right font-bold text-slate-900">
                    {quotation.currencySymbol}{item.total.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Totals Section & Settlement Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 border-t border-slate-200 pt-6 text-xs">
            <div className="space-y-4">
              {/* Bank Details */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <div className="font-bold text-slate-900 mb-1 flex items-center gap-1.5">
                  <Building className="w-3.5 h-3.5 text-blue-600" /> Bank Wire Settlement Details
                </div>
                <div className="text-slate-600 space-y-0.5 text-[11px]">
                  <div>Account Name: <strong>{currentTenant.bankDetails.accountName}</strong></div>
                  <div>Bank: <strong>{currentTenant.bankDetails.bankName}</strong></div>
                  <div>Account #: <strong>{currentTenant.bankDetails.accountNumber}</strong></div>
                  <div>Routing / IFSC: <strong>{currentTenant.bankDetails.routingOrIfsc}</strong></div>
                  {currentTenant.bankDetails.upiId && (
                    <div>UPI ID: <strong>{currentTenant.bankDetails.upiId}</strong></div>
                  )}
                </div>
              </div>

              {/* Terms */}
              <div>
                <div className="font-bold text-slate-900 mb-1">Terms & Conditions</div>
                <p className="text-[11px] text-slate-600 whitespace-pre-line leading-relaxed">
                  {quotation.termsAndConditions}
                </p>
              </div>
            </div>

            {/* Price Calculations */}
            <div className="space-y-2 p-4 bg-slate-100/70 rounded-xl border border-slate-200 h-fit">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal:</span>
                <span>{quotation.currencySymbol}{quotation.subtotal.toLocaleString()}</span>
              </div>
              {quotation.discountTotal > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount:</span>
                  <span>-{quotation.currencySymbol}{quotation.discountTotal.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Estimated Tax ({currentTenant.defaultTaxRate}%):</span>
                <span>+{quotation.currencySymbol}{quotation.taxTotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-base font-black pt-3 border-t-2 border-slate-900 text-slate-900">
                <span>Grand Total:</span>
                <span>{quotation.currencySymbol}{quotation.grandTotal.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Signature Block */}
          <div className="grid grid-cols-2 gap-12 mt-16 pt-8 border-t border-slate-300 text-xs">
            <div>
              <div className="h-10 border-b border-slate-400 mb-2 flex items-end pb-1 font-serif text-slate-800 italic">
                {currentTenant.name} Authorized
              </div>
              <div className="font-bold text-slate-900">Authorized Signatory</div>
              <div className="text-slate-500">{currentTenant.name}</div>
            </div>
            <div>
              <div className="h-10 border-b border-slate-400 mb-2 flex items-end pb-1 font-serif text-slate-800 italic">
                {quotation.viewTracking?.acceptedSignature || (quotation.status === 'accepted' ? quotation.clientName : '')}
              </div>
              <div className="font-bold text-slate-900">Client Acceptance & Signature</div>
              <div className="text-slate-500">{quotation.clientCompany}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Share Modal */}
      {showShareModal && (
        <ShareQuotationModal
          quotation={quotation}
          isOpen={true}
          onClose={() => setShowShareModal(false)}
          onOpenClientPortal={(token) => {
            setShowShareModal(false);
            onClose();
            if (onOpenClientPortal) {
              onOpenClientPortal(token);
            }
          }}
        />
      )}
    </div>
  );
};

