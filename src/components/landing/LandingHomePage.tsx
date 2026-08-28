import React, { useState } from 'react';
import {
  Building2,
  Users2,
  FileText,
  Receipt,
  MessageSquare,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Flame,
  CreditCard,
  Building,
  ShieldCheck,
  TrendingUp,
  ExternalLink,
  ChevronRight,
  DollarSign,
  Briefcase,
  Share2,
  PieChart,
  UserCheck,
  Plus,
  Eye,
  Send,
  Zap,
  Globe,
  Lock,
  Star,
  Check,
  Copy,
  Smartphone,
  LogIn,
} from 'lucide-react';
import { useCRM } from '../../context/CRMContext';
import { formatCurrency } from '../../utils/formatters';

interface LandingHomePageProps {
  onOpenSignUp: () => void;
  onOpenSignIn: () => void;
  onExploreDemo: (tenantId?: string) => void;
}

export const LandingHomePage: React.FC<LandingHomePageProps> = ({
  onOpenSignUp,
  onOpenSignIn,
  onExploreDemo,
}) => {
  const { allTenants, allUsers, signIn } = useCRM();

  // Interactive sandbox state
  const [activeSandboxTab, setActiveSandboxTab] = useState<'quote' | 'whatsapp' | 'invoice' | 'rbac'>('quote');
  const [demoClientViews, setDemoClientViews] = useState(3);
  const [demoAlertTriggered, setDemoAlertTriggered] = useState(false);
  const [selectedWhatsAppStage, setSelectedWhatsAppStage] = useState<'followup' | 'quote_viewed' | 'payment_reminder' | 'win_celebrate'>('quote_viewed');
  const [copiedDemoMsg, setCopiedDemoMsg] = useState(false);

  const handleSimulateClientView = () => {
    setDemoClientViews((prev) => prev + 1);
    setDemoAlertTriggered(true);
    setTimeout(() => setDemoAlertTriggered(false), 4000);
  };

  const getWhatsAppSampleText = () => {
    switch (selectedWhatsAppStage) {
      case 'quote_viewed':
        return `Hi Marcus! 👋 I noticed you were just reviewing Quotation #QT-2026-0101 for HyperScale Systems ($24,500). Do you have any quick questions on the SLA or timeline? Happy to jump on a quick 5-min call today!`;
      case 'followup':
        return `Hi Marcus, hope you're having a productive week! Following up on our discussion regarding the Enterprise Cloud rollout. Let me know if you'd like me to tailor the scope or terms to match your Q3 milestones.`;
      case 'payment_reminder':
        return `Dear Marcus, this is a friendly reminder regarding Invoice #INV-2026-0042 ($18,750) for Apex Innovations. Payment is due in 3 days. Remittance bank details are enclosed. Thank you!`;
      case 'win_celebrate':
        return `🎉 Welcome aboard, Marcus! We're thrilled to partner with HyperScale Systems. Your onboarding workspace is configured and ready. Here is your kick-off link!`;
    }
  };

  const handleCopyDemoMessage = () => {
    navigator.clipboard.writeText(getWhatsAppSampleText());
    setCopiedDemoMsg(true);
    setTimeout(() => setCopiedDemoMsg(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased selection:bg-blue-600 selection:text-white flex flex-col">
      {/* 1. Header & Navigation */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-blue-500/20 font-black text-lg">
              V
            </div>
            <div>
              <span className="font-extrabold text-lg text-white tracking-tight flex items-center gap-1.5">
                Vortex <span className="text-blue-500">CRM</span>
              </span>
            </div>
          </div>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-7 text-xs font-semibold text-slate-300">
            <a href="#features" className="hover:text-white transition-colors">
              Features
            </a>
            <a href="#telemetry" className="hover:text-white transition-colors">
              Quotation Telemetry
            </a>
            <a href="#whatsapp" className="hover:text-white transition-colors">
              WhatsApp Outreach
            </a>
            <a href="#invoicing" className="hover:text-white transition-colors">
              Tax Invoicing & Wire
            </a>
            <a href="#pricing" className="hover:text-white transition-colors">
              Pricing
            </a>
          </nav>

          {/* Header Action Buttons */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenSignIn}
              className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={onOpenSignUp}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 shadow-md shadow-blue-600/30 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              Register Company
            </button>
          </div>
        </div>
      </header>

      {/* 2. Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-28 border-b border-slate-900 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
        {/* Glow Effects */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-blue-600/15 blur-[120px] pointer-events-none rounded-full" />
        <div className="absolute top-1/3 left-1/4 w-[300px] h-[200px] bg-indigo-600/10 blur-[100px] pointer-events-none rounded-full" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
          {/* Eyebrow Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-slate-700/80 text-xs font-medium text-slate-300 shadow-inner">
            <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-slate-200 font-semibold">Multi-Tenant Sales Engine</span>
            <span className="text-slate-500">•</span>
            <span className="text-blue-400 font-bold">Real-Time Quotation Telemetry</span>
          </div>

          {/* Main Headline */}
          <div className="space-y-4 max-w-4xl mx-auto">
            <h1 className="text-3xl sm:text-5xl md:text-6xl font-black text-white tracking-tight leading-[1.12]">
              The High-Velocity Sales CRM <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
                Built to Track, Follow Up & Close
              </span>
            </h1>
            <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto font-normal leading-relaxed">
              Know the exact minute a prospect reviews your proposal. Trigger personalized WhatsApp outreach in one click, and collect payments with automated bank wire & GST/VAT tax invoices.
            </p>
          </div>

          {/* Call-to-Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2 max-w-md mx-auto">
            <button
              type="button"
              onClick={onOpenSignUp}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-extrabold text-white bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-600/30 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <Building2 className="w-4 h-4" />
              <span>Create Company Workspace</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onExploreDemo()}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl text-sm font-bold text-slate-200 bg-slate-800/90 hover:bg-slate-700 hover:text-white border border-slate-700 transition-all active:scale-[0.98]"
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Explore Live Demo</span>
            </button>
          </div>

          <p className="text-xs text-slate-400 flex items-center justify-center gap-4 pt-1 font-medium">
            <span className="flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> No credit card required
            </span>
            <span className="flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> 14-day free company trial
            </span>
            <span className="flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Instant workspace setup
            </span>
          </p>

          {/* Trust Highlights */}
          <div className="pt-8 grid grid-cols-2 md:grid-cols-4 gap-3 max-w-4xl mx-auto text-left">
            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
              <div className="text-xl font-black text-white flex items-center gap-1.5">
                <Flame className="w-5 h-5 text-amber-400" />
                <span>3.4x</span>
              </div>
              <div className="text-xs text-slate-400 mt-1 font-medium">
                Faster proposal close rate with live view telemetry
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
              <div className="text-xl font-black text-white flex items-center gap-1.5">
                <MessageSquare className="w-5 h-5 text-emerald-400" />
                <span>1-Click</span>
              </div>
              <div className="text-xs text-slate-400 mt-1 font-medium">
                Direct WhatsApp follow-ups with smart dynamic variables
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
              <div className="text-xl font-black text-white flex items-center gap-1.5">
                <Receipt className="w-5 h-5 text-blue-400" />
                <span>100%</span>
              </div>
              <div className="text-xs text-slate-400 mt-1 font-medium">
                Tax & GST/VAT compliant invoices with bank wire remittance
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
              <div className="text-xl font-black text-white flex items-center gap-1.5">
                <ShieldCheck className="w-5 h-5 text-purple-400" />
                <span>RBAC</span>
              </div>
              <div className="text-xs text-slate-400 mt-1 font-medium">
                Role-based security & strict multi-tenant isolation
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Interactive Live Feature Sandbox & Simulator */}
      <section id="telemetry" className="py-16 md:py-24 bg-slate-900/50 border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center space-y-3 max-w-3xl mx-auto">
            <h2 className="text-xs font-bold uppercase tracking-widest text-blue-400">
              Interactive Product Playground
            </h2>
            <p className="text-2xl sm:text-4xl font-black text-white tracking-tight">
              Test Core CRM Features in Real Time
            </p>
            <p className="text-xs sm:text-sm text-slate-400">
              Click through the interactive simulator below to experience live proposal telemetry, WhatsApp message formatting, and automated remittance billing.
            </p>
          </div>

          {/* Sandbox Navigation Tabs */}
          <div className="flex flex-wrap items-center justify-center gap-2 max-w-2xl mx-auto bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
            <button
              type="button"
              onClick={() => setActiveSandboxTab('quote')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeSandboxTab === 'quote'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Live Quote Telemetry</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSandboxTab('whatsapp')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeSandboxTab === 'whatsapp'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>WhatsApp Outreach</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSandboxTab('invoice')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeSandboxTab === 'invoice'
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Receipt className="w-3.5 h-3.5" />
              <span>Tax Invoicing & Wire</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSandboxTab('rbac')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeSandboxTab === 'rbac'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Multi-Tenant & RBAC</span>
            </button>
          </div>

          {/* Interactive Screen Display */}
          <div className="bg-slate-950 rounded-2xl border border-slate-800 p-6 md:p-8 max-w-4xl mx-auto shadow-2xl">
            {/* TAB 1: Quotation Telemetry Simulator */}
            {activeSandboxTab === 'quote' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-800">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                        QT-2026-0101
                      </span>
                      <h3 className="font-bold text-base text-white">
                        HyperScale Systems - Cloud Migration Proposal
                      </h3>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      Recipient: Marcus Vance (VP Engineering) • Value: $24,500.00
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleSimulateClientView}
                    className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md transition-all active:scale-95 shrink-0"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Simulate Prospect Opening Link</span>
                  </button>
                </div>

                {/* Telemetry Alert Popup */}
                {demoAlertTriggered && (
                  <div className="p-3.5 bg-gradient-to-r from-blue-900/60 to-indigo-900/60 border border-blue-500/50 rounded-xl flex items-center justify-between gap-3 text-xs animate-in slide-in-from-top duration-300">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold">
                        🔥
                      </div>
                      <div>
                        <strong className="text-white block">Real-time Telemetry Triggered!</strong>
                        <span className="text-slate-300">
                          Marcus Vance is viewing Quotation #QT-2026-0101 right now (View #{demoClientViews}).
                        </span>
                      </div>
                    </div>
                    <span className="text-[10px] bg-blue-500/30 text-blue-300 px-2 py-1 rounded font-mono font-bold">
                      Just Now
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800">
                    <span className="text-xs text-slate-400 block font-medium">Total Client Views</span>
                    <div className="text-2xl font-black text-amber-400 mt-1 flex items-center gap-2">
                      <span>{demoClientViews}</span>
                      <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/20 px-1.5 py-0.5 rounded">
                        Active Hot Lead
                      </span>
                    </div>
                  </div>

                  <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800">
                    <span className="text-xs text-slate-400 block font-medium">Proposal Status</span>
                    <div className="text-2xl font-black text-blue-400 mt-1">
                      Sent & Tracked
                    </div>
                  </div>

                  <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800">
                    <span className="text-xs text-slate-400 block font-medium">Suggested Next Step</span>
                    <div className="text-sm font-bold text-emerald-300 mt-2 flex items-center gap-1">
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>WhatsApp Follow-up</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: WhatsApp Dynamic Messaging */}
            {activeSandboxTab === 'whatsapp' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-800">
                  <div>
                    <h3 className="font-bold text-base text-white">
                      1-Click Dynamic WhatsApp Follow-Up Engine
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Auto-populates client names, deal amounts, quotation numbers, and payment details.
                    </p>
                  </div>

                  {/* Stage Switcher */}
                  <div className="flex items-center gap-1.5 bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs">
                    <button
                      type="button"
                      onClick={() => setSelectedWhatsAppStage('quote_viewed')}
                      className={`px-2.5 py-1 rounded-lg font-bold transition-colors ${
                        selectedWhatsAppStage === 'quote_viewed'
                          ? 'bg-emerald-600 text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Quote Opened
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedWhatsAppStage('followup')}
                      className={`px-2.5 py-1 rounded-lg font-bold transition-colors ${
                        selectedWhatsAppStage === 'followup'
                          ? 'bg-emerald-600 text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Follow-up
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedWhatsAppStage('payment_reminder')}
                      className={`px-2.5 py-1 rounded-lg font-bold transition-colors ${
                        selectedWhatsAppStage === 'payment_reminder'
                          ? 'bg-emerald-600 text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Payment Due
                    </button>
                  </div>
                </div>

                {/* WhatsApp Chat Bubble Mockup */}
                <div className="bg-slate-900 rounded-xl p-4 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-400 pb-2 border-b border-slate-800">
                    <span className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-400" />
                      Outgoing WhatsApp Preview to <strong>Marcus Vance (+1 415 555-0192)</strong>
                    </span>
                    <span className="font-mono text-[11px]">Ready to Dispatch</span>
                  </div>

                  <div className="bg-emerald-950/40 border border-emerald-500/30 p-3.5 rounded-xl text-slate-100 text-xs sm:text-sm leading-relaxed font-sans">
                    {getWhatsAppSampleText()}
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={handleCopyDemoMessage}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center gap-1.5 transition-colors"
                    >
                      {copiedDemoMsg ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedDemoMsg ? 'Copied!' : 'Copy Text'}</span>
                    </button>

                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(getWhatsAppSampleText())}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md transition-colors"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Launch WhatsApp Web</span>
                    </a>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: Invoicing & Wire Remittance */}
            {activeSandboxTab === 'invoice' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                  <div>
                    <h3 className="font-bold text-base text-white">
                      Tax Invoices with Embedded Bank Wire & QR Remittance
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Compliant with GST, VAT & Corporate Tax IDs in USD, INR, EUR, GBP, AED & more.
                    </p>
                  </div>
                  <span className="text-xs font-bold px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    Auto-Formatted
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-2">
                    <span className="text-slate-400 font-sans text-[11px] uppercase font-bold block">
                      Tax Invoice Itemization
                    </span>
                    <div className="flex justify-between text-slate-200">
                      <span>Enterprise Platform License</span>
                      <strong>$15,000.00</strong>
                    </div>
                    <div className="flex justify-between text-slate-200">
                      <span>Dedicated Implementation</span>
                      <strong>$3,750.00</strong>
                    </div>
                    <div className="flex justify-between text-slate-400 pt-1 border-t border-slate-800">
                      <span>Tax / GST (18%)</span>
                      <span>$3,375.00</span>
                    </div>
                    <div className="flex justify-between text-base font-black text-white pt-1">
                      <span>Grand Total:</span>
                      <span className="text-emerald-400">$22,125.00</span>
                    </div>
                  </div>

                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-2">
                    <span className="text-slate-400 font-sans text-[11px] uppercase font-bold block">
                      Settlement Wire Info (Embedded)
                    </span>
                    <div className="flex justify-between text-slate-300">
                      <span>Bank:</span>
                      <strong className="text-white">JPMorgan Chase N.A.</strong>
                    </div>
                    <div className="flex justify-between text-slate-300">
                      <span>Account #:</span>
                      <strong className="text-white">•••• 8921</strong>
                    </div>
                    <div className="flex justify-between text-slate-300">
                      <span>Routing / IFSC:</span>
                      <strong className="text-white">CHASUS33XXX</strong>
                    </div>
                    <div className="flex justify-between text-slate-300">
                      <span>Tax ID:</span>
                      <strong className="text-blue-400">US-EIN-9481920</strong>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: Multi-Tenant & RBAC */}
            {activeSandboxTab === 'rbac' && (
              <div className="space-y-5">
                <div className="pb-4 border-b border-slate-800">
                  <h3 className="font-bold text-base text-white">
                    Multi-Tenant Company Isolation & Role Hierarchy
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Each company gets an isolated workspace with custom currencies, branding, and role restrictions.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3.5 bg-slate-900 rounded-xl border border-slate-800 space-y-1.5">
                    <div className="font-bold text-purple-400 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4" />
                      <span>Company Admin</span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Full access to pipeline analytics, tenant billing, bank accounts, team invitations, and role management.
                    </p>
                  </div>

                  <div className="p-3.5 bg-slate-900 rounded-xl border border-slate-800 space-y-1.5">
                    <div className="font-bold text-blue-400 flex items-center gap-1.5">
                      <Users2 className="w-4 h-4" />
                      <span>Sales Rep / AE</span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Manages assigned leads, creates itemized quotes, sends WhatsApp outreach, and tracks client view telemetry.
                    </p>
                  </div>

                  <div className="p-3.5 bg-slate-900 rounded-xl border border-slate-800 space-y-1.5">
                    <div className="font-bold text-emerald-400 flex items-center gap-1.5">
                      <Receipt className="w-4 h-4" />
                      <span>Finance & Billing</span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Converts accepted quotations into tax invoices, logs wire payments, and issues automated WhatsApp reminders.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 4. Core Value Pillars Grid */}
      <section id="features" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center space-y-3 max-w-3xl mx-auto">
          <h2 className="text-xs font-bold uppercase tracking-widest text-blue-400">
            Comprehensive Capabilities
          </h2>
          <p className="text-2xl sm:text-4xl font-black text-white tracking-tight">
            Everything Your Sales Team Needs to Scale
          </p>
          <p className="text-xs sm:text-sm text-slate-400">
            Designed to replace 4 fragmented tools with a single unified, multi-company platform.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Card 1 */}
          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 hover:border-slate-700 transition-all space-y-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center font-bold">
              <Eye className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">
              Real-time Proposal Telemetry
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Generate trackable web links for every quote. Receive instant notifications the moment your client opens, scrolls, or revisits your pricing proposal.
            </p>
          </div>

          {/* Card 2 */}
          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 hover:border-slate-700 transition-all space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold">
              <MessageSquare className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">
              Dynamic WhatsApp Follow-ups
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Auto-generate customized follow-up messages tailored to prospect deal stages with 1-click WhatsApp web and mobile app integration.
            </p>
          </div>

          {/* Card 3 */}
          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 hover:border-slate-700 transition-all space-y-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center font-bold">
              <Clock className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">
              Urgency Radar & Live Ticker
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Stay on top of every opportunity with automated priority badges (*Overdue, Due Today, Due Tomorrow*) and an auto-cycling notification bar.
            </p>
          </div>

          {/* Card 4 */}
          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 hover:border-slate-700 transition-all space-y-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center font-bold">
              <Receipt className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">
              Tax Invoicing & Wire Details
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Convert approved quotations to official tax invoices in one click with line items, tax breakdowns, bank remittance instructions, and payment receipts.
            </p>
          </div>

          {/* Card 5 */}
          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 hover:border-slate-700 transition-all space-y-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-bold">
              <Building2 className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">
              Multi-Tenant Architecture
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Support multiple independent business entities with distinct branding, localized currency settings, tax registrations, and isolated customer databases.
            </p>
          </div>

          {/* Card 6 */}
          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800/80 hover:border-slate-700 transition-all space-y-3">
            <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center font-bold">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">
              Role-Based Access Control
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Enforce granular permissions across Administrators, Sales Managers, Sales Representatives, and Finance personnel for full governance.
            </p>
          </div>
        </div>
      </section>

      {/* 5. Pricing Tiers */}
      <section id="pricing" className="py-16 md:py-24 bg-slate-900/40 border-t border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center space-y-3 max-w-3xl mx-auto">
            <h2 className="text-xs font-bold uppercase tracking-widest text-blue-400">
              Simple, Transparent Pricing
            </h2>
            <p className="text-2xl sm:text-4xl font-black text-white tracking-tight">
              Start Free, Scale as Your Sales Team Grows
            </p>
            <p className="text-xs sm:text-sm text-slate-400">
              All plans include trackable quotations, WhatsApp integration, and full bank wire settlement capabilities.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {/* Plan 1 */}
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-6 flex flex-col justify-between">
              <div className="space-y-4">
                <div>
                  <h3 className="font-bold text-lg text-white">Starter Free</h3>
                  <p className="text-xs text-slate-400 mt-1">For individual founders & solo consultants.</p>
                </div>
                <div className="text-3xl font-black text-white">
                  $0 <span className="text-xs text-slate-400 font-normal">/ forever</span>
                </div>
                <ul className="space-y-2.5 text-xs text-slate-300">
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400" /> 1 User Account
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400" /> Up to 50 Leads & Proposals
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400" /> Trackable Quotations
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400" /> WhatsApp Message Generator
                  </li>
                </ul>
              </div>

              <button
                type="button"
                onClick={onOpenSignUp}
                className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs border border-slate-700 transition-colors"
              >
                Get Started Free
              </button>
            </div>

            {/* Plan 2: Highlighted */}
            <div className="p-6 rounded-2xl bg-gradient-to-b from-blue-950/80 to-slate-900 border-2 border-blue-500 shadow-xl shadow-blue-500/10 space-y-6 flex flex-col justify-between relative">
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-[10px] uppercase font-black px-3 py-0.5 rounded-full bg-blue-500 text-white">
                Most Popular
              </span>
              <div className="space-y-4">
                <div>
                  <h3 className="font-bold text-lg text-white">Company Growth</h3>
                  <p className="text-xs text-slate-400 mt-1">For growing sales teams & agencies.</p>
                </div>
                <div className="text-3xl font-black text-white">
                  $29 <span className="text-xs text-slate-400 font-normal">/ month</span>
                </div>
                <ul className="space-y-2.5 text-xs text-slate-200">
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400" /> Up to 15 Team Members
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400" /> Unlimited Leads & Quotes
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400" /> Real-Time Telemetry Alerts
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400" /> Tax Invoicing & Bank Wire
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400" /> Role-Based Access Control
                  </li>
                </ul>
              </div>

              <button
                type="button"
                onClick={onOpenSignUp}
                className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md transition-colors"
              >
                Start 14-Day Free Trial
              </button>
            </div>

            {/* Plan 3 */}
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-6 flex flex-col justify-between">
              <div className="space-y-4">
                <div>
                  <h3 className="font-bold text-lg text-white">Enterprise</h3>
                  <p className="text-xs text-slate-400 mt-1">For high-volume multi-entity companies.</p>
                </div>
                <div className="text-3xl font-black text-white">
                  $79 <span className="text-xs text-slate-400 font-normal">/ month</span>
                </div>
                <ul className="space-y-2.5 text-xs text-slate-300">
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400" /> Unlimited Team Members
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400" /> Multi-Tenant Workspaces
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400" /> Custom SMTP & Domain Branding
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400" /> Dedicated Account Manager
                  </li>
                </ul>
              </div>

              <button
                type="button"
                onClick={onOpenSignUp}
                className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs border border-slate-700 transition-colors"
              >
                Contact Sales
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Production CTA Banner */}
      <section className="py-16 bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-xs font-semibold text-blue-400">
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
            <span>Ready for Production Deployment</span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Accelerate Your Sales Velocity Today
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Create your isolated multi-tenant commercial workspace in seconds. Equip your sales team with live proposal telemetry, instant WhatsApp automation, and compliant invoicing.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <button
              type="button"
              onClick={onOpenSignUp}
              className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg shadow-blue-600/30 transition-all hover:scale-[1.02] flex items-center gap-2"
            >
              <Building className="w-4 h-4" />
              Create Company Workspace
            </button>
            <button
              type="button"
              onClick={onOpenSignIn}
              className="px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-700 transition-all flex items-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              Sign In to Existing Account
            </button>
          </div>
        </div>
      </section>

      {/* 7. Footer */}
      <footer className="mt-auto border-t border-slate-900 bg-slate-950 py-8 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-md bg-blue-600 flex items-center justify-center text-white font-bold text-[10px]">
              V
            </div>
            <span className="font-bold text-slate-300">Vortex Sales CRM</span>
            <span>• Multi-Tenant Commercial Suite</span>
          </div>

          <div className="flex items-center gap-6">
            <button type="button" onClick={onOpenSignIn} className="hover:text-slate-300">
              Sign In
            </button>
            <button type="button" onClick={onOpenSignUp} className="hover:text-slate-300">
              Create Company
            </button>
            <a href="#features" className="hover:text-slate-300">
              Features
            </a>
          </div>

          <p>© {new Date().getFullYear()} Vortex CRM. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};
