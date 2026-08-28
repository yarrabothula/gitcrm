import React, { useState, useEffect } from 'react';
import {
  Building2,
  Users2,
  FileText,
  Receipt,
  PhoneCall,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Flame,
  CreditCard,
  Building,
  Mail,
  Phone,
  ShieldCheck,
  TrendingUp,
  MessageSquare,
  Copy,
  Check,
  ExternalLink,
  ChevronRight,
  Settings2,
  DollarSign,
  Briefcase,
  Share2,
  PieChart,
  UserCheck,
  Plus,
  MapPin,
  Globe,
  Edit2,
} from 'lucide-react';
import { useCRM } from '../../context/CRMContext';
import { Lead, Quotation, Invoice } from '../../types/crm';
import { RoleBadge } from '../common/Badge';
import { FollowUpBadge } from '../common/FollowUpBadge';
import { formatCurrency, formatDate, getDaysDifference, getFollowUpStatus } from '../../utils/formatters';
import { ROLE_LABELS } from '../../utils/rbac';

interface CompanyHomeViewProps {
  onOpenCreateLead: () => void;
  onOpenCreateQuote: (lead?: Lead) => void;
  onOpenCreateInvoice: () => void;
  onOpenWhatsApp: (lead: Lead) => void;
  onOpenLeadDetail: (lead: Lead) => void;
  onOpenQuoteDetail: (quote: Quotation) => void;
  onOpenInvoiceDetail: (invoice: Invoice) => void;
  onNavigateTab: (tab: 'home' | 'dashboard' | 'leads' | 'quotations' | 'invoices' | 'team') => void;
}

export const CompanyHomeView: React.FC<CompanyHomeViewProps> = ({
  onOpenCreateLead,
  onOpenCreateQuote,
  onOpenCreateInvoice,
  onOpenWhatsApp,
  onOpenLeadDetail,
  onOpenQuoteDetail,
  onOpenInvoiceDetail,
  onNavigateTab,
}) => {
  const {
    currentTenant,
    currentUser,
    tenantUsers,
    leads,
    quotations,
    invoices,
    alerts,
    updateCompanySettings,
    setIsAuthModalOpen,
    setAuthModalMode,
    permissions,
  } = useCRM();

  const [copiedBankInfo, setCopiedBankInfo] = useState(false);
  const [isEditingCompany, setIsEditingCompany] = useState(false);
  const [settingsTab, setSettingsTab] = useState<'location' | 'currency' | 'bank'>('location');
  
  // Quick edit form state
  const [editName, setEditName] = useState(currentTenant.name || '');
  const [editIndustry, setEditIndustry] = useState(currentTenant.industry || '');
  const [editCity, setEditCity] = useState(currentTenant.city || '');
  const [editCountry, setEditCountry] = useState(currentTenant.country || '');
  const [editAddress, setEditAddress] = useState(currentTenant.address || '');
  const [editEmail, setEditEmail] = useState(currentTenant.email || '');
  const [editPhone, setEditPhone] = useState(currentTenant.phone || '');
  const [editCountryCode, setEditCountryCode] = useState(currentTenant.countryCode || '+1');
  const [editCurrency, setEditCurrency] = useState(currentTenant.defaultCurrency || 'USD');
  const [editCurrencySymbol, setEditCurrencySymbol] = useState(currentTenant.currencySymbol || '$');
  const [editTaxRate, setEditTaxRate] = useState(currentTenant.defaultTaxRate ?? 18);
  const [editTaxNumber, setEditTaxNumber] = useState(currentTenant.taxRegistrationNumber || '');
  const [editBankName, setEditBankName] = useState(currentTenant.bankDetails?.bankName || '');
  const [editAccountName, setEditAccountName] = useState(currentTenant.bankDetails?.accountName || '');
  const [editAccountNumber, setEditAccountNumber] = useState(currentTenant.bankDetails?.accountNumber || '');
  const [editRouting, setEditRouting] = useState(currentTenant.bankDetails?.routingOrIfsc || '');
  const [editUpiId, setEditUpiId] = useState(currentTenant.bankDetails?.upiId || '');

  // Synchronize edit fields when tenant changes or modal opens
  useEffect(() => {
    setEditName(currentTenant.name || '');
    setEditIndustry(currentTenant.industry || '');
    setEditCity(currentTenant.city || '');
    setEditCountry(currentTenant.country || '');
    setEditAddress(currentTenant.address || '');
    setEditEmail(currentTenant.email || '');
    setEditPhone(currentTenant.phone || '');
    setEditCountryCode(currentTenant.countryCode || '+1');
    setEditCurrency(currentTenant.defaultCurrency || 'USD');
    setEditCurrencySymbol(currentTenant.currencySymbol || '$');
    setEditTaxRate(currentTenant.defaultTaxRate ?? 18);
    setEditTaxNumber(currentTenant.taxRegistrationNumber || '');
    setEditBankName(currentTenant.bankDetails?.bankName || '');
    setEditAccountName(currentTenant.bankDetails?.accountName || '');
    setEditAccountNumber(currentTenant.bankDetails?.accountNumber || '');
    setEditRouting(currentTenant.bankDetails?.routingOrIfsc || '');
    setEditUpiId(currentTenant.bankDetails?.upiId || '');
  }, [currentTenant, isEditingCompany]);

  // Computed metrics
  const activeLeads = leads.filter((l) => l.stage !== 'won' && l.stage !== 'lost');
  const wonLeads = leads.filter((l) => l.stage === 'won');
  const totalPipeline = activeLeads.reduce((acc, l) => acc + l.dealValue, 0);

  const sentQuotes = quotations.filter((q) => q.status === 'sent');
  const acceptedQuotes = quotations.filter((q) => q.status === 'accepted');
  const quotesTotalValue = quotations.reduce((acc, q) => acc + q.grandTotal, 0);

  const totalInvoiced = invoices.reduce((acc, i) => acc + i.grandTotal, 0);
  const totalCollected = invoices.reduce((acc, i) => acc + i.amountPaid, 0);
  const totalOutstanding = invoices.reduce((acc, i) => acc + i.amountDue, 0);
  const overdueInvoices = invoices.filter(
    (i) => i.status === 'overdue' || (i.status === 'pending' && getDaysDifference(i.dueDate) < 0)
  );

  // Urgent followups
  const urgentFollowUps = leads.filter((l) => {
    const fu = getFollowUpStatus(l.nextFollowUpDate);
    return fu.isUrgent || fu.status === 'tomorrow';
  });

  // Recent quotation views / hot prospects
  const hotProspectAlerts = alerts.slice(0, 4);

  // Setup checklist milestones
  const checklist = [
    {
      id: 'step-company-profile',
      title: 'Company & Tax Registration',
      description: `Registered as ${currentTenant.name} (${currentTenant.taxRegistrationNumber || 'Tax ID Configured'})`,
      isComplete: Boolean(currentTenant.name && currentTenant.taxRegistrationNumber),
      actionLabel: 'Edit Profile',
      onAction: () => setIsEditingCompany(true),
    },
    {
      id: 'step-bank-details',
      title: 'Settlement Bank & Remittance',
      description: currentTenant.bankDetails?.bankName
        ? `${currentTenant.bankDetails.bankName} - Account ending in ...${currentTenant.bankDetails.accountNumber.slice(-4)}`
        : 'Set up bank wire or UPI for quotation & invoice settlements',
      isComplete: Boolean(currentTenant.bankDetails?.accountNumber),
      actionLabel: currentTenant.bankDetails?.accountNumber ? 'View Bank' : 'Add Bank Wire',
      onAction: () => setIsEditingCompany(true),
    },
    {
      id: 'step-first-lead',
      title: 'Add Sales Prospects & Follow-ups',
      description: `${leads.length} active leads currently tracked in sales pipeline`,
      isComplete: leads.length > 0,
      actionLabel: '+ Add Prospect',
      onAction: onOpenCreateLead,
    },
    {
      id: 'step-first-quote',
      title: 'Generate Trackable Quotation',
      description: `${quotations.length} itemized proposals with real-time view tracking`,
      isComplete: quotations.length > 0,
      actionLabel: '+ Create Quote',
      onAction: () => onOpenCreateQuote(),
    },
    {
      id: 'step-first-invoice',
      title: 'Issue Invoices & Payment Reminders',
      description: `${invoices.length} invoices generated with automated WhatsApp reminder templates`,
      isComplete: invoices.length > 0,
      actionLabel: '+ Issue Invoice',
      onAction: onOpenCreateInvoice,
    },
    {
      id: 'step-invite-team',
      title: 'Invite Sales Team & Assign Roles',
      description: `${tenantUsers.length} active team members with Role-Based Access Control`,
      isComplete: tenantUsers.length > 1,
      actionLabel: 'Manage Team',
      onAction: () => onNavigateTab('team'),
    },
  ];

  const completedStepsCount = checklist.filter((c) => c.isComplete).length;
  const progressPercent = Math.round((completedStepsCount / checklist.length) * 100);

  const handleCopyRemittance = () => {
    const text = `🏦 *${currentTenant.name} Payment Details:*\n• Bank: ${currentTenant.bankDetails?.bankName}\n• Account Name: ${currentTenant.bankDetails?.accountName}\n• Account Number: ${currentTenant.bankDetails?.accountNumber}\n• Routing/IFSC: ${currentTenant.bankDetails?.routingOrIfsc}${
      currentTenant.bankDetails?.upiId ? `\n• UPI ID: ${currentTenant.bankDetails?.upiId}` : ''
    }\n• Currency: ${currentTenant.defaultCurrency} (${currentTenant.currencySymbol})\n\n_Please mention Invoice or Quotation # in payment remarks._`;
    navigator.clipboard.writeText(text);
    setCopiedBankInfo(true);
    setTimeout(() => setCopiedBankInfo(false), 2500);
  };

  const handleCurrencySelect = (currCode: string) => {
    setEditCurrency(currCode);
    const presets: Record<string, { symbol: string; countryCode: string; defaultTax: number }> = {
      INR: { symbol: '₹', countryCode: '+91', defaultTax: 18 },
      USD: { symbol: '$', countryCode: '+1', defaultTax: 8.5 },
      EUR: { symbol: '€', countryCode: '+49', defaultTax: 19 },
      GBP: { symbol: '£', countryCode: '+44', defaultTax: 20 },
      AED: { symbol: 'د.إ', countryCode: '+971', defaultTax: 5 },
      CAD: { symbol: 'CA$', countryCode: '+1', defaultTax: 13 },
      AUD: { symbol: 'A$', countryCode: '+61', defaultTax: 10 },
      SGD: { symbol: 'S$', countryCode: '+65', defaultTax: 9 },
      SAR: { symbol: '﷼', countryCode: '+966', defaultTax: 15 },
    };
    if (presets[currCode]) {
      setEditCurrencySymbol(presets[currCode].symbol);
      if (!editCountryCode || editCountryCode === '+1') {
        setEditCountryCode(presets[currCode].countryCode);
      }
    }
  };

  const handleSaveCompanyEdit = (e: React.FormEvent) => {
    e.preventDefault();
    updateCompanySettings({
      name: editName.trim() || currentTenant.name,
      industry: editIndustry.trim() || currentTenant.industry,
      city: editCity.trim() || currentTenant.city,
      country: editCountry.trim() || currentTenant.country,
      address: editAddress.trim() || currentTenant.address,
      email: editEmail.trim() || currentTenant.email,
      phone: editPhone.trim() || currentTenant.phone,
      countryCode: editCountryCode.trim() || currentTenant.countryCode,
      defaultCurrency: editCurrency || currentTenant.defaultCurrency,
      currencySymbol: editCurrencySymbol || currentTenant.currencySymbol,
      defaultTaxRate: Number(editTaxRate) || currentTenant.defaultTaxRate,
      taxRegistrationNumber: editTaxNumber.trim() || currentTenant.taxRegistrationNumber,
      bankDetails: {
        ...currentTenant.bankDetails,
        bankName: editBankName.trim() || currentTenant.bankDetails?.bankName || '',
        accountName: editAccountName.trim() || currentTenant.bankDetails?.accountName || '',
        accountNumber: editAccountNumber.trim() || currentTenant.bankDetails?.accountNumber || '',
        routingOrIfsc: editRouting.trim() || currentTenant.bankDetails?.routingOrIfsc || '',
        upiId: editUpiId.trim() || undefined,
      },
    });
    setIsEditingCompany(false);
  };

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-7xl mx-auto font-sans text-slate-900 animate-in fade-in duration-300">
      {/* 1. Welcome & Company Identity Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-blue-950 text-white p-6 md:p-8 shadow-md border border-slate-800">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-white text-base shadow-sm ring-2 ring-white/20"
                style={{ backgroundColor: currentTenant.themeColor || '#2563eb' }}
              >
                {currentTenant.logoInitials}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white">
                    {currentTenant.name}
                  </h1>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
                    Active Workspace
                  </span>
                </div>
                <div className="text-xs text-slate-300 flex flex-wrap items-center gap-2 mt-0.5">
                  <span className="font-medium">{currentTenant.industry}</span>
                  <span>•</span>
                  <button
                    type="button"
                    onClick={() => {
                      setSettingsTab('location');
                      setIsEditingCompany(true);
                    }}
                    className="inline-flex items-center gap-1 hover:text-white bg-slate-800/80 hover:bg-slate-700/80 px-2 py-0.5 rounded text-slate-200 transition-colors border border-slate-700 cursor-pointer"
                    title="Click to edit City & Country location"
                  >
                    <MapPin className="w-3 h-3 text-red-400 shrink-0" />
                    <span>{currentTenant.city ? `${currentTenant.city}, ${currentTenant.country}` : currentTenant.country || 'Set City & Country'}</span>
                    <Edit2 className="w-2.5 h-2.5 text-slate-400 ml-0.5" />
                  </button>
                  <span>•</span>
                  <span className="font-mono text-slate-400">Tax ID: {currentTenant.taxRegistrationNumber || 'Registered'}</span>
                </div>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3 text-xs text-slate-300">
              <div className="flex items-center gap-1.5 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                <span>Logged in as: <strong className="text-white">{currentUser.name}</strong></span>
                <span className="text-[10px] bg-blue-500/20 text-blue-300 px-1.5 py-0.5 rounded font-bold uppercase">
                  {ROLE_LABELS[currentUser.role]?.label || currentUser.role}
                </span>
              </div>

              <div className="flex items-center gap-1.5 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700">
                <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                <span>Currency: <strong className="text-white">{currentTenant.defaultCurrency} ({currentTenant.currencySymbol})</strong></span>
              </div>

              <div className="flex items-center gap-1.5 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700">
                <Users2 className="w-3.5 h-3.5 text-indigo-400" />
                <span>Team: <strong className="text-white">{tenantUsers.length} Reps</strong></span>
              </div>
            </div>
          </div>

          {/* Action CTAs on Hero */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 lg:self-center shrink-0">
            <button
              type="button"
              onClick={onOpenCreateLead}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md transition-all active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>New Lead / Follow-up</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenCreateQuote()}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold text-xs border border-slate-700 transition-all"
            >
              <FileText className="w-4 h-4 text-amber-400" />
              <span>Create Quotation</span>
            </button>

            <button
              type="button"
              onClick={() => setIsEditingCompany(true)}
              className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white font-medium text-xs border border-slate-700 transition-all"
              title="Edit Company Profile & Bank Remittance"
            >
              <Settings2 className="w-4 h-4" />
              <span>Settings</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Quick Action Launchpad */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={onOpenCreateLead}
          className="p-4 bg-white rounded-xl border border-slate-200 hover:border-blue-400 hover:shadow-sm transition-all text-left group flex flex-col justify-between space-y-3"
        >
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Users2 className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
              {activeLeads.length} Active
            </span>
          </div>
          <div>
            <div className="font-bold text-sm text-slate-900 group-hover:text-blue-600 transition-colors">
              Add Sales Prospect
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              Log client, deal value & schedule follow-up
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onOpenCreateQuote()}
          className="p-4 bg-white rounded-xl border border-slate-200 hover:border-amber-400 hover:shadow-sm transition-all text-left group flex flex-col justify-between space-y-3"
        >
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <FileText className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
              {quotations.length} Proposals
            </span>
          </div>
          <div>
            <div className="font-bold text-sm text-slate-900 group-hover:text-amber-600 transition-colors">
              Create Quotation
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              Line items, discount, tax & live trackable link
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={onOpenCreateInvoice}
          className="p-4 bg-white rounded-xl border border-slate-200 hover:border-emerald-400 hover:shadow-sm transition-all text-left group flex flex-col justify-between space-y-3"
        >
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Receipt className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
              {invoices.length} Invoices
            </span>
          </div>
          <div>
            <div className="font-bold text-sm text-slate-900 group-hover:text-emerald-600 transition-colors">
              Issue Tax Invoice
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              Billing with bank wire & WhatsApp reminders
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('team')}
          className="p-4 bg-white rounded-xl border border-slate-200 hover:border-purple-400 hover:shadow-sm transition-all text-left group flex flex-col justify-between space-y-3"
        >
          <div className="flex items-center justify-between">
            <div className="w-9 h-9 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full">
              {tenantUsers.length} Users
            </span>
          </div>
          <div>
            <div className="font-bold text-sm text-slate-900 group-hover:text-purple-600 transition-colors">
              Team & Roles
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              Assign permissions & track closed deals
            </div>
          </div>
        </button>
      </div>

      {/* 3. Company Setup & Onboarding Progress Roadmap */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-slate-900">
                Workspace Setup & Onboarding Checklist
              </h2>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                {completedStepsCount} of {checklist.length} Completed
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Complete these setup milestones to streamline quoting, customer outreach, and automated payment collections.
            </p>
          </div>

          <div className="w-full sm:w-48 space-y-1.5">
            <div className="flex justify-between text-xs font-bold text-slate-700">
              <span>Readiness</span>
              <span>{progressPercent}%</span>
            </div>
            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {checklist.map((step, idx) => (
            <div
              key={step.id}
              className={`p-4 rounded-xl border transition-all flex flex-col justify-between space-y-3 ${
                step.isComplete
                  ? 'bg-slate-50/50 border-slate-200'
                  : 'bg-white border-blue-200 shadow-xs ring-1 ring-blue-100'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 shrink-0">
                  {step.isComplete ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  ) : (
                    <div className="w-5 h-5 rounded-full border-2 border-blue-400 flex items-center justify-center font-bold text-[10px] text-blue-600">
                      {idx + 1}
                    </div>
                  )}
                </div>
                <div className="space-y-1 min-w-0">
                  <div className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                    <span className="truncate">{step.title}</span>
                    {step.isComplete && (
                      <span className="text-[10px] text-emerald-700 font-bold bg-emerald-100 px-1.5 py-0.2 rounded">
                        Ready
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[10px] text-slate-400 uppercase font-semibold">
                  Step {idx + 1}
                </span>
                <button
                  type="button"
                  onClick={step.onAction}
                  className={`text-xs font-bold px-2.5 py-1 rounded-md transition-colors ${
                    step.isComplete
                      ? 'text-slate-600 hover:bg-slate-100'
                      : 'bg-blue-600 hover:bg-blue-700 text-white shadow-xs'
                  }`}
                >
                  {step.actionLabel}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Live Workspace Pulse & Financial Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Pipeline Summary Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <TrendingUp className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Active Sales Pipeline
                </h3>
                <div className="text-xl font-black text-slate-900">
                  {formatCurrency(totalPipeline, currentTenant.defaultCurrency)}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('leads')}
              className="text-xs text-blue-600 font-bold hover:underline flex items-center gap-0.5"
            >
              View Leads <ChevronRight className="w-3 h-3" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-xs">
            <div className="bg-slate-50 p-2.5 rounded-lg">
              <span className="text-slate-500 text-[11px] block">Active Prospects</span>
              <strong className="text-sm text-slate-900">{activeLeads.length} deals</strong>
            </div>
            <div className="bg-slate-50 p-2.5 rounded-lg">
              <span className="text-slate-500 text-[11px] block">Won Deals</span>
              <strong className="text-sm text-emerald-600">{wonLeads.length} won</strong>
            </div>
          </div>
        </div>

        {/* Quotations & Proposals Summary */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                <FileText className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Proposals & Trackable Quotes
                </h3>
                <div className="text-xl font-black text-slate-900">
                  {quotations.length} Issued
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('quotations')}
              className="text-xs text-amber-600 font-bold hover:underline flex items-center gap-0.5"
            >
              View Quotes <ChevronRight className="w-3 h-3" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-xs">
            <div className="bg-amber-50/60 p-2.5 rounded-lg">
              <span className="text-amber-800 text-[11px] block">Under Evaluation</span>
              <strong className="text-sm text-amber-900">{sentQuotes.length} active</strong>
            </div>
            <div className="bg-emerald-50/60 p-2.5 rounded-lg">
              <span className="text-emerald-800 text-[11px] block">Accepted / Closed</span>
              <strong className="text-sm text-emerald-900">{acceptedQuotes.length} accepted</strong>
            </div>
          </div>
        </div>

        {/* Invoices & Collections Summary */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Receipt className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Invoices & Collections
                </h3>
                <div className="text-xl font-black text-slate-900">
                  {formatCurrency(totalInvoiced, currentTenant.defaultCurrency)}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('invoices')}
              className="text-xs text-emerald-600 font-bold hover:underline flex items-center gap-0.5"
            >
              View Invoices <ChevronRight className="w-3 h-3" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-xs">
            <div className="bg-emerald-50 p-2.5 rounded-lg">
              <span className="text-emerald-700 text-[11px] block">Collected Revenue</span>
              <strong className="text-sm text-emerald-800">
                {formatCurrency(totalCollected, currentTenant.defaultCurrency)}
              </strong>
            </div>
            <div className={`p-2.5 rounded-lg ${overdueInvoices.length > 0 ? 'bg-rose-50' : 'bg-slate-50'}`}>
              <span className={`text-[11px] block ${overdueInvoices.length > 0 ? 'text-rose-700' : 'text-slate-500'}`}>
                Outstanding / Due
              </span>
              <strong className={`text-sm ${overdueInvoices.length > 0 ? 'text-rose-800' : 'text-slate-900'}`}>
                {formatCurrency(totalOutstanding, currentTenant.defaultCurrency)}
              </strong>
            </div>
          </div>
        </div>
      </div>

      {/* 5. Two Column Grid: Urgent Follow-ups & Company Banking Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Urgent Action Queue */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flame className="w-5 h-5 text-amber-500" />
                <h3 className="font-bold text-sm text-slate-900">
                  Urgent Follow-ups & Hot Prospects
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('leads')}
                className="text-xs text-blue-600 font-bold hover:underline"
              >
                All Follow-ups ({leads.length}) →
              </button>
            </div>

            {urgentFollowUps.length === 0 ? (
              <div className="p-6 text-center text-slate-400 bg-slate-50 rounded-xl space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
                <p className="text-xs font-semibold text-slate-600">
                  All follow-ups are up to date!
                </p>
                <button
                  type="button"
                  onClick={onOpenCreateLead}
                  className="text-xs text-blue-600 font-bold hover:underline"
                >
                  + Add a new prospect to begin outreach
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {urgentFollowUps.slice(0, 4).map((lead) => {
                  const rep = tenantUsers.find((u) => u.id === lead.assignedToUserId);
                  return (
                    <div
                      key={lead.id}
                      className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50 px-2 rounded-lg transition-colors"
                    >
                      <div
                        className="min-w-0 cursor-pointer flex-1"
                        onClick={() => onOpenLeadDetail(lead)}
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs text-slate-900 truncate">
                            {lead.name}
                          </span>
                          <span className="text-[11px] text-slate-500 truncate">
                            • {lead.company}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <FollowUpBadge dateString={lead.nextFollowUpDate} size="sm" />
                          <span className="text-[11px] font-bold text-slate-700">
                            {formatCurrency(lead.dealValue, lead.currency)}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            Rep: {rep?.name || 'Unassigned'}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onOpenWhatsApp(lead)}
                          className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 rounded-md text-xs font-bold shadow-xs transition-colors"
                          title="Open WhatsApp Composer"
                        >
                          <MessageSquare className="w-3 h-3" />
                          <span>WhatsApp</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Hot Proposal Activity Stream */}
          {hotProspectAlerts.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-blue-600" />
                  <h3 className="font-bold text-xs text-slate-900 uppercase tracking-wider">
                    Recent Proposal Engagement & Alerts
                  </h3>
                </div>
                <span className="text-[11px] text-slate-400">Real-time telemetry</span>
              </div>

              <div className="space-y-2">
                {hotProspectAlerts.map((alert) => (
                  <div
                    key={alert.id}
                    className="p-3 bg-blue-50/50 rounded-xl border border-blue-100 flex items-center justify-between gap-3"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-blue-600" />
                        <span className="truncate">{alert.title}</span>
                      </div>
                      <p className="text-[11px] text-slate-600 truncate">
                        {alert.message}
                      </p>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono shrink-0">
                      {formatDate(alert.timestamp)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Col: Settlement Bank Details & Quick Remittance Info */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Building className="w-4 h-4 text-blue-600" />
                <h3 className="font-bold text-sm text-slate-900">
                  Bank Settlement Info
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsEditingCompany(true)}
                className="text-xs text-blue-600 font-bold hover:underline"
              >
                Edit
              </button>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              These banking details are automatically embedded on all quotations and tax invoices issued by <strong>{currentTenant.name}</strong>.
            </p>

            <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200 space-y-2 font-mono text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500 font-sans">Bank:</span>
                <strong className="text-slate-900 truncate max-w-[160px]">
                  {currentTenant.bankDetails?.bankName || 'Not Set'}
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-sans">Beneficiary:</span>
                <strong className="text-slate-900 truncate max-w-[160px]">
                  {currentTenant.bankDetails?.accountName || currentTenant.name}
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-sans">Account #:</span>
                <strong className="text-slate-900">
                  {currentTenant.bankDetails?.accountNumber || 'Not Configured'}
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-sans">Routing/IFSC:</span>
                <strong className="text-slate-900">
                  {currentTenant.bankDetails?.routingOrIfsc || 'N/A'}
                </strong>
              </div>
              {currentTenant.bankDetails?.upiId && (
                <div className="flex justify-between">
                  <span className="text-slate-500 font-sans">UPI ID:</span>
                  <strong className="text-emerald-700">
                    {currentTenant.bankDetails.upiId}
                  </strong>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleCopyRemittance}
              className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white py-2 px-3 rounded-xl text-xs font-bold transition-colors"
            >
              {copiedBankInfo ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Copied Remittance Info!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-400" />
                  <span>Copy Bank Info for Client</span>
                </>
              )}
            </button>
          </div>

          {/* Quick Team Access Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users2 className="w-4 h-4 text-purple-600" />
                <h3 className="font-bold text-sm text-slate-900">
                  Workspace Team ({tenantUsers.length})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('team')}
                className="text-xs text-purple-600 font-bold hover:underline"
              >
                Manage
              </button>
            </div>

            <div className="space-y-2">
              {tenantUsers.slice(0, 3).map((user) => (
                <div key={user.id} className="flex items-center justify-between text-xs py-1">
                  <div className="flex items-center gap-2">
                    <img
                      src={user.avatarUrl}
                      alt={user.name}
                      className="w-6 h-6 rounded-full object-cover border border-slate-200"
                    />
                    <div>
                      <div className="font-bold text-slate-900">{user.name}</div>
                      <div className="text-[10px] text-slate-400">{user.email}</div>
                    </div>
                  </div>
                  <span className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-bold uppercase">
                    {ROLE_LABELS[user.role]?.label || user.role}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Edit Company Profile, Location & Bank Modal */}
      {isEditingCompany && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-2xl w-full p-6 space-y-5 animate-in zoom-in-95 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                  <Building2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-slate-900 leading-tight">
                    Company Location & Workspace Settings
                  </h3>
                  <p className="text-xs text-slate-500">
                    Update your city, country, tax IDs, and remittance settlement details
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsEditingCompany(false)}
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center text-xs font-bold transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Tab Navigation */}
            <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                onClick={() => setSettingsTab('location')}
                className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  settingsTab === 'location'
                    ? 'bg-white text-blue-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <MapPin className="w-3.5 h-3.5" />
                Location & Identity
              </button>
              <button
                type="button"
                onClick={() => setSettingsTab('currency')}
                className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  settingsTab === 'currency'
                    ? 'bg-white text-blue-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <DollarSign className="w-3.5 h-3.5" />
                Currency & Tax
              </button>
              <button
                type="button"
                onClick={() => setSettingsTab('bank')}
                className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  settingsTab === 'bank'
                    ? 'bg-white text-blue-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <CreditCard className="w-3.5 h-3.5" />
                Bank Remittance
              </button>
            </div>

            <form onSubmit={handleSaveCompanyEdit} className="space-y-4 text-xs">
              {/* TAB 1: Location & Identity */}
              {settingsTab === 'location' && (
                <div className="space-y-3.5 animate-in fade-in duration-150">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700">Company Legal Name</label>
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        required
                        className="w-full border border-slate-200 rounded-lg p-2.5 font-semibold text-slate-900 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700">Industry / Sector</label>
                      <input
                        type="text"
                        value={editIndustry}
                        onChange={(e) => setEditIndustry(e.target.value)}
                        placeholder="e.g. Enterprise Software, Construction, Agency"
                        className="w-full border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                      />
                    </div>
                  </div>

                  {/* City & Country Fields */}
                  <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-100 space-y-3">
                    <div className="text-[11px] font-bold text-blue-900 uppercase tracking-wider flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-blue-600" />
                      Company Operating Location
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="font-bold text-slate-700">City / Metropolis *</label>
                        <input
                          type="text"
                          value={editCity}
                          onChange={(e) => setEditCity(e.target.value)}
                          placeholder="e.g. Hyderabad, Bengaluru, London, New York"
                          required
                          className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-bold text-slate-700">Country *</label>
                        <input
                          type="text"
                          value={editCountry}
                          onChange={(e) => setEditCountry(e.target.value)}
                          placeholder="e.g. India, United States, United Kingdom, UAE"
                          required
                          className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-slate-700">Street Address / HQ Headquarters</label>
                      <input
                        type="text"
                        value={editAddress}
                        onChange={(e) => setEditAddress(e.target.value)}
                        placeholder="e.g. Financial District, Tower 3, 5th Floor"
                        className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700">Official Contact Email</label>
                      <input
                        type="email"
                        value={editEmail}
                        onChange={(e) => setEditEmail(e.target.value)}
                        placeholder="contact@company.com"
                        className="w-full border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700">Official Phone / Hotline</label>
                      <input
                        type="tel"
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        placeholder="+91 9876543210"
                        className="w-full border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: Currency & Tax Setup */}
              {settingsTab === 'currency' && (
                <div className="space-y-3.5 animate-in fade-in duration-150">
                  <div className="space-y-1.5">
                    <label className="font-bold text-slate-700">Operating Currency Presets</label>
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                      {['INR', 'USD', 'EUR', 'GBP', 'AED', 'CAD', 'AUD', 'SGD', 'SAR'].map((code) => (
                        <button
                          key={code}
                          type="button"
                          onClick={() => handleCurrencySelect(code)}
                          className={`py-1.5 px-2 rounded-lg border text-xs font-bold transition-all ${
                            editCurrency === code
                              ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          {code}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700">Currency Symbol</label>
                      <input
                        type="text"
                        value={editCurrencySymbol}
                        onChange={(e) => setEditCurrencySymbol(e.target.value)}
                        placeholder="₹, $, €, £"
                        className="w-full border border-slate-200 rounded-lg p-2.5 font-bold text-slate-900 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700">Country Calling Code</label>
                      <input
                        type="text"
                        value={editCountryCode}
                        onChange={(e) => setEditCountryCode(e.target.value)}
                        placeholder="+91, +1, +44"
                        className="w-full border border-slate-200 rounded-lg p-2.5 font-mono text-slate-900 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700">Tax / GSTIN / VAT Registration #</label>
                      <input
                        type="text"
                        value={editTaxNumber}
                        onChange={(e) => setEditTaxNumber(e.target.value)}
                        placeholder="e.g. 36AABCU9603R1ZM / US123456"
                        className="w-full border border-slate-200 rounded-lg p-2.5 font-mono text-slate-900 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700">Default Tax Rate (%)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={editTaxRate}
                        onChange={(e) => setEditTaxRate(parseFloat(e.target.value) || 0)}
                        placeholder="18"
                        className="w-full border border-slate-200 rounded-lg p-2.5 font-mono text-slate-900 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: Bank & Wire Settlement */}
              {settingsTab === 'bank' && (
                <div className="space-y-3.5 animate-in fade-in duration-150">
                  <div className="p-3 bg-amber-50/60 rounded-xl border border-amber-200 text-slate-700 text-xs flex items-start gap-2">
                    <CreditCard className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <span>
                      These bank details will appear automatically on official Quotation PDFs, Invoices, and Remittance copy buttons.
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700">Bank Name</label>
                      <input
                        type="text"
                        value={editBankName}
                        onChange={(e) => setEditBankName(e.target.value)}
                        placeholder="e.g. JPMorgan Chase / HDFC Bank / Barclays"
                        className="w-full border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700">Account Beneficiary Name</label>
                      <input
                        type="text"
                        value={editAccountName}
                        onChange={(e) => setEditAccountName(e.target.value)}
                        placeholder="e.g. Apex Global Solutions Pvt Ltd"
                        className="w-full border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700">Account Number / IBAN</label>
                      <input
                        type="text"
                        value={editAccountNumber}
                        onChange={(e) => setEditAccountNumber(e.target.value)}
                        placeholder="e.g. 50200012345678"
                        className="w-full border border-slate-200 rounded-lg p-2.5 font-mono text-slate-900 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700">Routing / IFSC / Swift Code</label>
                      <input
                        type="text"
                        value={editRouting}
                        onChange={(e) => setEditRouting(e.target.value)}
                        placeholder="e.g. HDFC0001234 / CHASUS33"
                        className="w-full border border-slate-200 rounded-lg p-2.5 font-mono text-slate-900 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-700">UPI ID / Instant Settlement Tag (Optional)</label>
                    <input
                      type="text"
                      value={editUpiId}
                      onChange={(e) => setEditUpiId(e.target.value)}
                      placeholder="e.g. apexsolutions@hdfcbank"
                      className="w-full border border-slate-200 rounded-lg p-2.5 font-mono text-slate-900 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                    />
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <div className="text-[11px] text-slate-400">
                  Changes save directly to your workspace.
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEditingCompany(false)}
                    className="px-3.5 py-2 rounded-lg text-slate-600 hover:bg-slate-100 font-bold transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-sm transition-all active:scale-95"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
