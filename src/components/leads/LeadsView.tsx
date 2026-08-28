import React, { useState } from 'react';
import {
  Plus,
  Search,
  Filter,
  Kanban,
  Table as TableIcon,
  MessageSquare,
  Phone,
  Building,
  DollarSign,
  Calendar,
  MoreVertical,
  ArrowRight,
  User,
  Sparkles,
  ExternalLink,
  ChevronRight,
  Tag,
  Clock,
  AlertTriangle,
  Flame,
} from 'lucide-react';
import { useCRM } from '../../context/CRMContext';
import { Lead, LeadPriority, LeadStage } from '../../types/crm';
import { PriorityBadge, StageBadge } from '../common/Badge';
import { FollowUpBadge } from '../common/FollowUpBadge';
import { formatCurrency, formatDate, buildWhatsAppUrl, getFollowUpStatus } from '../../utils/formatters';

interface LeadsViewProps {
  onOpenCreateLead: () => void;
  onSelectLead: (lead: Lead) => void;
  onOpenWhatsApp: (lead: Lead) => void;
  onEditLead: (lead: Lead) => void;
}

const STAGES: { id: LeadStage; label: string; color: string; border: string }[] = [
  { id: 'new', label: 'New Inquiries', color: 'bg-blue-50/80', border: 'border-blue-200' },
  { id: 'contacted', label: 'Contacted', color: 'bg-purple-50/80', border: 'border-purple-200' },
  { id: 'qualified', label: 'Qualified', color: 'bg-indigo-50/80', border: 'border-indigo-200' },
  { id: 'proposal_sent', label: 'Proposal Sent', color: 'bg-amber-50/80', border: 'border-amber-200' },
  { id: 'negotiation', label: 'Negotiation', color: 'bg-orange-50/80', border: 'border-orange-200' },
  { id: 'won', label: 'Closed Won 🎉', color: 'bg-emerald-50/80', border: 'border-emerald-200' },
  { id: 'lost', label: 'Closed Lost', color: 'bg-rose-50/80', border: 'border-rose-200' },
];

export const LeadsView: React.FC<LeadsViewProps> = ({
  onOpenCreateLead,
  onSelectLead,
  onOpenWhatsApp,
  onEditLead,
}) => {
  const {
    leads,
    currentTenant,
    tenantUsers,
    updateLeadStage,
    currentUser,
    permissions,
  } = useCRM();

  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');
  const [searchTerm, setSearchTerm] = useState('');
  const [stageFilter, setStageFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [repFilter, setRepFilter] = useState<string>('all');
  const [followUpFilter, setFollowUpFilter] = useState<string>('all');

  // Filter leads
  const filteredLeads = leads.filter((lead) => {
    const matchesSearch =
      lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.phone.includes(searchTerm) ||
      lead.tags.some((t) => t.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStage = stageFilter === 'all' || lead.stage === stageFilter;
    const matchesPriority = priorityFilter === 'all' || lead.priority === priorityFilter;
    const matchesRep = repFilter === 'all' || lead.assignedToUserId === repFilter;

    const fuStatus = getFollowUpStatus(lead.nextFollowUpDate);
    const matchesFollowUp =
      followUpFilter === 'all' ||
      (followUpFilter === 'urgent' && fuStatus.isUrgent) ||
      (followUpFilter === 'overdue' && fuStatus.status === 'overdue') ||
      (followUpFilter === 'today' && fuStatus.status === 'today') ||
      (followUpFilter === 'upcoming' && (fuStatus.status === 'upcoming' || fuStatus.status === 'tomorrow'));

    return matchesSearch && matchesStage && matchesPriority && matchesRep && matchesFollowUp;
  });

  const totalPipeline = filteredLeads.reduce((acc, l) => acc + l.dealValue, 0);
  const urgentFollowUpsCount = leads.filter((l) => getFollowUpStatus(l.nextFollowUpDate).isUrgent).length;

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto font-sans text-slate-900">
      {/* Header & Metric Highlights */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            Leads & Pipeline
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold border border-blue-200">
              {leads.length} Total Prospects
            </span>
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Manage customer prospects, execute manual WhatsApp follow-ups, and track deal stages.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200">
            <button
              type="button"
              onClick={() => setViewMode('kanban')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                viewMode === 'kanban'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Kanban className="w-3.5 h-3.5" />
              Kanban Board
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                viewMode === 'table'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" />
              Table View
            </button>
          </div>

          <button
            type="button"
            id="add-lead-main-btn"
            onClick={onOpenCreateLead}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-lg shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add New Lead
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search leads by name, company, phone, tags..."
            className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 bg-slate-50 text-slate-800"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Priority */}
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50 font-medium text-slate-700"
          >
            <option value="all">All Priorities</option>
            <option value="urgent">Urgent 🔥</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          {/* Follow-up Urgency Filter */}
          <select
            value={followUpFilter}
            onChange={(e) => setFollowUpFilter(e.target.value)}
            className={`text-xs border rounded-lg px-2.5 py-1.5 font-bold transition-colors ${
              followUpFilter !== 'all'
                ? 'bg-rose-50 border-rose-300 text-rose-800'
                : 'bg-slate-50 border-slate-200 text-slate-700'
            }`}
          >
            <option value="all">All Follow-ups</option>
            <option value="urgent">
              Urgent Action Required ({urgentFollowUpsCount}) 🔥
            </option>
            <option value="overdue">Overdue Only ⚠️</option>
            <option value="today">Due Today ⚡</option>
            <option value="upcoming">Upcoming</option>
          </select>

          {/* Assigned Rep */}
          <select
            value={repFilter}
            onChange={(e) => setRepFilter(e.target.value)}
            className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50 font-medium text-slate-700"
          >
            <option value="all">All Sales Reps</option>
            {tenantUsers.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>

          {/* Summary Pills */}
          <div className="text-xs font-semibold px-3 py-1.5 bg-blue-50 text-blue-800 rounded-lg border border-blue-100">
            Pipeline: {formatCurrency(totalPipeline, currentTenant.defaultCurrency, currentTenant.currencySymbol)}
          </div>
        </div>
      </div>

      {/* View Mode 1: Kanban Board */}
      {viewMode === 'kanban' && (
        <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-7 gap-4 overflow-x-auto pb-4 items-start">
          {STAGES.map((col) => {
            const colLeads = filteredLeads.filter((l) => l.stage === col.id);
            const colValue = colLeads.reduce((acc, l) => acc + l.dealValue, 0);

            return (
              <div
                key={col.id}
                className="bg-slate-100/70 rounded-xl p-3 flex flex-col border border-slate-200 min-w-[240px] md:min-w-0"
              >
                {/* Column Header */}
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-200 px-1">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-xs text-slate-800">{col.label}</span>
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-white text-slate-600 border border-slate-200">
                      {colLeads.length}
                    </span>
                  </div>
                  <span className="text-[10px] font-semibold text-slate-500">
                    {formatCurrency(colValue, currentTenant.defaultCurrency, currentTenant.currencySymbol)}
                  </span>
                </div>

                {/* Lead Cards List */}
                <div className="space-y-3 min-h-[300px]">
                  {colLeads.length === 0 ? (
                    <div className="h-24 flex items-center justify-center border border-dashed border-slate-300 rounded-lg text-[11px] text-slate-400 font-medium">
                      No leads
                    </div>
                  ) : (
                    colLeads.map((lead) => {
                      const rep = tenantUsers.find((u) => u.id === lead.assignedToUserId);
                      const fuStatus = getFollowUpStatus(lead.nextFollowUpDate);

                      return (
                        <div
                          key={lead.id}
                          className={`p-3.5 bg-white rounded-xl border transition-all space-y-2.5 group cursor-pointer ${
                            fuStatus.status === 'overdue'
                              ? 'border-rose-400 ring-1 ring-rose-300/50 hover:border-rose-500 hover:shadow-md'
                              : fuStatus.status === 'today'
                              ? 'border-amber-400 ring-1 ring-amber-300/50 hover:border-amber-500 hover:shadow-md'
                              : 'border-slate-200 hover:border-blue-400 hover:shadow-sm'
                          }`}
                          onClick={() => onSelectLead(lead)}
                        >
                          {/* Card Top */}
                          <div className="flex items-start justify-between gap-1">
                            <div>
                              <h3 className="text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1">
                                {lead.name}
                              </h3>
                              <div className="text-[11px] text-slate-500 font-medium line-clamp-1">
                                {lead.company}
                              </div>
                            </div>
                            <PriorityBadge priority={lead.priority} />
                          </div>

                          {/* Deal Value */}
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-slate-900 text-sm">
                              {formatCurrency(lead.dealValue, lead.currency)}
                            </span>
                            <span className="text-[10px] text-slate-400 capitalize">
                              via {lead.source.replace('_', ' ')}
                            </span>
                          </div>

                          {/* Next Follow-up Urgency Highlight */}
                          <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between gap-1">
                            <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                              Follow-up:
                            </span>
                            <FollowUpBadge dateString={lead.nextFollowUpDate} size="sm" />
                          </div>

                          {/* WhatsApp Quick Launcher Button on Card */}
                          <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenWhatsApp(lead);
                              }}
                              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md font-bold text-xs transition-colors ${
                                fuStatus.isUrgent
                                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                                  : 'bg-green-100 text-green-700 hover:bg-green-200'
                              }`}
                              title="Send WhatsApp Follow-up"
                            >
                              <MessageSquare className="w-3 h-3" />
                              WhatsApp
                            </button>

                            {/* Rep Avatar */}
                            <div className="flex items-center gap-1" title={`Assigned to ${rep?.name || 'Rep'}`}>
                              <img
                                src={rep?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                                alt={rep?.name}
                                className="w-5 h-5 rounded-full object-cover border border-slate-200"
                              />
                              <span className="text-[10px] text-slate-500 truncate max-w-[60px]">
                                {rep?.name.split(' ')[0]}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* View Mode 2: Table View */}
      {viewMode === 'table' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="p-3.5">Prospect & Company</th>
                  <th className="p-3.5">Stage</th>
                  <th className="p-3.5">Deal Value</th>
                  <th className="p-3.5">Priority</th>
                  <th className="p-3.5">WhatsApp / Phone</th>
                  <th className="p-3.5">Assigned Rep</th>
                  <th className="p-3.5">Next Follow-up</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredLeads.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-slate-400">
                      No leads match your filter criteria.
                    </td>
                  </tr>
                ) : (
                  filteredLeads.map((lead) => {
                    const rep = tenantUsers.find((u) => u.id === lead.assignedToUserId);
                    const fuStatus = getFollowUpStatus(lead.nextFollowUpDate);

                    return (
                      <tr
                        key={lead.id}
                        onClick={() => onSelectLead(lead)}
                        className={`hover:bg-slate-50 cursor-pointer transition-colors ${
                          fuStatus.status === 'overdue'
                            ? 'bg-rose-50/20'
                            : fuStatus.status === 'today'
                            ? 'bg-amber-50/20'
                            : ''
                        }`}
                      >
                        <td className="p-3.5">
                          <div className="font-bold text-slate-900">{lead.name}</div>
                          <div className="text-[11px] text-slate-500">{lead.company}</div>
                        </td>
                        <td className="p-3.5">
                          <StageBadge stage={lead.stage} />
                        </td>
                        <td className="p-3.5 font-bold text-slate-900">
                          {formatCurrency(lead.dealValue, lead.currency)}
                        </td>
                        <td className="p-3.5">
                          <PriorityBadge priority={lead.priority} />
                        </td>
                        <td className="p-3.5">
                          <div className="font-medium text-slate-800">
                            {lead.countryCode || currentTenant.countryCode} {lead.phone}
                          </div>
                          <div className="text-[10px] text-slate-400 capitalize">
                            {lead.source.replace('_', ' ')}
                          </div>
                        </td>
                        <td className="p-3.5">
                          <div className="flex items-center gap-1.5">
                            <img
                              src={rep?.avatarUrl}
                              alt={rep?.name}
                              className="w-5 h-5 rounded-full object-cover border border-slate-200"
                            />
                            <span className="font-medium text-slate-700">{rep?.name || 'Unassigned'}</span>
                          </div>
                        </td>
                        <td className="p-3.5">
                          <FollowUpBadge dateString={lead.nextFollowUpDate} size="sm" />
                        </td>
                        <td className="p-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => onOpenWhatsApp(lead)}
                              className="flex items-center gap-1 bg-green-100 text-green-700 px-2.5 py-1 text-xs font-bold rounded-lg hover:bg-green-200 transition-colors"
                            >
                              <MessageSquare className="w-3.5 h-3.5 text-green-600" />
                              WhatsApp
                            </button>
                            <button
                              type="button"
                              onClick={() => onSelectLead(lead)}
                              className="p-1.5 text-slate-400 hover:text-slate-800 rounded-md"
                            >
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
