import React, { useState } from 'react';
import {
  X,
  Building,
  User,
  Phone,
  Mail,
  DollarSign,
  Calendar,
  MessageSquare,
  FileText,
  Receipt,
  Plus,
  ArrowRight,
  Clock,
  Send,
  PhoneCall,
  CheckCircle2,
  AlertCircle,
  Tag,
  Edit2,
  Trash2,
} from 'lucide-react';
import { useCRM } from '../../context/CRMContext';
import { Lead, LeadStage } from '../../types/crm';
import { StageBadge, PriorityBadge } from '../common/Badge';
import { formatCurrency, formatDate, formatDateTime, buildWhatsAppUrl } from '../../utils/formatters';

interface LeadDetailModalProps {
  lead: Lead;
  isOpen: boolean;
  onClose: () => void;
  onOpenWhatsApp: (lead: Lead) => void;
  onOpenCreateQuote: (lead: Lead) => void;
  onEditLead: (lead: Lead) => void;
}

export const LeadDetailModal: React.FC<LeadDetailModalProps> = ({
  lead,
  isOpen,
  onClose,
  onOpenWhatsApp,
  onOpenCreateQuote,
  onEditLead,
}) => {
  const {
    currentTenant,
    currentUser,
    tenantUsers,
    updateLeadStage,
    assignLead,
    deleteLead,
    logLeadActivity,
    quotations,
    invoices,
    permissions,
  } = useCRM();

  const [newNote, setNewNote] = useState('');
  const [activityType, setActivityType] = useState<'note' | 'call' | 'meeting' | 'whatsapp'>('note');
  const [activeTab, setActiveTab] = useState<'timeline' | 'quotes' | 'invoices'>('timeline');

  if (!isOpen) return null;

  const assignedRep = tenantUsers.find((u) => u.id === lead.assignedToUserId);
  const leadQuotes = quotations.filter((q) => lead.quotationIds.includes(q.id));
  const leadInvoices = invoices.filter((i) => lead.invoiceIds.includes(i.id));

  const stages: LeadStage[] = ['new', 'contacted', 'qualified', 'proposal_sent', 'negotiation', 'won', 'lost'];

  const handleAddActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;

    const titles: Record<string, string> = {
      note: 'Added Internal Note',
      call: 'Logged Phone Call',
      meeting: 'Logged Client Meeting / Demo',
      whatsapp: 'Logged WhatsApp Message Note',
    };

    logLeadActivity(lead.id, {
      type: activityType,
      title: titles[activityType] || 'Activity Logged',
      note: newNote,
    });

    setNewNote('');
  };

  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to delete lead "${lead.name} - ${lead.company}"?`)) {
      deleteLead(lead.id);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl border border-zinc-200 w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between bg-zinc-50">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-black text-base shadow-xs">
              {lead.name.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base font-bold text-zinc-900">{lead.name}</h2>
                <StageBadge stage={lead.stage} />
                <PriorityBadge priority={lead.priority} />
              </div>
              <div className="text-xs text-zinc-500 flex items-center gap-2 mt-0.5">
                <span className="font-medium text-zinc-700">{lead.company}</span>
                <span>•</span>
                <span>Created {formatDate(lead.createdAt)}</span>
                <span>•</span>
                <span>Source: <strong className="capitalize text-zinc-700">{lead.source.replace('_', ' ')}</strong></span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onEditLead(lead)}
              className="p-2 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-200 rounded-lg transition-colors"
              title="Edit Lead"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            {permissions.canDeleteRecords && (
              <button
                type="button"
                onClick={handleDelete}
                className="p-2 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors"
                title="Delete Lead"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-zinc-400 hover:text-zinc-700 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Stage Progress Ribbon */}
        <div className="px-6 py-3 bg-zinc-100/70 border-b border-zinc-200 overflow-x-auto">
          <div className="flex items-center gap-1.5 min-w-max">
            <span className="text-[11px] font-bold text-zinc-500 uppercase mr-2">Pipeline Stage:</span>
            {stages.map((st, idx) => {
              const isCurrent = lead.stage === st;
              const isPassed = stages.indexOf(lead.stage) >= idx && lead.stage !== 'lost';
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => updateLeadStage(lead.id, st)}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-all flex items-center gap-1.5 ${
                    isCurrent
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : isPassed
                      ? 'bg-indigo-100 text-indigo-800 hover:bg-indigo-200'
                      : 'bg-white text-zinc-600 border border-zinc-200 hover:bg-zinc-50'
                  }`}
                >
                  <span className="capitalize">{st.replace('_', ' ')}</span>
                  {isCurrent && <CheckCircle2 className="w-3 h-3" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content Layout */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-zinc-200">
          {/* Left Column: Lead Specs & Actions */}
          <div className="p-6 space-y-5 bg-zinc-50/40">
            {/* WhatsApp Quick Action Banner */}
            <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4 text-emerald-600" /> WhatsApp Follow-up
                </span>
                <span className="text-[10px] bg-emerald-200 text-emerald-800 px-1.5 py-0.5 rounded font-semibold">
                  1-Click Ready
                </span>
              </div>
              <p className="text-xs text-emerald-800">
                Send manual template or AI-generated follow-up directly to {lead.phone}.
              </p>
              <button
                type="button"
                onClick={() => onOpenWhatsApp(lead)}
                className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-xs transition-colors"
              >
                <Send className="w-3.5 h-3.5" /> Compose WhatsApp Message
              </button>
            </div>

            {/* Quick Metrics */}
            <div className="space-y-3 text-xs">
              <div>
                <span className="text-[11px] text-zinc-400 font-medium">Estimated Deal Value</span>
                <div className="text-xl font-black text-zinc-900 mt-0.5">
                  {formatCurrency(lead.dealValue, lead.currency)}
                </div>
              </div>

              <div className="pt-2 border-t border-zinc-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-zinc-500 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-zinc-400" /> Phone
                  </span>
                  <span className="font-semibold text-zinc-800">
                    {lead.countryCode || currentTenant.countryCode} {lead.phone}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-zinc-500 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-zinc-400" /> Email
                  </span>
                  <span className="font-semibold text-zinc-800 truncate max-w-[140px]">
                    {lead.email || '—'}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-zinc-500 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-zinc-400" /> Next Follow-up
                  </span>
                  <span className="font-bold text-indigo-600">
                    {formatDate(lead.nextFollowUpDate)}
                  </span>
                </div>
              </div>

              {/* Assigned Sales Rep */}
              <div className="pt-2 border-t border-zinc-200">
                <label className="block text-[11px] font-semibold text-zinc-500 mb-1">
                  Assigned Sales Representative
                </label>
                {permissions.canAssignLeads ? (
                  <select
                    value={lead.assignedToUserId}
                    onChange={(e) => assignLead(lead.id, e.target.value)}
                    className="w-full text-xs font-semibold bg-white border border-zinc-300 rounded-lg p-2 focus:ring-1 focus:ring-indigo-500"
                  >
                    {tenantUsers.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.role.replace('_', ' ')})
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="font-bold text-zinc-800 p-2 bg-white rounded-lg border border-zinc-200 flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-zinc-400" />
                    {assignedRep?.name || 'Unassigned'} ({assignedRep?.role})
                  </div>
                )}
              </div>

              {/* Tags */}
              {lead.tags.length > 0 && (
                <div className="pt-2 border-t border-zinc-200">
                  <span className="text-[11px] text-zinc-400 font-medium block mb-1">Tags</span>
                  <div className="flex flex-wrap gap-1">
                    {lead.tags.map((t, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 bg-zinc-200/80 text-zinc-700 rounded text-[11px] font-medium"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Notes */}
              {lead.notes && (
                <div className="pt-2 border-t border-zinc-200">
                  <span className="text-[11px] text-zinc-400 font-medium block mb-1">
                    Initial Lead Description
                  </span>
                  <p className="text-xs text-zinc-700 bg-white p-2.5 rounded-lg border border-zinc-200 leading-relaxed whitespace-pre-line">
                    {lead.notes}
                  </p>
                </div>
              )}
            </div>

            {/* Quote Action */}
            {permissions.canCreateQuotes && (
              <button
                type="button"
                onClick={() => onOpenCreateQuote(lead)}
                className="w-full flex items-center justify-center gap-1.5 py-2 px-3 bg-white hover:bg-zinc-100 text-zinc-800 rounded-lg text-xs font-bold border border-zinc-300 transition-colors shadow-xs"
              >
                <FileText className="w-3.5 h-3.5 text-blue-600" /> Create Quotation for Lead
              </button>
            )}
          </div>

          {/* Right 2 Columns: Timeline & Linked Documents */}
          <div className="md:col-span-2 p-6 flex flex-col space-y-4">
            {/* Tabs */}
            <div className="flex items-center justify-between border-b border-zinc-200 pb-2">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setActiveTab('timeline')}
                  className={`text-xs font-bold pb-2 transition-colors border-b-2 -mb-2 ${
                    activeTab === 'timeline'
                      ? 'border-indigo-600 text-indigo-600'
                      : 'border-transparent text-zinc-500 hover:text-zinc-800'
                  }`}
                >
                  Activity Timeline ({lead.activities.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('quotes')}
                  className={`text-xs font-bold pb-2 transition-colors border-b-2 -mb-2 ${
                    activeTab === 'quotes'
                      ? 'border-indigo-600 text-indigo-600'
                      : 'border-transparent text-zinc-500 hover:text-zinc-800'
                  }`}
                >
                  Quotations ({leadQuotes.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('invoices')}
                  className={`text-xs font-bold pb-2 transition-colors border-b-2 -mb-2 ${
                    activeTab === 'invoices'
                      ? 'border-indigo-600 text-indigo-600'
                      : 'border-transparent text-zinc-500 hover:text-zinc-800'
                  }`}
                >
                  Invoices ({leadInvoices.length})
                </button>
              </div>
            </div>

            {/* Tab 1: Timeline */}
            {activeTab === 'timeline' && (
              <div className="space-y-4 flex-1">
                {/* Log Quick Activity Form */}
                <form onSubmit={handleAddActivity} className="p-3 bg-zinc-50 rounded-xl border border-zinc-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-zinc-700">Log Interaction / Note</span>
                    <div className="flex items-center gap-1 text-xs">
                      {(['note', 'call', 'meeting', 'whatsapp'] as const).map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setActivityType(t)}
                          className={`px-2 py-0.5 rounded text-[11px] font-semibold capitalize ${
                            activityType === t
                              ? 'bg-indigo-600 text-white'
                              : 'bg-zinc-200 text-zinc-600 hover:bg-zinc-300'
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      placeholder="Add follow-up notes, call remarks, decision date..."
                      className="flex-1 text-xs border border-zinc-300 rounded-lg px-3 py-1.5 focus:ring-1 focus:ring-indigo-500 bg-white"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg transition-colors"
                    >
                      Log
                    </button>
                  </div>
                </form>

                {/* Timeline Items */}
                <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                  {lead.activities.length === 0 ? (
                    <div className="p-8 text-center text-xs text-zinc-400">
                      No activities logged yet. Send a WhatsApp message or log a call note above!
                    </div>
                  ) : (
                    lead.activities.map((act) => (
                      <div
                        key={act.id}
                        className="flex items-start gap-3 p-3 bg-white rounded-xl border border-zinc-200 text-xs shadow-2xs"
                      >
                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                            act.type === 'whatsapp'
                              ? 'bg-emerald-100 text-emerald-700'
                              : act.type === 'call'
                              ? 'bg-blue-100 text-blue-700'
                              : act.type === 'meeting'
                              ? 'bg-purple-100 text-purple-700'
                              : act.type === 'quote_sent'
                              ? 'bg-indigo-100 text-indigo-700'
                              : 'bg-zinc-100 text-zinc-700'
                          }`}
                        >
                          {act.type === 'whatsapp' && <MessageSquare className="w-3.5 h-3.5" />}
                          {act.type === 'call' && <PhoneCall className="w-3.5 h-3.5" />}
                          {act.type === 'meeting' && <User className="w-3.5 h-3.5" />}
                          {act.type === 'quote_sent' && <FileText className="w-3.5 h-3.5" />}
                          {act.type === 'status_change' && <CheckCircle2 className="w-3.5 h-3.5" />}
                          {act.type === 'note' && <Clock className="w-3.5 h-3.5" />}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-zinc-900">{act.title}</span>
                            <span className="text-[10px] text-zinc-400">
                              {formatDateTime(act.timestamp)}
                            </span>
                          </div>
                          <div className="text-[11px] text-zinc-500 font-medium">
                            By {act.performedByName}
                          </div>

                          {act.note && (
                            <p className="mt-1 text-zinc-700 bg-zinc-50 p-2 rounded-lg border border-zinc-150 leading-relaxed">
                              {act.note}
                            </p>
                          )}

                          {act.whatsappMessageSent && (
                            <div className="mt-1.5 p-2 bg-emerald-50 rounded-lg border border-emerald-200 text-emerald-900 text-[11px] font-sans">
                              <span className="font-bold block text-[10px] uppercase text-emerald-700 mb-0.5">
                                WhatsApp Content:
                              </span>
                              {act.whatsappMessageSent}
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Tab 2: Linked Quotes */}
            {activeTab === 'quotes' && (
              <div className="space-y-3">
                {leadQuotes.length === 0 ? (
                  <div className="p-8 text-center text-xs text-zinc-400 bg-zinc-50 rounded-xl border border-zinc-200">
                    No quotations generated for this lead yet.
                    {permissions.canCreateQuotes && (
                      <div className="mt-3">
                        <button
                          type="button"
                          onClick={() => onOpenCreateQuote(lead)}
                          className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg font-bold text-xs"
                        >
                          + Create First Quotation
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  leadQuotes.map((q) => (
                    <div
                      key={q.id}
                      className="p-3 bg-white rounded-xl border border-zinc-200 flex items-center justify-between text-xs hover:border-indigo-300 transition-colors"
                    >
                      <div>
                        <div className="font-bold text-zinc-900">{q.quotationNumber}</div>
                        <div className="text-[11px] text-zinc-500">
                          Valid until {q.validUntilDate} • {q.items.length} items
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-black text-zinc-900">
                          {q.currencySymbol}{q.grandTotal.toLocaleString()}
                        </div>
                        <span className="text-[10px] font-semibold text-indigo-600 capitalize">
                          {q.status}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Tab 3: Linked Invoices */}
            {activeTab === 'invoices' && (
              <div className="space-y-3">
                {leadInvoices.length === 0 ? (
                  <div className="p-8 text-center text-xs text-zinc-400 bg-zinc-50 rounded-xl border border-zinc-200">
                    No invoices generated for this lead yet. Invoices are created directly or converted from quotations.
                  </div>
                ) : (
                  leadInvoices.map((inv) => (
                    <div
                      key={inv.id}
                      className="p-3 bg-white rounded-xl border border-zinc-200 flex items-center justify-between text-xs"
                    >
                      <div>
                        <div className="font-bold text-zinc-900">#{inv.invoiceNumber}</div>
                        <div className="text-[11px] text-zinc-500">
                          Due {inv.dueDate} • Paid {inv.currencySymbol}{inv.amountPaid.toLocaleString()}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-black text-zinc-900">
                          {inv.currencySymbol}{inv.grandTotal.toLocaleString()}
                        </div>
                        <span
                          className={`text-[10px] font-bold uppercase ${
                            inv.status === 'paid'
                              ? 'text-emerald-600'
                              : inv.status === 'overdue'
                              ? 'text-rose-600'
                              : 'text-amber-600'
                          }`}
                        >
                          {inv.status.replace('_', ' ')}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
