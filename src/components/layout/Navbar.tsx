import React, { useState, useEffect, useRef } from 'react';
import {
  Building2,
  UserCheck,
  Plus,
  Bell,
  RotateCcw,
  Shield,
  CheckCircle2,
  ChevronDown,
  Sparkles,
  MessageSquare,
  AlertTriangle,
  Eye,
  Phone,
  Check,
  Flame,
  Search,
} from 'lucide-react';
import { useCRM } from '../../context/CRMContext';
import { RoleBadge } from '../common/Badge';
import { ROLE_LABELS } from '../../utils/rbac';
import { formatCurrency, getDaysDifference, formatDate, buildWhatsAppUrl } from '../../utils/formatters';

interface NavbarProps {
  onOpenLeadModal: () => void;
  onOpenQuoteModal: () => void;
  onOpenInvoiceModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenLeadModal,
  onOpenQuoteModal,
  onOpenInvoiceModal,
}) => {
  const {
    currentTenant,
    userTenants,
    setCurrentTenantId,
    currentUser,
    allUsers,
    setCurrentUserId,
    permissions,
    resetToDemoData,
    clearAllDataAndStartFresh,
    invoices,
    leads,
    quotations,
    alerts,
    markAlertAsRead,
    clearAllAlerts,
    openPhoneCall,
    setActiveView,
    isAuthenticated,
    setIsAuthModalOpen,
    setAuthModalMode,
    signOut,
  } = useCRM();

  const [showTenantDropdown, setShowTenantDropdown] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showQuickActions, setShowQuickActions] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const navRef = useRef<HTMLElement>(null);

  const closeAllDropdowns = () => {
    setShowTenantDropdown(false);
    setShowUserDropdown(false);
    setShowNotifications(false);
    setShowQuickActions(false);
  };

  // Close all open dropdowns when clicking anywhere outside
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        closeAllDropdowns();
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, []);

  // Compute urgent notifications (alerts + overdue invoices + followups due today)
  const unreadAlerts = alerts.filter((a) => !a.read);
  const overdueInvoices = invoices.filter((i) => i.status === 'overdue' || (i.status === 'pending' && getDaysDifference(i.dueDate) < 0));
  const today = new Date().toISOString().split('T')[0];
  const followupsToday = leads.filter((l) => l.nextFollowUpDate === today);

  const totalAlertsCount = unreadAlerts.length + overdueInvoices.length + followupsToday.length;

  const handleWhatsAppAlertOutreach = (alert: typeof alerts[0]) => {
    markAlertAsRead(alert.id);
    const message = `Hi ${alert.clientName}! 👋 I saw you were reviewing our proposal *#${alert.quotationNumber}* for *${alert.clientCompany}*.\n\nDid you have any questions on the line items or milestones? Happy to help!`;
    const url = buildWhatsAppUrl(alert.clientPhone, currentTenant.countryCode, message);
    window.open(url, '_blank');
  };

  const handlePhoneAlertOutreach = (alert: typeof alerts[0]) => {
    markAlertAsRead(alert.id);
    const quote = quotations.find((q) => q.id === alert.quotationId);
    openPhoneCall({
      name: alert.clientName,
      phone: alert.clientPhone,
      company: alert.clientCompany,
      quotationNumber: alert.quotationNumber,
      quotationId: alert.quotationId,
      leadId: alert.leadId,
      dealValue: quote?.grandTotal,
      currencySymbol: quote?.currencySymbol,
      contextNote: alert.message,
    });
  };

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-30 flex items-center justify-between h-16 px-6 md:px-8 bg-white border-b border-slate-200 shadow-none font-sans"
    >
      {/* Left: Tenant Branding & Switcher + Search Bar */}
      <div className="flex items-center gap-4">
        <div className="relative">
          <button
            id="tenant-switcher-btn"
            type="button"
            onClick={() => {
              setShowTenantDropdown((prev) => !prev);
              setShowUserDropdown(false);
              setShowNotifications(false);
              setShowQuickActions(false);
            }}
            className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 transition-colors text-left group"
          >
            <div
              className="w-7 h-7 rounded-md flex items-center justify-center font-bold text-xs text-white shadow-none"
              style={{ backgroundColor: currentTenant.themeColor || '#2563eb' }}
            >
              {currentTenant.logoInitials}
            </div>
            <div className="hidden sm:block">
              <div className="text-xs font-semibold text-slate-900 leading-tight flex items-center gap-1.5">
                {currentTenant.name}
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600" />
              </div>
              <div className="text-[10px] text-slate-400 font-normal">
                {currentTenant.currencySymbol} • {currentTenant.industry}
              </div>
            </div>
          </button>

          {/* Tenant Dropdown */}
          {showTenantDropdown && (
            <div className="absolute left-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-slate-200 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                <span>{userTenants.length > 1 ? 'Switch Workspace' : 'Company Workspace'}</span>
                <span className="text-[10px] text-blue-600 font-semibold">{userTenants.length} Active</span>
              </div>
              <div className="max-h-60 overflow-y-auto divide-y divide-slate-100">
                {userTenants.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setCurrentTenantId(t.id);
                      setShowTenantDropdown(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 text-left hover:bg-slate-50 transition-colors ${
                      t.id === currentTenant.id ? 'bg-blue-50/60 font-medium' : ''
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs text-white shrink-0 shadow-sm"
                        style={{ backgroundColor: t.themeColor || '#2563eb' }}
                      >
                        {t.logoInitials}
                      </div>
                      <div className="min-w-0 pr-2">
                        <div className="text-xs text-slate-900 font-semibold truncate">{t.name}</div>
                        <div className="text-[10px] text-slate-500">
                          {t.defaultCurrency} ({t.currencySymbol}) • {t.industry || t.country}
                        </div>
                      </div>
                    </div>
                    {t.id === currentTenant.id && (
                      <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                    )}
                  </button>
                ))}
              </div>

              {/* Add / Register New Tenant CTA */}
              <div className="px-3 pt-2 pb-1 border-t border-slate-100 mt-1 bg-slate-50 rounded-b-xl space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    setShowTenantDropdown(false);
                    setAuthModalMode('signup');
                    setIsAuthModalOpen(true);
                  }}
                  className="w-full flex items-center justify-center gap-1.5 py-1.5 px-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-colors shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5" />
                  + Register Another Workspace
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Search Pill Input */}
        <div className="hidden lg:flex items-center relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              closeAllDropdowns();
            }}
            onFocus={() => closeAllDropdowns()}
            onClick={() => closeAllDropdowns()}
            placeholder="Search leads, quotes, invoices..."
            className="bg-slate-100 border-none rounded-full pl-4 pr-4 py-1.5 text-xs w-64 focus:ring-1 focus:ring-blue-400 outline-none text-slate-800 placeholder-slate-400 transition-all"
          />
        </div>
      </div>

      {/* Right Controls: Role Impersonator, Quick Actions, Notifications, Reset */}
      <div className="flex items-center gap-2 md:gap-3">
        {/* Quick Action Button */}
        <div className="relative">
          <button
            id="quick-add-btn"
            type="button"
            onClick={() => {
              setShowQuickActions((prev) => !prev);
              setShowTenantDropdown(false);
              setShowUserDropdown(false);
              setShowNotifications(false);
            }}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-lg shadow-sm transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Quick Create</span>
            <ChevronDown className="w-3 h-3 text-blue-200" />
          </button>

          {showQuickActions && (
            <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-lg border border-slate-200 py-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              <button
                type="button"
                onClick={() => {
                  setShowQuickActions(false);
                  onOpenLeadModal();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-slate-700 hover:bg-blue-50 hover:text-blue-700 transition-colors text-left"
              >
                <div className="w-6 h-6 rounded-md bg-green-100 text-green-700 flex items-center justify-center font-bold">
                  +
                </div>
                <div>
                  <div className="font-semibold text-slate-900">New Lead</div>
                  <div className="text-[10px] text-slate-400">Add prospect & pipeline value</div>
                </div>
              </button>

              {permissions.canCreateQuotes && (
                <button
                  type="button"
                  onClick={() => {
                    setShowQuickActions(false);
                    onOpenQuoteModal();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-slate-700 hover:bg-blue-50 hover:text-blue-700 transition-colors text-left border-t border-slate-100"
                >
                  <div className="w-6 h-6 rounded-md bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                    Q
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900">New Quotation</div>
                    <div className="text-[10px] text-slate-400">Line items & WhatsApp quote</div>
                  </div>
                </button>
              )}

              {permissions.canCreateInvoices && (
                <button
                  type="button"
                  onClick={() => {
                    setShowQuickActions(false);
                    onOpenInvoiceModal();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-slate-700 hover:bg-blue-50 hover:text-blue-700 transition-colors text-left border-t border-slate-100"
                >
                  <div className="w-6 h-6 rounded-md bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
                    $
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900">New Invoice</div>
                    <div className="text-[10px] text-slate-400">Bill client & schedule reminders</div>
                  </div>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Notifications & Live Prospect Alerts Bell */}
        <div className="relative">
          <button
            id="notifications-bell-btn"
            type="button"
            onClick={() => {
              setShowNotifications((prev) => !prev);
              setShowTenantDropdown(false);
              setShowUserDropdown(false);
              setShowQuickActions(false);
            }}
            className="relative p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            title="Notifications & Prospect Activity Alerts"
          >
            <Bell className="w-4 h-4" />
            {totalAlertsCount > 0 && (
              <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white animate-pulse">
                {totalAlertsCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 py-2 z-50 overflow-hidden">
              <div className="px-4 py-2.5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-amber-500" />
                  Live Alerts & Engagement
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-blue-100 text-blue-700">
                    {totalAlertsCount} active
                  </span>
                  {alerts.length > 0 && (
                    <button
                      type="button"
                      onClick={clearAllAlerts}
                      className="text-[10px] text-slate-400 hover:text-slate-600"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                {/* 1. Real-time Quotation Views & Notes Alerts */}
                {alerts.length > 0 && (
                  <div className="bg-amber-50/40 p-2 space-y-2">
                    <div className="text-[10px] font-bold text-amber-800 uppercase px-2 tracking-wider flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-amber-600" /> Hot Prospect Activities
                    </div>
                    {alerts.map((alert) => (
                      <div
                        key={alert.id}
                        className={`p-3 rounded-xl border text-xs space-y-2 transition-colors ${
                          alert.read
                            ? 'bg-white border-slate-200 opacity-75'
                            : 'bg-white border-amber-300 shadow-xs'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-1.5 font-bold text-slate-900">
                            {alert.type === 'quote_viewed' && <Eye className="w-3.5 h-3.5 text-blue-600" />}
                            {alert.type === 'quote_noted' && <MessageSquare className="w-3.5 h-3.5 text-purple-600" />}
                            {alert.type === 'quote_accepted' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                            {alert.title}
                          </div>
                          <span className="text-[10px] text-slate-400 shrink-0">
                            {formatDate(alert.timestamp)}
                          </span>
                        </div>

                        <p className="text-[11px] text-slate-600 leading-snug">
                          {alert.message}
                        </p>

                        {/* Quick Outreach Buttons */}
                        <div className="flex items-center justify-end gap-1.5 pt-1">
                          <button
                            type="button"
                            onClick={() => handleWhatsAppAlertOutreach(alert)}
                            className="flex items-center gap-1 px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md text-[10px] font-bold shadow-xs transition-colors"
                          >
                            <MessageSquare className="w-3 h-3" />
                            WhatsApp
                          </button>

                          <button
                            type="button"
                            onClick={() => handlePhoneAlertOutreach(alert)}
                            className="flex items-center gap-1 px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded-md text-[10px] font-bold shadow-xs transition-colors"
                          >
                            <Phone className="w-3 h-3" />
                            Call
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* 2. Overdue Invoices */}
                {overdueInvoices.length > 0 && (
                  <div className="p-2 space-y-1.5">
                    <div className="text-[10px] font-bold text-red-700 uppercase px-2 tracking-wider">
                      Overdue Invoices
                    </div>
                    {overdueInvoices.map((inv) => (
                      <div
                        key={inv.id}
                        className="p-2.5 bg-red-50/40 rounded-lg hover:bg-red-50 transition-colors cursor-pointer border border-red-100"
                        onClick={() => {
                          setShowNotifications(false);
                          setActiveView('invoices');
                        }}
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-red-600">
                            Inv #{inv.invoiceNumber}
                          </span>
                          <span className="font-bold text-slate-900">
                            {formatCurrency(inv.amountDue, inv.currency, inv.currencySymbol)}
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-500 mt-0.5">
                          {inv.clientCompany} • Due {inv.dueDate}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* 3. Followups Today */}
                {followupsToday.length > 0 && (
                  <div className="p-2 space-y-1.5">
                    <div className="text-[10px] font-bold text-blue-700 uppercase px-2 tracking-wider">
                      Follow-ups Due Today
                    </div>
                    {followupsToday.map((lead) => (
                      <div
                        key={lead.id}
                        className="p-2.5 bg-blue-50/40 rounded-lg hover:bg-blue-50 transition-colors cursor-pointer border border-blue-100"
                        onClick={() => {
                          setShowNotifications(false);
                          setActiveView('leads');
                        }}
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-blue-600">
                            {lead.name}
                          </span>
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-blue-50 text-blue-700 font-medium">
                            {lead.company}
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-500 mt-0.5">
                          Deal: {formatCurrency(lead.dealValue, lead.currency)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {alerts.length === 0 && overdueInvoices.length === 0 && followupsToday.length === 0 && (
                  <div className="p-6 text-center text-xs text-slate-400">
                    No active notifications or pending follow-ups. Everything is up to date!
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Active Role & User Impersonator Switcher */}
        <div className="relative">
          <button
            id="user-role-switcher-btn"
            type="button"
            onClick={() => {
              setShowUserDropdown((prev) => !prev);
              setShowTenantDropdown(false);
              setShowNotifications(false);
              setShowQuickActions(false);
            }}
            className="flex items-center gap-2 pl-2 pr-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition-colors"
            title="Switch User & Role to test RBAC permissions"
          >
            <div className="relative">
              <img
                src={currentUser?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                alt={currentUser?.name}
                className="w-7 h-7 rounded-full object-cover border border-slate-200"
              />
              <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-green-500 ring-2 ring-white" />
            </div>
            <div className="text-right hidden lg:block">
              <p className="text-xs font-semibold text-slate-900 leading-none">
                {currentUser?.name}
              </p>
              <p className="text-[10px] text-slate-400 mt-0.5">
                Role: {currentUser?.role.replace('_', ' ')}
              </p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {/* User Switcher Dropdown */}
          {showUserDropdown && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-slate-200 py-2 z-50">
              <div className="px-3 py-1.5 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-blue-600" />
                    Role-Based Access (RBAC) Switcher
                  </div>
                  <div className="text-[10px] text-slate-400">
                    Switch user perspective to test permissions
                  </div>
                </div>
              </div>

              <div className="p-2 space-y-1">
                {allUsers
                  .filter((u) => u.tenantId === currentTenant.id)
                  .map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => {
                        setCurrentUserId(u.id);
                        setShowUserDropdown(false);
                      }}
                      className={`w-full flex items-start gap-2.5 p-2 rounded-lg text-left transition-colors ${
                        u.id === currentUser?.id
                          ? 'bg-blue-50/70 border border-blue-200'
                          : 'hover:bg-slate-50'
                      }`}
                    >
                      <img
                        src={u.avatarUrl}
                        alt={u.name}
                        className="w-8 h-8 rounded-full object-cover shrink-0 mt-0.5 border border-slate-200"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-900">{u.name}</span>
                          <RoleBadge role={u.role} />
                        </div>
                        <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">
                          {ROLE_LABELS[u.role].description}
                        </p>
                      </div>
                    </button>
                  ))}
              </div>

              <div className="px-3 pt-2 pb-2 border-t border-slate-100 bg-slate-50 rounded-b-xl space-y-1.5">
                <div className="text-[10px] text-slate-500 flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-500" />
                    Role: <strong className="text-slate-800">{ROLE_LABELS[currentUser?.role || 'admin'].label}</strong>
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setShowUserDropdown(false);
                      setAuthModalMode('signin');
                      setIsAuthModalOpen(true);
                    }}
                    className="px-2 py-1 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-md text-[11px] font-semibold text-center transition-colors"
                  >
                    Sign In / Switch
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowUserDropdown(false);
                      setAuthModalMode('join');
                      setIsAuthModalOpen(true);
                    }}
                    className="px-2 py-1 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-md text-[11px] font-semibold text-center transition-colors"
                  >
                    + Join Team
                  </button>
                </div>

                <div className="flex flex-col gap-1 pt-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setShowUserDropdown(false);
                      if (window.confirm('Wipe all existing leads, quotations, and invoices to start with a fresh blank database?')) {
                        clearAllDataAndStartFresh();
                      }
                    }}
                    className="w-full text-left px-2 py-1 text-[11px] font-semibold text-amber-700 hover:bg-amber-50 rounded-md transition-colors"
                  >
                    🗑️ Wipe Data (Fresh Blank Workspace)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowUserDropdown(false);
                      signOut();
                    }}
                    className="w-full text-left px-2 py-1 text-[11px] font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors"
                  >
                    Public Landing Page / Sign Out
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Reset Demo Data Button */}
        <button
          id="reset-demo-data-btn"
          type="button"
          onClick={() => {
            if (window.confirm('Reset CRM to original sample data?')) {
              resetToDemoData();
            }
          }}
          className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
          title="Reset to fresh demo data"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>
    </header>
  );
};
