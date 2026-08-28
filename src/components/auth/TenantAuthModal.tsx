import React, { useState } from 'react';
import {
  Building2,
  Lock,
  Mail,
  User,
  Phone,
  Shield,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Globe,
  DollarSign,
  Briefcase,
  X,
  LogIn,
  UserPlus,
  Building,
  Eye,
  EyeOff,
  CreditCard,
  Check,
} from 'lucide-react';
import { useCRM } from '../../context/CRMContext';
import { UserRole } from '../../types/crm';
import { ROLE_LABELS } from '../../utils/rbac';

interface TenantAuthModalProps {
  isOpen: boolean;
  onClose?: () => void;
  initialMode?: 'signin' | 'signup' | 'join';
}

const POPULAR_CURRENCIES = [
  { code: 'USD', symbol: '$', label: 'USD ($) - US Dollar' },
  { code: 'INR', symbol: '₹', label: 'INR (₹) - Indian Rupee' },
  { code: 'EUR', symbol: '€', label: 'EUR (€) - Euro' },
  { code: 'GBP', symbol: '£', label: 'GBP (£) - British Pound' },
  { code: 'AED', symbol: 'AED', label: 'AED (AED) - UAE Dirham' },
  { code: 'AUD', symbol: '$', label: 'AUD ($) - Australian Dollar' },
  { code: 'CAD', symbol: '$', label: 'CAD ($) - Canadian Dollar' },
  { code: 'SGD', symbol: '$', label: 'SGD ($) - Singapore Dollar' },
];

const POPULAR_COUNTRY_CODES = [
  { code: '+1', country: 'United States / Canada (+1)' },
  { code: '+91', country: 'India (+91)' },
  { code: '+44', country: 'United Kingdom (+44)' },
  { code: '+971', country: 'United Arab Emirates (+971)' },
  { code: '+61', country: 'Australia (+61)' },
  { code: '+65', country: 'Singapore (+65)' },
  { code: '+49', country: 'Germany (+49)' },
  { code: '+33', country: 'France (+33)' },
];

export const TenantAuthModal: React.FC<TenantAuthModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'signin',
}) => {
  const {
    allTenants,
    allUsers,
    signIn,
    signUpTenant,
    joinTenantUser,
    currentTenant,
    currentUser,
    isAuthenticated,
  } = useCRM();

  const [mode, setMode] = useState<'signin' | 'signup' | 'join'>(initialMode);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Sign In Form State (Clean and empty by default)
  const [signInEmail, setSignInEmail] = useState('');
  const [signInPassword, setSignInPassword] = useState('');
  const [selectedTenantIdForLogin, setSelectedTenantIdForLogin] = useState('');

  // New Tenant Sign Up Form State (Clean and empty by default)
  const [tenantName, setTenantName] = useState('');
  const [industry, setIndustry] = useState('SaaS & Enterprise Software');
  const [selectedCurrency, setSelectedCurrency] = useState(POPULAR_CURRENCIES[0]);
  const [countryCode, setCountryCode] = useState('+1');
  const [businessPhone, setBusinessPhone] = useState('');
  const [businessEmail, setBusinessEmail] = useState('');
  const [taxRegistrationNumber, setTaxRegistrationNumber] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('United States');
  const [themeColor, setThemeColor] = useState('#2563eb');

  // Admin User Sign Up Form State
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPhone, setAdminPhone] = useState('');
  const [adminPassword, setAdminPassword] = useState('');

  // Bank Details for Tenant (Optional)
  const [accountName, setAccountName] = useState('');
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [routingOrIfsc, setRoutingOrIfsc] = useState('');
  const [upiId, setUpiId] = useState('');

  // Join Existing Tenant Form State
  const [joinCompanyQuery, setJoinCompanyQuery] = useState('');
  const [joinName, setJoinName] = useState('');
  const [joinEmail, setJoinEmail] = useState('');
  const [joinPhone, setJoinPhone] = useState('');
  const [joinRole, setJoinRole] = useState<UserRole>('sales_rep');

  if (!isOpen) return null;

  const handleSignInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!signInEmail.trim()) {
      setErrorMessage('Please enter your work email address.');
      return;
    }

    if (!signInPassword) {
      setErrorMessage('Please enter your password.');
      return;
    }

    const success = signIn(signInEmail.trim(), signInPassword, selectedTenantIdForLogin || undefined);
    if (success) {
      setSuccessMessage('Signed in successfully! Redirecting to workspace...');
      setTimeout(() => {
        if (onClose) onClose();
      }, 350);
    } else {
      setErrorMessage(
        'No matching account found with these credentials. Please check your email or create a new company workspace.'
      );
    }
  };

  const handleSignUpTenantSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!tenantName.trim()) {
      setErrorMessage('Please enter your company / workspace name.');
      return;
    }
    if (!adminName.trim() || !adminEmail.trim()) {
      setErrorMessage('Please provide the Administrator full name and work email.');
      return;
    }
    if (!adminPassword || adminPassword.length < 4) {
      setErrorMessage('Please enter a secure administrator password (at least 4 characters).');
      return;
    }

    signUpTenant(
      {
        name: tenantName.trim(),
        industry,
        themeColor,
        defaultCurrency: selectedCurrency.code,
        currencySymbol: selectedCurrency.symbol,
        defaultTaxRate: selectedCurrency.code === 'INR' ? 18 : 8.5,
        defaultPaymentTerms: 'Payment due within 30 days of invoice date. Bank wire or digital payment accepted.',
        email: businessEmail.trim() || adminEmail.trim(),
        phone: businessPhone.trim() || adminPhone.trim() || '+1 (555) 0100',
        countryCode: countryCode,
        address: address.trim() || 'Headquarters Plaza',
        city: city.trim() || 'San Francisco',
        country: country.trim() || 'United States',
        taxRegistrationNumber:
          taxRegistrationNumber.trim() || `TAX-${Math.floor(100000 + Math.random() * 900000)}`,
        bankDetails: {
          accountName: accountName.trim() || `${tenantName.trim()} Corp`,
          bankName: bankName.trim() || 'Global Commercial Bank',
          accountNumber: accountNumber.trim() || `88392019${Math.floor(1000 + Math.random() * 9000)}`,
          routingOrIfsc: routingOrIfsc.trim() || '121000358',
          upiId: upiId.trim() || (selectedCurrency.code === 'INR' ? `${tenantName.toLowerCase().replace(/[^a-z0-9]/g, '')}@upi` : undefined),
          paymentInstructions: 'Please include the Quotation or Invoice reference number in the wire transfer memo.',
        },
        termsAndConditions: `1. Validity: All issued proposals remain binding for 30 calendar days from dispatch.\n2. Payment Terms: Net 30 days from invoice date unless agreed otherwise.\n3. Taxes: Prevailing taxes, VAT, or GST will be itemized on formal commercial invoices.`,
      },
      {
        name: adminName.trim(),
        email: adminEmail.trim(),
        phone: adminPhone.trim(),
        password: adminPassword.trim(),
      }
    );

    setSuccessMessage(`Workspace "${tenantName}" configured successfully! Welcome.`);
    setTimeout(() => {
      if (onClose) onClose();
    }, 450);
  };

  const handleJoinTenantSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!joinCompanyQuery.trim()) {
      setErrorMessage('Please enter the Company Workspace Name or Organization ID.');
      return;
    }

    if (!joinName.trim() || !joinEmail.trim()) {
      setErrorMessage('Please enter your full name and work email.');
      return;
    }

    const query = joinCompanyQuery.trim().toLowerCase();
    const targetTenant = allTenants.find(
      (t) =>
        t.id.toLowerCase() === query ||
        t.name.toLowerCase().includes(query) ||
        t.slug.toLowerCase() === query
    );

    if (!targetTenant) {
      setErrorMessage(
        `No company workspace matching "${joinCompanyQuery.trim()}" was found. Please check with your administrator or create a new workspace.`
      );
      return;
    }

    joinTenantUser(targetTenant.id, {
      name: joinName.trim(),
      email: joinEmail.trim(),
      phone: joinPhone.trim(),
      role: joinRole,
    });

    setSuccessMessage(`Successfully registered and joined "${targetTenant.name}"!`);
    setTimeout(() => {
      if (onClose) onClose();
    }, 350);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-xl overflow-hidden flex flex-col my-8">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-950 text-white">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center text-white font-black text-sm shadow-md shadow-blue-500/30">
              V
            </div>
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                {mode === 'signin' && 'Sign In to Workspace'}
                {mode === 'signup' && 'Register Company Workspace'}
                {mode === 'join' && 'Join Existing Team'}
              </h2>
              <p className="text-[11px] text-slate-400">
                Vortex Commercial Multi-Tenant Sales Engine
              </p>
            </div>
          </div>

          {onClose && isAuthenticated && (
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 bg-slate-50/80 px-6 pt-2 gap-4 text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setErrorMessage('');
            }}
            className={`pb-2.5 border-b-2 transition-colors flex items-center gap-1.5 ${
              mode === 'signin'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            Sign In
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setErrorMessage('');
            }}
            className={`pb-2.5 border-b-2 transition-colors flex items-center gap-1.5 ${
              mode === 'signup'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Building className="w-3.5 h-3.5" />
            Create Company Workspace
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('join');
              setErrorMessage('');
            }}
            className={`pb-2.5 border-b-2 transition-colors flex items-center gap-1.5 ${
              mode === 'join'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            Join Team
          </button>
        </div>

        {/* Alerts / Feedback */}
        {errorMessage && (
          <div className="mx-6 mt-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-start gap-2">
            <span className="font-medium">{errorMessage}</span>
          </div>
        )}
        {successMessage && (
          <div className="mx-6 mt-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2 font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* TAB 1: PRODUCTION SIGN IN */}
        {mode === 'signin' && (
          <div className="p-6 space-y-5">
            <form onSubmit={handleSignInSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Work Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type="email"
                    required
                    autoFocus
                    value={signInEmail}
                    onChange={(e) => setSignInEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMessage('Please contact your Workspace Administrator to reset credentials.');
                    }}
                    className="text-[11px] text-blue-600 hover:text-blue-700 font-semibold"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={signInPassword}
                    onChange={(e) => setSignInPassword(e.target.value)}
                    placeholder="Enter your account password"
                    className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 p-1 text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-600 select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-3.5 h-3.5 rounded text-blue-600 focus:ring-blue-500 border-slate-300"
                  />
                  <span>Remember session on this device</span>
                </label>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-600/20 transition-all flex items-center justify-center gap-2"
                >
                  <LogIn className="w-4 h-4" />
                  Sign In to Workspace
                </button>
              </div>
            </form>

            <div className="pt-4 border-t border-slate-100 text-center">
              <p className="text-xs text-slate-500">
                Don&apos;t have a workspace?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setErrorMessage('');
                  }}
                  className="font-bold text-blue-600 hover:text-blue-700 hover:underline"
                >
                  Create Company Workspace
                </button>
              </p>
            </div>
          </div>
        )}

        {/* TAB 2: REGISTER NEW COMPANY TENANT */}
        {mode === 'signup' && (
          <form onSubmit={handleSignUpTenantSubmit} className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
            {/* 1. Company Profile */}
            <div className="space-y-3">
              <div className="text-xs font-bold text-slate-900 border-b border-slate-100 pb-1.5 flex items-center gap-1.5">
                <Building className="w-3.5 h-3.5 text-blue-600" />
                1. Company & Workspace Details
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Company Legal / Business Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Acme Innovations Inc."
                    value={tenantName}
                    onChange={(e) => setTenantName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Industry Sector
                  </label>
                  <select
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    <option value="SaaS & Enterprise Software">SaaS & Enterprise Software</option>
                    <option value="IT Consulting & Services">IT Consulting & Services</option>
                    <option value="Manufacturing & Distribution">Manufacturing & Distribution</option>
                    <option value="Logistics & Supply Chain">Logistics & Supply Chain</option>
                    <option value="Creative Agency & Marketing">Creative Agency & Marketing</option>
                    <option value="Financial & Professional Services">Financial & Professional Services</option>
                    <option value="Healthcare & Life Sciences">Healthcare & Life Sciences</option>
                    <option value="Real Estate & Property">Real Estate & Property</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Operating Currency
                  </label>
                  <select
                    value={selectedCurrency.code}
                    onChange={(e) => {
                      const found = POPULAR_CURRENCIES.find((c) => c.code === e.target.value);
                      if (found) setSelectedCurrency(found);
                    }}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    {POPULAR_CURRENCIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Country Code
                  </label>
                  <select
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    {POPULAR_COUNTRY_CODES.map((cc) => (
                      <option key={cc.code} value={cc.code}>
                        {cc.country}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Tax / VAT / GST ID
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. US-EIN-883920"
                    value={taxRegistrationNumber}
                    onChange={(e) => setTaxRegistrationNumber(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Official Company Email
                  </label>
                  <input
                    type="email"
                    placeholder="contact@company.com"
                    value={businessEmail}
                    onChange={(e) => setBusinessEmail(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Company Phone Number
                  </label>
                  <input
                    type="text"
                    placeholder="+1 (555) 012-3456"
                    value={businessPhone}
                    onChange={(e) => setBusinessPhone(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* 2. Super Administrator Account */}
            <div className="space-y-3 pt-2">
              <div className="text-xs font-bold text-slate-900 border-b border-slate-100 pb-1.5 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-emerald-600" />
                2. Master Administrator Account
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Admin Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sarah Jenkins"
                    value={adminName}
                    onChange={(e) => setAdminName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Admin Work Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="sarah@company.com"
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Admin Direct Mobile
                  </label>
                  <input
                    type="text"
                    placeholder="+1 (555) 019-8765"
                    value={adminPhone}
                    onChange={(e) => setAdminPhone(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Master Password <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="Create secure password"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* 3. Bank Wire Settlement Details (Optional) */}
            <div className="space-y-3 pt-2">
              <div className="text-xs font-bold text-slate-900 border-b border-slate-100 pb-1.5 flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-amber-600" />
                3. Bank Wire Settlement Details (Optional)
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Beneficiary Account Name
                  </label>
                  <input
                    type="text"
                    placeholder={tenantName ? `${tenantName} Inc.` : 'Acme Legal Entity'}
                    value={accountName}
                    onChange={(e) => setAccountName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Bank Institution Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. JPMorgan Chase / Barclays / HDFC"
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Account Number / IBAN
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 982103849102"
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Routing # / IFSC / SWIFT
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 121000358"
                    value={routingOrIfsc}
                    onChange={(e) => setRoutingOrIfsc(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setMode('signin')}
                className="text-xs text-slate-500 hover:text-slate-800 font-semibold"
              >
                Already have a workspace? Sign In
              </button>

              <button
                type="submit"
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md transition-colors flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                Create Workspace & Launch
              </button>
            </div>
          </form>
        )}

        {/* TAB 3: JOIN EXISTING TEAM */}
        {mode === 'join' && (
          <form onSubmit={handleJoinTenantSubmit} className="p-6 space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Company Workspace Name or ID <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Building className="w-4 h-4 absolute left-3.5 top-2.5 text-slate-400" />
                <input
                  type="text"
                  required
                  placeholder="e.g. Technohandz India or Acme Software"
                  value={joinCompanyQuery}
                  onChange={(e) => setJoinCompanyQuery(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <p className="text-[10px] text-slate-500 mt-1">
                Enter your company’s legal workspace name as configured by your administrator.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Jordan Miller"
                  value={joinName}
                  onChange={(e) => setJoinName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Work Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  placeholder="jordan@company.com"
                  value={joinEmail}
                  onChange={(e) => setJoinEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Phone Number
                </label>
                <input
                  type="text"
                  placeholder="+1 (555) 014-5566"
                  value={joinPhone}
                  onChange={(e) => setJoinPhone(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Requested Role
                </label>
                <select
                  value={joinRole}
                  onChange={(e) => setJoinRole(e.target.value as UserRole)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="sales_rep">Sales Representative</option>
                  <option value="sales_manager">Sales Manager</option>
                  <option value="finance">Finance / Billing Specialist</option>
                  <option value="accountant">Accountant</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setMode('signin')}
                className="text-xs text-slate-500 hover:text-slate-800 font-semibold"
              >
                Back to Sign In
              </button>

              <button
                type="submit"
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-sm transition-colors flex items-center gap-1.5"
              >
                <UserPlus className="w-3.5 h-3.5" />
                Join Workspace
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
