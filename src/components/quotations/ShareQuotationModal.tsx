import React, { useState } from 'react';
import {
  X,
  Share2,
  Copy,
  Check,
  MessageSquare,
  Eye,
  ExternalLink,
  Smartphone,
  Sparkles,
  Clock,
  Send,
  Phone,
  FileText,
  AlertCircle,
  HelpCircle,
  Globe,
  Edit3,
} from 'lucide-react';
import { useCRM } from '../../context/CRMContext';
import { Quotation } from '../../types/crm';
import {
  formatDate,
  formatCurrency,
  buildWhatsAppUrl,
  buildWhatsAppWebUrl,
  buildDirectShareUrl,
  sanitizePhoneNumber,
} from '../../utils/formatters';

interface ShareQuotationModalProps {
  quotation: Quotation;
  isOpen: boolean;
  onClose: () => void;
  onOpenClientPortal: (tokenOrId: string) => void;
}

export const ShareQuotationModal: React.FC<ShareQuotationModalProps> = ({
  quotation,
  isOpen,
  onClose,
  onOpenClientPortal,
}) => {
  const {
    currentTenant,
    currentUser,
    logQuotationShare,
    simulateClientView,
    simulateClientNote,
    openPhoneCall,
  } = useCRM();

  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedMessage, setCopiedMessage] = useState(false);
  const [selectedTab, setSelectedTab] = useState<'share' | 'tracking'>('share');

  // Build unique share URLs
  const token = quotation.shareToken || `qt_tok_${quotation.id}`;
  const origin = window.location.origin;
  const pathname = window.location.pathname;
  const uniqueShareUrl = `${origin}${pathname}#quote-${token}`;

  const defaultMessage = `Hello ${quotation.clientName}! 📄

Here is your official quotation *#${quotation.quotationNumber}* from *${currentTenant.name}*.

• Grand Total: *${quotation.currencySymbol}${quotation.grandTotal.toLocaleString()}*
• Valid Until: *${formatDate(quotation.validUntilDate)}*

👉 *View Online Proposal & Line Items:* 
${uniqueShareUrl}

You can review line items, leave feedback, or sign digitally. Let us know if you have any questions!

Best regards,
${currentUser.name}
${currentTenant.name}`;

  const [customMessage, setCustomMessage] = useState(defaultMessage);
  const [isEditingMessage, setIsEditingMessage] = useState(false);

  if (!isOpen) return null;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(uniqueShareUrl);
    setCopiedLink(true);
    logQuotationShare(quotation.id, 'link_copy', quotation.clientPhone);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleCopyFullMessage = () => {
    navigator.clipboard.writeText(customMessage);
    setCopiedMessage(true);
    logQuotationShare(quotation.id, 'link_copy', quotation.clientPhone);
    setTimeout(() => setCopiedMessage(false), 2500);
  };

  const cleanPhone = sanitizePhoneNumber(quotation.clientPhone, currentTenant.countryCode);
  const whatsAppDirectUrl = buildWhatsAppUrl(quotation.clientPhone, currentTenant.countryCode, customMessage);
  const whatsAppWebUrl = buildWhatsAppWebUrl(quotation.clientPhone, currentTenant.countryCode, customMessage);

  const handleLogWhatsAppDispatch = () => {
    logQuotationShare(quotation.id, 'whatsapp', quotation.clientPhone);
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
      contextNote: `Quotation #${quotation.quotationNumber} viewed ${quotation.viewTracking?.viewCount || 0} times.`,
    });
  };

  const tracking = quotation.viewTracking || {
    viewCount: 0,
    clientNotes: [],
    views: [],
  };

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
                Share & Track Quotation #{quotation.quotationNumber}
              </h2>
              <p className="text-[11px] text-slate-400">
                {quotation.clientName} ({quotation.clientCompany}) • {quotation.currencySymbol}{quotation.grandTotal.toLocaleString()}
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

        {/* Tab Toggle */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-6 pt-2 gap-4 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setSelectedTab('share')}
            className={`pb-2.5 border-b-2 transition-colors flex items-center gap-1.5 ${
              selectedTab === 'share'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Share2 className="w-3.5 h-3.5" />
            Share Portal Link & WhatsApp
          </button>

          <button
            type="button"
            onClick={() => setSelectedTab('tracking')}
            className={`pb-2.5 border-b-2 transition-colors flex items-center gap-1.5 ${
              selectedTab === 'tracking'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            View Tracking & Notes
            {(tracking.viewCount > 0 || (tracking.clientNotes && tracking.clientNotes.length > 0)) && (
              <span className="px-1.5 py-0.2 rounded-full bg-blue-100 text-blue-700 text-[10px] font-bold">
                {tracking.viewCount} views
              </span>
            )}
          </button>
        </div>

        {/* Tab 1: Share Methods */}
        {selectedTab === 'share' && (
          <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
            {/* Unique Link Box */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 flex items-center justify-between">
                <span>Unique Trackable Proposal Link</span>
                <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> Auto-Alerts Rep on Open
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
              <p className="text-[10px] text-slate-500">
                When {quotation.clientName} clicks this link, you will receive an instant audio chime and popup alert in your CRM.
              </p>
            </div>

            {/* WhatsApp Outreach Hub */}
            <div className="p-4 bg-emerald-50/50 rounded-xl border border-emerald-200 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-md bg-emerald-600 text-white flex items-center justify-center">
                    <MessageSquare className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-emerald-950">
                      Send to WhatsApp ({quotation.clientPhone})
                    </h3>
                    <p className="text-[10px] text-emerald-700">
                      Sanitized format: <span className="font-mono font-semibold">+{cleanPhone}</span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsEditingMessage(!isEditingMessage)}
                  className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
                >
                  <Edit3 className="w-3 h-3" />
                  {isEditingMessage ? 'Done Customizing' : 'Customize Message'}
                </button>
              </div>

              {/* Message Editor / Preview */}
              {isEditingMessage ? (
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wide">
                    Edit WhatsApp Text:
                  </label>
                  <textarea
                    rows={6}
                    value={customMessage}
                    onChange={(e) => setCustomMessage(e.target.value)}
                    className="w-full p-2.5 bg-white border border-emerald-300 rounded-lg text-xs font-sans text-slate-800 outline-none focus:ring-1 focus:ring-emerald-500 leading-relaxed"
                  />
                </div>
              ) : (
                <div className="p-3 bg-white rounded-lg border border-emerald-100 text-xs text-slate-700 whitespace-pre-wrap font-sans leading-relaxed max-h-36 overflow-y-auto">
                  {customMessage}
                </div>
              )}

              {/* WhatsApp Action Buttons */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {/* 1. Direct Web WhatsApp link */}
                <a
                  href={whatsAppWebUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleLogWhatsAppDispatch}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm transition-colors"
                >
                  <Globe className="w-3.5 h-3.5" />
                  Open in WhatsApp Web
                </a>

                {/* 2. Direct wa.me App link */}
                <a
                  href={whatsAppDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleLogWhatsAppDispatch}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold shadow-sm transition-colors"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  Open in WhatsApp App
                </a>

                {/* 3. Copy Preformatted Message */}
                <button
                  type="button"
                  onClick={handleCopyFullMessage}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${
                    copiedMessage
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                      : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  {copiedMessage ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedMessage ? 'Copied Full Message!' : 'Copy Message & Link'}
                </button>
              </div>
            </div>

            {/* Client Portal Preview Card */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenClientPortal(token);
                }}
                className="p-4 rounded-xl border border-blue-200 bg-blue-50/50 hover:bg-blue-50 hover:border-blue-300 transition-all text-left flex items-start gap-3 group"
              >
                <div className="w-9 h-9 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
                  <ExternalLink className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-blue-950 flex items-center gap-1">
                    Open Client Portal View
                  </div>
                  <p className="text-[11px] text-blue-700 mt-0.5 leading-relaxed">
                    View interactive portal as client: itemized tables, questions box, and digital signatures.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={handlePhoneCall}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 transition-all text-left flex items-start gap-3 group"
              >
                <div className="w-9 h-9 rounded-lg bg-slate-900 text-white flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
                  <Phone className="w-4 h-4 text-emerald-400" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900 flex items-center gap-1">
                    Call Client Now
                  </div>
                  <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                    Dial {quotation.clientPhone} directly to discuss quotation terms and answer questions.
                  </p>
                </div>
              </button>
            </div>

            {/* Instant Testing Simulation Panel */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  Test Real-Time Alert Triggers
                </div>
                <span className="text-[10px] text-slate-400">Live Agent Alert Test</span>
              </div>
              <p className="text-[11px] text-slate-500">
                Click below to simulate {quotation.clientName} opening this quote or leaving an inquiry to test real-time toast alerts and chimes:
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => simulateClientView(quotation.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-xs font-semibold transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Simulate Prospect Viewing Link
                </button>

                <button
                  type="button"
                  onClick={() => simulateClientNote(quotation.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition-colors"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  Simulate Prospect Adding Note
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Engagement & Tracking History */}
        {selectedTab === 'tracking' && (
          <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
            {/* View Stats Overview */}
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="p-3 bg-blue-50 rounded-xl border border-blue-100">
                <div className="text-xl font-bold text-blue-700">{tracking.viewCount}</div>
                <div className="text-[10px] text-blue-600 uppercase font-semibold">Total Views</div>
              </div>
              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100">
                <div className="text-xs font-bold text-emerald-800 mt-1 truncate">
                  {tracking.firstViewedAt ? formatDate(tracking.firstViewedAt) : 'Not opened yet'}
                </div>
                <div className="text-[10px] text-emerald-600 uppercase font-semibold mt-1">First Viewed</div>
              </div>
              <div className="p-3 bg-purple-50 rounded-xl border border-purple-100">
                <div className="text-xs font-bold text-purple-800 mt-1 truncate">
                  {tracking.lastViewedAt ? formatDate(tracking.lastViewedAt) : 'Pending'}
                </div>
                <div className="text-[10px] text-purple-600 uppercase font-semibold mt-1">Last Activity</div>
              </div>
            </div>

            {/* Client Notes & Questions */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-blue-600" />
                Client Notes & Inquiries ({tracking.clientNotes?.length || 0})
              </h4>
              {(!tracking.clientNotes || tracking.clientNotes.length === 0) ? (
                <p className="text-xs text-slate-400 p-3 bg-slate-50 rounded-lg border border-slate-100">
                  No notes submitted by the client yet.
                </p>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {tracking.clientNotes.map((n) => (
                    <div
                      key={n.id}
                      className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="font-bold text-slate-800">{n.authorName}</span>
                        <span className="text-slate-400">{formatDate(n.timestamp)}</span>
                      </div>
                      <p className="text-slate-700 font-normal">"{n.note}"</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Individual View Sessions Log */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                Session View Timeline
              </h4>
              {(!tracking.views || tracking.views.length === 0) ? (
                <p className="text-xs text-slate-400 p-3 bg-slate-50 rounded-lg border border-slate-100">
                  No view sessions recorded yet. Share the link to start tracking!
                </p>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto divide-y divide-slate-100">
                  {tracking.views.map((v) => (
                    <div key={v.id} className="pt-2 first:pt-0 flex items-center justify-between text-xs">
                      <div>
                        <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                          <Smartphone className="w-3 h-3 text-slate-400" />
                          {v.device}
                        </div>
                        <div className="text-[10px] text-slate-400">{formatDate(v.timestamp)}</div>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 bg-slate-100 text-slate-600 rounded font-medium">
                        {v.durationSeconds}s duration
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Follow-up CTA */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <a
                href={whatsAppWebUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleLogWhatsAppDispatch}
                className="flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-colors"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                Reach Out on WhatsApp
              </a>
              <button
                type="button"
                onClick={handlePhoneCall}
                className="flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition-colors"
              >
                <Phone className="w-3.5 h-3.5" />
                Call Client Now
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

