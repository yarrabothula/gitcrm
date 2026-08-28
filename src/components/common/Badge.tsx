import React from 'react';
import { LeadPriority, LeadStage, QuotationStatus, InvoiceStatus, UserRole } from '../../types/crm';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'purple' | 'neutral';
  className?: string;
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  className = '',
  size = 'md',
}) => {
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs';

  const variantClasses = {
    default: 'bg-slate-100 text-slate-700 border-slate-200',
    success: 'bg-green-100 text-green-700 border-green-200',
    warning: 'bg-amber-100 text-amber-700 border-amber-200',
    danger: 'bg-red-100 text-red-700 border-red-200',
    info: 'bg-blue-100 text-blue-700 border-blue-200',
    purple: 'bg-blue-50 text-blue-800 border-blue-200',
    neutral: 'bg-slate-100 text-slate-600 border-slate-200',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 font-medium border rounded-md whitespace-nowrap ${sizeClasses} ${variantClasses[variant]} ${className}`}
    >
      {children}
    </span>
  );
};

export const StageBadge: React.FC<{ stage: LeadStage; className?: string }> = ({ stage, className }) => {
  const config: Record<LeadStage, { label: string; variant: BadgeProps['variant'] }> = {
    new: { label: 'New Lead', variant: 'info' },
    contacted: { label: 'Contacted', variant: 'purple' },
    qualified: { label: 'Qualified', variant: 'info' },
    proposal_sent: { label: 'Proposal Sent', variant: 'warning' },
    negotiation: { label: 'Negotiation', variant: 'warning' },
    won: { label: 'Won 🎉', variant: 'success' },
    lost: { label: 'Lost', variant: 'danger' },
  };

  const item = config[stage] || { label: stage, variant: 'default' };
  return (
    <Badge variant={item.variant} className={className}>
      {item.label}
    </Badge>
  );
};

export const PriorityBadge: React.FC<{ priority: LeadPriority; className?: string }> = ({ priority, className }) => {
  const config: Record<LeadPriority, { label: string; variant: BadgeProps['variant'] }> = {
    low: { label: 'Low', variant: 'neutral' },
    medium: { label: 'Medium', variant: 'info' },
    high: { label: 'High', variant: 'warning' },
    urgent: { label: 'Urgent 🔥', variant: 'danger' },
  };

  const item = config[priority] || { label: priority, variant: 'default' };
  return (
    <Badge variant={item.variant} className={className} size="sm">
      {item.label}
    </Badge>
  );
};

export const QuoteStatusBadge: React.FC<{ status: QuotationStatus; className?: string }> = ({ status, className }) => {
  const config: Record<QuotationStatus, { label: string; variant: BadgeProps['variant'] }> = {
    draft: { label: 'Draft', variant: 'neutral' },
    sent: { label: 'Sent to Client', variant: 'info' },
    viewed: { label: 'Viewed by Client 🔥', variant: 'warning' },
    accepted: { label: 'Accepted', variant: 'success' },
    rejected: { label: 'Rejected', variant: 'danger' },
    expired: { label: 'Expired', variant: 'warning' },
    invoiced: { label: 'Converted to Invoice', variant: 'purple' },
  };

  const item = config[status] || { label: status, variant: 'default' };
  return (
    <Badge variant={item.variant} className={className}>
      {item.label}
    </Badge>
  );
};

export const InvoiceStatusBadge: React.FC<{ status: InvoiceStatus; className?: string }> = ({ status, className }) => {
  const config: Record<InvoiceStatus, { label: string; variant: BadgeProps['variant'] }> = {
    draft: { label: 'Draft', variant: 'neutral' },
    pending: { label: 'Pending Payment', variant: 'warning' },
    partially_paid: { label: 'Partially Paid', variant: 'info' },
    paid: { label: 'Paid in Full', variant: 'success' },
    overdue: { label: 'Overdue ⚠️', variant: 'danger' },
    cancelled: { label: 'Cancelled', variant: 'neutral' },
  };

  const item = config[status] || { label: status, variant: 'default' };
  return (
    <Badge variant={item.variant} className={className}>
      {item.label}
    </Badge>
  );
};

export const RoleBadge: React.FC<{ role: UserRole; className?: string }> = ({ role, className }) => {
  const config: Record<UserRole, { label: string; variant: BadgeProps['variant'] }> = {
    admin: { label: 'Admin / Owner', variant: 'purple' },
    sales_manager: { label: 'Sales Manager', variant: 'info' },
    manager: { label: 'Sales Manager', variant: 'info' },
    sales_rep: { label: 'Sales Rep', variant: 'success' },
    accountant: { label: 'Finance / Accountant', variant: 'warning' },
    finance: { label: 'Finance / Accountant', variant: 'warning' },
  };

  const item = config[role] || { label: role, variant: 'default' };
  return (
    <Badge variant={item.variant} className={className} size="sm">
      {item.label}
    </Badge>
  );
};
