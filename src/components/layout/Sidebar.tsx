import React from 'react';
import {
  Home,
  LayoutDashboard,
  Users2,
  FileText,
  Receipt,
  Settings2,
  PhoneCall,
  Sparkles,
  TrendingUp,
  CreditCard,
  Building,
  Building2,
} from 'lucide-react';
import { useCRM } from '../../context/CRMContext';
import { formatCurrency, getDaysDifference } from '../../utils/formatters';

interface SidebarProps {
  activeTab: 'home' | 'dashboard' | 'leads' | 'quotations' | 'invoices' | 'team';
  onSelectTab: (tab: 'home' | 'dashboard' | 'leads' | 'quotations' | 'invoices' | 'team') => void;
  onOpenLeadModal: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, onSelectTab, onOpenLeadModal }) => {
  const { currentTenant, leads, quotations, invoices, currentUser, permissions } = useCRM();

  // Counts
  const activeLeadsCount = leads.filter((l) => l.stage !== 'won' && l.stage !== 'lost').length;
  const activeQuotesCount = quotations.filter((q) => q.status === 'sent' || q.status === 'draft').length;
  const overdueInvoicesCount = invoices.filter(
    (i) => i.status === 'overdue' || (i.status === 'pending' && getDaysDifference(i.dueDate) < 0)
  ).length;

  const navItems: {
    id: 'home' | 'dashboard' | 'leads' | 'quotations' | 'invoices' | 'team';
    label: string;
    icon: React.ElementType;
    badge?: number | string;
    isAlert?: boolean;
  }[] = [
    {
      id: 'home',
      label: 'Workspace Home',
      icon: Home,
    },
    {
      id: 'dashboard',
      label: 'Sales Pipeline',
      icon: LayoutDashboard,
    },
    {
      id: 'leads',
      label: 'Leads & Follow-ups',
      icon: Users2,
      badge: activeLeadsCount,
    },
    {
      id: 'quotations',
      label: 'Quotations & PDF',
      icon: FileText,
      badge: activeQuotesCount,
    },
    {
      id: 'invoices',
      label: 'Tax Invoices',
      icon: Receipt,
      badge: overdueInvoicesCount > 0 ? `${overdueInvoicesCount} overdue` : undefined,
      isAlert: overdueInvoicesCount > 0,
    },
    {
      id: 'team',
      label: 'Team Access & Roles',
      icon: Settings2,
    },
  ];

  return (
    <aside className="w-64 border-r border-slate-200 bg-white flex flex-col shrink-0 select-none text-slate-900 font-sans">
      {/* Brand Header */}
      <div className="p-6 border-b border-slate-100 mb-2">
        <div className="flex items-center gap-2">
          <h1 className="font-bold text-xl tracking-tight text-blue-600">SalesHub CRM</h1>
          <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-blue-50 text-blue-600 font-bold border border-blue-100">
            PRO
          </span>
        </div>
        <p className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold mt-1 truncate">
          {currentTenant.name}
        </p>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-2 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              id={`nav-item-${item.id}`}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                isActive
                  ? 'bg-blue-50 text-blue-700 font-medium'
                  : item.isAlert
                  ? 'text-red-600 font-semibold hover:bg-slate-50'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <div className="flex items-center space-x-3">
                <span
                  className={`w-2 h-2 rounded-full ${
                    isActive
                      ? 'bg-blue-600'
                      : item.isAlert
                      ? 'bg-red-400 animate-pulse'
                      : 'bg-slate-200'
                  }`}
                />
                <span>{item.label}</span>
              </div>
              {item.badge !== undefined && (
                <span
                  className={`text-[11px] px-2 py-0.5 rounded-full font-semibold ${
                    isActive
                      ? 'bg-blue-100 text-blue-700'
                      : item.isAlert
                      ? 'bg-red-100 text-red-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        {/* Quick Add Lead CTA */}
        <div className="pt-4">
          <button
            type="button"
            onClick={onOpenLeadModal}
            className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-sm transition-colors"
          >
            <PhoneCall className="w-3.5 h-3.5 text-emerald-400" />
            + New Follow-up
          </button>
        </div>
      </nav>

      {/* Role and Tenant Status Footer */}
      <div className="p-4 border-t border-slate-100">
        <div className="bg-slate-100 p-3 rounded-lg space-y-1.5">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">Current Role</p>
            <span className="text-[10px] text-blue-600 font-semibold uppercase">{currentTenant.currencySymbol} • {currentTenant.defaultCurrency}</span>
          </div>
          <p className="text-sm font-medium text-slate-900 leading-tight">
            {currentUser.name} ({currentUser.role.replace('_', ' ')})
          </p>
        </div>
      </div>
    </aside>
  );
};
