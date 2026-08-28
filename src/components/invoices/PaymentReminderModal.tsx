import React, { useState, useEffect } from 'react';
import {
  X,
  MessageSquare,
  Sparkles,
  Send,
  AlertTriangle,
  Clock,
  DollarSign,
  Copy,
  Check,
  Building,
  CheckCircle2,
} from 'lucide-react';
import { useCRM } from '../../context/CRMContext';
import { Invoice } from '../../types/crm';
import { buildWhatsAppUrl, formatCurrency, formatDate, getDaysDifference } from '../../utils/formatters';

interface PaymentReminderModalProps {
  invoice: Invoice;
  isOpen: boolean;
  onClose: () => void;
}

export const PaymentReminderModal: React.FC<PaymentReminderModalProps> = ({
  invoice,
  isOpen,
  onClose,
}) => {
  const { currentTenant, currentUser, sendPaymentReminder } = useCRM();

  const daysDiff = getDaysDifference(invoice.dueDate);
  const isOverdue = daysDiff < 0;
  const daysOverdue = isOverdue ? Math.abs(daysDiff) : 0;

  const [tone, setTone] = useState<'gentle' | 'firm' | 'urgent' | 'final_notice'>(
    isOverdue ? (daysOverdue > 10 ? 'firm' : 'gentle') : 'gentle'
  );
  const [message, setMessage] = useState<string>('');
  const [isGeneratingAI, setIsGeneratingAI] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  // Default reminder template
  useEffect(() => {
    const overdueText = isOverdue
      ? `This invoice is currently *${daysOverdue} days past due* (Due on ${formatDate(invoice.dueDate)}).`
      : `Friendly reminder that this payment is scheduled for *${formatDate(invoice.dueDate)}*.`;

    const defaultMsg = `Dear ${invoice.clientName},\n\nHope you are doing well. This is a payment reminder regarding *Invoice #${invoice.invoiceNumber}* for *${invoice.clientCompany}*.\n\n• Amount Outstanding: *${invoice.currencySymbol}${invoice.amountDue.toLocaleString()}*\n• ${overdueText}\n\nBank Transfer Details:\nBank: ${currentTenant.bankDetails.bankName}\nAccount: ${currentTenant.bankDetails.accountNumber}\nIFSC/Routing: ${currentTenant.bankDetails.routingOrIfsc}\n${currentTenant.bankDetails.upiId ? `UPI: ${currentTenant.bankDetails.upiId}\n` : ''}\nKindly share the transfer receipt once executed.\n\nThank you,\n${currentUser.name}\n${currentTenant.name}`;

    setMessage(defaultMsg);
  }, [invoice, currentTenant, currentUser, isOverdue, daysOverdue]);

  if (!isOpen) return null;

  const handleGenerateAIReminder = async () => {
    setIsGeneratingAI(true);
    try {
      const response = await fetch('/api/ai/generate-payment-reminder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientName: invoice.clientName,
          clientCompany: invoice.clientCompany,
          invoiceNumber: invoice.invoiceNumber,
          amountDue: invoice.amountDue,
          dueDate: invoice.dueDate,
          currency: invoice.currency,
          daysOverdue,
          tone,
          companyName: currentTenant.name,
          bankDetails: currentTenant.bankDetails,
        }),
      });

      const data = await response.json();
      if (data.success && data.message) {
        setMessage(data.message);
      }
    } catch (err) {
      console.warn('AI fallback reminder', err);
    } finally {
      setIsGeneratingAI(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(message);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleLaunchWhatsApp = () => {
    sendPaymentReminder(invoice.id, 'whatsapp', message);
    const url = buildWhatsAppUrl(invoice.clientPhone, currentTenant.countryCode, message);
    window.open(url, '_blank');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl border border-zinc-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className={`px-6 py-4 border-b flex items-center justify-between ${
          isOverdue ? 'bg-rose-50/80 border-rose-200' : 'bg-amber-50/80 border-amber-200'
        }`}>
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white ${
              isOverdue ? 'bg-rose-600' : 'bg-amber-600'
            }`}>
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-zinc-900 flex items-center gap-2">
                WhatsApp Payment Reminder
                {isOverdue ? (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 font-bold">
                    {daysOverdue} Days Overdue
                  </span>
                ) : (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-semibold">
                    Due in {daysDiff} Days
                  </span>
                )}
              </h2>
              <p className="text-xs text-zinc-500">
                Invoice #{invoice.invoiceNumber} • To: <strong className="text-zinc-800">{invoice.clientName}</strong> ({invoice.clientCompany})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-zinc-700 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {/* Invoice Stat Banner */}
          <div className="grid grid-cols-3 gap-3 p-3 bg-zinc-50 rounded-xl border border-zinc-200 text-xs">
            <div>
              <div className="text-[11px] text-zinc-400">Amount Due</div>
              <div className="font-black text-rose-600 text-sm">
                {invoice.currencySymbol}{invoice.amountDue.toLocaleString()}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-zinc-400">Invoice Due Date</div>
              <div className="font-semibold text-zinc-800">{formatDate(invoice.dueDate)}</div>
            </div>
            <div>
              <div className="text-[11px] text-zinc-400">Total Reminders Sent</div>
              <div className="font-bold text-indigo-600">{invoice.remindersSent.length} Times</div>
            </div>
          </div>

          {/* AI Generator Controls */}
          <div className="p-3 bg-linear-to-r from-amber-50 to-rose-50 rounded-xl border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-zinc-900 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                AI Smart Reminder Tuner (Gemini)
              </div>
              <div className="text-[11px] text-zinc-600">Adjust escalation tone based on delay</div>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value as any)}
                className="text-xs bg-white border border-zinc-300 rounded-lg px-2.5 py-1.5 font-medium text-zinc-700 shadow-xs"
              >
                <option value="gentle">Gentle & Polite</option>
                <option value="firm">Firm & Professional</option>
                <option value="urgent">Urgent / Priority</option>
                <option value="final_notice">Final Notice / Hold Work</option>
              </select>

              <button
                type="button"
                onClick={handleGenerateAIReminder}
                disabled={isGeneratingAI}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold shadow-xs transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {isGeneratingAI ? 'Crafting...' : 'AI Rewrite'}
              </button>
            </div>
          </div>

          {/* WhatsApp Text Preview */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-zinc-700 uppercase tracking-wider">
                WhatsApp Reminder Message
              </label>
              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center gap-1 text-[11px] text-zinc-500 hover:text-zinc-900"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <textarea
              rows={8}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full text-xs font-sans p-3 bg-zinc-900 text-zinc-100 rounded-xl border border-zinc-800 focus:ring-2 focus:ring-emerald-500 leading-relaxed"
            />
          </div>

          {/* Previous Reminders Log */}
          {invoice.remindersSent.length > 0 && (
            <div className="pt-2 border-t border-zinc-200">
              <div className="text-[11px] font-bold text-zinc-500 uppercase mb-1.5">
                Previous Reminders History
              </div>
              <div className="space-y-1.5 max-h-28 overflow-y-auto">
                {invoice.remindersSent.map((rem) => (
                  <div
                    key={rem.id}
                    className="p-2 bg-zinc-50 rounded-lg border border-zinc-200 text-[11px] text-zinc-600 flex items-center justify-between"
                  >
                    <span>Sent via {rem.channel} by {rem.sentByName}</span>
                    <span className="text-zinc-400 font-medium">{formatDate(rem.sentAt)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-zinc-50 border-t border-zinc-200 flex items-center justify-between">
          <span className="text-xs text-zinc-500">
            Will open WhatsApp chat with {invoice.clientPhone} and log reminder history.
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-zinc-600 hover:text-zinc-900 bg-white border border-zinc-200 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleLaunchWhatsApp}
              className="flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              Dispatch WhatsApp Reminder
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
