import React, { useState, useEffect } from 'react';
import { CRMProvider, useCRM } from './context/CRMContext';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { FollowUpTicker } from './components/layout/FollowUpTicker';
import { CompanyHomeView } from './components/home/CompanyHomeView';
import { DashboardView } from './components/dashboard/DashboardView';
import { LeadsView } from './components/leads/LeadsView';
import { LeadFormModal } from './components/leads/LeadFormModal';
import { LeadDetailModal } from './components/leads/LeadDetailModal';
import { WhatsAppFollowupModal } from './components/leads/WhatsAppFollowupModal';
import { QuotationsView } from './components/quotations/QuotationsView';
import { QuotationEditorModal } from './components/quotations/QuotationEditorModal';
import { QuotationPrintView } from './components/quotations/QuotationPrintView';
import { ClientQuotationPortal } from './components/quotations/ClientQuotationPortal';
import { ClientInvoicePortal } from './components/invoices/ClientInvoicePortal';
import { AgentNotificationToast } from './components/alerts/AgentNotificationToast';
import { PhoneCallModal } from './components/outreach/PhoneCallModal';
import { InvoicesView } from './components/invoices/InvoicesView';
import { InvoiceEditorModal } from './components/invoices/InvoiceEditorModal';
import { InvoicePrintView } from './components/invoices/InvoicePrintView';
import { PaymentReminderModal } from './components/invoices/PaymentReminderModal';
import { RecordPaymentModal } from './components/invoices/RecordPaymentModal';
import { ShareInvoiceModal } from './components/invoices/ShareInvoiceModal';
import { TeamManagementView } from './components/team/TeamManagementView';
import { TenantAuthModal } from './components/auth/TenantAuthModal';
import { LandingHomePage } from './components/landing/LandingHomePage';
import { Lead, Quotation, Invoice } from './types/crm';

const CRMMainContent: React.FC = () => {
  const {
    activeView,
    setActiveView,
    convertQuotationToInvoice,
    leads,
    quotations,
    invoices,
    isAuthenticated,
    isAuthModalOpen,
    setIsAuthModalOpen,
    authModalMode,
    setAuthModalMode,
    signIn,
  } = useCRM();

  // Portal simulation state
  const [clientPortalToken, setClientPortalToken] = useState<string | null>(null);
  const [clientInvoicePortalId, setClientInvoicePortalId] = useState<string | null>(null);

  // Check URL hash on load for direct portal links like #quote-abc123 or #invoice-inv123
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#quote-')) {
        const token = hash.replace('#quote-', '');
        setClientPortalToken(token);
        setClientInvoicePortalId(null);
      } else if (hash.startsWith('#invoice-')) {
        const invId = hash.replace('#invoice-', '');
        setClientInvoicePortalId(invId);
        setClientPortalToken(null);
      }
    };
    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Modal states
  const [isLeadFormOpen, setIsLeadFormOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);

  const [selectedLeadForDetail, setSelectedLeadForDetail] = useState<Lead | null>(null);
  const [selectedLeadForWhatsApp, setSelectedLeadForWhatsApp] = useState<Lead | null>(null);

  const [isQuoteFormOpen, setIsQuoteFormOpen] = useState(false);
  const [editingQuote, setEditingQuote] = useState<Quotation | null>(null);
  const [quoteInitialLeadId, setQuoteInitialLeadId] = useState<string | undefined>(undefined);
  const [selectedQuoteForPrint, setSelectedQuoteForPrint] = useState<Quotation | null>(null);

  const [isInvoiceFormOpen, setIsInvoiceFormOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const [selectedInvoiceForPrint, setSelectedInvoiceForPrint] = useState<Invoice | null>(null);
  const [selectedInvoiceForReminder, setSelectedInvoiceForReminder] = useState<Invoice | null>(null);
  const [selectedInvoiceForPayment, setSelectedInvoiceForPayment] = useState<Invoice | null>(null);
  const [selectedInvoiceForShare, setSelectedInvoiceForShare] = useState<Invoice | null>(null);

  // If viewing client quotation portal directly
  if (clientPortalToken) {
    return (
      <ClientQuotationPortal
        tokenOrId={clientPortalToken}
        onBackToCRM={() => {
          setClientPortalToken(null);
          window.location.hash = '';
        }}
      />
    );
  }

  // If viewing client invoice portal directly
  if (clientInvoicePortalId) {
    return (
      <ClientInvoicePortal
        invoiceIdOrNumber={clientInvoicePortalId}
        onBackToCRM={() => {
          setClientInvoicePortalId(null);
          window.location.hash = '';
        }}
      />
    );
  }

  // Sync selected models if underlying list changes
  const activeDetailLead = selectedLeadForDetail
    ? leads.find((l) => l.id === selectedLeadForDetail.id) || selectedLeadForDetail
    : null;
  const activePrintQuote = selectedQuoteForPrint
    ? quotations.find((q) => q.id === selectedQuoteForPrint.id) || selectedQuoteForPrint
    : null;
  const activePrintInvoice = selectedInvoiceForPrint
    ? invoices.find((i) => i.id === selectedInvoiceForPrint.id) || selectedInvoiceForPrint
    : null;
  const activeReminderInvoice = selectedInvoiceForReminder
    ? invoices.find((i) => i.id === selectedInvoiceForReminder.id) || selectedInvoiceForReminder
    : null;
  const activePaymentInvoice = selectedInvoiceForPayment
    ? invoices.find((i) => i.id === selectedInvoiceForPayment.id) || selectedInvoiceForPayment
    : null;
  const activeShareInvoice = selectedInvoiceForShare
    ? invoices.find((i) => i.id === selectedInvoiceForShare.id) || selectedInvoiceForShare
    : null;

  const handleOpenCreateLead = () => {
    setEditingLead(null);
    setIsLeadFormOpen(true);
  };

  const handleEditLead = (lead: Lead) => {
    setEditingLead(lead);
    setIsLeadFormOpen(true);
  };

  const handleOpenCreateQuote = (lead?: Lead) => {
    setEditingQuote(null);
    setQuoteInitialLeadId(lead?.id);
    setIsQuoteFormOpen(true);
  };

  const handleEditQuote = (quote: Quotation) => {
    setEditingQuote(quote);
    setIsQuoteFormOpen(true);
  };

  const handleOpenCreateInvoice = () => {
    setEditingInvoice(null);
    setIsInvoiceFormOpen(true);
  };

  const handleEditInvoice = (inv: Invoice) => {
    setEditingInvoice(inv);
    setIsInvoiceFormOpen(true);
  };

  const handleConvertToInvoice = (quoteId: string) => {
    const newInvoice = convertQuotationToInvoice(quoteId);
    if (newInvoice) {
      setSelectedQuoteForPrint(null);
      setActiveView('invoices');
      setSelectedInvoiceForPrint(newInvoice);
    }
  };

  // If user is unauthenticated, render dedicated Landing & Sign Up Home Page
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100">
        <LandingHomePage
          onOpenSignUp={() => {
            setAuthModalMode('signup');
            setIsAuthModalOpen(true);
          }}
          onOpenSignIn={() => {
            setAuthModalMode('signin');
            setIsAuthModalOpen(true);
          }}
          onExploreDemo={(tenantId) => {
            signIn('elena.rostova@apex.io', '••••••••', tenantId || 'tenant-1');
          }}
        />

        {isAuthModalOpen && (
          <TenantAuthModal
            isOpen={isAuthModalOpen}
            onClose={() => setIsAuthModalOpen(false)}
            initialMode={authModalMode}
          />
        )}
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 font-sans text-slate-900 antialiased">
      {/* Sidebar */}
      <Sidebar
        activeTab={activeView}
        onSelectTab={setActiveView}
        onOpenLeadModal={handleOpenCreateLead}
      />

      {/* Main Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Navbar */}
        <Navbar
          onOpenLeadModal={handleOpenCreateLead}
          onOpenQuoteModal={() => handleOpenCreateQuote()}
          onOpenInvoiceModal={handleOpenCreateInvoice}
        />

        {/* Live Scrolling Follow-up & Task Notification Ticker */}
        <FollowUpTicker
          onOpenWhatsApp={(lead) => setSelectedLeadForWhatsApp(lead)}
          onOpenInvoiceReminder={(inv) => setSelectedInvoiceForReminder(inv)}
          onOpenLeadDetail={(lead) => setSelectedLeadForDetail(lead)}
        />

        {/* Content Route View */}
        <main className="flex-1 overflow-y-auto">
          {activeView === 'home' && (
            <CompanyHomeView
              onOpenCreateLead={handleOpenCreateLead}
              onOpenCreateQuote={() => handleOpenCreateQuote()}
              onOpenCreateInvoice={handleOpenCreateInvoice}
              onOpenWhatsApp={(lead) => setSelectedLeadForWhatsApp(lead)}
              onOpenLeadDetail={(lead) => setSelectedLeadForDetail(lead)}
              onOpenQuoteDetail={(quote) => setSelectedQuoteForPrint(quote)}
              onOpenInvoiceDetail={(inv) => setSelectedInvoiceForPrint(inv)}
              onNavigateTab={(tab) => setActiveView(tab)}
            />
          )}

          {activeView === 'dashboard' && (
            <DashboardView
              onOpenLead={(lead) => setSelectedLeadForDetail(lead)}
              onOpenWhatsApp={(lead) => setSelectedLeadForWhatsApp(lead)}
              onOpenInvoice={(inv) => setSelectedInvoiceForPrint(inv)}
              onOpenReminder={(inv) => setSelectedInvoiceForReminder(inv)}
              onOpenCreateLead={handleOpenCreateLead}
              onOpenCreateQuote={() => handleOpenCreateQuote()}
            />
          )}

          {activeView === 'leads' && (
            <LeadsView
              onOpenCreateLead={handleOpenCreateLead}
              onSelectLead={(lead) => setSelectedLeadForDetail(lead)}
              onOpenWhatsApp={(lead) => setSelectedLeadForWhatsApp(lead)}
              onEditLead={handleEditLead}
            />
          )}

          {activeView === 'quotations' && (
            <QuotationsView
              onOpenCreateQuote={() => handleOpenCreateQuote()}
              onSelectQuote={(quote) => setSelectedQuoteForPrint(quote)}
              onEditQuote={handleEditQuote}
              onConvertToInvoice={handleConvertToInvoice}
              onOpenClientPortal={(token) => setClientPortalToken(token)}
            />
          )}

          {activeView === 'invoices' && (
            <InvoicesView
              onOpenCreateInvoice={handleOpenCreateInvoice}
              onSelectInvoice={(inv) => setSelectedInvoiceForPrint(inv)}
              onEditInvoice={handleEditInvoice}
              onOpenReminder={(inv) => setSelectedInvoiceForReminder(inv)}
              onOpenRecordPayment={(inv) => setSelectedInvoiceForPayment(inv)}
              onOpenShareInvoice={(inv) => setSelectedInvoiceForShare(inv)}
            />
          )}

          {activeView === 'team' && <TeamManagementView />}
        </main>
      </div>

      {/* Real-time Agent Notification Alert Toasts */}
      <AgentNotificationToast />

      {/* Multi-Tenant Authentication & Registration Modal */}
      {isAuthModalOpen && (
        <TenantAuthModal
          isOpen={isAuthModalOpen}
          initialMode={authModalMode}
          onClose={() => setIsAuthModalOpen(false)}
        />
      )}

      {/* Quick Outreach Voice Call Modal */}
      <PhoneCallModal />

      {/* Modals & Drawers */}

      {/* 1. Lead Form Modal */}
      {isLeadFormOpen && (
        <LeadFormModal
          isOpen={isLeadFormOpen}
          onClose={() => {
            setIsLeadFormOpen(false);
            setEditingLead(null);
          }}
          initialLead={editingLead}
        />
      )}

      {/* 2. Lead Detail Timeline & Activity Modal */}
      {activeDetailLead && (
        <LeadDetailModal
          isOpen={Boolean(activeDetailLead)}
          lead={activeDetailLead}
          onClose={() => setSelectedLeadForDetail(null)}
          onOpenWhatsApp={(lead) => setSelectedLeadForWhatsApp(lead)}
          onOpenCreateQuote={(lead) => handleOpenCreateQuote(lead)}
          onEditLead={(lead) => {
            setSelectedLeadForDetail(null);
            handleEditLead(lead);
          }}
        />
      )}

      {/* 3. WhatsApp Follow-up Direct Launcher & AI Modal */}
      {selectedLeadForWhatsApp && (
        <WhatsAppFollowupModal
          isOpen={Boolean(selectedLeadForWhatsApp)}
          lead={selectedLeadForWhatsApp}
          onClose={() => setSelectedLeadForWhatsApp(null)}
        />
      )}

      {/* 4. Quotation Editor Modal */}
      {isQuoteFormOpen && (
        <QuotationEditorModal
          isOpen={isQuoteFormOpen}
          onClose={() => {
            setIsQuoteFormOpen(false);
            setEditingQuote(null);
            setQuoteInitialLeadId(undefined);
          }}
          initialQuote={editingQuote}
          initialLeadId={quoteInitialLeadId}
        />
      )}

      {/* 5. Quotation Printable Document View */}
      {activePrintQuote && (
        <QuotationPrintView
          isOpen={Boolean(activePrintQuote)}
          quotation={activePrintQuote}
          onClose={() => setSelectedQuoteForPrint(null)}
          onConvertToInvoice={handleConvertToInvoice}
          onOpenClientPortal={(token) => setClientPortalToken(token)}
        />
      )}

      {/* 6. Invoice Editor Modal */}
      {isInvoiceFormOpen && (
        <InvoiceEditorModal
          isOpen={isInvoiceFormOpen}
          onClose={() => {
            setIsInvoiceFormOpen(false);
            setEditingInvoice(null);
          }}
          initialInvoice={editingInvoice}
        />
      )}

      {/* 7. Invoice Printable Document View */}
      {activePrintInvoice && (
        <InvoicePrintView
          isOpen={Boolean(activePrintInvoice)}
          invoice={activePrintInvoice}
          onClose={() => setSelectedInvoiceForPrint(null)}
          onOpenReminder={(inv) => setSelectedInvoiceForReminder(inv)}
          onOpenRecordPayment={(inv) => setSelectedInvoiceForPayment(inv)}
          onOpenShareModal={(inv) => setSelectedInvoiceForShare(inv)}
        />
      )}

      {/* 8. Share Invoice & WhatsApp Modal */}
      {activeShareInvoice && (
        <ShareInvoiceModal
          isOpen={Boolean(activeShareInvoice)}
          invoice={activeShareInvoice}
          onClose={() => setSelectedInvoiceForShare(null)}
          onOpenClientPortal={(idOrNumber) => {
            setSelectedInvoiceForShare(null);
            setClientInvoicePortalId(idOrNumber);
          }}
        />
      )}

      {/* 8. Overdue Payment Reminder Modal with AI */}
      {activeReminderInvoice && (
        <PaymentReminderModal
          isOpen={Boolean(activeReminderInvoice)}
          invoice={activeReminderInvoice}
          onClose={() => setSelectedInvoiceForReminder(null)}
        />
      )}

      {/* 9. Record Payment Settlement Modal */}
      {activePaymentInvoice && (
        <RecordPaymentModal
          isOpen={Boolean(activePaymentInvoice)}
          invoice={activePaymentInvoice}
          onClose={() => setSelectedInvoiceForPayment(null)}
        />
      )}

      {/* 10. Multi-Tenant Switch & Auth Modal */}
      {isAuthModalOpen && (
        <TenantAuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          initialMode={authModalMode}
        />
      )}
    </div>
  );
};

export function App() {
  return (
    <CRMProvider>
      <CRMMainContent />
    </CRMProvider>
  );
}

export default App;
