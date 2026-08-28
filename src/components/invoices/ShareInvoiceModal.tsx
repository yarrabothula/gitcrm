import React, { useState } from 'react';
import {
  X,
  Share2,
  Copy,
  Check,
  MessageSquare,
  Eye,
  ExternalLink,
  Download,
  FileText,
  Building,
  Sparkles,
  Send,
  Printer,
  Edit3,
} from 'lucide-react';
import { useCRM } from '../../context/CRMContext';
import { Invoice } from '../../types/crm';
import {
  formatDate,
  formatCurrency,
  buildWhatsAppUrl,
  buildWhatsAppWebUrl,
  sanitizePhoneNumber,
  getDaysDifference,
} from '../../utils/formatters';
import { downloadInvoicePdf, downloadInvoiceLocalHtml } from '../../utils/pdfExport';

interface ShareInvoiceModalProps {
  invoice: Invoice;
  isOpen: boolean;
  onClose: () => void;
  onOpenClientPortal: (idOrNumber: string) => void;
}

export const ShareInvoiceModal: React.FC<ShareInvoiceModalProps> = ({
  invoice,
  isOpen,
  onClose,
  onOpenClientPortal,
}) => {
  const { currentTenant, currentUser } = useCRM();

  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedMessage, setCopiedMessage] = useState(false);
  const [isEditingMessage, setIsEditingMessage] = useState(false);

  // Build unique share URLs
  const origin = window.location.origin;
  const pathname = window.location.pathname;
  const uniqueShareUrl = `${origin}${pathname}#invoice-${invoice.invoiceNumber || invoice.id}`;

  const daysDiff = getDaysDifference(invoice.dueDate);
  const isOverdue = invoice.status === 'overdue' || (invoice.status === 'pending' && daysDiff < 0);

  const defaultMessage = isOverdue
    ? `Dear ${invoice.clientName}, 

We are following up on *Invoice #${invoice.invoiceNumber}* for *${invoice.currencySymbol}${invoice.amountDue.toLocaleString()}*, which was due on *${formatDate(invoice.dueDate)}* (*${Math.abs(daysDiff)} days overdue*).

👉 *View & Download Official Invoice Online:*
${uniqueShareUrl}

To ensure uninterrupted service continuity, please process the settlement to:
• Bank: ${currentTenant.bankDetails.bankName}
• Account: ${currentTenant.bankDetails.accountNumber}
• Routing/IFSC: ${currentTenant.bankDetails.routingOrIfsc}
${currentTenant.bankDetails.upiId ? `• UPI: ${currentTenant.bankDetails.upiId}\n` : ''}
Kindly share the transaction UTR/receipt upon completion. Thank you!
- ${currentUser.name} (${currentTenant.name})`
    : `Hello ${invoice.clientName}! 🧾

Here is your official *Invoice #${invoice.invoiceNumber}* from *${currentTenant.name}* for *${invoice.currencySymbol}${invoice.grandTotal.toLocaleString()}*.

• Due Date: *${formatDate(invoice.dueDate)}*
• Balance Due: *${invoice.currencySymbol}${invoice.amountDue.toLocaleString()}*

👉 *View & Download Invoice Breakdown:*
${uniqueShareUrl}

Bank Transfer Details:
• Bank: ${currentTenant.bankDetails.bankName}
• Account: ${currentTenant.bankDetails.accountNumber}
• IFSC/Swift: ${currentTenant.bankDetails.routingOrIfsc}

Please let us know once the transfer is initiated or if you need any additional tax documentation. Thank you!
- ${currentUser.name}`;

  const [customMessage, setCustomMessage] = useState(defaultMessage);

  if (!isOpen) return null;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(uniqueShareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleCopyFullMessage = () => {
    navigator.clipboard.writeText(customMessage);
    setCopiedMessage(true);
    setTimeout(() => setCopiedMessage(false), 2500);
  };

  const cleanPhone = sanitizePhoneNumber(invoice.clientPhone, currentTenant.countryCode);
  const whatsAppDirectUrl = buildWhatsAppUrl(invoice.clientPhone, currentTenant.countryCode, customMessage);
  const whatsAppWebUrl = buildWhatsAppWebUrl(invoice.clientPhone, currentTenant.countryCode, customMessage);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden flex flex-col my-6">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-900 text-white">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center">
              <Share2 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                Share & Send Invoice #{invoice.invoiceNumber}
              </h2>
              <p className="text-[11px] text-slate-400">
                {invoice.clientName} ({invoice.clientCompany}) • {invoice.currencySymbol}{invoice.grandTotal.toLocaleString()}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Unique Link Box */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 flex items-center justify-between">
              <span>Unique Online Invoice Portal Link</span>
              <span className="text-[10px] text-blue-600 font-semibold flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Includes Bank Details & Local PDF Download
              </span>
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={uniqueShareUrl}
                className="flex-1 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 font-mono select-all outline-none"
              />
              <button
                type="button"
                onClick={handleCopyLink}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  copiedLink
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-800 hover:bg-slate-700 text-white'
                }`}
              >
                {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedLink ? 'Copied Link!' : 'Copy Link'}
              </button>
            </div>
          </div>

          {/* WhatsApp Direct Hub */}
          <div className="p-4 bg-emerald-50/50 rounded-xl border border-emerald-200 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-md bg-emerald-600 text-white flex items-center justify-center">
                  <MessageSquare className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-emerald-950">
                    Send to WhatsApp ({invoice.clientPhone})
                  </h3>
                  <p className="text-[10px] text-emerald-700">
                    Sanitized number: <span className="font-mono font-semibold">+{cleanPhone}</span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsEditingMessage(!isEditingMessage)}
                className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
              >
                <Edit3 className="w-3 h-3" />
                {isEditingMessage ? 'Done Editing' : 'Edit WhatsApp Copy'}
              </button>
            </div>

            {/* Message Preview or Editor */}
            {isEditingMessage ? (
              <textarea
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                rows={7}
                className="w-full p-3 bg-white border border-emerald-300 rounded-xl text-xs text-slate-800 font-sans focus:outline-none focus:ring-2 focus:ring-emerald-500 leading-relaxed resize-none"
              />
            ) : (
              <div className="p-3 bg-white/90 border border-emerald-200/80 rounded-xl text-xs text-slate-800 font-sans whitespace-pre-wrap leading-relaxed shadow-xs">
                {customMessage}
              </div>
            )}

            {/* Dispatch Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={handleCopyFullMessage}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 border border-emerald-300 text-emerald-900 rounded-lg text-xs font-semibold transition-colors"
              >
                {copiedMessage ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedMessage ? 'Copied Message Text!' : 'Copy Full Message'}
              </button>

              <div className="flex items-center gap-2">
                <a
                  href={whatsAppWebUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-50 border border-emerald-300 text-emerald-800 rounded-lg text-xs font-semibold transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  WhatsApp Web
                </a>

                <a
                  href={whatsAppDirectUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-sm transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  Launch WhatsApp App
                </a>
              </div>
            </div>
          </div>

          {/* Quick Local Download Options */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-slate-800">
                Direct Local Downloads
              </div>
              <div className="text-[11px] text-slate-500">
                Save an official PDF copy directly to your local computer or device
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => downloadInvoicePdf(invoice, currentTenant, currentUser)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Download PDF
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenClientPortal(invoice.invoiceNumber || invoice.id);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg text-xs font-semibold transition-colors"
              >
                <Eye className="w-3.5 h-3.5" />
                Client Preview
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
