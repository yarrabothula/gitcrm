import React, { useState, useEffect } from 'react';
import {
  FileText,
  Printer,
  Download,
  MessageSquare,
  CheckCircle2,
  XCircle,
  Clock,
  Building,
  ShieldCheck,
  Send,
  Sparkles,
  Eye,
  ArrowLeft,
  Phone,
  UserCheck,
} from 'lucide-react';
import { useCRM } from '../../context/CRMContext';
import { Quotation } from '../../types/crm';
import { formatDate, formatCurrency } from '../../utils/formatters';

interface ClientQuotationPortalProps {
  tokenOrId: string;
  onClose?: () => void;
  onBackToCRM?: () => void;
  isAgentPreview?: boolean;
}

export const ClientQuotationPortal: React.FC<ClientQuotationPortalProps> = ({
  tokenOrId,
  onClose,
  onBackToCRM,
  isAgentPreview = false,
}) => {
  const handleExit = () => {
    if (onBackToCRM) onBackToCRM();
    else if (onClose) onClose();
    window.location.hash = '';
  };
  const {
    quotations,
    allTenants,
    recordQuotationView,
    addQuotationClientNote,
    acceptQuotationByClient,
    rejectQuotationByClient,
    openPhoneCall,
  } = useCRM();

  const [noteText, setNoteText] = useState('');
  const [clientSignature, setClientSignature] = useState('');
  const [showAcceptModal, setShowAcceptModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [noteAuthor, setNoteAuthor] = useState('');

  // Resolve quotation
  const quote = quotations.find(
    (q) => q.id === tokenOrId || q.shareToken === tokenOrId || q.quotationNumber === tokenOrId
  );

  const tenant = allTenants.find((t) => t.id === quote?.tenantId) || allTenants[0];

  // Track initial view on mount
  useEffect(() => {
    if (quote && !isAgentPreview) {
      recordQuotationView(tokenOrId, {
        device: navigator.userAgent.includes('Mobile') ? 'Mobile Browser' : 'Desktop Browser',
        ipOrLocation: 'Client Portal Session',
        durationSeconds: 15,
      });
    }
  }, [quote?.id, isAgentPreview]);

  if (!quote) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-xs">
        <div className="bg-white rounded-2xl p-8 max-w-md w-full text-center shadow-2xl">
          <XCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-slate-900">Quotation Not Found</h2>
          <p className="text-xs text-slate-500 mt-1">
            The link you followed may be invalid or expired. Please contact your account manager.
          </p>
          {(onClose || onBackToCRM) && (
            <button
              type="button"
              onClick={handleExit}
              className="mt-6 px-4 py-2 bg-slate-800 text-white rounded-lg text-xs font-semibold hover:bg-slate-700 transition-colors"
            >
              Return to App
            </button>
          )}
        </div>
      </div>
    );
  }

  const handleSendNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    addQuotationClientNote(quote.id, noteText, noteAuthor.trim() || quote.clientName);
    setNoteText('');
  };

  const handleAccept = () => {
    if (!clientSignature.trim()) return;
    acceptQuotationByClient(quote.id, clientSignature.trim(), quote.clientName);
    setShowAcceptModal(false);
  };

  const handleReject = () => {
    rejectQuotationByClient(quote.id, rejectReason.trim());
    setShowRejectModal(false);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-900/90 backdrop-blur-xs overflow-y-auto print:bg-white print:p-0">
      {/* Top Client Portal Navigation Bar */}
      <header className="sticky top-0 z-30 bg-slate-900 border-b border-slate-800 px-4 sm:px-8 py-3 text-white flex items-center justify-between shadow-md print:hidden">
        <div className="flex items-center gap-3">
          {(onClose || onBackToCRM) && (
            <button
              type="button"
              onClick={handleExit}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to CRM
            </button>
          )}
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
                  <ShieldCheck className="w-3 h-3" /> Secure Client Portal
                </span>
              </div>
              <div className="text-[10px] text-slate-400">
                Official Proposal for {quote.clientCompany}
              </div>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {isAgentPreview && (
            <span className="hidden md:inline-flex text-[11px] bg-blue-500/20 text-blue-300 px-2.5 py-1 rounded-md border border-blue-500/30 items-center gap-1">
              <Eye className="w-3 h-3" /> Agent Simulation Preview
            </span>
          )}

          <button
            type="button"
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Print / Download PDF</span>
          </button>

          {quote.status !== 'accepted' && quote.status !== 'rejected' && (
            <>
              <button
                type="button"
                onClick={() => setShowRejectModal(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-red-900/50 hover:bg-red-800 text-red-200 border border-red-700/50 rounded-lg text-xs font-semibold transition-colors"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Decline</span>
              </button>

              <button
                type="button"
                onClick={() => setShowAcceptModal(true)}
                className="flex items-center gap-1.5 px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold shadow-sm transition-colors"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Accept & Sign
              </button>
            </>
          )}

          {quote.status === 'accepted' && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 rounded-lg text-xs font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" /> Accepted & Signed
            </div>
          )}
        </div>
      </header>

      {/* Main Document & Notes Layout */}
      <div className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Document Sheet */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden flex flex-col print:border-none print:shadow-none print:max-w-none">
          {/* Status banner on top of document */}
          {quote.status === 'accepted' && (
            <div className="bg-emerald-50 border-b border-emerald-200 px-6 py-3 flex items-center gap-2 text-emerald-800 text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              This proposal has been officially approved and digitally signed on{' '}
              {formatDate(quote.viewTracking?.acceptedAt || quote.updatedAt)}.
            </div>
          )}

          {quote.status === 'rejected' && (
            <div className="bg-red-50 border-b border-red-200 px-6 py-3 flex items-center gap-2 text-red-800 text-xs font-semibold">
              <XCircle className="w-4 h-4 text-red-600" />
              This proposal was marked as declined. Note: {quote.viewTracking?.rejectionReason || 'No feedback provided'}
            </div>
          )}

          {/* Document Content */}
          <div className="p-8 sm:p-12 space-y-8 flex-1">
            {/* Header: Company & Quotation Info */}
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
                    Tax / GST: <strong className="text-slate-800">{tenant.taxRegistrationNumber}</strong>
                  </p>
                </div>
              </div>

              <div className="sm:text-right">
                <div className="text-2xl font-black tracking-tight text-slate-900 uppercase">
                  COMMERCIAL QUOTATION
                </div>
                <div className="text-sm font-bold text-blue-600 mt-0.5">
                  #{quote.quotationNumber}
                </div>
                <div className="text-xs text-slate-600 mt-2 space-y-0.5">
                  <div>
                    Issue Date: <strong>{formatDate(quote.issueDate)}</strong>
                  </div>
                  <div>
                    Valid Until: <strong>{formatDate(quote.validUntilDate)}</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Recipient & Prepared By Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Prepared For:
                </div>
                <div className="text-sm font-bold text-slate-900">{quote.clientName}</div>
                <div className="font-semibold text-slate-800 text-xs mt-0.5">
                  {quote.clientCompany}
                </div>
                <div className="text-slate-600 mt-1">{quote.clientAddress || 'Address on file'}</div>
                <div className="text-slate-600 mt-0.5">Phone: {quote.clientPhone}</div>
                {quote.clientEmail && (
                  <div className="text-slate-600">Email: {quote.clientEmail}</div>
                )}
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Sales Representative:
                </div>
                <div className="text-sm font-bold text-slate-900">{tenant.name} Sales Team</div>
                <div className="text-slate-600 text-xs mt-0.5">Commercial Accounts</div>
                <div className="text-slate-600 mt-1">{tenant.email}</div>
                <div className="text-slate-600">{tenant.phone}</div>
              </div>
            </div>

            {/* Line Items Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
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
                  {quote.items.map((item, idx) => (
                    <tr key={item.id || idx}>
                      <td className="p-3.5 font-medium text-slate-900">{item.description}</td>
                      <td className="p-3.5 text-center text-slate-600">{item.quantity}</td>
                      <td className="p-3.5 text-right font-medium text-slate-700">
                        {quote.currencySymbol}{item.unitPrice.toLocaleString()}
                      </td>
                      <td className="p-3.5 text-center text-slate-600">
                        {item.discountPercent > 0 ? `${item.discountPercent}%` : '—'}
                      </td>
                      <td className="p-3.5 text-right font-bold text-slate-900">
                        {quote.currencySymbol}{item.total.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Terms & Totals */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 border-t border-slate-200 pt-6 text-xs">
              <div className="space-y-4">
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="font-bold text-slate-900 mb-1 flex items-center gap-1.5">
                    <Building className="w-3.5 h-3.5 text-blue-600" /> Bank Wire Settlement Details
                  </div>
                  <div className="text-slate-600 space-y-0.5 text-[11px]">
                    <div>Account: <strong>{tenant.bankDetails.accountName}</strong></div>
                    <div>Bank: <strong>{tenant.bankDetails.bankName}</strong></div>
                    <div>Account #: <strong>{tenant.bankDetails.accountNumber}</strong></div>
                    <div>Routing / IFSC: <strong>{tenant.bankDetails.routingOrIfsc}</strong></div>
                    {tenant.bankDetails.upiId && (
                      <div>UPI ID: <strong>{tenant.bankDetails.upiId}</strong></div>
                    )}
                  </div>
                </div>

                <div>
                  <div className="font-bold text-slate-900 mb-1">Terms & Conditions</div>
                  <p className="text-[11px] text-slate-600 whitespace-pre-line leading-relaxed">
                    {quote.termsAndConditions}
                  </p>
                </div>
              </div>

              {/* Price Calculations */}
              <div className="space-y-2 p-4 bg-slate-100/80 rounded-xl border border-slate-200 h-fit">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal:</span>
                  <span>{quote.currencySymbol}{quote.subtotal.toLocaleString()}</span>
                </div>
                {quote.discountTotal > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount Applied:</span>
                    <span>-{quote.currencySymbol}{quote.discountTotal.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <span>Estimated Tax ({tenant.defaultTaxRate}%):</span>
                  <span>+{quote.currencySymbol}{quote.taxTotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-base font-black pt-3 border-t-2 border-slate-900 text-slate-900">
                  <span>Grand Total:</span>
                  <span>{quote.currencySymbol}{quote.grandTotal.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Signature Block */}
            <div className="grid grid-cols-2 gap-12 mt-12 pt-8 border-t border-slate-300 text-xs">
              <div>
                <div className="h-10 border-b border-slate-400 mb-2 flex items-end pb-1 font-serif text-slate-800 italic">
                  {tenant.name} Authorized
                </div>
                <div className="font-bold text-slate-900">Authorized Signatory</div>
                <div className="text-slate-500">{tenant.name}</div>
              </div>
              <div>
                <div className="h-10 border-b border-slate-400 mb-2 flex items-end pb-1 font-serif text-slate-800 italic">
                  {quote.viewTracking?.acceptedSignature || (quote.status === 'accepted' ? quote.clientName : '')}
                </div>
                <div className="font-bold text-slate-900">Client Acceptance & Signature</div>
                <div className="text-slate-500">{quote.clientCompany}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right 1 Col: Live Questions, Feedback & Notes with Instant Agent Alert */}
        <div className="space-y-6">
          {/* Real-time Interaction Card */}
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-6 flex flex-col">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
                <MessageSquare className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-900">Proposal Questions & Notes</h3>
                <p className="text-[10px] text-slate-400">
                  Leave a note or request a revision — your agent will be notified instantly!
                </p>
              </div>
            </div>

            {/* Notes List */}
            <div className="space-y-3 mb-4 max-h-60 overflow-y-auto pr-1">
              {(!quote.viewTracking?.clientNotes || quote.viewTracking.clientNotes.length === 0) ? (
                <div className="p-4 bg-slate-50 rounded-xl border border-dashed border-slate-200 text-center text-[11px] text-slate-400">
                  No notes or questions posted yet. Write below to contact your sales rep directly.
                </div>
              ) : (
                quote.viewTracking.clientNotes.map((n) => (
                  <div
                    key={n.id}
                    className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="font-bold text-slate-800">{n.authorName}</span>
                      <span className="text-slate-400">{formatDate(n.timestamp)}</span>
                    </div>
                    <p className="text-slate-700 text-xs leading-relaxed font-normal">
                      "{n.note}"
                    </p>
                  </div>
                ))
              )}
            </div>

            {/* Note Submission Form */}
            <form onSubmit={handleSendNote} className="space-y-3 pt-3 border-t border-slate-100">
              <div>
                <label className="block text-[10px] font-bold text-slate-600 mb-1">
                  Your Name (Optional)
                </label>
                <input
                  type="text"
                  placeholder={quote.clientName}
                  value={noteAuthor}
                  onChange={(e) => setNoteAuthor(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-blue-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-600 mb-1">
                  Add Comment or Question
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="e.g. Can we confirm the milestone dates or adjust payment terms to net 30?"
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-blue-500 outline-none resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-sm transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                Post Note & Alert Agent
              </button>
            </form>
          </div>

          {/* Quick Contact & Assistance Box */}
          <div className="bg-slate-800 text-white rounded-2xl p-5 shadow-lg border border-slate-700">
            <h4 className="text-xs font-bold text-slate-100 mb-1 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              Need Immediate Help?
            </h4>
            <p className="text-[11px] text-slate-300 mb-4 leading-relaxed">
              Your assigned account executive is ready to answer questions or review customizations.
            </p>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-700/50">
                <span className="text-slate-400">Phone:</span>
                <span className="font-semibold text-slate-200">{tenant.phone}</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-700/50">
                <span className="text-slate-400">Email:</span>
                <span className="font-semibold text-slate-200">{tenant.email}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Accept & Digital Sign Modal */}
      {showAcceptModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Accept & Sign Quotation</h3>
                <p className="text-[11px] text-slate-500">Proposal #{quote.quotationNumber}</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              By typing your full name below, you confirm agreement to the scope, deliverables, and total fee of{' '}
              <strong>{quote.currencySymbol}{quote.grandTotal.toLocaleString()}</strong> from {tenant.name}.
            </p>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Full Name / Digital Signature <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                autoFocus
                placeholder={`e.g. ${quote.clientName}`}
                value={clientSignature}
                onChange={(e) => setClientSignature(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAcceptModal(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!clientSignature.trim()}
                onClick={handleAccept}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold rounded-lg shadow-sm transition-colors"
              >
                Confirm & Sign Proposal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject / Revision Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-100 text-red-600 flex items-center justify-center">
                <XCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Decline Proposal / Request Changes</h3>
                <p className="text-[11px] text-slate-500">Proposal #{quote.quotationNumber}</p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Reason or Required Adjustments
              </label>
              <textarea
                rows={3}
                placeholder="Let us know what needs adjusting (pricing, deliverables, timelines)..."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="w-full p-3 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-red-500 outline-none resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowRejectModal(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleReject}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg shadow-sm transition-colors"
              >
                Submit Feedback
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
