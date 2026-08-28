import React, { useState, useEffect } from 'react';
import {
  MessageSquare,
  Sparkles,
  Send,
  Calendar,
  User,
  Building,
  DollarSign,
  Copy,
  Check,
  ExternalLink,
  X,
  FileText,
  Clock,
} from 'lucide-react';
import { useCRM } from '../../context/CRMContext';
import { Lead, WhatsAppTemplate } from '../../types/crm';
import { buildWhatsAppUrl, formatCurrency, formatDate, replaceTemplateVariables } from '../../utils/formatters';

interface WhatsAppFollowupModalProps {
  lead: Lead;
  isOpen: boolean;
  onClose: () => void;
  onFollowupSent?: () => void;
}

export const WhatsAppFollowupModal: React.FC<WhatsAppFollowupModalProps> = ({
  lead,
  isOpen,
  onClose,
  onFollowupSent,
}) => {
  const {
    currentTenant,
    currentUser,
    templates,
    quotations,
    logLeadActivity,
  } = useCRM();

  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(templates[0]?.id || '');
  const [customMessage, setCustomMessage] = useState<string>('');
  const [selectedTone, setSelectedTone] = useState<'friendly' | 'urgent' | 'value' | 'discount'>('friendly');
  const [isGeneratingAI, setIsGeneratingAI] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [nextFollowUpDate, setNextFollowUpDate] = useState<string>(() => {
    // Default 2 days from now
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return d.toISOString().split('T')[0];
  });
  const [activityNote, setActivityNote] = useState<string>('');

  // Find linked quote if any
  const linkedQuote = quotations.find((q) => lead.quotationIds.includes(q.id));

  // Build live quote link for online proposal review
  const quoteToken = linkedQuote?.shareToken || linkedQuote?.id;
  const quoteLink = quoteToken
    ? `${window.location.origin}${window.location.pathname}#quote-${quoteToken}`
    : '';

  // Initialize message with selected template
  useEffect(() => {
    const template = templates.find((t) => t.id === selectedTemplateId);
    if (template) {
      const vars: Record<string, string | number | undefined> = {
        LeadName: lead.name,
        CompanyName: lead.company || currentTenant.name,
        SalesRepName: currentUser.name,
        ProductInterest: lead.tags.join(', ') || 'our business solutions',
        QuoteNumber: linkedQuote?.quotationNumber || 'QT-PENDING',
        QuoteLink: quoteLink || 'Link upon finalization',
        GrandTotal: linkedQuote
          ? `${linkedQuote.currencySymbol}${linkedQuote.grandTotal.toLocaleString()}`
          : formatCurrency(lead.dealValue, lead.currency),
        ValidUntilDate: linkedQuote?.validUntilDate ? formatDate(linkedQuote.validUntilDate) : 'End of Month',
        DiscountPercent: 10,
        AmountDue: formatCurrency(lead.dealValue, lead.currency),
        DueDate: 'Immediate',
        BankName: currentTenant.bankDetails.bankName,
        AccountRef: currentTenant.bankDetails.accountNumber,
        InvoiceNumber: 'INV-PENDING',
        InvoiceLink: '',
      };

      setCustomMessage(replaceTemplateVariables(template.text, vars));
    }
  }, [selectedTemplateId, lead, currentUser, currentTenant, linkedQuote, quoteLink, templates]);

  if (!isOpen) return null;

  // AI Follow-up Copy Generator
  const handleGenerateAICopy = async () => {
    setIsGeneratingAI(true);
    setAiError(null);
    try {
      const response = await fetch('/api/ai/generate-whatsapp-copy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leadName: lead.name,
          companyName: lead.company,
          stage: lead.stage,
          tone: selectedTone,
          productInterest: lead.tags.join(', ') || 'Custom Solution',
          dealValue: lead.dealValue,
          currency: lead.currency,
          salesRepName: currentUser.name,
          quoteNumber: linkedQuote?.quotationNumber,
          quoteLink: quoteLink,
          lastInteractionSummary: lead.activities[0]?.note || 'Prior proposal discussion',
        }),
      });

      const data = await response.json();
      if (data.success && data.message) {
        setCustomMessage(data.message);
      } else {
        throw new Error(data.error || 'Failed to generate copy');
      }
    } catch (err: any) {
      console.warn('AI generator fallback:', err);
      // Fallback local prompt replacement with link
      const fallback = `Hi ${lead.name}! 👋 Just following up on our discussion regarding ${lead.company}.${
        quoteLink ? `\n\n👉 View Online Proposal & Scope:\n${quoteLink}` : ''
      }\n\nWe are ready to schedule your kickoff. Would you have 5 minutes today for a quick call? - ${currentUser.name}`;
      setCustomMessage(fallback);
    } finally {
      setIsGeneratingAI(false);
    }
  };

  const handleCopyText = () => {
    navigator.clipboard.writeText(customMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleLaunchWhatsApp = () => {
    const url = buildWhatsAppUrl(lead.phone, lead.countryCode || currentTenant.countryCode, customMessage);
    
    // Log activity automatically
    logLeadActivity(lead.id, {
      type: 'whatsapp',
      title: `WhatsApp Follow-up Sent to ${lead.name}`,
      note: activityNote || `Sent message via WhatsApp. Scheduled next follow-up on ${nextFollowUpDate}.`,
      whatsappMessageSent: customMessage,
      nextFollowUpScheduled: nextFollowUpDate,
    });

    // Open WhatsApp in new window/tab
    window.open(url, '_blank');

    if (onFollowupSent) {
      onFollowupSent();
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl border border-zinc-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between bg-emerald-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-zinc-900 flex items-center gap-2">
                WhatsApp Follow-up
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold">
                  Direct Launcher
                </span>
              </h2>
              <p className="text-xs text-zinc-500">
                To: <strong className="text-zinc-800">{lead.name}</strong> ({lead.countryCode || currentTenant.countryCode} {lead.phone}) • {lead.company}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-zinc-700 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Recipient Context Bar */}
          <div className="grid grid-cols-3 gap-3 p-3 bg-zinc-50 rounded-xl border border-zinc-200 text-xs">
            <div>
              <div className="text-[11px] text-zinc-400">Deal Value</div>
              <div className="font-bold text-zinc-900">
                {formatCurrency(lead.dealValue, lead.currency)}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-zinc-400">Pipeline Stage</div>
              <div className="font-semibold text-indigo-700 capitalize">
                {lead.stage.replace('_', ' ')}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-zinc-400">Linked Quote</div>
              <div className="font-medium text-zinc-700">
                {linkedQuote ? linkedQuote.quotationNumber : 'None'}
              </div>
            </div>
          </div>

          {/* Template Selector & AI Generator */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-zinc-700 uppercase tracking-wider">
                Select Message Template
              </label>
              <span className="text-[11px] text-zinc-400">
                Variables auto-fill with lead details
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {templates.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setSelectedTemplateId(tpl.id)}
                  className={`p-2.5 rounded-lg border text-left text-xs transition-all ${
                    selectedTemplateId === tpl.id
                      ? 'border-emerald-500 bg-emerald-50/60 font-semibold text-emerald-900 ring-1 ring-emerald-500'
                      : 'border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50 text-zinc-700'
                  }`}
                >
                  <div className="truncate font-medium">{tpl.name}</div>
                  <div className="text-[10px] text-zinc-400 truncate mt-0.5">
                    {tpl.description}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* AI Follow-up Copywriter Bar */}
          <div className="p-3 bg-linear-to-r from-indigo-50 via-purple-50 to-emerald-50 rounded-xl border border-indigo-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
              <div>
                <div className="text-xs font-bold text-indigo-950">
                  AI Smart Copy Assistant (Gemini)
                </div>
                <div className="text-[11px] text-zinc-600">
                  Generate tailored WhatsApp copy based on lead stage & tone
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={selectedTone}
                onChange={(e) => setSelectedTone(e.target.value as any)}
                className="text-xs bg-white border border-zinc-300 rounded-lg px-2.5 py-1.5 font-medium text-zinc-700 shadow-xs focus:ring-1 focus:ring-indigo-500"
              >
                <option value="friendly">Friendly & Consultative</option>
                <option value="urgent">Urgent / Slot Deadline</option>
                <option value="value">Value & Case Study</option>
                <option value="discount">Special Discount Offer</option>
              </select>

              <button
                type="button"
                onClick={handleGenerateAICopy}
                disabled={isGeneratingAI}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-50 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {isGeneratingAI ? 'Crafting...' : 'AI Craft'}
              </button>
            </div>
          </div>

          {/* Message Textarea */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-zinc-700 uppercase tracking-wider">
                WhatsApp Message Preview (Editable)
              </label>
              <button
                type="button"
                onClick={handleCopyText}
                className="flex items-center gap-1 text-[11px] text-zinc-500 hover:text-zinc-900 transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied!' : 'Copy Text'}
              </button>
            </div>

            <div className="relative">
              <textarea
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                rows={6}
                className="w-full text-xs font-sans p-3 bg-zinc-900 text-zinc-100 rounded-xl border border-zinc-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none leading-relaxed"
                placeholder="Type your WhatsApp message..."
              />
              <div className="absolute bottom-2.5 right-3 text-[10px] text-zinc-400">
                {customMessage.length} characters
              </div>
            </div>
          </div>

          {/* Follow-up Scheduler & Log Note */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-zinc-200">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-zinc-500" />
                Next Follow-up Reminder Date
              </label>
              <input
                type="date"
                value={nextFollowUpDate}
                onChange={(e) => setNextFollowUpDate(e.target.value)}
                className="w-full text-xs border border-zinc-300 rounded-lg p-2 focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-zinc-500" />
                Internal Activity Note
              </label>
              <input
                type="text"
                value={activityNote}
                onChange={(e) => setActivityNote(e.target.value)}
                placeholder="e.g. Sent pricing deck, requested callback"
                className="w-full text-xs border border-zinc-300 rounded-lg p-2 focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-zinc-50 border-t border-zinc-200 flex items-center justify-between">
          <div className="text-[11px] text-zinc-500">
            Will open <code className="bg-zinc-200/80 px-1 py-0.5 rounded text-zinc-700">wa.me/{lead.phone}</code> and log to timeline.
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-zinc-600 hover:text-zinc-900 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-100 transition-colors"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleLaunchWhatsApp}
              className="flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 rounded-lg shadow-sm transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              Launch WhatsApp & Log Activity
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
