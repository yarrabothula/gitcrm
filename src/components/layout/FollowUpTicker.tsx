import React, { useState, useEffect } from 'react';
import {
  Bell,
  Flame,
  AlertTriangle,
  Receipt,
  Eye,
  MessageSquare,
  ChevronRight,
  ChevronLeft,
  X,
  Volume2,
  VolumeX,
  Sparkles,
  Phone,
} from 'lucide-react';
import { useCRM } from '../../context/CRMContext';
import { Lead, Invoice } from '../../types/crm';
import { getFollowUpStatus, formatCurrency, getDaysDifference } from '../../utils/formatters';

interface FollowUpTickerProps {
  onOpenWhatsApp: (lead: Lead) => void;
  onOpenInvoiceReminder: (invoice: Invoice) => void;
  onOpenLeadDetail: (lead: Lead) => void;
}

interface TickerItem {
  id: string;
  type: 'followup_overdue' | 'followup_today' | 'invoice_overdue' | 'proposal_view';
  title: string;
  subtitle: string;
  badge: string;
  badgeColor: string;
  actionLabel: string;
  onAction: () => void;
}

export const FollowUpTicker: React.FC<FollowUpTickerProps> = ({
  onOpenWhatsApp,
  onOpenInvoiceReminder,
  onOpenLeadDetail,
}) => {
  const { leads, invoices, quotations, activeAlerts } = useCRM();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  // Compile items
  const items: TickerItem[] = [];

  // 1. Leads with overdue follow-ups
  leads.forEach((lead) => {
    const fu = getFollowUpStatus(lead.nextFollowUpDate);
    if (fu.status === 'overdue') {
      items.push({
        id: `fu-overdue-${lead.id}`,
        type: 'followup_overdue',
        title: `Overdue Follow-up: ${lead.name} (${lead.company})`,
        subtitle: `${fu.label} • Deal value: ${formatCurrency(lead.dealValue, lead.currency)}`,
        badge: 'ACTION OVERDUE',
        badgeColor: 'bg-rose-600 text-white',
        actionLabel: 'WhatsApp Now',
        onAction: () => onOpenWhatsApp(lead),
      });
    } else if (fu.status === 'today') {
      items.push({
        id: `fu-today-${lead.id}`,
        type: 'followup_today',
        title: `Scheduled Today: ${lead.name} (${lead.company})`,
        subtitle: `Action required today • ${formatCurrency(lead.dealValue, lead.currency)}`,
        badge: 'DUE TODAY',
        badgeColor: 'bg-amber-500 text-slate-950 font-black',
        actionLabel: 'Follow Up',
        onAction: () => onOpenWhatsApp(lead),
      });
    }
  });

  // 2. Overdue Invoices
  invoices.forEach((inv) => {
    const days = getDaysDifference(inv.dueDate);
    if (inv.status !== 'paid' && (inv.status === 'overdue' || days < 0)) {
      items.push({
        id: `inv-overdue-${inv.id}`,
        type: 'invoice_overdue',
        title: `Overdue Invoice: #${inv.invoiceNumber} - ${inv.clientCompany}`,
        subtitle: `Due: ${Math.abs(days)} days ago • Outstanding: ${inv.currencySymbol}${inv.amountDue.toLocaleString()}`,
        badge: 'UNPAID INVOICE',
        badgeColor: 'bg-rose-500 text-white',
        actionLabel: 'Send WhatsApp Reminder',
        onAction: () => onOpenInvoiceReminder(inv),
      });
    }
  });

  // 3. Recently viewed proposals
  quotations.forEach((q) => {
    if (q.viewTracking?.viewCount && q.viewTracking.viewCount > 0 && q.status === 'sent') {
      items.push({
        id: `quote-view-${q.id}`,
        type: 'proposal_view',
        title: `Proposal Viewed: #${q.quotationNumber} by ${q.clientName}`,
        subtitle: `Viewed ${q.viewTracking.viewCount} times • Value: ${q.currencySymbol}${q.grandTotal.toLocaleString()}`,
        badge: 'HOT PROSPECT',
        badgeColor: 'bg-blue-600 text-white',
        actionLabel: 'Reach Out',
        onAction: () => {
          const matchedLead = leads.find((l) => l.id === q.leadId);
          if (matchedLead) onOpenWhatsApp(matchedLead);
        },
      });
    }
  });

  // Auto rotate every 5 seconds if not paused
  useEffect(() => {
    if (items.length <= 1 || isPaused) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % items.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [items.length, isPaused]);

  if (isDismissed || items.length === 0) return null;

  const currentItem = items[currentIndex % items.length];

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="bg-slate-900 border-b border-slate-800 text-white px-4 py-2 flex items-center justify-between gap-3 text-xs shadow-inner select-none transition-all"
    >
      <div className="flex items-center gap-3 overflow-hidden flex-1">
        {/* Live Notification Indicator */}
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500"></span>
          </span>
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 hidden sm:inline">
            Follow-up & Live Alerts:
          </span>
        </div>

        {/* Dynamic Ticker Item */}
        <div className="flex items-center gap-2.5 truncate flex-1 animate-in fade-in duration-200">
          <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full shrink-0 ${currentItem.badgeColor}`}>
            {currentItem.badge}
          </span>
          <span className="font-bold text-white truncate text-xs">
            {currentItem.title}
          </span>
          <span className="text-slate-400 text-[11px] truncate hidden md:inline">
            — {currentItem.subtitle}
          </span>
        </div>
      </div>

      {/* Action Controls */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={currentItem.onAction}
          className="flex items-center gap-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-2.5 py-1 rounded-md text-xs font-black transition-colors shadow-xs"
        >
          <MessageSquare className="w-3 h-3" />
          <span>{currentItem.actionLabel}</span>
        </button>

        {/* Carousel controls */}
        {items.length > 1 && (
          <div className="flex items-center gap-0.5 bg-slate-800 rounded-md p-0.5 border border-slate-700">
            <button
              type="button"
              onClick={() => setCurrentIndex((prev) => (prev - 1 + items.length) % items.length)}
              className="p-1 text-slate-400 hover:text-white rounded transition-colors"
              title="Previous Alert"
            >
              <ChevronLeft className="w-3 h-3" />
            </button>
            <span className="text-[10px] font-mono text-slate-400 px-1">
              {currentIndex + 1}/{items.length}
            </span>
            <button
              type="button"
              onClick={() => setCurrentIndex((prev) => (prev + 1) % items.length)}
              className="p-1 text-slate-400 hover:text-white rounded transition-colors"
              title="Next Alert"
            >
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setIsDismissed(true)}
          className="p-1 text-slate-400 hover:text-slate-200 transition-colors rounded"
          title="Dismiss Ticker for Session"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
