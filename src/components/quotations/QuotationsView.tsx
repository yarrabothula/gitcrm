import React, { useState } from 'react';
import {
  Plus,
  Search,
  FileText,
  MessageSquare,
  Printer,
  Receipt,
  Trash2,
  Edit,
  Building,
  DollarSign,
  Calendar,
  CheckCircle2,
  Clock,
  ArrowRight,
  ExternalLink,
  Share2,
  Eye,
  Phone,
  Flame,
} from 'lucide-react';
import { useCRM } from '../../context/CRMContext';
import { Quotation } from '../../types/crm';
import { QuoteStatusBadge } from '../common/Badge';
import { formatCurrency, formatDate, buildWhatsAppUrl } from '../../utils/formatters';
import { ShareQuotationModal } from './ShareQuotationModal';

interface QuotationsViewProps {
  onOpenCreateQuote: () => void;
  onSelectQuote: (quote: Quotation) => void;
  onEditQuote: (quote: Quotation) => void;
  onConvertToInvoice: (quoteId: string) => void;
  onOpenClientPortal?: (tokenOrId: string) => void;
}

export const QuotationsView: React.FC<QuotationsViewProps> = ({
  onOpenCreateQuote,
  onSelectQuote,
  onEditQuote,
  onConvertToInvoice,
  onOpenClientPortal,
}) => {
  const {
    quotations,
    currentTenant,
    currentUser,
    deleteQuotation,
    updateQuotationStatus,
    permissions,
    openPhoneCall,
  } = useCRM();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sharingQuote, setSharingQuote] = useState<Quotation | null>(null);

  const filteredQuotes = quotations.filter((q) => {
    const matchesSearch =
      q.quotationNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.clientCompany.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || q.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalQuotesValue = filteredQuotes.reduce((acc, q) => acc + q.grandTotal, 0);

  const handleOpenShare = (e: React.MouseEvent, q: Quotation) => {
    e.stopPropagation();
    setSharingQuote(q);
  };

  const handlePhoneCall = (e: React.MouseEvent, q: Quotation) => {
    e.stopPropagation();
    openPhoneCall({
      name: q.clientName,
      phone: q.clientPhone,
      company: q.clientCompany,
      quotationNumber: q.quotationNumber,
      quotationId: q.id,
      leadId: q.leadId,
      dealValue: q.grandTotal,
      currencySymbol: q.currencySymbol,
      contextNote: `Quotation #${q.quotationNumber} (${q.viewTracking?.viewCount || 0} client views)`,
    });
  };

  const handleDelete = (e: React.MouseEvent, quoteId: string) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this quotation?')) {
      deleteQuotation(quoteId);
    }
  };

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto font-sans text-slate-900">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            Quotations & Proposals
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold border border-blue-200">
              {quotations.length} Quotes
            </span>
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Create itemized proposals, share trackable links with instant view alerts, and reach out on WhatsApp/Phone.
          </p>
        </div>

        {permissions.canCreateQuotes && (
          <button
            type="button"
            onClick={onOpenCreateQuote}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-lg shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            Create New Quotation
          </button>
        )}
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by quote #, client name, or company..."
            className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 bg-slate-50 text-slate-800"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50 font-medium text-slate-700 capitalize"
          >
            <option value="all">All Statuses</option>
            <option value="draft">Draft</option>
            <option value="sent">Sent</option>
            <option value="accepted">Accepted</option>
            <option value="invoiced">Invoiced</option>
            <option value="rejected">Rejected</option>
            <option value="expired">Expired</option>
          </select>

          <div className="text-xs font-semibold px-3 py-1.5 bg-blue-50 text-blue-800 rounded-lg border border-blue-100">
            Total: {formatCurrency(totalQuotesValue, currentTenant.defaultCurrency, currentTenant.currencySymbol)}
          </div>
        </div>
      </div>

      {/* Quotations List */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-3.5">Quotation #</th>
                <th className="p-3.5">Client & Company</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Engagement / Views</th>
                <th className="p-3.5">Issue Date</th>
                <th className="p-3.5 text-right">Grand Total</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredQuotes.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400">
                    No quotations found. Click "+ Create New Quotation" to start.
                  </td>
                </tr>
              ) : (
                filteredQuotes.map((quote) => {
                  const viewCount = quote.viewTracking?.viewCount || 0;
                  const notesCount = quote.viewTracking?.clientNotes?.length || 0;

                  return (
                    <tr
                      key={quote.id}
                      onClick={() => onSelectQuote(quote)}
                      className="hover:bg-slate-50 cursor-pointer transition-colors"
                    >
                      <td className="p-3.5 font-bold text-slate-900">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-blue-600 shrink-0" />
                          <span>{quote.quotationNumber}</span>
                        </div>
                      </td>
                      <td className="p-3.5">
                        <div className="font-bold text-slate-900">{quote.clientName}</div>
                        <div className="text-[11px] text-slate-500">{quote.clientCompany}</div>
                      </td>
                      <td className="p-3.5">
                        <QuoteStatusBadge status={quote.status} />
                      </td>
                      <td className="p-3.5" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center gap-1.5">
                          {viewCount > 0 ? (
                            <button
                              type="button"
                              onClick={(e) => handleOpenShare(e, quote)}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-bold text-[10px] hover:bg-amber-100 transition-colors"
                              title="Click to view tracking details"
                            >
                              <Flame className="w-3 h-3 text-amber-500" />
                              {viewCount} {viewCount === 1 ? 'View' : 'Views'}
                            </button>
                          ) : (
                            <span className="text-[11px] text-slate-400 flex items-center gap-1">
                              <Clock className="w-3 h-3" /> Unopened
                            </span>
                          )}

                          {notesCount > 0 && (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-purple-50 text-purple-700 text-[10px] font-bold">
                              <MessageSquare className="w-2.5 h-2.5" />
                              {notesCount}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-3.5 text-slate-600 font-medium">{formatDate(quote.issueDate)}</td>
                      <td className="p-3.5 text-right font-bold text-slate-900 text-sm">
                        {quote.currencySymbol}{quote.grandTotal.toLocaleString()}
                      </td>
                      <td className="p-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Share & Track Link */}
                          <button
                            type="button"
                            onClick={(e) => handleOpenShare(e, quote)}
                            className="flex items-center gap-1 px-2 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-xs font-semibold transition-colors"
                            title="Share Trackable Link & View Activity"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                            <span className="hidden lg:inline">Share & Track</span>
                          </button>

                          {/* Quick Voice Call */}
                          <button
                            type="button"
                            onClick={(e) => handlePhoneCall(e, quote)}
                            className="p-1.5 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                            title={`Call Prospect (${quote.clientPhone})`}
                          >
                            <Phone className="w-4 h-4" />
                          </button>

                          {/* Print / View PDF */}
                          <button
                            type="button"
                            onClick={() => onSelectQuote(quote)}
                            className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                            title="View & Print Document"
                          >
                            <Printer className="w-4 h-4" />
                          </button>

                          {permissions.canCreateInvoices && quote.status !== 'invoiced' && (
                            <button
                              type="button"
                              onClick={() => onConvertToInvoice(quote.id)}
                              className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                              title="Convert to Invoice"
                            >
                              <Receipt className="w-4 h-4" />
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => onEditQuote(quote)}
                            className="p-1.5 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors"
                            title="Edit Quote"
                          >
                            <Edit className="w-4 h-4" />
                          </button>

                          {permissions.canDeleteRecords && (
                            <button
                              type="button"
                              onClick={(e) => handleDelete(e, quote.id)}
                              className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                              title="Delete Quote"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Share & Track Modal */}
      {sharingQuote && (
        <ShareQuotationModal
          quotation={sharingQuote}
          isOpen={true}
          onClose={() => setSharingQuote(null)}
          onOpenClientPortal={(token) => {
            setSharingQuote(null);
            if (onOpenClientPortal) {
              onOpenClientPortal(token);
            }
          }}
        />
      )}
    </div>
  );
};

