import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import confetti from 'canvas-confetti';
import {
  CompanyTenant,
  User,
  Lead,
  LeadActivity,
  Quotation,
  Invoice,
  WhatsAppTemplate,
  UserRole,
  RolePermissions,
  LeadStage,
  PaymentRecord,
  PaymentReminderLog,
  AgentAlert,
  QuotationViewEvent,
  QuotationClientNote,
  QuotationShareLog,
} from '../types/crm';
import {
  INITIAL_TENANTS,
  INITIAL_USERS,
  INITIAL_LEADS,
  INITIAL_QUOTATIONS,
  INITIAL_INVOICES,
  INITIAL_WHATSAPP_TEMPLATES,
} from '../data/initialData';
import { ROLE_PERMISSIONS_MAP } from '../utils/rbac';
import { playNotificationChime, playSuccessChime } from '../utils/sound';

export interface PhoneCallOutreachTarget {
  name: string;
  phone: string;
  company: string;
  quotationNumber?: string;
  quotationId?: string;
  leadId?: string;
  dealValue?: number;
  currencySymbol?: string;
  contextNote?: string;
}

interface CRMContextType {
  // Authentication & Tenant Session
  isAuthenticated: boolean;
  signIn: (email: string, password?: string, tenantId?: string) => boolean;
  signUpTenant: (
    tenantData: Omit<CompanyTenant, 'id' | 'slug' | 'logoInitials'>,
    adminUserData: { name: string; email: string; phone?: string; password?: string }
  ) => void;
  joinTenantUser: (
    tenantId: string,
    userData: { name: string; email: string; role: UserRole; phone?: string }
  ) => void;
  signOut: () => void;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  authModalMode: 'signin' | 'signup' | 'join';
  setAuthModalMode: (mode: 'signin' | 'signup' | 'join') => void;

  // Current Tenant & User
  currentTenant: CompanyTenant;
  currentUser: User;
  allTenants: CompanyTenant[];
  userTenants: CompanyTenant[];
  allUsers: User[];
  tenantUsers: User[];
  permissions: RolePermissions;
  hasPermission: (key: keyof RolePermissions) => boolean;
  setCurrentTenantId: (id: string) => void;
  setCurrentUserId: (id: string) => void;
  updateCompanySettings: (updatedTenant: Partial<CompanyTenant>) => void;
  updateTenantSettings: (updatedTenant: Partial<CompanyTenant>) => void;
  addUser: (user: Omit<User, 'id' | 'dealsClosedCount' | 'totalRevenueGenerated'>) => void;
  updateUser: (id: string, updates: Partial<User>) => void;

  // Leads
  leads: Lead[];
  addLead: (lead: Omit<Lead, 'id' | 'createdAt' | 'updatedAt' | 'activities' | 'quotationIds' | 'invoiceIds' | 'tenantId'>) => Lead;
  updateLead: (id: string, updates: Partial<Lead>) => void;
  updateLeadStage: (id: string, newStage: LeadStage) => void;
  assignLead: (leadId: string, assignedToUserId: string) => void;
  deleteLead: (id: string) => void;
  logLeadActivity: (leadId: string, activity: {
    type: LeadActivity['type'];
    title: string;
    note?: string;
    whatsappMessageSent?: string;
    nextFollowUpScheduled?: string;
  }) => void;

  // Quotations & Tracking
  quotations: Quotation[];
  addQuotation: (quote: Omit<Quotation, 'id' | 'quotationNumber' | 'createdAt' | 'updatedAt' | 'tenantId' | 'createdByUserId'>) => Quotation;
  updateQuotation: (id: string, updates: Partial<Quotation>) => void;
  updateQuotationStatus: (id: string, status: Quotation['status']) => void;
  deleteQuotation: (id: string) => void;
  convertQuotationToInvoice: (quotationId: string) => Invoice;
  getQuotationByToken: (tokenOrId: string) => Quotation | undefined;
  recordQuotationView: (tokenOrId: string, meta?: { device?: string; ipOrLocation?: string; durationSeconds?: number }) => Quotation | null;
  addQuotationClientNote: (tokenOrId: string, note: string, authorName?: string) => void;
  acceptQuotationByClient: (tokenOrId: string, signature: string, clientName: string) => void;
  rejectQuotationByClient: (tokenOrId: string, reason: string) => void;
  logQuotationShare: (quotationId: string, channel: 'whatsapp' | 'email' | 'link_copy' | 'sms' | 'direct', recipient?: string) => void;
  simulateClientView: (quotationId: string) => void;
  simulateClientNote: (quotationId: string, sampleNote?: string) => void;

  // Real-time Agent Alerts & Hot Notifications
  alerts: AgentAlert[];
  activeToastAlert: AgentAlert | null;
  markAlertAsRead: (alertId: string) => void;
  clearAllAlerts: () => void;
  dismissToastAlert: () => void;

  // Invoices & Payments
  invoices: Invoice[];
  addInvoice: (invoice: Omit<Invoice, 'id' | 'invoiceNumber' | 'createdAt' | 'updatedAt' | 'tenantId' | 'createdByUserId' | 'amountPaid' | 'amountDue' | 'paymentRecords' | 'remindersScheduled'>) => Invoice;
  updateInvoice: (id: string, updates: Partial<Invoice>) => void;
  deleteInvoice: (id: string) => void;
  recordPayment: (invoiceId: string, payment: Omit<PaymentRecord, 'id' | 'invoiceId' | 'recordedByUserId' | 'recordedByName'>) => void;
  dispatchPaymentReminder: (invoiceId: string, reminderLog: Omit<PaymentReminderLog, 'id' | 'invoiceId' | 'sentDate' | 'status'>) => void;
  sendPaymentReminder: (invoiceId: string, reminderLog: Omit<PaymentReminderLog, 'id' | 'invoiceId' | 'sentDate' | 'status'>) => void;

  // Templates
  templates: WhatsAppTemplate[];
  addTemplate: (template: Omit<WhatsAppTemplate, 'id'>) => void;
  updateTemplate: (id: string, updates: Partial<WhatsAppTemplate>) => void;
  saveTemplate: (template: WhatsAppTemplate) => void;
  deleteTemplate: (id: string) => void;

  // Phone Call & Outreach Modal States
  phoneCallTarget: PhoneCallOutreachTarget | null;
  openPhoneCall: (target: PhoneCallOutreachTarget) => void;
  closePhoneCall: () => void;
  selectedQuoteForShare: Quotation | null;
  setSelectedQuoteForShare: (quote: Quotation | null) => void;

  // Global utilities
  resetToDemoData: () => void;
  clearAllDataAndStartFresh: () => void;
  activeView: 'home' | 'dashboard' | 'leads' | 'quotations' | 'invoices' | 'team';
  setActiveView: (view: 'home' | 'dashboard' | 'leads' | 'quotations' | 'invoices' | 'team') => void;
}

const CRMContext = createContext<CRMContextType | undefined>(undefined);

const STORAGE_KEYS = {
  TENANTS: 'vortex_crm_tenants_v1',
  USERS: 'vortex_crm_users_v1',
  LEADS: 'vortex_crm_leads_v1',
  QUOTES: 'vortex_crm_quotes_v1',
  INVOICES: 'vortex_crm_invoices_v1',
  TEMPLATES: 'vortex_crm_templates_v1',
  CURRENT_TENANT: 'vortex_crm_curr_tenant_v1',
  CURRENT_USER: 'vortex_crm_curr_user_v1',
  IS_AUTHENTICATED: 'vortex_crm_is_auth_v1',
};

export const CRMProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tenants, setTenants] = useState<CompanyTenant[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.TENANTS);
    return saved ? JSON.parse(saved) : INITIAL_TENANTS;
  });

  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.USERS);
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  });

  const [currentTenantId, setCurrentTenantId] = useState<string>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CURRENT_TENANT);
    return saved || INITIAL_TENANTS[0].id;
  });

  const [currentUserId, setCurrentUserId] = useState<string>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return saved || INITIAL_USERS[0].id;
  });

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.IS_AUTHENTICATED);
    return saved !== null ? saved === 'true' : false;
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'signin' | 'signup' | 'join'>('signin');

  const [leads, setLeads] = useState<Lead[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.LEADS);
    return saved ? JSON.parse(saved) : INITIAL_LEADS;
  });

  const [quotations, setQuotations] = useState<Quotation[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.QUOTES);
    return saved ? JSON.parse(saved) : INITIAL_QUOTATIONS;
  });

  const [invoices, setInvoices] = useState<Invoice[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.INVOICES);
    return saved ? JSON.parse(saved) : INITIAL_INVOICES;
  });

  const [templates, setTemplates] = useState<WhatsAppTemplate[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.TEMPLATES);
    return saved ? JSON.parse(saved) : INITIAL_WHATSAPP_TEMPLATES;
  });

  const [activeView, setActiveView] = useState<'home' | 'dashboard' | 'leads' | 'quotations' | 'invoices' | 'team'>('home');

  const [alerts, setAlerts] = useState<AgentAlert[]>(() => {
    const saved = localStorage.getItem('vortex_crm_alerts_v1');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {
        return [];
      }
    }
    return [];
  });

  const [activeToastAlert, setActiveToastAlert] = useState<AgentAlert | null>(null);
  const [phoneCallTarget, setPhoneCallTarget] = useState<PhoneCallOutreachTarget | null>(null);
  const [selectedQuoteForShare, setSelectedQuoteForShare] = useState<Quotation | null>(null);

  // Save changes to LocalStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TENANTS, JSON.stringify(tenants));
  }, [tenants]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.LEADS, JSON.stringify(leads));
  }, [leads]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.QUOTES, JSON.stringify(quotations));
  }, [quotations]);

  useEffect(() => {
    localStorage.setItem('vortex_crm_alerts_v1', JSON.stringify(alerts));
  }, [alerts]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.INVOICES, JSON.stringify(invoices));
  }, [invoices]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(templates));
  }, [templates]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CURRENT_TENANT, currentTenantId);
  }, [currentTenantId]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, currentUserId);
  }, [currentUserId]);

  // Current Tenant & User resolution
  const currentTenant = useMemo(() => {
    return tenants.find((t) => t.id === currentTenantId) || tenants[0];
  }, [tenants, currentTenantId]);

  const tenantUsers = useMemo(() => {
    return users.filter((u) => u.tenantId === currentTenant.id && u.active);
  }, [users, currentTenant.id]);

  const currentUser = useMemo(() => {
    const found = users.find((u) => u.id === currentUserId && u.tenantId === currentTenant.id);
    if (found) return found;
    // fallback to first user of current tenant
    const fallback = tenantUsers[0] || users[0];
    return fallback;
  }, [users, currentUserId, currentTenant.id, tenantUsers]);

  // Workspaces accessible to the logged-in user (strict tenant isolation)
  const userTenants = useMemo(() => {
    if (!currentUser) return [currentTenant];
    // Find all tenantIds where a user with the same email exists
    const userEmails = users
      .filter((u) => u.email && currentUser.email && u.email.toLowerCase() === currentUser.email.toLowerCase())
      .map((u) => u.tenantId);
    const matched = tenants.filter((t) => t.id === currentUser.tenantId || userEmails.includes(t.id));
    return matched.length > 0 ? matched : [currentTenant];
  }, [tenants, users, currentUser, currentTenant]);

  // Ensure current user matches current tenant
  useEffect(() => {
    if (currentUser && currentUser.tenantId !== currentTenant.id) {
      const firstInTenant = users.find((u) => u.tenantId === currentTenant.id);
      if (firstInTenant) {
        setCurrentUserId(firstInTenant.id);
      }
    }
  }, [currentTenant.id, currentUser, users]);

  const permissions = useMemo(() => {
    const role: UserRole = currentUser?.role || 'admin';
    return ROLE_PERMISSIONS_MAP[role] || ROLE_PERMISSIONS_MAP.admin;
  }, [currentUser]);

  const hasPermission = (key: keyof RolePermissions): boolean => {
    return !!permissions[key];
  };

  // Filter scoped data by current tenant
  const tenantLeads = useMemo(() => {
    return leads.filter((l) => l.tenantId === currentTenant.id);
  }, [leads, currentTenant.id]);

  const tenantQuotations = useMemo(() => {
    return quotations.filter((q) => q.tenantId === currentTenant.id);
  }, [quotations, currentTenant.id]);

  const tenantInvoices = useMemo(() => {
    return invoices.filter((i) => i.tenantId === currentTenant.id);
  }, [invoices, currentTenant.id]);

  const tenantAlerts = useMemo(() => {
    return alerts.filter((a) => a.tenantId === currentTenant.id);
  }, [alerts, currentTenant.id]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.IS_AUTHENTICATED, String(isAuthenticated));
  }, [isAuthenticated]);

  // Authentication Handlers
  const signIn = (email: string, _password?: string, tenantId?: string): boolean => {
    const cleanEmail = email.trim().toLowerCase();
    
    // If tenantId is specified
    if (tenantId) {
      const targetTenant = tenants.find((t) => t.id === tenantId);
      if (!targetTenant) return false;
      
      const userInTenant = users.find(
        (u) => u.tenantId === tenantId && (cleanEmail ? u.email.toLowerCase() === cleanEmail : true)
      );
      
      setCurrentTenantId(tenantId);
      if (userInTenant) {
        setCurrentUserId(userInTenant.id);
      }
      setIsAuthenticated(true);
      setActiveView('home');
      return true;
    }

    // Match by email
    const matchedUser = users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (matchedUser) {
      setCurrentTenantId(matchedUser.tenantId);
      setCurrentUserId(matchedUser.id);
      setIsAuthenticated(true);
      setActiveView('home');
      return true;
    }

    return false;
  };

  const signUpTenant = (
    tenantData: Omit<CompanyTenant, 'id' | 'slug' | 'logoInitials'>,
    adminUserData: { name: string; email: string; phone?: string; password?: string }
  ) => {
    const timestamp = Date.now();
    const tenantId = `tenant-${timestamp}`;
    const slug = tenantData.name.toLowerCase().replace(/[^a-z0-9]/g, '-').slice(0, 24);
    
    const initials = tenantData.name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join('') || 'CO';

    const newTenant: CompanyTenant = {
      ...tenantData,
      id: tenantId,
      slug,
      logoInitials: initials,
    };

    const newAdminUser: User = {
      id: `user-${timestamp}-admin`,
      tenantId: tenantId,
      name: adminUserData.name.trim(),
      email: adminUserData.email.trim(),
      phone: adminUserData.phone || tenantData.phone,
      role: 'admin',
      avatarUrl: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150`,
      active: true,
      isActive: true,
      dealsClosedCount: 0,
      totalRevenueGenerated: 0,
    };

    // Add default templates for the new tenant
    const newTemplates: WhatsAppTemplate[] = [
      {
        id: `tpl-${timestamp}-1`,
        tenantId: tenantId,
        name: 'Quotation Dispatch Notice',
        category: 'quote_sent',
        text: `Hello {client_name}! 📄 Here is your official quotation *#{quote_number}* from *{company_name}* for *{currency_symbol}{deal_value}*.\n\n👉 *View Line Items & Download PDF:* \n{quote_link}\n\nYou can review line items, leave questions directly, or sign digitally. Let us know if you need any adjustments!`,
        description: 'Sent when sharing a new quotation with unique link',
        availableVariables: ['client_name', 'quote_number', 'company_name', 'currency_symbol', 'deal_value', 'quote_link', 'agent_name'],
        isDefault: true,
      },
      {
        id: `tpl-${timestamp}-2`,
        tenantId: tenantId,
        name: 'Invoice Due Reminder',
        category: 'payment_reminder',
        text: `Hi {client_name}, courteous reminder from *{company_name}* regarding Invoice *#{invoice_number}* for *{currency_symbol}{amount_due}* due on {due_date}.\n\nBank Transfer Details:\n• Account: {account_name}\n• Account #: {account_number}\n• Routing / IFSC: {routing_code}\n\nThank you for your partnership!`,
        description: 'Payment reminder for outstanding invoices',
        availableVariables: ['client_name', 'company_name', 'invoice_number', 'currency_symbol', 'amount_due', 'due_date', 'account_name', 'account_number', 'routing_code'],
        isDefault: true,
      },
    ];

    setTenants((prev) => [newTenant, ...prev]);
    setUsers((prev) => [newAdminUser, ...prev]);
    setTemplates((prev) => [...newTemplates, ...prev]);

    setCurrentTenantId(tenantId);
    setCurrentUserId(newAdminUser.id);
    setIsAuthenticated(true);
    setIsAuthModalOpen(false);
    setActiveView('home');

    try {
      confetti({ particleCount: 100, spread: 80, origin: { y: 0.5 } });
    } catch (e) {}
  };

  const joinTenantUser = (
    tenantId: string,
    userData: { name: string; email: string; role: UserRole; phone?: string }
  ) => {
    const timestamp = Date.now();
    const newUser: User = {
      id: `user-${timestamp}`,
      tenantId,
      name: userData.name.trim(),
      email: userData.email.trim(),
      phone: userData.phone,
      role: userData.role || 'sales_rep',
      avatarUrl: `https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150`,
      active: true,
      isActive: true,
      dealsClosedCount: 0,
      totalRevenueGenerated: 0,
    };

    setUsers((prev) => [newUser, ...prev]);
    setCurrentTenantId(tenantId);
    setCurrentUserId(newUser.id);
    setIsAuthenticated(true);
    setIsAuthModalOpen(false);
    setActiveView('home');
  };

  const signOut = () => {
    setIsAuthenticated(false);
    setIsAuthModalOpen(false);
    setAuthModalMode('signin');
  };

  // Actions
  const updateCompanySettings = (updated: Partial<CompanyTenant>) => {
    setTenants((prev) =>
      prev.map((t) => (t.id === currentTenant.id ? { ...t, ...updated } : t))
    );
  };

  const addUser = (userData: Omit<User, 'id' | 'dealsClosedCount' | 'totalRevenueGenerated'>) => {
    const newUser: User = {
      ...userData,
      id: `user-${Date.now()}`,
      dealsClosedCount: 0,
      totalRevenueGenerated: 0,
    };
    setUsers((prev) => [...prev, newUser]);
  };

  const updateUser = (id: string, updates: Partial<User>) => {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...updates } : u)));
  };

  const addLead = (
    leadData: Omit<Lead, 'id' | 'createdAt' | 'updatedAt' | 'activities' | 'quotationIds' | 'invoiceIds' | 'tenantId'>
  ): Lead => {
    const now = new Date().toISOString();
    const newLead: Lead = {
      ...leadData,
      id: `lead-${Date.now()}`,
      tenantId: currentTenant.id,
      createdAt: now,
      updatedAt: now,
      quotationIds: [],
      invoiceIds: [],
      activities: [
        {
          id: `act-${Date.now()}`,
          leadId: `lead-${Date.now()}`,
          type: 'status_change',
          timestamp: now,
          performedByUserId: currentUser.id,
          performedByName: currentUser.name,
          title: 'Lead Created',
          note: `Lead created with initial stage: ${leadData.stage.toUpperCase()}`,
        },
      ],
    };
    setLeads((prev) => [newLead, ...prev]);
    return newLead;
  };

  const updateLead = (id: string, updates: Partial<Lead>) => {
    const now = new Date().toISOString();
    setLeads((prev) =>
      prev.map((l) => (l.id === id ? { ...l, ...updates, updatedAt: now } : l))
    );
  };

  const updateLeadStage = (id: string, newStage: LeadStage) => {
    const targetLead = leads.find((l) => l.id === id);
    if (!targetLead) return;

    if (targetLead.stage === newStage) return;

    const now = new Date().toISOString();
    const isWon = newStage === 'won';

    if (isWon) {
      // Fire victory confetti celebration
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch (e) {
        // ignore if not supported
      }

      // Update closed deal count for the assigned user
      if (targetLead.assignedToUserId) {
        setUsers((prev) =>
          prev.map((u) =>
            u.id === targetLead.assignedToUserId
              ? {
                  ...u,
                  dealsClosedCount: u.dealsClosedCount + 1,
                  totalRevenueGenerated: u.totalRevenueGenerated + targetLead.dealValue,
                }
              : u
          )
        );
      }
    }

    const activity: LeadActivity = {
      id: `act-${Date.now()}`,
      leadId: id,
      type: 'status_change',
      timestamp: now,
      performedByUserId: currentUser.id,
      performedByName: currentUser.name,
      title: `Stage changed to ${newStage.toUpperCase().replace('_', ' ')}`,
      note: `Moved from ${targetLead.stage.toUpperCase()} to ${newStage.toUpperCase()}`,
    };

    setLeads((prev) =>
      prev.map((l) =>
        l.id === id
          ? {
              ...l,
              stage: newStage,
              updatedAt: now,
              activities: [activity, ...l.activities],
            }
          : l
      )
    );
  };

  const assignLead = (leadId: string, assignedToUserId: string) => {
    const targetLead = leads.find((l) => l.id === leadId);
    const targetUser = users.find((u) => u.id === assignedToUserId);
    if (!targetLead || !targetUser) return;

    const now = new Date().toISOString();
    const activity: LeadActivity = {
      id: `act-${Date.now()}`,
      leadId,
      type: 'note',
      timestamp: now,
      performedByUserId: currentUser.id,
      performedByName: currentUser.name,
      title: `Lead Reassigned to ${targetUser.name}`,
      note: `Assigned responsibility changed from previous rep to ${targetUser.name} (${targetUser.role})`,
    };

    setLeads((prev) =>
      prev.map((l) =>
        l.id === leadId
          ? {
              ...l,
              assignedToUserId,
              updatedAt: now,
              activities: [activity, ...l.activities],
            }
          : l
      )
    );
  };

  const deleteLead = (id: string) => {
    setLeads((prev) => prev.filter((l) => l.id !== id));
  };

  const logLeadActivity = (
    leadId: string,
    activityData: {
      type: LeadActivity['type'];
      title: string;
      note?: string;
      whatsappMessageSent?: string;
      nextFollowUpScheduled?: string;
    }
  ) => {
    const now = new Date().toISOString();
    const newActivity: LeadActivity = {
      id: `act-${Date.now()}`,
      leadId,
      timestamp: now,
      performedByUserId: currentUser.id,
      performedByName: currentUser.name,
      ...activityData,
    };

    setLeads((prev) =>
      prev.map((l) =>
        l.id === leadId
          ? {
              ...l,
              lastContactedAt: now,
              nextFollowUpDate: activityData.nextFollowUpScheduled || l.nextFollowUpDate,
              updatedAt: now,
              activities: [newActivity, ...l.activities],
            }
          : l
      )
    );
  };

  const addQuotation = (
    quoteData: Omit<Quotation, 'id' | 'quotationNumber' | 'createdAt' | 'updatedAt' | 'tenantId' | 'createdByUserId'>
  ): Quotation => {
    const now = new Date().toISOString();
    const quoteCount = quotations.length + 1;
    const year = new Date().getFullYear();
    const quotationNumber = `QT-${year}-${String(quoteCount).padStart(4, '0')}`;
    const tokenRandom = Math.random().toString(36).substring(2, 10);
    const shareToken = `qt_tok_${tokenRandom}`;

    const newQuote: Quotation = {
      ...quoteData,
      id: `quote-${Date.now()}`,
      quotationNumber,
      shareToken,
      tenantId: currentTenant.id,
      createdByUserId: currentUser.id,
      createdAt: now,
      updatedAt: now,
      viewTracking: {
        viewCount: 0,
        clientNotes: [],
        views: [],
      },
      shareHistory: [],
    };

    setQuotations((prev) => [newQuote, ...prev]);

    // If quotation is linked to a lead, update lead quotationIds and log activity
    if (quoteData.leadId) {
      logLeadActivity(quoteData.leadId, {
        type: 'quote_sent',
        title: `Quotation ${quotationNumber} Generated`,
        note: `Total Amount: ${newQuote.currencySymbol}${newQuote.grandTotal.toLocaleString()}`,
      });
      setLeads((prev) =>
        prev.map((l) =>
          l.id === quoteData.leadId
            ? { ...l, quotationIds: [...l.quotationIds, newQuote.id] }
            : l
        )
      );
    }

    return newQuote;
  };

  const updateQuotation = (id: string, updates: Partial<Quotation>) => {
    const now = new Date().toISOString();
    setQuotations((prev) =>
      prev.map((q) => (q.id === id ? { ...q, ...updates, updatedAt: now } : q))
    );
  };

  const deleteQuotation = (id: string) => {
    setQuotations((prev) => prev.filter((q) => q.id !== id));
  };

  const getQuotationByToken = (tokenOrId: string): Quotation | undefined => {
    return quotations.find(
      (q) => q.id === tokenOrId || q.shareToken === tokenOrId || q.quotationNumber === tokenOrId
    );
  };

  const recordQuotationView = (
    tokenOrId: string,
    meta?: { device?: string; ipOrLocation?: string; durationSeconds?: number }
  ): Quotation | null => {
    const target = quotations.find(
      (q) => q.id === tokenOrId || q.shareToken === tokenOrId || q.quotationNumber === tokenOrId
    );
    if (!target) return null;

    const now = new Date().toISOString();
    const newViewEvent: QuotationViewEvent = {
      id: `view-${Date.now()}`,
      timestamp: now,
      device: meta?.device || (navigator.userAgent.includes('Mobile') ? 'Mobile Safari / Browser' : 'Chrome Desktop'),
      ipOrLocation: meta?.ipOrLocation || 'Client Portal Session',
      durationSeconds: meta?.durationSeconds || 30,
    };

    const currentTracking = target.viewTracking || {
      viewCount: 0,
      clientNotes: [],
      views: [],
    };

    const newViewCount = (currentTracking.viewCount || 0) + 1;
    const updatedTracking = {
      ...currentTracking,
      viewCount: newViewCount,
      firstViewedAt: currentTracking.firstViewedAt || now,
      lastViewedAt: now,
      views: [newViewEvent, ...(currentTracking.views || [])],
    };

    const newStatus = target.status === 'draft' || target.status === 'sent' ? 'viewed' : target.status;

    const updatedQuote: Quotation = {
      ...target,
      status: newStatus,
      viewTracking: updatedTracking,
      updatedAt: now,
    };

    setQuotations((prev) =>
      prev.map((q) => (q.id === target.id ? updatedQuote : q))
    );

    // If linked to lead, log engagement activity
    if (target.leadId) {
      logLeadActivity(target.leadId, {
        type: 'status_change',
        title: `Prospect Opened Quotation #${target.quotationNumber}`,
        note: `Viewed on ${newViewEvent.device}. Total views: ${newViewCount}`,
      });
    }

    // Fire Agent Alert
    const newAlert: AgentAlert = {
      id: `alert-${Date.now()}`,
      tenantId: target.tenantId || currentTenant.id,
      quotationId: target.id,
      quotationNumber: target.quotationNumber,
      leadId: target.leadId,
      clientName: target.clientName,
      clientPhone: target.clientPhone,
      clientCompany: target.clientCompany,
      type: 'quote_viewed',
      title: '🔥 Prospect Viewed Quotation!',
      message: `${target.clientName} from ${target.clientCompany} just opened Quotation #${target.quotationNumber} (Viewed ${newViewCount} times). Reach out now!`,
      timestamp: now,
      viewCount: newViewCount,
      read: false,
    };

    setAlerts((prev) => [newAlert, ...prev]);
    setActiveToastAlert(newAlert);
    playNotificationChime();

    return updatedQuote;
  };

  const addQuotationClientNote = (tokenOrId: string, note: string, authorName?: string) => {
    const target = quotations.find(
      (q) => q.id === tokenOrId || q.shareToken === tokenOrId || q.quotationNumber === tokenOrId
    );
    if (!target || !note.trim()) return;

    const now = new Date().toISOString();
    const newNote: QuotationClientNote = {
      id: `note-${Date.now()}`,
      timestamp: now,
      note: note.trim(),
      authorName: authorName || target.clientName,
    };

    const currentTracking = target.viewTracking || {
      viewCount: 1,
      clientNotes: [],
      views: [],
    };

    const updatedTracking = {
      ...currentTracking,
      clientNotes: [newNote, ...(currentTracking.clientNotes || [])],
    };

    setQuotations((prev) =>
      prev.map((q) =>
        q.id === target.id
          ? {
              ...q,
              viewTracking: updatedTracking,
              updatedAt: now,
            }
          : q
      )
    );

    if (target.leadId) {
      logLeadActivity(target.leadId, {
        type: 'note',
        title: `Client Note on Quotation #${target.quotationNumber}`,
        note: `"${note.trim()}" - ${authorName || target.clientName}`,
      });
    }

    const newAlert: AgentAlert = {
      id: `alert-${Date.now()}`,
      tenantId: target.tenantId || currentTenant.id,
      quotationId: target.id,
      quotationNumber: target.quotationNumber,
      leadId: target.leadId,
      clientName: target.clientName,
      clientPhone: target.clientPhone,
      clientCompany: target.clientCompany,
      type: 'quote_noted',
      title: '💬 Client Added Note on Quote',
      message: `${authorName || target.clientName} commented: "${note.trim()}" on #${target.quotationNumber}`,
      timestamp: now,
      noteContent: note.trim(),
      read: false,
    };

    setAlerts((prev) => [newAlert, ...prev]);
    setActiveToastAlert(newAlert);
    playNotificationChime();
  };

  const acceptQuotationByClient = (tokenOrId: string, signature: string, clientName: string) => {
    const target = quotations.find(
      (q) => q.id === tokenOrId || q.shareToken === tokenOrId || q.quotationNumber === tokenOrId
    );
    if (!target) return;

    const now = new Date().toISOString();
    const currentTracking = target.viewTracking || {
      viewCount: 1,
      clientNotes: [],
      views: [],
    };

    const updatedTracking = {
      ...currentTracking,
      acceptedAt: now,
      acceptedSignature: signature || clientName,
    };

    setQuotations((prev) =>
      prev.map((q) =>
        q.id === target.id
          ? {
              ...q,
              status: 'accepted',
              viewTracking: updatedTracking,
              updatedAt: now,
            }
          : q
      )
    );

    if (target.leadId) {
      logLeadActivity(target.leadId, {
        type: 'status_change',
        title: `Quotation #${target.quotationNumber} Accepted & Signed!`,
        note: `Signed by ${signature || clientName} for ${target.currencySymbol}${target.grandTotal.toLocaleString()}`,
      });
      // Also advance lead stage to negotiation or won
      updateLeadStage(target.leadId, 'won');
    }

    try {
      confetti({ particleCount: 100, spread: 80, origin: { y: 0.5 } });
    } catch (e) {
      // ignore
    }

    playSuccessChime();

    const newAlert: AgentAlert = {
      id: `alert-${Date.now()}`,
      tenantId: target.tenantId || currentTenant.id,
      quotationId: target.id,
      quotationNumber: target.quotationNumber,
      leadId: target.leadId,
      clientName: target.clientName,
      clientPhone: target.clientPhone,
      clientCompany: target.clientCompany,
      type: 'quote_accepted',
      title: '🎉 Quotation Accepted & Signed!',
      message: `${target.clientName} officially accepted Quotation #${target.quotationNumber} (${target.currencySymbol}${target.grandTotal.toLocaleString()})!`,
      timestamp: now,
      read: false,
    };

    setAlerts((prev) => [newAlert, ...prev]);
    setActiveToastAlert(newAlert);
  };

  const rejectQuotationByClient = (tokenOrId: string, reason: string) => {
    const target = quotations.find(
      (q) => q.id === tokenOrId || q.shareToken === tokenOrId || q.quotationNumber === tokenOrId
    );
    if (!target) return;

    const now = new Date().toISOString();
    const currentTracking = target.viewTracking || {
      viewCount: 1,
      clientNotes: [],
      views: [],
    };

    const updatedTracking = {
      ...currentTracking,
      rejectedAt: now,
      rejectionReason: reason,
    };

    setQuotations((prev) =>
      prev.map((q) =>
        q.id === target.id
          ? {
              ...q,
              status: 'rejected',
              viewTracking: updatedTracking,
              updatedAt: now,
            }
          : q
      )
    );

    if (target.leadId) {
      logLeadActivity(target.leadId, {
        type: 'note',
        title: `Quotation #${target.quotationNumber} Declined by Client`,
        note: reason ? `Feedback: ${reason}` : 'Client declined proposal.',
      });
    }

    const newAlert: AgentAlert = {
      id: `alert-${Date.now()}`,
      tenantId: target.tenantId || currentTenant.id,
      quotationId: target.id,
      quotationNumber: target.quotationNumber,
      leadId: target.leadId,
      clientName: target.clientName,
      clientPhone: target.clientPhone,
      clientCompany: target.clientCompany,
      type: 'quote_rejected',
      title: '⚠️ Quotation Declined by Client',
      message: `${target.clientName} declined Quote #${target.quotationNumber}. Note: ${reason || 'No reason provided'}`,
      timestamp: now,
      read: false,
    };

    setAlerts((prev) => [newAlert, ...prev]);
    setActiveToastAlert(newAlert);
  };

  const logQuotationShare = (
    quotationId: string,
    channel: 'whatsapp' | 'email' | 'link_copy' | 'sms' | 'direct',
    recipient?: string
  ) => {
    const now = new Date().toISOString();
    const shareRecord: QuotationShareLog = {
      id: `share-${Date.now()}`,
      sharedAt: now,
      sharedByUserId: currentUser.id,
      sharedByName: currentUser.name,
      channel,
      recipient,
    };

    setQuotations((prev) =>
      prev.map((q) => {
        if (q.id === quotationId) {
          const nextStatus = q.status === 'draft' ? 'sent' : q.status;
          return {
            ...q,
            status: nextStatus,
            shareHistory: [shareRecord, ...(q.shareHistory || [])],
            updatedAt: now,
          };
        }
        return q;
      })
    );

    const quote = quotations.find((q) => q.id === quotationId);
    if (quote && quote.leadId) {
      logLeadActivity(quote.leadId, {
        type: channel === 'whatsapp' ? 'whatsapp' : 'quote_sent',
        title: `Quotation #${quote.quotationNumber} Shared via ${channel.toUpperCase()}`,
        note: `Unique trackable portal link generated and sent to ${recipient || quote.clientPhone}`,
      });
    }
  };

  const simulateClientView = (quotationId: string) => {
    recordQuotationView(quotationId, {
      device: 'Mobile Safari (iOS 18)',
      ipOrLocation: 'Client Portal Preview',
      durationSeconds: 45,
    });
  };

  const simulateClientNote = (quotationId: string, sampleNote?: string) => {
    const defaultNote = sampleNote || 'Looks solid! Could we confirm if 24/7 SLA includes weekend on-call coverage?';
    addQuotationClientNote(quotationId, defaultNote);
  };

  const markAlertAsRead = (alertId: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, read: true } : a))
    );
  };

  const clearAllAlerts = () => {
    setAlerts((prev) => prev.filter((a) => a.tenantId && a.tenantId !== currentTenant.id));
    setActiveToastAlert(null);
  };

  const dismissToastAlert = () => {
    setActiveToastAlert(null);
  };

  const openPhoneCall = (target: PhoneCallOutreachTarget) => {
    setPhoneCallTarget(target);
  };

  const closePhoneCall = () => {
    setPhoneCallTarget(null);
  };

  const convertQuotationToInvoice = (quotationId: string): Invoice => {
    const quote = quotations.find((q) => q.id === quotationId);
    if (!quote) throw new Error('Quotation not found');

    const now = new Date().toISOString();
    const invCount = invoices.length + 1;
    const year = new Date().getFullYear();
    const invoiceNumber = `INV-${year}-${String(invCount).padStart(4, '0')}`;

    // Due in 30 days by default
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 30);
    const dueDateString = dueDate.toISOString().split('T')[0];

    const newInvoice: Invoice = {
      id: `inv-${Date.now()}`,
      invoiceNumber,
      tenantId: currentTenant.id,
      quotationId: quote.id,
      leadId: quote.leadId,
      clientName: quote.clientName,
      clientCompany: quote.clientCompany,
      clientEmail: quote.clientEmail,
      clientPhone: quote.clientPhone,
      clientAddress: quote.clientAddress,
      issueDate: new Date().toISOString().split('T')[0],
      dueDate: dueDateString,
      items: [...quote.items],
      subtotal: quote.subtotal,
      discountTotal: quote.discountTotal,
      taxTotal: quote.taxTotal,
      grandTotal: quote.grandTotal,
      amountPaid: 0,
      amountDue: quote.grandTotal,
      currency: quote.currency,
      currencySymbol: quote.currencySymbol,
      status: 'pending',
      paymentTerms: currentTenant.defaultPaymentTerms,
      notes: `Generated from Quotation #${quote.quotationNumber}. ${quote.notes || ''}`,
      bankDetailsSnapshot: { ...currentTenant.bankDetails },
      createdByUserId: currentUser.id,
      createdAt: now,
      updatedAt: now,
      paymentRecords: [],
      remindersScheduled: [
        {
          id: `rem-${Date.now()}-1`,
          invoiceId: `inv-${Date.now()}`,
          scheduledDate: dueDateString,
          status: 'scheduled',
          channel: 'whatsapp',
          recipientPhone: quote.clientPhone,
          recipientName: quote.clientName,
          messageSnippet: `Invoice #${invoiceNumber} for ${quote.currencySymbol}${quote.grandTotal.toLocaleString()} is due today.`,
          daysOffsetLabel: 'On Due Date',
        },
      ],
    };

    setInvoices((prev) => [newInvoice, ...prev]);

    // Mark quote as converted/invoiced
    updateQuotation(quote.id, {
      status: 'invoiced',
      convertedToInvoiceId: newInvoice.id,
    });

    // If linked to lead, record invoiceId and activity
    if (quote.leadId) {
      setLeads((prev) =>
        prev.map((l) =>
          l.id === quote.leadId
            ? { ...l, invoiceIds: [...l.invoiceIds, newInvoice.id] }
            : l
        )
      );
      logLeadActivity(quote.leadId, {
        type: 'invoice_created',
        title: `Invoice ${invoiceNumber} Issued from Quote`,
        note: `Invoice created for amount ${newInvoice.currencySymbol}${newInvoice.grandTotal.toLocaleString()}`,
      });
    }

    return newInvoice;
  };

  const addInvoice = (
    invoiceData: Omit<
      Invoice,
      | 'id'
      | 'invoiceNumber'
      | 'createdAt'
      | 'updatedAt'
      | 'tenantId'
      | 'createdByUserId'
      | 'amountPaid'
      | 'amountDue'
      | 'paymentRecords'
      | 'remindersScheduled'
    >
  ): Invoice => {
    const now = new Date().toISOString();
    const invCount = invoices.length + 1;
    const year = new Date().getFullYear();
    const invoiceNumber = `INV-${year}-${String(invCount).padStart(4, '0')}`;

    const newInvoice: Invoice = {
      ...invoiceData,
      id: `inv-${Date.now()}`,
      invoiceNumber,
      tenantId: currentTenant.id,
      createdByUserId: currentUser.id,
      amountPaid: 0,
      amountDue: invoiceData.grandTotal,
      createdAt: now,
      updatedAt: now,
      paymentRecords: [],
      remindersScheduled: [
        {
          id: `rem-${Date.now()}-1`,
          invoiceId: `inv-${Date.now()}`,
          scheduledDate: invoiceData.dueDate,
          status: 'scheduled',
          channel: 'whatsapp',
          recipientPhone: invoiceData.clientPhone,
          recipientName: invoiceData.clientName,
          messageSnippet: `Invoice #${invoiceNumber} for ${invoiceData.currencySymbol}${invoiceData.grandTotal.toLocaleString()} is due on ${invoiceData.dueDate}.`,
          daysOffsetLabel: 'On Due Date',
        },
      ],
    };

    setInvoices((prev) => [newInvoice, ...prev]);

    if (invoiceData.leadId) {
      setLeads((prev) =>
        prev.map((l) =>
          l.id === invoiceData.leadId
            ? { ...l, invoiceIds: [...l.invoiceIds, newInvoice.id] }
            : l
        )
      );
    }

    return newInvoice;
  };

  const updateInvoice = (id: string, updates: Partial<Invoice>) => {
    const now = new Date().toISOString();
    setInvoices((prev) =>
      prev.map((i) => (i.id === id ? { ...i, ...updates, updatedAt: now } : i))
    );
  };

  const deleteInvoice = (id: string) => {
    setInvoices((prev) => prev.filter((i) => i.id !== id));
  };

  const recordPayment = (
    invoiceId: string,
    paymentData: Omit<PaymentRecord, 'id' | 'invoiceId' | 'recordedByUserId' | 'recordedByName'>
  ) => {
    const invoice = invoices.find((i) => i.id === invoiceId);
    if (!invoice) return;

    const newPaymentRecord: PaymentRecord = {
      ...paymentData,
      id: `pay-${Date.now()}`,
      invoiceId,
      recordedByUserId: currentUser.id,
      recordedByName: currentUser.name,
    };

    const newAmountPaid = invoice.amountPaid + paymentData.amount;
    const newAmountDue = Math.max(0, invoice.grandTotal - newAmountPaid);
    const newStatus = newAmountDue <= 0 ? 'paid' : 'partially_paid';

    if (newStatus === 'paid') {
      try {
        confetti({
          particleCount: 90,
          spread: 80,
          origin: { y: 0.5 },
        });
      } catch (e) {
        // ignore
      }
    }

    setInvoices((prev) =>
      prev.map((i) =>
        i.id === invoiceId
          ? {
              ...i,
              amountPaid: newAmountPaid,
              amountDue: newAmountDue,
              status: newStatus,
              updatedAt: new Date().toISOString(),
              paymentRecords: [newPaymentRecord, ...i.paymentRecords],
            }
          : i
      )
    );

    // If invoice is linked to a lead, log activity
    if (invoice.leadId) {
      logLeadActivity(invoice.leadId, {
        type: 'note',
        title: `Payment Received on ${invoice.invoiceNumber}`,
        note: `Received ${invoice.currencySymbol}${paymentData.amount.toLocaleString()} via ${paymentData.method.replace('_', ' ')}. (Ref: ${paymentData.transactionRef})`,
      });
    }
  };

  const dispatchPaymentReminder = (
    invoiceId: string,
    reminderData: Omit<PaymentReminderLog, 'id' | 'invoiceId' | 'sentDate' | 'status'>
  ) => {
    const now = new Date().toISOString();
    const newReminderLog: PaymentReminderLog = {
      ...reminderData,
      id: `rem-${Date.now()}`,
      invoiceId,
      sentDate: now,
      status: 'sent',
    };

    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invoiceId
          ? {
              ...inv,
              remindersScheduled: [newReminderLog, ...inv.remindersScheduled],
              updatedAt: now,
            }
          : inv
      )
    );

    const targetInv = invoices.find((i) => i.id === invoiceId);
    if (targetInv && targetInv.leadId) {
      logLeadActivity(targetInv.leadId, {
        type: 'whatsapp',
        title: `Payment Reminder Sent (${reminderData.daysOffsetLabel})`,
        note: `Invoice #${targetInv.invoiceNumber}: ${reminderData.messageSnippet}`,
      });
    }
  };

  const addTemplate = (templateData: Omit<WhatsAppTemplate, 'id'>) => {
    const newTemplate: WhatsAppTemplate = {
      ...templateData,
      id: `tpl-${Date.now()}`,
    };
    setTemplates((prev) => [...prev, newTemplate]);
  };

  const updateTemplate = (id: string, updates: Partial<WhatsAppTemplate>) => {
    setTemplates((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updates } : t))
    );
  };

  const updateQuotationStatus = (id: string, status: Quotation['status']) => {
    updateQuotation(id, { status });
  };

  const saveTemplate = (template: WhatsAppTemplate) => {
    setTemplates((prev) => {
      const exists = prev.some((t) => t.id === template.id);
      if (exists) {
        return prev.map((t) => (t.id === template.id ? template : t));
      }
      return [...prev, template];
    });
  };

  const deleteTemplate = (id: string) => {
    setTemplates((prev) => prev.filter((t) => t.id !== id));
  };

  const resetToDemoData = () => {
    setTenants(INITIAL_TENANTS);
    setUsers(INITIAL_USERS);
    setLeads(INITIAL_LEADS);
    setQuotations(INITIAL_QUOTATIONS);
    setInvoices(INITIAL_INVOICES);
    setTemplates(INITIAL_WHATSAPP_TEMPLATES);
    setCurrentTenantId(INITIAL_TENANTS[0].id);
    setCurrentUserId(INITIAL_USERS[0].id);

    localStorage.removeItem(STORAGE_KEYS.TENANTS);
    localStorage.removeItem(STORAGE_KEYS.USERS);
    localStorage.removeItem(STORAGE_KEYS.LEADS);
    localStorage.removeItem(STORAGE_KEYS.QUOTES);
    localStorage.removeItem(STORAGE_KEYS.INVOICES);
    localStorage.removeItem(STORAGE_KEYS.TEMPLATES);
    localStorage.removeItem(STORAGE_KEYS.CURRENT_TENANT);
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  };

  const clearAllDataAndStartFresh = () => {
    // Keep clean empty state with current tenant or blank
    setLeads([]);
    setQuotations([]);
    setInvoices([]);
    setAlerts([]);
    localStorage.setItem(STORAGE_KEYS.LEADS, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.QUOTES, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.INVOICES, JSON.stringify([]));
    localStorage.setItem('vortex_crm_alerts_v1', JSON.stringify([]));
  };

  return (
    <CRMContext.Provider
      value={{
        isAuthenticated,
        signIn,
        signUpTenant,
        joinTenantUser,
        signOut,
        isAuthModalOpen,
        setIsAuthModalOpen,
        authModalMode,
        setAuthModalMode,
        currentTenant,
        currentUser,
        allTenants: tenants,
        userTenants,
        allUsers: users,
        tenantUsers,
        permissions,
        hasPermission,
        setCurrentTenantId,
        setCurrentUserId,
        updateCompanySettings,
        updateTenantSettings: updateCompanySettings,
        addUser,
        updateUser,
        leads: tenantLeads,
        addLead,
        updateLead,
        updateLeadStage,
        assignLead,
        deleteLead,
        logLeadActivity,
        quotations: tenantQuotations,
        addQuotation,
        updateQuotation,
        updateQuotationStatus,
        deleteQuotation,
        convertQuotationToInvoice,
        getQuotationByToken,
        recordQuotationView,
        addQuotationClientNote,
        acceptQuotationByClient,
        rejectQuotationByClient,
        logQuotationShare,
        simulateClientView,
        simulateClientNote,
        alerts: tenantAlerts,
        activeToastAlert,
        markAlertAsRead,
        clearAllAlerts,
        dismissToastAlert,
        invoices: tenantInvoices,
        addInvoice,
        updateInvoice,
        deleteInvoice,
        recordPayment,
        dispatchPaymentReminder,
        sendPaymentReminder: dispatchPaymentReminder,
        templates,
        addTemplate,
        updateTemplate,
        saveTemplate,
        deleteTemplate,
        phoneCallTarget,
        openPhoneCall,
        closePhoneCall,
        selectedQuoteForShare,
        setSelectedQuoteForShare,
        resetToDemoData,
        clearAllDataAndStartFresh,
        activeView,
        setActiveView,
      }}
    >
      {children}
    </CRMContext.Provider>
  );
};

export const useCRM = () => {
  const context = useContext(CRMContext);
  if (!context) {
    throw new Error('useCRM must be used within a CRMProvider');
  }
  return context;
};
