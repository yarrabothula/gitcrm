export function formatCurrency(amount: number, currency: string = 'USD', symbol: string = '$'): string {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD',
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${symbol}${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
}

export function formatDate(dateString?: string): string {
  if (!dateString) return '—';
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return dateString;
  }
}

export function formatDateTime(dateString?: string): string {
  if (!dateString) return '—';
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateString;
  }
}

export function getDaysDifference(targetDate: string): number {
  try {
    const target = new Date(targetDate);
    const today = new Date();
    target.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    const diffTime = target.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  } catch {
    return 0;
  }
}

export function sanitizePhoneNumber(phone: string, countryCode: string = '+1'): string {
  if (!phone) return '';
  const trimmed = phone.trim();
  
  // If phone already starts with '+', strip non-digits and return
  if (trimmed.startsWith('+')) {
    return trimmed.replace(/[^0-9]/g, '');
  }
  
  // If already starts with double zero '00', replace with digits
  if (trimmed.startsWith('00')) {
    return trimmed.substring(2).replace(/[^0-9]/g, '');
  }

  let cleaned = trimmed.replace(/[^0-9]/g, '');
  const cleanCode = countryCode.replace(/[^0-9]/g, '');
  
  // If starts with leading single 0 (local trunk prefix, e.g. in UK, India, etc.), remove it
  if (cleaned.startsWith('0') && cleaned.length > 9) {
    cleaned = cleaned.substring(1);
  }
  
  // If cleaned already begins with the country code
  if (cleanCode && cleaned.startsWith(cleanCode) && cleaned.length >= cleanCode.length + 7) {
    return cleaned;
  }
  
  if (cleanCode) {
    return `${cleanCode}${cleaned}`;
  }
  
  return cleaned;
}

export function buildWhatsAppUrl(phone: string, countryCode: string, message: string): string {
  const cleanNumber = sanitizePhoneNumber(phone, countryCode);
  const encodedText = encodeURIComponent(message);
  return `https://wa.me/${cleanNumber}?text=${encodedText}`;
}

export function buildWhatsAppWebUrl(phone: string, countryCode: string, message: string): string {
  const cleanNumber = sanitizePhoneNumber(phone, countryCode);
  const encodedText = encodeURIComponent(message);
  return `https://web.whatsapp.com/send?phone=${cleanNumber}&text=${encodedText}`;
}

export function buildDirectShareUrl(token: string): string {
  const origin = window.location.origin;
  const pathname = window.location.pathname;
  return `${origin}${pathname}#quote-${token}`;
}

export function buildInvoiceDirectShareUrl(invoiceIdOrNumber: string): string {
  const origin = window.location.origin;
  const pathname = window.location.pathname;
  return `${origin}${pathname}#invoice-${invoiceIdOrNumber}`;
}

export function replaceTemplateVariables(
  template: string,
  variables: Record<string, string | number | undefined>
): string {
  let result = template;
  for (const [key, value] of Object.entries(variables)) {
    const regex = new RegExp(`\\{${key}\\}`, 'g');
    result = result.replace(regex, String(value ?? ''));
  }
  return result;
}

export interface FollowUpInfo {
  status: 'overdue' | 'today' | 'tomorrow' | 'upcoming' | 'none';
  label: string;
  daysDiff: number;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  isUrgent: boolean;
}

export function getFollowUpStatus(dateString?: string): FollowUpInfo {
  if (!dateString) {
    return {
      status: 'none',
      label: 'No follow-up set',
      daysDiff: 999,
      badgeBg: 'bg-slate-100',
      badgeText: 'text-slate-500',
      badgeBorder: 'border-slate-200',
      isUrgent: false,
    };
  }

  const daysDiff = getDaysDifference(dateString);

  if (daysDiff < 0) {
    const absDays = Math.abs(daysDiff);
    return {
      status: 'overdue',
      label: `Overdue (${absDays} ${absDays === 1 ? 'day' : 'days'} ago)`,
      daysDiff,
      badgeBg: 'bg-rose-100',
      badgeText: 'text-rose-700',
      badgeBorder: 'border-rose-300',
      isUrgent: true,
    };
  }

  if (daysDiff === 0) {
    return {
      status: 'today',
      label: 'Due Today 🔥',
      daysDiff: 0,
      badgeBg: 'bg-amber-100',
      badgeText: 'text-amber-800',
      badgeBorder: 'border-amber-300',
      isUrgent: true,
    };
  }

  if (daysDiff === 1) {
    return {
      status: 'tomorrow',
      label: 'Due Tomorrow',
      daysDiff: 1,
      badgeBg: 'bg-blue-100',
      badgeText: 'text-blue-700',
      badgeBorder: 'border-blue-300',
      isUrgent: false,
    };
  }

  return {
    status: 'upcoming',
    label: `${formatDate(dateString)} (in ${daysDiff}d)`,
    daysDiff,
    badgeBg: 'bg-slate-100',
    badgeText: 'text-slate-700',
    badgeBorder: 'border-slate-200',
    isUrgent: false,
  };
}
