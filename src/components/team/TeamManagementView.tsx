import React, { useState } from 'react';
import {
  Users2,
  Shield,
  Building,
  MessageSquare,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  XCircle,
  Save,
  DollarSign,
  Globe,
  Landmark,
  Sparkles,
  Info,
} from 'lucide-react';
import { useCRM } from '../../context/CRMContext';
import { ROLE_LABELS, ROLE_PERMISSIONS_MAP } from '../../utils/rbac';
import { RoleBadge } from '../common/Badge';
import { UserRole, WhatsAppTemplate } from '../../types/crm';

export const TeamManagementView: React.FC = () => {
  const {
    currentTenant,
    tenantUsers,
    addUser,
    updateUser,
    updateTenantSettings,
    templates,
    saveTemplate,
    deleteTemplate,
    currentUser,
    permissions,
    setCurrentUserId,
  } = useCRM();

  const [activeSubTab, setActiveSubTab] = useState<'members' | 'matrix' | 'tenant' | 'templates'>('members');

  // Add User Form State
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState<UserRole>('sales_rep');

  // Tenant Settings Form State
  const [tenantName, setTenantName] = useState(currentTenant.name);
  const [tenantEmail, setTenantEmail] = useState(currentTenant.email);
  const [tenantPhone, setTenantPhone] = useState(currentTenant.phone);
  const [tenantAddress, setTenantAddress] = useState(currentTenant.address);
  const [tenantCity, setTenantCity] = useState(currentTenant.city);
  const [tenantCountry, setTenantCountry] = useState(currentTenant.country);
  const [currencySymbol, setCurrencySymbol] = useState(currentTenant.currencySymbol);
  const [defaultCurrency, setDefaultCurrency] = useState(currentTenant.defaultCurrency);
  const [countryCode, setCountryCode] = useState(currentTenant.countryCode);
  const [defaultTaxRate, setDefaultTaxRate] = useState(currentTenant.defaultTaxRate);
  const [taxRegistrationNumber, setTaxRegistrationNumber] = useState(currentTenant.taxRegistrationNumber);
  const [bankName, setBankName] = useState(currentTenant.bankDetails.bankName);
  const [accountName, setAccountName] = useState(currentTenant.bankDetails.accountName);
  const [accountNumber, setAccountNumber] = useState(currentTenant.bankDetails.accountNumber);
  const [routingOrIfsc, setRoutingOrIfsc] = useState(currentTenant.bankDetails.routingOrIfsc);
  const [upiId, setUpiId] = useState(currentTenant.bankDetails.upiId || '');
  const [tenantSaveSuccess, setTenantSaveSuccess] = useState(false);

  // Template Form State
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<WhatsAppTemplate | null>(null);
  const [tplName, setTplName] = useState('');
  const [tplCategory, setTplCategory] = useState<WhatsAppTemplate['category']>('follow_up');
  const [tplDescription, setTplDescription] = useState('');
  const [tplText, setTplText] = useState('');

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserEmail.trim()) return;

    addUser({
      name: newUserName,
      email: newUserEmail,
      role: newUserRole,
      avatarUrl: `https://images.unsplash.com/photo-${1534528741775 + Math.floor(Math.random() * 1000)}?w=150`,
      isActive: true,
    });

    setNewUserName('');
    setNewUserEmail('');
    setShowAddUserModal(false);
  };

  const handleSaveTenantSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateTenantSettings({
      name: tenantName,
      email: tenantEmail,
      phone: tenantPhone,
      address: tenantAddress,
      city: tenantCity,
      country: tenantCountry,
      currencySymbol,
      defaultCurrency,
      countryCode,
      defaultTaxRate: Number(defaultTaxRate),
      taxRegistrationNumber,
      bankDetails: {
        bankName,
        accountName,
        accountNumber,
        routingOrIfsc,
        upiId,
      },
    });

    setTenantSaveSuccess(true);
    setTimeout(() => setTenantSaveSuccess(false), 3000);
  };

  const handleSaveTemplateForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tplName.trim() || !tplText.trim()) return;

    saveTemplate({
      id: editingTemplate ? editingTemplate.id : `tpl-${Date.now()}`,
      tenantId: currentTenant.id,
      name: tplName,
      category: tplCategory,
      description: tplDescription,
      text: tplText,
      availableVariables: [
        'LeadName',
        'CompanyName',
        'SalesRepName',
        'GrandTotal',
        'ValidUntilDate',
        'DueDate',
      ],
      isDefault: false,
    });

    setShowTemplateModal(false);
    setEditingTemplate(null);
    setTplName('');
    setTplText('');
    setTplDescription('');
  };

  const handleOpenEditTemplate = (tpl: WhatsAppTemplate) => {
    setEditingTemplate(tpl);
    setTplName(tpl.name);
    setTplCategory(tpl.category);
    setTplDescription(tpl.description);
    setTplText(tpl.text);
    setShowTemplateModal(true);
  };

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto font-sans text-slate-900">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            Company Tenant & Team RBAC
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold border border-blue-200">
              {currentTenant.name}
            </span>
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Manage company users, role-based permission policies, multi-currency settings, and WhatsApp templates.
          </p>
        </div>
      </div>

      {/* Subtabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 overflow-x-auto pb-2">
        <button
          type="button"
          onClick={() => setActiveSubTab('members')}
          className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors ${
            activeSubTab === 'members'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Users2 className="w-4 h-4" />
          Team Members ({tenantUsers.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('matrix')}
          className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors ${
            activeSubTab === 'matrix'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Shield className="w-4 h-4" />
          RBAC Permission Matrix
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('tenant')}
          className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors ${
            activeSubTab === 'tenant'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Building className="w-4 h-4" />
          Company & Bank Wire Settings
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('templates')}
          className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors ${
            activeSubTab === 'templates'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          WhatsApp Message Templates ({templates.length})
        </button>
      </div>

      {/* Subtab 1: Team Members */}
      {activeSubTab === 'members' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Assigned Team Members & Representatives
            </h3>
            {permissions.canManageTeam && (
              <button
                type="button"
                onClick={() => setShowAddUserModal(true)}
                className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-colors"
              >
                <Plus className="w-3.5 h-3.5" /> Add Team Member
              </button>
            )}
          </div>

          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="p-3.5">User</th>
                  <th className="p-3.5">Role</th>
                  <th className="p-3.5">Role Privileges</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right">Switch / Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {tenantUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={user.avatarUrl}
                          alt={user.name}
                          className="w-8 h-8 rounded-full object-cover border border-slate-200"
                        />
                        <div>
                          <div className="font-bold text-slate-900 flex items-center gap-1.5">
                            {user.name}
                            {user.id === currentUser.id && (
                              <span className="text-[10px] bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded font-semibold border border-blue-100">
                                (You)
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-500">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-3.5">
                      <RoleBadge role={user.role} />
                    </td>
                    <td className="p-3.5 text-slate-600 font-medium">
                      {ROLE_LABELS[user.role].description}
                    </td>
                    <td className="p-3.5">
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-green-700 bg-green-50 px-2 py-0.5 rounded-full border border-green-100">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500" /> Active
                      </span>
                    </td>
                    <td className="p-3.5 text-right">
                      {user.id !== currentUser.id && (
                        <button
                          type="button"
                          onClick={() => setCurrentUserId(user.id)}
                          className="px-2.5 py-1 text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors border border-blue-100"
                        >
                          Impersonate Role
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Subtab 2: RBAC Matrix */}
      {activeSubTab === 'matrix' && (
        <div className="space-y-4">
          <div className="p-4 bg-blue-50/70 border border-blue-100 rounded-xl flex items-start gap-3">
            <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            <div className="text-xs text-blue-950">
              <strong className="font-bold">Role-Based Access Control (RBAC) System:</strong> Granular
              permissions safeguard sensitive sales actions. You can test each role at any time via the user
              switcher in the top navigation bar.
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="p-3.5">Permission Capability</th>
                  <th className="p-3.5 text-center">Admin</th>
                  <th className="p-3.5 text-center">Sales Manager</th>
                  <th className="p-3.5 text-center">Sales Rep</th>
                  <th className="p-3.5 text-center">Finance Specialist</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {[
                  { key: 'canCreateLeads', label: 'Create & Edit Leads' },
                  { key: 'canAssignLeads', label: 'Assign Leads to Other Reps' },
                  { key: 'canCreateQuotes', label: 'Generate Commercial Quotations' },
                  { key: 'canCreateInvoices', label: 'Create & Issue Invoices' },
                  { key: 'canRecordPayments', label: 'Record & Settle Client Payments' },
                  { key: 'canViewAllLeads', label: 'View All Team Leads (Pipeline Wide)' },
                  { key: 'canDeleteRecords', label: 'Delete Records (Leads, Quotes, Invoices)' },
                  { key: 'canManageTeam', label: 'Manage Team & RBAC Roles' },
                  { key: 'canManageTenantSettings', label: 'Edit Company Tenant & Banking Info' },
                ].map((row) => (
                  <tr key={row.key} className="hover:bg-slate-50">
                    <td className="p-3.5 font-bold text-slate-900">{row.label}</td>
                    {(['admin', 'manager', 'sales_rep', 'finance'] as UserRole[]).map((r) => {
                      const isAllowed = ROLE_PERMISSIONS_MAP[r][row.key as keyof typeof ROLE_PERMISSIONS_MAP['admin']];
                      return (
                        <td key={r} className="p-3.5 text-center">
                          {isAllowed ? (
                            <CheckCircle2 className="w-4 h-4 text-green-600 inline" />
                          ) : (
                            <XCircle className="w-4 h-4 text-slate-300 inline" />
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Subtab 3: Tenant & Bank Wire Settings */}
      {activeSubTab === 'tenant' && (
        <form onSubmit={handleSaveTenantSettings} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Tenant Workspace & Financial Profiles</h3>
              <p className="text-xs text-slate-500">
                These details are stamped onto quotations, invoices, and WhatsApp messages.
              </p>
            </div>

            {tenantSaveSuccess && (
              <span className="text-xs font-semibold text-green-700 bg-green-50 px-3 py-1 rounded-lg border border-green-100">
                Saved Successfully!
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Company Legal Name</label>
              <input
                type="text"
                required
                value={tenantName}
                onChange={(e) => setTenantName(e.target.value)}
                className="w-full border border-slate-200 rounded-lg p-2 bg-slate-50 text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Company Email</label>
              <input
                type="email"
                required
                value={tenantEmail}
                onChange={(e) => setTenantEmail(e.target.value)}
                className="w-full border border-slate-200 rounded-lg p-2 bg-slate-50 text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">WhatsApp Phone</label>
              <input
                type="text"
                required
                value={tenantPhone}
                onChange={(e) => setTenantPhone(e.target.value)}
                className="w-full border border-slate-200 rounded-lg p-2 bg-slate-50 text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Default Currency Code</label>
              <input
                type="text"
                required
                value={defaultCurrency}
                onChange={(e) => setDefaultCurrency(e.target.value)}
                placeholder="USD / EUR / INR / GBP"
                className="w-full border border-slate-200 rounded-lg p-2 bg-slate-50 text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Currency Symbol</label>
              <input
                type="text"
                required
                value={currencySymbol}
                onChange={(e) => setCurrencySymbol(e.target.value)}
                placeholder="$, €, ₹, £"
                className="w-full border border-slate-200 rounded-lg p-2 bg-slate-50 text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">WhatsApp Country Code</label>
              <input
                type="text"
                required
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                placeholder="+1, +91, +44"
                className="w-full border border-slate-200 rounded-lg p-2 bg-slate-50 text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Default Tax / GST Rate (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                value={defaultTaxRate}
                onChange={(e) => setDefaultTaxRate(Number(e.target.value))}
                className="w-full border border-slate-200 rounded-lg p-2 bg-slate-50 text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Tax ID / GST Number</label>
              <input
                type="text"
                value={taxRegistrationNumber}
                onChange={(e) => setTaxRegistrationNumber(e.target.value)}
                className="w-full border border-slate-200 rounded-lg p-2 bg-slate-50 text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Street Address & City</label>
              <input
                type="text"
                value={tenantAddress}
                onChange={(e) => setTenantAddress(e.target.value)}
                className="w-full border border-slate-200 rounded-lg p-2 bg-slate-50 text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Banking Details */}
          <div className="pt-4 border-t border-slate-200">
            <h4 className="text-xs font-bold text-slate-900 mb-3 flex items-center gap-1.5">
              <Landmark className="w-4 h-4 text-blue-600" /> Bank Wire Settlement Information
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Bank Name</label>
                <input
                  type="text"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2 bg-slate-50 text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Beneficiary Name</label>
                <input
                  type="text"
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2 bg-slate-50 text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Account / IBAN Number</label>
                <input
                  type="text"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2 font-mono bg-slate-50 text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">IFSC / Routing / Swift</label>
                <input
                  type="text"
                  value={routingOrIfsc}
                  onChange={(e) => setRoutingOrIfsc(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2 font-mono bg-slate-50 text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 flex justify-end">
            <button
              type="submit"
              disabled={!permissions.canManageTenantSettings}
              className="flex items-center gap-2 px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:opacity-40 rounded-lg shadow-sm transition-colors"
            >
              <Save className="w-3.5 h-3.5" /> Save Workspace Settings
            </button>
          </div>
        </form>
      )}

      {/* Subtab 4: WhatsApp Templates */}
      {activeSubTab === 'templates' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                WhatsApp Outreach & Reminder Templates
              </h3>
              <p className="text-xs text-slate-500">
                Use variable tokens like {'{LeadName}'}, {'{GrandTotal}'}, {'{DueDate}'} for dynamic auto-replacement.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setEditingTemplate(null);
                setTplName('');
                setTplDescription('');
                setTplText('');
                setShowTemplateModal(true);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-colors"
            >
              <Plus className="w-3.5 h-3.5" /> Add Template
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {templates.map((tpl) => (
              <div
                key={tpl.id}
                className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm space-y-2 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-slate-900">{tpl.name}</span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 capitalize border border-blue-100">
                      {tpl.category.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">{tpl.description}</p>
                  <pre className="mt-2 p-2.5 bg-slate-900 text-slate-100 rounded-lg text-[11px] font-mono whitespace-pre-wrap leading-relaxed">
                    {tpl.text}
                  </pre>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenEditTemplate(tpl)}
                    className="p-1.5 text-slate-500 hover:text-slate-900 rounded"
                    title="Edit Template"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteTemplate(tpl.id)}
                    className="p-1.5 text-slate-400 hover:text-red-600 rounded"
                    title="Delete Template"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add User Modal */}
      {showAddUserModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-xl p-6 w-full max-w-md space-y-4 shadow-lg border border-slate-200">
            <h3 className="text-sm font-bold text-slate-900">Add New Team Member</h3>
            <form onSubmit={handleAddUser} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  placeholder="e.g. Alex Morgan"
                  className="w-full border border-slate-200 rounded-lg p-2 bg-slate-50 text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  placeholder="alex@company.com"
                  className="w-full border border-slate-200 rounded-lg p-2 bg-slate-50 text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Assigned Role</label>
                <select
                  value={newUserRole}
                  onChange={(e) => setNewUserRole(e.target.value as any)}
                  className="w-full border border-slate-200 rounded-lg p-2 capitalize bg-slate-50 text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="sales_rep">Sales Representative</option>
                  <option value="manager">Sales Manager</option>
                  <option value="finance">Finance Specialist</option>
                  <option value="admin">Administrator</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddUserModal(false)}
                  className="px-3 py-1.5 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                >
                  Add Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add/Edit Template Modal */}
      {showTemplateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg space-y-4 shadow-lg border border-slate-200">
            <h3 className="text-sm font-bold text-slate-900">
              {editingTemplate ? 'Edit WhatsApp Template' : 'Create WhatsApp Template'}
            </h3>
            <form onSubmit={handleSaveTemplateForm} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Template Name</label>
                <input
                  type="text"
                  required
                  value={tplName}
                  onChange={(e) => setTplName(e.target.value)}
                  placeholder="e.g. 1st Followup - Discount Offer"
                  className="w-full border border-slate-200 rounded-lg p-2 bg-slate-50 text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Category</label>
                <select
                  value={tplCategory}
                  onChange={(e) => setTplCategory(e.target.value as any)}
                  className="w-full border border-slate-200 rounded-lg p-2 capitalize bg-slate-50 text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="intro">Introductory Inquiry</option>
                  <option value="follow_up">Pipeline Follow-up</option>
                  <option value="quote_sent">Quotation Delivery</option>
                  <option value="payment_reminder">Payment Reminder</option>
                  <option value="closing">Closing / Signoff</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Description</label>
                <input
                  type="text"
                  value={tplDescription}
                  onChange={(e) => setTplDescription(e.target.value)}
                  placeholder="When to use this template..."
                  className="w-full border border-slate-200 rounded-lg p-2 bg-slate-50 text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Message Text with Variables
                </label>
                <textarea
                  rows={6}
                  required
                  value={tplText}
                  onChange={(e) => setTplText(e.target.value)}
                  placeholder="Hi {LeadName}, just following up on {CompanyName}..."
                  className="w-full border border-slate-200 rounded-lg p-2 font-mono text-xs bg-slate-50 text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                <div className="text-[10px] text-slate-500 mt-1">
                  Available tags: <code>{'{LeadName}'}</code>, <code>{'{CompanyName}'}</code>, <code>{'{SalesRepName}'}</code>, <code>{'{GrandTotal}'}</code>, <code>{'{DueDate}'}</code>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowTemplateModal(false)}
                  className="px-3 py-1.5 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                >
                  Save Template
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
