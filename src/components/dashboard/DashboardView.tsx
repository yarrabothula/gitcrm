import React from 'react';
import {
  TrendingUp,
  Users,
  Receipt,
  DollarSign,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  MessageSquare,
  ArrowUpRight,
  Shield,
  FileText,
  Clock,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import { useCRM } from '../../context/CRMContext';
import { Lead, Invoice, Quotation } from '../../types/crm';
import { StageBadge, PriorityBadge, InvoiceStatusBadge } from '../common/Badge';
import { formatCurrency, formatDate, getDaysDifference } from '../../utils/formatters';

interface DashboardViewProps {
  onOpenLead: (lead: Lead) => void;
  onOpenWhatsApp: (lead: Lead) => void;
  onOpenInvoice: (invoice: Invoice) => void;
  onOpenReminder: (invoice: Invoice) => void;
  onOpenCreateLead: () => void;
  onOpenCreateQuote: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  onOpenLead,
  onOpenWhatsApp,
  onOpenInvoice,
  onOpenReminder,
  onOpenCreateLead,
  onOpenCreateQuote,
}) => {
  const {
    currentTenant,
    currentUser,
    tenantUsers,
    leads,
    quotations,
    invoices,
    permissions,
  } = useCRM();

  // Metrics computation
  const wonLeads = leads.filter((l) => l.stage === 'won');
  const wonRevenue = wonLeads.reduce((acc, l) => acc + l.dealValue, 0);

  const activePipelineLeads = leads.filter((l) => l.stage !== 'won' && l.stage !== 'lost');
  const activePipelineValue = activePipelineLeads.reduce((acc, l) => acc + l.dealValue, 0);

  const totalInvoiced = invoices.reduce((acc, i) => acc + i.grandTotal, 0);
  const totalCollected = invoices.reduce((acc, i) => acc + i.amountPaid, 0);
  const collectionRate = totalInvoiced > 0 ? Math.round((totalCollected / totalInvoiced) * 100) : 0;

  const overdueInvoices = invoices.filter(
    (i) => i.status === 'overdue' || (i.status === 'pending' && getDaysDifference(i.dueDate) < 0)
  );
  const overdueTotal = overdueInvoices.reduce((acc, i) => acc + i.amountDue, 0);

  // Urgent today
  const today = new Date().toISOString().split('T')[0];
  const followupsToday = leads.filter((l) => l.nextFollowUpDate <= today && l.stage !== 'won' && l.stage !== 'lost');

  // Stages count for visual pipeline
  const stageBreakdown = [
    { key: 'new', label: 'New', count: leads.filter((l) => l.stage === 'new').length, color: 'bg-blue-500' },
    { key: 'contacted', label: 'Contacted', count: leads.filter((l) => l.stage === 'contacted').length, color: 'bg-purple-500' },
    { key: 'qualified', label: 'Qualified', count: leads.filter((l) => l.stage === 'qualified').length, color: 'bg-indigo-500' },
    { key: 'proposal_sent', label: 'Proposal', count: leads.filter((l) => l.stage === 'proposal_sent').length, color: 'bg-amber-500' },
    { key: 'negotiation', label: 'Negotiation', count: leads.filter((l) => l.stage === 'negotiation').length, color: 'bg-orange-500' },
    { key: 'won', label: 'Closed Won', count: wonLeads.length, color: 'bg-emerald-500' },
  ];

  // Rep Leaderboard
  const repStats = tenantUsers.map((u) => {
    const userLeads = leads.filter((l) => l.assignedToUserId === u.id);
    const userWon = userLeads.filter((l) => l.stage === 'won');
    const userRevenue = userWon.reduce((acc, l) => acc + l.dealValue, 0);
    const conversionRate = userLeads.length > 0 ? Math.round((userWon.length / userLeads.length) * 100) : 0;
    return {
      user: u,
      totalLeads: userLeads.length,
      wonCount: userWon.length,
      revenue: userRevenue,
      conversionRate,
    };
  }).sort((a, b) => b.revenue - a.revenue);

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto font-sans text-slate-900">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Sales Overview</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Welcome back, {currentUser.name}. Track pipeline progression and automated customer communications for {currentTenant.name}.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenCreateLead}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-lg shadow-sm transition-colors"
          >
            + Add New Lead
          </button>
          {permissions.canCreateQuotes && (
            <button
              type="button"
              onClick={onOpenCreateQuote}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 active:bg-slate-100 border border-slate-200 rounded-lg shadow-sm transition-colors"
            >
              + Create Quote
            </button>
          )}
        </div>
      </div>

      {/* 4 Metric Cards in Clean Minimalist Design Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Metric 1: Deals Won / Won Revenue */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs text-slate-500 font-medium mb-1">Won Revenue</p>
          <p className="text-2xl font-bold text-slate-900">
            {formatCurrency(wonRevenue, currentTenant.defaultCurrency, currentTenant.currencySymbol)}
          </p>
          <span className="text-[10px] text-green-600 font-bold mt-1 inline-block">
            {wonLeads.length} deals closed won
          </span>
        </div>

        {/* Metric 2: Active Pipeline */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs text-slate-500 font-medium mb-1">Active Pipeline Value</p>
          <p className="text-2xl font-bold text-slate-900">
            {formatCurrency(activePipelineValue, currentTenant.defaultCurrency, currentTenant.currencySymbol)}
          </p>
          <span className="text-[10px] text-blue-600 font-bold mt-1 inline-block">
            Across {activePipelineLeads.length} open prospects
          </span>
        </div>

        {/* Metric 3: Overdue Invoices */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs text-slate-500 font-medium mb-1">Pending / Overdue Invoices</p>
          <p className="text-2xl font-bold text-red-500">
            {formatCurrency(overdueTotal, currentTenant.defaultCurrency, currentTenant.currencySymbol)}
          </p>
          <span className="text-[10px] text-slate-400 mt-1 inline-block">
            {overdueInvoices.length} require payment reminder
          </span>
        </div>

        {/* Metric 4: Blue Highlight Card (Collection Rate & Target) */}
        <div className="bg-blue-600 text-white p-5 rounded-xl border border-blue-600 shadow-sm flex flex-col justify-between">
          <div>
            <p className="text-xs opacity-80 font-medium mb-1">Invoice Collection Rate</p>
            <p className="text-2xl font-bold">{collectionRate}%</p>
          </div>
          <div className="mt-3">
            <div className="w-full bg-blue-900/30 rounded-full h-1.5">
              <div
                className="bg-white h-1.5 rounded-full transition-all"
                style={{ width: `${Math.min(collectionRate, 100)}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[10px] opacity-80 mt-1">
              <span>{formatCurrency(totalCollected, currentTenant.defaultCurrency, currentTenant.currencySymbol)}</span>
              <span>Target: {formatCurrency(totalInvoiced, currentTenant.defaultCurrency, currentTenant.currencySymbol)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Visual Pipeline Funnel */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">Sales Funnel Distribution</h3>
          <span className="text-xs text-slate-400">{leads.length} Total Leads</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {stageBreakdown.map((s) => (
            <div key={s.key} className="p-3 bg-slate-50 rounded-lg border border-slate-200/80">
              <div className="flex items-center gap-1.5 mb-1">
                <span className={`w-2 h-2 rounded-full ${s.color}`} />
                <span className="text-xs font-semibold text-slate-600">{s.label}</span>
              </div>
              <div className="text-lg font-bold text-slate-900">{s.count}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Grid: Urgent Action Stream & Team Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Urgent Action Stream */}
        <div className="lg:col-span-2 space-y-6">
          {/* Overdue Payment Reminders Box */}
          {overdueInvoices.length > 0 && (
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                    Overdue Invoices Requiring WhatsApp Reminders
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Click "Send WhatsApp" to dispatch personalized payment follow-ups
                  </p>
                </div>
                <span className="text-xs font-bold text-red-600 bg-red-50 border border-red-200 px-2.5 py-0.5 rounded-full">
                  {overdueInvoices.length} Overdue
                </span>
              </div>

              <div className="space-y-3">
                {overdueInvoices.map((inv) => {
                  const daysDiff = Math.abs(getDaysDifference(inv.dueDate));
                  return (
                    <div
                      key={inv.id}
                      className="p-4 bg-slate-50 rounded-xl border border-slate-200 border-l-4 border-l-red-500 flex items-center justify-between text-xs"
                    >
                      <div>
                        <div className="font-bold text-slate-900 flex items-center gap-2">
                          #{inv.invoiceNumber} • {inv.clientName} ({inv.clientCompany})
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          Due on {formatDate(inv.dueDate)} ({daysDiff} days overdue)
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="font-bold text-slate-900 text-sm">
                          {inv.currencySymbol}{inv.amountDue.toLocaleString()}
                        </span>
                        <button
                          type="button"
                          onClick={() => onOpenReminder(inv)}
                          className="flex items-center gap-1.5 bg-green-100 text-green-700 px-3 py-1.5 rounded-lg font-bold hover:bg-green-200 text-xs transition-colors shadow-none"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          Send WhatsApp
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Today's Follow-up Schedule */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-blue-600" />
                  Today's Lead Follow-up Schedule
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Direct prospect outreach pipeline
                </p>
              </div>
              <span className="text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-full">
                {followupsToday.length} Due
              </span>
            </div>

            <div className="space-y-3">
              {followupsToday.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400">
                  No pending follow-ups due today. You are completely caught up!
                </div>
              ) : (
                followupsToday.map((lead) => {
                  const rep = tenantUsers.find((u) => u.id === lead.assignedToUserId);
                  return (
                    <div
                      key={lead.id}
                      onClick={() => onOpenLead(lead)}
                      className="p-4 bg-slate-50 hover:bg-blue-50/40 rounded-xl border border-slate-200 border-l-4 border-l-blue-500 flex items-center justify-between text-xs cursor-pointer transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-xs">
                          {lead.name.charAt(0)}
                        </div>
                        <div>
                          <div className="font-bold text-slate-900">{lead.name}</div>
                          <div className="text-[11px] text-slate-500">
                            {lead.company} • Rep: {rep?.name || 'Unassigned'}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-right hidden sm:block">
                          <div className="font-bold text-slate-900">
                            {formatCurrency(lead.dealValue, lead.currency)}
                          </div>
                          <StageBadge stage={lead.stage} />
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenWhatsApp(lead);
                          }}
                          className="flex items-center gap-1.5 bg-green-100 text-green-700 px-3 py-1.5 rounded-lg font-bold hover:bg-green-200 text-xs transition-colors"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          Follow-up
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right Col: Team Rep Performance & Active Permissions */}
        <div className="space-y-6">
          {/* Live Quotation Engagement & View Alerts */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <h3 className="text-sm font-bold text-slate-900">Hot Quotation Engagement</h3>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 font-bold border border-amber-200">
                Live Tracking
              </span>
            </div>

            <div className="space-y-2.5">
              {quotations.filter((q) => (q.viewTracking?.viewCount || 0) > 0 || (q.viewTracking?.clientNotes?.length || 0) > 0).length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                  No proposal views yet. Share unique quote links to track prospect activity!
                </div>
              ) : (
                quotations
                  .filter((q) => (q.viewTracking?.viewCount || 0) > 0)
                  .slice(0, 3)
                  .map((q) => (
                    <div
                      key={q.id}
                      className="p-3 bg-slate-50 hover:bg-amber-50/40 rounded-xl border border-slate-200 text-xs space-y-2 transition-colors"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="font-bold text-slate-900 flex items-center gap-1.5">
                            {q.clientName}
                            <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 font-bold">
                              🔥 {q.viewTracking?.viewCount} {q.viewTracking?.viewCount === 1 ? 'view' : 'views'}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {q.clientCompany} • Proposal #{q.quotationNumber}
                          </div>
                        </div>
                        <div className="font-bold text-slate-900">
                          {q.currencySymbol}{q.grandTotal.toLocaleString()}
                        </div>
                      </div>

                      {q.viewTracking?.clientNotes && q.viewTracking.clientNotes.length > 0 && (
                        <p className="text-[11px] text-slate-600 bg-white p-2 rounded-lg border border-slate-200 italic">
                          "{q.viewTracking.clientNotes[q.viewTracking.clientNotes.length - 1].note}"
                        </p>
                      )}
                    </div>
                  ))
              )}
            </div>
          </div>

          {/* Sales Leaderboard */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900">Sales Leaderboard</h3>
              <span className="text-[10px] text-slate-400 font-semibold uppercase">Won Value</span>
            </div>

            <div className="space-y-3">
              {repStats.map((stat, idx) => (
                <div
                  key={stat.user.id}
                  className="p-3 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition-colors flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-4 font-bold text-slate-400 text-xs text-center">{idx + 1}</span>
                    <img
                      src={stat.user.avatarUrl}
                      alt={stat.user.name}
                      className="w-7 h-7 rounded-full object-cover border border-slate-200"
                    />
                    <div>
                      <div className="font-bold text-slate-900">{stat.user.name}</div>
                      <div className="text-[10px] text-slate-400">
                        {stat.wonCount} won ({stat.conversionRate}% conv.)
                      </div>
                    </div>
                  </div>

                  <div className="text-right font-bold text-slate-900">
                    {formatCurrency(stat.revenue, currentTenant.defaultCurrency, currentTenant.currencySymbol)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Active User Permissions Box */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-blue-600" />
                <h3 className="text-sm font-bold text-slate-900">Active Permissions</h3>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-semibold border border-blue-200 capitalize">
                {currentUser.role.replace('_', ' ')}
              </span>
            </div>

            <div className="space-y-2 text-xs text-slate-600">
              <div className="flex items-center justify-between py-1 border-b border-slate-100">
                <span>Assign Leads</span>
                <span className={permissions.canAssignLeads ? 'text-green-600 font-bold' : 'text-slate-400'}>
                  {permissions.canAssignLeads ? 'Allowed' : 'Restricted'}
                </span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-100">
                <span>Create Quotations</span>
                <span className={permissions.canCreateQuotes ? 'text-green-600 font-bold' : 'text-slate-400'}>
                  {permissions.canCreateQuotes ? 'Allowed' : 'Restricted'}
                </span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-100">
                <span>Manage Invoices</span>
                <span className={permissions.canCreateInvoices ? 'text-green-600 font-bold' : 'text-slate-400'}>
                  {permissions.canCreateInvoices ? 'Allowed' : 'Restricted'}
                </span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-100">
                <span>Record Payments</span>
                <span className={permissions.canRecordPayments ? 'text-green-600 font-bold' : 'text-slate-400'}>
                  {permissions.canRecordPayments ? 'Allowed' : 'Restricted'}
                </span>
              </div>
              <div className="flex items-center justify-between py-1">
                <span>Delete Records</span>
                <span className={permissions.canDeleteRecords ? 'text-green-600 font-bold' : 'text-slate-400'}>
                  {permissions.canDeleteRecords ? 'Allowed' : 'Admin Only'}
                </span>
              </div>
            </div>

            <p className="text-[10px] text-slate-400 pt-2 border-t border-slate-100">
              Tip: Switch perspectives anytime from top-right to test role permissions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
