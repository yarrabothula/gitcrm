import React from 'react';
import {
  Bell,
  Eye,
  MessageSquare,
  Phone,
  X,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { useCRM } from '../../context/CRMContext';
import { buildWhatsAppUrl } from '../../utils/formatters';

interface AgentNotificationToastProps {
  onOpenQuotePortal?: (tokenOrId: string) => void;
  onOpenQuotePreview?: (quoteId: string) => void;
}

export const AgentNotificationToast: React.FC<AgentNotificationToastProps> = ({
  onOpenQuotePortal,
  onOpenQuotePreview,
}) => {
  const {
    activeToastAlert,
    dismissToastAlert,
    openPhoneCall,
    currentTenant,
    quotations,
  } = useCRM();

  if (!activeToastAlert) return null;

  const quote = quotations.find((q) => q.id === activeToastAlert.quotationId);

  const handleWhatsAppOutreach = () => {
    dismissToastAlert();
    const phone = activeToastAlert.clientPhone;
    const clientName = activeToastAlert.clientName;
    const quoteNum = activeToastAlert.quotationNumber;

    let message = '';
    if (activeToastAlert.type === 'quote_viewed') {
      message = `Hi ${clientName}! 👋 I noticed you were just reviewing our proposal *#${quoteNum}* from *${currentTenant.name}*.\n\nDid you have any quick questions on the deliverables or timelines? Happy to walk you through any details!\n\nBest regards,\n${currentTenant.name} Team`;
    } else if (activeToastAlert.type === 'quote_noted') {
      message = `Hi ${clientName}! 👋 Thanks for leaving a note on proposal *#${quoteNum}*.\n\nRegarding: "${activeToastAlert.noteContent || ''}" — I'd love to address this for you right away!`;
    } else if (activeToastAlert.type === 'quote_accepted') {
      message = `Hi ${clientName}! 🎉 Thank you for officially accepting proposal *#${quoteNum}*! We are preparing the kickoff onboarding and invoice now. Excited to collaborate!`;
    } else {
      message = `Hi ${clientName}! Checking in regarding proposal *#${quoteNum}*.`;
    }

    const url = buildWhatsAppUrl(phone, currentTenant.countryCode, message);
    window.open(url, '_blank');
  };

  const handlePhoneCall = () => {
    dismissToastAlert();
    openPhoneCall({
      name: activeToastAlert.clientName,
      phone: activeToastAlert.clientPhone,
      company: activeToastAlert.clientCompany,
      quotationNumber: activeToastAlert.quotationNumber,
      quotationId: activeToastAlert.quotationId,
      leadId: activeToastAlert.leadId,
      dealValue: quote?.grandTotal,
      currencySymbol: quote?.currencySymbol,
      contextNote: activeToastAlert.message,
    });
  };

  return (
    <div className="fixed top-20 right-4 sm:right-6 z-50 max-w-md w-full animate-in slide-in-from-top-4 fade-in duration-200">
      <div className="bg-slate-900 text-white rounded-2xl p-4 shadow-2xl border border-slate-700/80 backdrop-blur-md">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/30 text-amber-400 flex items-center justify-center shrink-0">
              {activeToastAlert.type === 'quote_viewed' && <Eye className="w-4 h-4" />}
              {activeToastAlert.type === 'quote_noted' && <MessageSquare className="w-4 h-4" />}
              {activeToastAlert.type === 'quote_accepted' && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
              {activeToastAlert.type === 'quote_rejected' && <AlertTriangle className="w-4 h-4 text-red-400" />}
            </div>
            <div>
              <div className="text-xs font-bold text-white flex items-center gap-1.5">
                {activeToastAlert.title}
                <span className="text-[9px] px-1.5 py-0.2 bg-amber-500 text-slate-950 font-black rounded-full uppercase">
                  Live Alert
                </span>
              </div>
              <p className="text-[10px] text-slate-400">
                {activeToastAlert.clientCompany} • #{activeToastAlert.quotationNumber}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={dismissToastAlert}
            className="p-1 text-slate-400 hover:text-white rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Message body */}
        <div className="mt-2.5 text-xs text-slate-300 leading-relaxed bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/50">
          {activeToastAlert.message}
        </div>

        {/* Action Outreach Buttons */}
        <div className="mt-3 flex items-center justify-between gap-2 pt-2 border-t border-slate-800">
          <div className="text-[10px] text-slate-400 font-medium">
            Reach out right now:
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleWhatsAppOutreach}
              className="flex items-center gap-1 px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold shadow-sm transition-colors"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              WhatsApp
            </button>

            <button
              type="button"
              onClick={handlePhoneCall}
              className="flex items-center gap-1 px-2.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold shadow-sm transition-colors"
            >
              <Phone className="w-3.5 h-3.5" />
              Call Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
