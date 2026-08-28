import React, { useState } from 'react';
import {
  X,
  User,
  Building,
  Mail,
  Phone,
  DollarSign,
  Tag,
  FileText,
  UserCheck,
  Flag,
} from 'lucide-react';
import { useCRM } from '../../context/CRMContext';
import { Lead, LeadPriority, LeadSource, LeadStage } from '../../types/crm';

interface LeadFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialLead?: Lead | null;
}

export const LeadFormModal: React.FC<LeadFormModalProps> = ({
  isOpen,
  onClose,
  initialLead,
}) => {
  const { currentTenant, currentUser, tenantUsers, addLead, updateLead, permissions } = useCRM();

  const [name, setName] = useState<string>(initialLead?.name || '');
  const [company, setCompany] = useState<string>(initialLead?.company || '');
  const [email, setEmail] = useState<string>(initialLead?.email || '');
  const [phone, setPhone] = useState<string>(initialLead?.phone || '');
  const [countryCode, setCountryCode] = useState<string>(initialLead?.countryCode || currentTenant.countryCode || '+1');
  const [dealValue, setDealValue] = useState<number>(initialLead?.dealValue || 5000);
  const [currency, setCurrency] = useState<string>(initialLead?.currency || currentTenant.defaultCurrency);
  const [stage, setStage] = useState<LeadStage>(initialLead?.stage || 'new');
  const [priority, setPriority] = useState<LeadPriority>(initialLead?.priority || 'medium');
  const [source, setSource] = useState<LeadSource>(initialLead?.source || 'website');
  const [assignedToUserId, setAssignedToUserId] = useState<string>(
    initialLead?.assignedToUserId || currentUser.id
  );
  const [tagsInput, setTagsInput] = useState<string>(initialLead?.tags.join(', ') || 'Enterprise');
  const [notes, setNotes] = useState<string>(initialLead?.notes || '');
  const [nextFollowUpDate, setNextFollowUpDate] = useState<string>(() => {
    if (initialLead?.nextFollowUpDate) return initialLead.nextFollowUpDate;
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().split('T')[0];
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    if (initialLead) {
      updateLead(initialLead.id, {
        name,
        company,
        email,
        phone,
        countryCode,
        dealValue: Number(dealValue),
        currency,
        stage,
        priority,
        source,
        assignedToUserId,
        tags,
        notes,
        nextFollowUpDate,
      });
    } else {
      addLead({
        name,
        company,
        email,
        phone,
        countryCode,
        dealValue: Number(dealValue),
        currency,
        stage,
        priority,
        source,
        assignedToUserId,
        tags,
        notes,
        nextFollowUpDate,
      });
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl border border-zinc-200 w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between bg-zinc-50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold">
              <User className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-zinc-900">
                {initialLead ? 'Edit Lead Profile' : 'Add New Sales Lead'}
              </h2>
              <p className="text-[11px] text-zinc-500">
                Tenant Workspace: {currentTenant.name}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-zinc-700 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
          {/* Prospect Contact */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Contact Person Name *
              </label>
              <div className="relative">
                <User className="w-3.5 h-3.5 absolute left-3 top-3 text-zinc-400" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. John Doe"
                  className="w-full pl-9 pr-3 py-2 text-xs border border-zinc-300 rounded-lg focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Company / Organization *
              </label>
              <div className="relative">
                <Building className="w-3.5 h-3.5 absolute left-3 top-3 text-zinc-400" />
                <input
                  type="text"
                  required
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g. Acme Corp"
                  className="w-full pl-9 pr-3 py-2 text-xs border border-zinc-300 rounded-lg focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* Email & WhatsApp Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-3.5 h-3.5 absolute left-3 top-3 text-zinc-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="john@acme.com"
                  className="w-full pl-9 pr-3 py-2 text-xs border border-zinc-300 rounded-lg focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                WhatsApp Phone Number *
              </label>
              <div className="flex gap-1.5">
                <select
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="w-24 text-xs border border-zinc-300 rounded-lg px-2 py-2 bg-zinc-50 font-medium"
                >
                  <option value="+1">+1 (US)</option>
                  <option value="+91">+91 (IN)</option>
                  <option value="+44">+44 (UK)</option>
                  <option value="+49">+49 (DE)</option>
                  <option value="+971">+971 (UAE)</option>
                  <option value="+65">+65 (SG)</option>
                  <option value="+61">+61 (AU)</option>
                </select>
                <div className="relative flex-1">
                  <Phone className="w-3.5 h-3.5 absolute left-3 top-3 text-zinc-400" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="4155550192"
                    className="w-full pl-9 pr-3 py-2 text-xs border border-zinc-300 rounded-lg focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Deal Value, Stage, Priority */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Deal Value ({currentTenant.currencySymbol})
              </label>
              <div className="relative">
                <DollarSign className="w-3.5 h-3.5 absolute left-3 top-3 text-zinc-400" />
                <input
                  type="number"
                  min="0"
                  required
                  value={dealValue}
                  onChange={(e) => setDealValue(Number(e.target.value))}
                  className="w-full pl-9 pr-3 py-2 text-xs border border-zinc-300 rounded-lg focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Pipeline Stage
              </label>
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value as LeadStage)}
                className="w-full text-xs border border-zinc-300 rounded-lg p-2 focus:ring-1 focus:ring-indigo-500 capitalize"
              >
                <option value="new">New Lead</option>
                <option value="contacted">Contacted</option>
                <option value="qualified">Qualified</option>
                <option value="proposal_sent">Proposal Sent</option>
                <option value="negotiation">Negotiation</option>
                <option value="won">Won 🎉</option>
                <option value="lost">Lost</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as LeadPriority)}
                className="w-full text-xs border border-zinc-300 rounded-lg p-2 focus:ring-1 focus:ring-indigo-500 capitalize"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent 🔥</option>
              </select>
            </div>
          </div>

          {/* Lead Source & Assigned Sales Rep */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Lead Source
              </label>
              <select
                value={source}
                onChange={(e) => setSource(e.target.value as LeadSource)}
                className="w-full text-xs border border-zinc-300 rounded-lg p-2 focus:ring-1 focus:ring-indigo-500 capitalize"
              >
                <option value="whatsapp">WhatsApp Direct</option>
                <option value="website">Website Inbound</option>
                <option value="referral">Client Referral</option>
                <option value="cold_outreach">Cold Outreach</option>
                <option value="linkedin">LinkedIn</option>
                <option value="expo_event">Trade Expo / Event</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1 flex items-center justify-between">
                <span>Assigned Sales Rep</span>
                {!permissions.canAssignLeads && (
                  <span className="text-[10px] text-amber-600 font-normal">
                    (Requires Manager/Admin to reassign)
                  </span>
                )}
              </label>
              <select
                value={assignedToUserId}
                onChange={(e) => setAssignedToUserId(e.target.value)}
                disabled={!permissions.canAssignLeads && initialLead !== undefined}
                className="w-full text-xs border border-zinc-300 rounded-lg p-2 focus:ring-1 focus:ring-indigo-500 disabled:bg-zinc-100"
              >
                {tenantUsers.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.role.replace('_', ' ')})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Tags & Next Followup */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Tags (Comma separated)
              </label>
              <div className="relative">
                <Tag className="w-3.5 h-3.5 absolute left-3 top-3 text-zinc-400" />
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="Enterprise, Cloud Migration, Urgent"
                  className="w-full pl-9 pr-3 py-2 text-xs border border-zinc-300 rounded-lg focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Next Follow-up Date
              </label>
              <input
                type="date"
                value={nextFollowUpDate}
                onChange={(e) => setNextFollowUpDate(e.target.value)}
                className="w-full text-xs border border-zinc-300 rounded-lg p-2 focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Internal Prospect Notes
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Key pain points, budget authority, timeline expectations..."
              className="w-full text-xs border border-zinc-300 rounded-lg p-2.5 focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          {/* Footer Submit */}
          <div className="pt-3 border-t border-zinc-200 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-zinc-600 hover:text-zinc-900 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-lg shadow-xs transition-colors"
            >
              {initialLead ? 'Save Lead Changes' : 'Create Sales Lead'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
