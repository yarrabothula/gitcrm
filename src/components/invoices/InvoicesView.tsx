import React, { useState } from 'react';
import {
  Plus,
  Search,
  Receipt,
  MessageSquare,
  Printer,
  CreditCard,
  Trash2,
  Edit,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Building,
  DollarSign,
  TrendingUp,
  Download,
  Share2,
  ExternalLink,
} from 'lucide-react';
import { useCRM } from '../../context/CRMContext';
import { Invoice } from '../../types/crm';
import { InvoiceStatusBadge } from '../common/Badge';
import { formatCurrency, formatDate, getDaysDifference, buildWhatsAppUrl } from '../../utils/formatters';
import { downloadInvoicePdf } from '../../utils/pdfExport';

interface InvoicesViewProps {
  onOpenCreateInvoice: () => void;
  onSelectInvoice: (invoice: Invoice) => void;
  onEditInvoice: (invoice: Invoice) => void;
  onOpenReminder: (invoice: Invoice) => void;
  onOpenRecordPayment: (invoice: Invoice) => void;
  onOpenShareInvoice?: (invoice: Invoice) => void;
}

export const InvoicesView: React.FC<InvoicesViewProps> = ({
  onOpenCreateInvoice,
  onSelectInvoice,
  onEditInvoice,
  onOpenReminder,
  onOpenRecordPayment,
  onOpenShareInvoice,
}) => {
  const {
    invoices,
    currentTenant,
    currentUser,
    deleteInvoice,
    permissions,
  } = useCRM();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const filteredInvoices = invoices.filter((inv) => {
    const matchesSearch =
      inv.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.clientCompany.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || inv.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Calculate high-level financial metrics
  const totalBilled = invoices.reduce((acc, i) => acc + i.grandTotal, 0);
  const totalPaid = invoices.reduce((acc, i) => acc + i.amountPaid, 0);
  const totalOutstanding = invoices.reduce((acc, i) => acc + i.amountDue, 0);
  const totalOverdue = invoices
    .filter((i) => i.status === 'overdue' || (i.status === 'pending' && getDaysDifference(i.dueDate) < 0))
    .reduce((acc, i) => acc + i.amountDue, 0);

  const handleDownloadSinglePdf = (e: React.MouseEvent, inv: Invoice) => {
    e.stopPropagation();
    setDownloadingId(inv.id);
    downloadInvoicePdf(inv, currentTenant, currentUser);
    setTimeout(() => setDownloadingId(null), 2000);
  };

  const handleDelete = (e: React.MouseEvent, invoiceId: string) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this invoice?')) {
      deleteInvoice(invoiceId);
    }
  };

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto font-sans text-slate-900">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            Invoices & Payment Reminders
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold border border-blue-200">
              {invoices.length} Invoices
            </span>
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Automated WhatsApp reminders for overdue balances, payment tracking & printable tax invoices.
          </p>
        </div>

        {permissions.canCreateInvoices && (
          <button
            type="button"
            onClick={onOpenCreateInvoice}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-lg shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            Create New Invoice
          </button>
        )}
      </div>

      {/* Financial Health Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs text-slate-500 font-medium mb-1">Total Invoiced</p>
          <p className="text-2xl font-bold text-slate-900">
            {formatCurrency(totalBilled, currentTenant.defaultCurrency, currentTenant.currencySymbol)}
          </p>
          <span className="text-[10px] text-slate-400 mt-1 inline-block">{invoices.length} total billed records</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs text-slate-500 font-medium mb-1">Collected Revenue</p>
          <p className="text-2xl font-bold text-slate-900">
            {formatCurrency(totalPaid, currentTenant.defaultCurrency, currentTenant.currencySymbol)}
          </p>
          <span className="text-[10px] text-green-600 font-bold mt-1 inline-block">
            {totalBilled > 0 ? `${Math.round((totalPaid / totalBilled) * 100)}% collection rate` : '0%'}
          </span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs text-slate-500 font-medium mb-1">Pending Receivables</p>
          <p className="text-2xl font-bold text-slate-900">
            {formatCurrency(totalOutstanding, currentTenant.defaultCurrency, currentTenant.currencySymbol)}
          </p>
          <span className="text-[10px] text-slate-400 mt-1 inline-block">Pending settlement</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs text-slate-500 font-medium mb-1">Overdue Balance</p>
          <p className="text-2xl font-bold text-red-500">
            {formatCurrency(totalOverdue, currentTenant.defaultCurrency, currentTenant.currencySymbol)}
          </p>
          <span className="text-[10px] text-red-500 font-semibold mt-1 inline-block">
            Action: Send WhatsApp Reminders
          </span>
        </div>
      </div>

      {/* Filter & Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by invoice #, client, or company..."
            className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 bg-slate-50 text-slate-800"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50 font-medium text-slate-700 capitalize"
          >
            <option value="all">All Invoices</option>
            <option value="pending">Pending</option>
            <option value="overdue">Overdue 🔥</option>
            <option value="partially_paid">Partially Paid</option>
            <option value="paid">Paid in Full 🎉</option>
            <option value="draft">Draft</option>
          </select>
        </div>
      </div>

      {/* Invoices List Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-3.5">Invoice #</th>
                <th className="p-3.5">Client & Organization</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Due Date</th>
                <th className="p-3.5">Billed</th>
                <th className="p-3.5">Paid</th>
                <th className="p-3.5 text-right">Amount Due</th>
                <th className="p-3.5 text-right">Actions & Reminders</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400">
                    No invoices found matching your criteria.
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((inv) => {
                  const daysDiff = getDaysDifference(inv.dueDate);
                  const isOverdue = inv.status === 'overdue' || (inv.status === 'pending' && daysDiff < 0);

                  return (
                    <tr
                      key={inv.id}
                      onClick={() => onSelectInvoice(inv)}
                      className={`hover:bg-slate-50 cursor-pointer transition-colors ${
                        isOverdue && inv.status !== 'paid' ? 'bg-red-50/20' : ''
                      }`}
                    >
                      <td className="p-3.5 font-bold text-slate-900 flex items-center gap-2">
                        <Receipt className="w-4 h-4 text-blue-600 shrink-0" />
                        #{inv.invoiceNumber}
                      </td>
                      <td className="p-3.5">
                        <div className="font-bold text-slate-900">{inv.clientName}</div>
                        <div className="text-[11px] text-slate-500">{inv.clientCompany}</div>
                      </td>
                      <td className="p-3.5">
                        <InvoiceStatusBadge status={inv.status} />
                      </td>
                      <td className="p-3.5">
                        <div className={`font-medium ${isOverdue && inv.status !== 'paid' ? 'text-red-600 font-bold' : 'text-slate-700'}`}>
                          {formatDate(inv.dueDate)}
                        </div>
                        {isOverdue && inv.status !== 'paid' && (
                          <div className="text-[10px] text-red-600 font-bold">
                            {Math.abs(daysDiff)} days overdue
                          </div>
                        )}
                      </td>
                      <td className="p-3.5 font-medium text-slate-800">
                        {inv.currencySymbol}{inv.grandTotal.toLocaleString()}
                      </td>
                      <td className="p-3.5 font-medium text-green-600">
                        {inv.currencySymbol}{inv.amountPaid.toLocaleString()}
                      </td>
                      <td className="p-3.5 text-right font-bold text-sm text-slate-900">
                        {inv.amountDue > 0 ? (
                          <span className="text-red-500">
                            {inv.currencySymbol}{inv.amountDue.toLocaleString()}
                          </span>
                        ) : (
                          <span className="text-green-600">Paid</span>
                        )}
                      </td>
                      <td className="p-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Share & Track Link */}
                          {onOpenShareInvoice && (
                            <button
                              type="button"
                              onClick={() => onOpenShareInvoice(inv)}
                              className="flex items-center gap-1 bg-blue-50 text-blue-700 px-2 py-1 text-xs font-bold rounded-lg hover:bg-blue-100 transition-colors border border-blue-200/60"
                              title="Share Online Invoice Link & WhatsApp"
                            >
                              <Share2 className="w-3.5 h-3.5 text-blue-600" />
                              Share
                            </button>
                          )}

                          {/* Direct Local PDF Download Button */}
                          <button
                            type="button"
                            onClick={(e) => handleDownloadSinglePdf(e, inv)}
                            className="p-1.5 text-indigo-700 hover:bg-indigo-50 rounded-lg transition-colors border border-transparent hover:border-indigo-200"
                            title="Download Local PDF Invoice"
                          >
                            {downloadingId === inv.id ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 animate-spin" />
                            ) : (
                              <Download className="w-4 h-4 text-indigo-600" />
                            )}
                          </button>

                          {/* WhatsApp Reminder Button */}
                          {inv.status !== 'paid' && (
                            <button
                              type="button"
                              onClick={() => onOpenReminder(inv)}
                              className="flex items-center gap-1 bg-green-100 text-green-700 px-2 py-1 text-xs font-bold rounded-lg hover:bg-green-200 transition-colors"
                              title="Send WhatsApp Payment Reminder"
                            >
                              <MessageSquare className="w-3.5 h-3.5 text-green-600" />
                              Reminder
                            </button>
                          )}

                          {/* Record Payment Button */}
                          {permissions.canRecordPayments && inv.status !== 'paid' && (
                            <button
                              type="button"
                              onClick={() => onOpenRecordPayment(inv)}
                              className="p-1.5 text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors"
                              title="Record Payment"
                            >
                              <CreditCard className="w-4 h-4" />
                            </button>
                          )}

                          {/* View & Print */}
                          <button
                            type="button"
                            onClick={() => onSelectInvoice(inv)}
                            className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                            title="View / Print Tax Invoice"
                          >
                            <Printer className="w-4 h-4" />
                          </button>

                          {/* Edit */}
                          <button
                            type="button"
                            onClick={() => onEditInvoice(inv)}
                            className="p-1.5 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors"
                            title="Edit Invoice"
                          >
                            <Edit className="w-4 h-4" />
                          </button>

                          {/* Delete */}
                          {permissions.canDeleteRecords && (
                            <button
                              type="button"
                              onClick={(e) => handleDelete(e, inv.id)}
                              className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                              title="Delete Invoice"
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
    </div>
  );
};
