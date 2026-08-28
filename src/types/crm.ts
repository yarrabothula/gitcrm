export type UserRole = 'admin' | 'sales_manager' | 'manager' | 'sales_rep' | 'finance' | 'accountant';

export interface RolePermissions {
  canManageUsers: boolean;
  canManageTeam: boolean;
  canViewAllLeads: boolean;
  canCreateLeads: boolean;
  canAssignLeads: boolean;
  canCreateQuotes: boolean;
  canApproveQuotes: boolean;
  canCreateInvoices: boolean;
  canRecordPayments: boolean;
  canViewFinancialReports: boolean;
  canManageCompanySettings: boolean;
  canManageTenantSettings: boolean;
  canDeleteRecords: boolean;
}

export interface BankDetails {
  accountName: string;
  bankName: string;
  accountNumber: string;
  routingOrIfsc: string;
  swiftCode?: string;
  upiId?: string;
  paymentInstructions?: string;
}

export interface CompanyTenant {
  id: string;
  name: string;
  slug: string;
  industry: string;
  logoInitials: string;
  themeColor: string;
  defaultCurrency: string;
  currencySymbol: string;
  defaultTaxRate: number;
  defaultPaymentTerms?: string;
  email: string;
  phone: string;
  countryCode: string;
  address: string;
  city: string;
  country: string;
  taxRegistrationNumber: string;
  bankDetails: BankDetails;
  termsAndConditions: string;
}

export interface User {
  id: string;
  tenantId: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  avatarUrl: string;
  isActive?: boolean;
  active?: boolean;
  quotaMonthly?: number;
  dealsClosedCount?: number;
  totalRevenueGenerated?: number;
}

export type LeadStage =
  | 'new'
  | 'contacted'
  | 'qualified'
  | 'proposal_sent'
  | 'negotiation'
  | 'won'
  | 'lost';

export type LeadPriority = 'low' | 'medium' | 'high' | 'urgent';

export type LeadSource =
  | 'whatsapp'
  | 'website'
  | 'referral'
  | 'cold_outreach'
  | 'linkedin'
  | 'expo_event';

export interface LeadActivity {
  id: string;
  leadId: string;
  type: 'whatsapp' | 'call' | 'email' | 'meeting' | 'note' | 'status_change' | 'quote_sent' | 'invoice_created';
  timestamp: string;
  performedByUserId: string;
  performedByName: string;
  title: string;
  note?: string;
  whatsappMessageSent?: string;
  nextFollowUpScheduled?: string;
}

export interface Lead {
  id: string;
  tenantId: string;
  name: string;
  company: string;
  email?: string;
  phone: string;
  countryCode?: string;
  dealValue: number;
  currency: string;
  stage: LeadStage;
  priority: LeadPriority;
  source: LeadSource;
  assignedToUserId: string;
  tags: string[];
  lastContactedAt?: string;
  nextFollowUpDate?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  quotationIds: string[];
  invoiceIds: string[];
  activities: LeadActivity[];
}

export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  discountPercent: number;
  taxPercent: number;
  total: number;
}

export type QuotationStatus =
  | 'draft'
  | 'sent'
  | 'viewed'
  | 'accepted'
  | 'rejected'
  | 'expired'
  | 'invoiced';

export interface QuotationViewEvent {
  id: string;
  timestamp: string;
  device?: string;
  ipOrLocation?: string;
  durationSeconds?: number;
}

export interface QuotationClientNote {
  id: string;
  timestamp: string;
  note: string;
  authorName?: string;
}

export interface QuotationShareLog {
  id: string;
  sharedAt: string;
  sharedByUserId: string;
  sharedByName: string;
  channel: 'whatsapp' | 'email' | 'link_copy' | 'sms' | 'direct';
  recipient?: string;
}

export interface QuotationViewTracking {
  viewCount: number;
  firstViewedAt?: string;
  lastViewedAt?: string;
  totalDurationSeconds?: number;
  clientNotes: QuotationClientNote[];
  views: QuotationViewEvent[];
  acceptedAt?: string;
  acceptedSignature?: string;
  rejectedAt?: string;
  rejectionReason?: string;
}

export interface AgentAlert {
  id: string;
  tenantId?: string;
  quotationId: string;
  quotationNumber: string;
  leadId?: string;
  clientName: string;
  clientPhone: string;
  clientCompany: string;
  type: 'quote_viewed' | 'quote_noted' | 'quote_accepted' | 'quote_rejected';
  title: string;
  message: string;
  timestamp: string;
  viewCount?: number;
  noteContent?: string;
  read: boolean;
}

export interface Quotation {
  id: string;
  quotationNumber: string;
  shareToken?: string;
  tenantId: string;
  leadId?: string;
  clientName: string;
  clientCompany: string;
  clientEmail?: string;
  clientPhone: string;
  clientAddress?: string;
  issueDate: string;
  validUntilDate: string;
  items: LineItem[];
  subtotal: number;
  discountTotal: number;
  taxTotal: number;
  grandTotal: number;
  currency: string;
  currencySymbol: string;
  termsAndConditions: string;
  notes?: string;
  status: QuotationStatus;
  viewTracking?: QuotationViewTracking;
  shareHistory?: QuotationShareLog[];
  createdByUserId?: string;
  assignedToUserId?: string;
  convertedToInvoiceId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export type InvoiceStatus =
  | 'draft'
  | 'pending'
  | 'partially_paid'
  | 'paid'
  | 'overdue'
  | 'cancelled';

export interface PaymentRecord {
  id: string;
  invoiceId: string;
  amount: number;
  paymentDate: string;
  paymentMethod?: 'bank_transfer' | 'upi' | 'stripe' | 'credit_card' | 'cash' | 'cheque' | 'other' | string;
  method?: 'bank_transfer' | 'upi' | 'stripe' | 'credit_card' | 'cash' | 'cheque' | 'other' | string;
  transactionReference?: string;
  transactionRef?: string;
  recordedByUserId?: string;
  recordedByName?: string;
  notes?: string;
  note?: string;
}

export interface PaymentReminderLog {
  id: string;
  invoiceId: string;
  sentAt?: string;
  scheduledDate?: string;
  sentDate?: string;
  status?: 'scheduled' | 'sent' | 'skipped';
  channel: 'whatsapp' | 'email';
  recipientPhone?: string;
  recipientName?: string;
  message?: string;
  messageSnippet?: string;
  daysOffsetLabel?: string;
  sentByUserId?: string;
  sentByName?: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  tenantId: string;
  quotationId?: string;
  leadId?: string;
  clientName: string;
  clientCompany: string;
  clientEmail?: string;
  clientPhone: string;
  clientAddress?: string;
  issueDate: string;
  dueDate: string;
  items: LineItem[];
  subtotal: number;
  discountTotal: number;
  taxTotal: number;
  grandTotal: number;
  amountPaid: number;
  amountDue: number;
  currency: string;
  currencySymbol: string;
  status: InvoiceStatus;
  paymentTerms?: string;
  notes?: string;
  autoReminderEnabled?: boolean;
  bankDetailsSnapshot?: BankDetails;
  createdByUserId?: string;
  assignedToUserId?: string;
  createdAt?: string;
  updatedAt?: string;
  paymentHistory?: PaymentRecord[];
  paymentRecords?: PaymentRecord[];
  remindersSent?: PaymentReminderLog[];
  remindersScheduled?: PaymentReminderLog[];
}

export interface WhatsAppTemplate {
  id: string;
  tenantId?: string;
  name: string;
  category: 'intro' | 'follow_up' | 'quote_sent' | 'payment_reminder' | 'closing' | 'followup' | 'quote' | 'meeting' | 'discount';
  text: string;
  description: string;
  availableVariables: string[];
  isDefault?: boolean;
}
