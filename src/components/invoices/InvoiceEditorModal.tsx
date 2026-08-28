import React, { useState, useEffect } from 'react';
import {
  X,
  Plus,
  Trash2,
  Receipt,
  Building,
  User,
  Phone,
  Mail,
  Calendar,
  DollarSign,
} from 'lucide-react';
import { useCRM } from '../../context/CRMContext';
import { Invoice, LineItem } from '../../types/crm';

interface InvoiceEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialInvoice?: Invoice | null;
}

export const InvoiceEditorModal: React.FC<InvoiceEditorModalProps> = ({
  isOpen,
  onClose,
  initialInvoice,
}) => {
  const {
    currentTenant,
    currentUser,
    leads,
    addInvoice,
    updateInvoice,
  } = useCRM();

  const [selectedLeadId, setSelectedLeadId] = useState<string>(
    initialInvoice?.leadId || ''
  );
  const [clientName, setClientName] = useState<string>(initialInvoice?.clientName || '');
  const [clientCompany, setClientCompany] = useState<string>(initialInvoice?.clientCompany || '');
  const [clientEmail, setClientEmail] = useState<string>(initialInvoice?.clientEmail || '');
  const [clientPhone, setClientPhone] = useState<string>(initialInvoice?.clientPhone || '');
  const [clientAddress, setClientAddress] = useState<string>(initialInvoice?.clientAddress || '');
  const [issueDate, setIssueDate] = useState<string>(
    initialInvoice?.issueDate || new Date().toISOString().split('T')[0]
  );
  const [dueDate, setDueDate] = useState<string>(() => {
    if (initialInvoice?.dueDate) return initialInvoice.dueDate;
    const d = new Date();
    d.setDate(d.getDate() + 15);
    return d.toISOString().split('T')[0];
  });

  const [items, setItems] = useState<LineItem[]>(() => {
    if (initialInvoice?.items && initialInvoice.items.length > 0) return initialInvoice.items;
    return [
      {
        id: `item-${Date.now()}-1`,
        description: 'Software Development & CRM Implementation Milestone 1',
        quantity: 1,
        unitPrice: 12000,
        discountPercent: 0,
        taxPercent: currentTenant.defaultTaxRate,
        total: 12000,
      },
    ];
  });

  const [paymentTerms, setPaymentTerms] = useState<string>(
    initialInvoice?.paymentTerms || 'Net 15 Days. Bank transfer or instant wire preferred.'
  );
  const [notes, setNotes] = useState<string>(initialInvoice?.notes || '');
  const [autoReminderEnabled, setAutoReminderEnabled] = useState<boolean>(
    initialInvoice ? initialInvoice.autoReminderEnabled : true
  );

  useEffect(() => {
    if (selectedLeadId && !initialInvoice) {
      const lead = leads.find((l) => l.id === selectedLeadId);
      if (lead) {
        setClientName(lead.name);
        setClientCompany(lead.company);
        setClientEmail(lead.email || '');
        setClientPhone(lead.phone || '');
      }
    }
  }, [selectedLeadId, leads, initialInvoice]);

  if (!isOpen) return null;

  const handleItemChange = (index: number, field: keyof LineItem, value: any) => {
    const updated = [...items];
    const item = { ...updated[index], [field]: value };

    const qty = Number(item.quantity) || 0;
    const unitPrice = Number(item.unitPrice) || 0;
    const discount = Number(item.discountPercent) || 0;

    const baseAmount = qty * unitPrice;
    const discountedAmount = baseAmount - (baseAmount * discount) / 100;
    item.total = Math.round(discountedAmount * 100) / 100;

    updated[index] = item;
    setItems(updated);
  };

  const handleAddItem = () => {
    setItems((prev) => [
      ...prev,
      {
        id: `item-${Date.now()}`,
        description: 'Consulting & Training Services',
        quantity: 1,
        unitPrice: 3000,
        discountPercent: 0,
        taxPercent: currentTenant.defaultTaxRate,
        total: 3000,
      },
    ]);
  };

  const handleRemoveItem = (index: number) => {
    if (items.length > 1) {
      setItems((prev) => prev.filter((_, i) => i !== index));
    }
  };

  const subtotal = items.reduce((acc, it) => acc + it.quantity * it.unitPrice, 0);
  const discountTotal = items.reduce(
    (acc, it) => acc + (it.quantity * it.unitPrice * it.discountPercent) / 100,
    0
  );
  const taxTotal = items.reduce(
    (acc, it) => acc + ((it.quantity * it.unitPrice * (1 - it.discountPercent / 100)) * it.taxPercent) / 100,
    0
  );
  const grandTotal = Math.round((subtotal - discountTotal + taxTotal) * 100) / 100;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (initialInvoice) {
      updateInvoice(initialInvoice.id, {
        leadId: selectedLeadId || undefined,
        clientName,
        clientCompany,
        clientEmail,
        clientPhone,
        clientAddress,
        issueDate,
        dueDate,
        items,
        subtotal,
        discountTotal,
        taxTotal,
        grandTotal,
        amountDue: grandTotal - initialInvoice.amountPaid,
        paymentTerms,
        notes,
        autoReminderEnabled,
      });
    } else {
      addInvoice({
        leadId: selectedLeadId || undefined,
        clientName,
        clientCompany,
        clientEmail,
        clientPhone,
        clientAddress,
        issueDate,
        dueDate,
        items,
        subtotal,
        discountTotal,
        taxTotal,
        grandTotal,
        amountPaid: 0,
        amountDue: grandTotal,
        currency: currentTenant.defaultCurrency,
        currencySymbol: currentTenant.currencySymbol,
        status: 'pending',
        paymentTerms,
        notes,
        autoReminderEnabled,
        remindersSent: [],
        paymentHistory: [],
        assignedToUserId: currentUser.id,
      });
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl border border-zinc-200 w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between bg-zinc-50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold">
              <Receipt className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-zinc-900">
                {initialInvoice ? `Edit Invoice #${initialInvoice.invoiceNumber}` : 'Create Commercial Invoice'}
              </h2>
              <p className="text-[11px] text-zinc-500">
                {currentTenant.name} • Auto payment reminder notifications enabled
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-zinc-700 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Select Client from Leads (Optional)
            </label>
            <select
              value={selectedLeadId}
              onChange={(e) => setSelectedLeadId(e.target.value)}
              className="w-full text-xs border border-zinc-300 rounded-lg p-2 bg-zinc-50 font-medium"
            >
              <option value="">-- Custom Client / Manual Entry --</option>
              {leads.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name} - {l.company} ({l.phone})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Client Contact Person *
              </label>
              <input
                type="text"
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="w-full text-xs border border-zinc-300 rounded-lg p-2"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Client Company / Legal Entity *
              </label>
              <input
                type="text"
                required
                value={clientCompany}
                onChange={(e) => setClientCompany(e.target.value)}
                className="w-full text-xs border border-zinc-300 rounded-lg p-2"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Client Email
              </label>
              <input
                type="email"
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                className="w-full text-xs border border-zinc-300 rounded-lg p-2"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                WhatsApp Phone *
              </label>
              <input
                type="tel"
                required
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                className="w-full text-xs border border-zinc-300 rounded-lg p-2"
              />
            </div>
          </div>

          {/* Dates & Reminders */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Invoice Issue Date
              </label>
              <input
                type="date"
                required
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                className="w-full text-xs border border-zinc-300 rounded-lg p-2"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Payment Due Date *
              </label>
              <input
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full text-xs border border-zinc-300 rounded-lg p-2 font-bold text-rose-700"
              />
            </div>

            <div className="flex flex-col justify-center">
              <label className="text-xs font-semibold text-zinc-700 mb-1">
                Automated Reminders
              </label>
              <label className="flex items-center gap-2 text-xs text-zinc-700 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={autoReminderEnabled}
                  onChange={(e) => setAutoReminderEnabled(e.target.checked)}
                  className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                />
                <span>Enable WhatsApp Alerts</span>
              </label>
            </div>
          </div>

          {/* Line Items */}
          <div className="space-y-2 pt-2 border-t border-zinc-200">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-zinc-800 uppercase tracking-wider">
                Billable Line Items
              </label>
              <button
                type="button"
                onClick={handleAddItem}
                className="flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800"
              >
                <Plus className="w-3.5 h-3.5" /> Add Line Item
              </button>
            </div>

            <div className="space-y-2">
              {items.map((item, idx) => (
                <div
                  key={item.id || idx}
                  className="p-3 bg-zinc-50 rounded-xl border border-zinc-200 grid grid-cols-12 gap-2 items-center"
                >
                  <div className="col-span-12 sm:col-span-5">
                    <label className="block text-[10px] text-zinc-400 font-semibold mb-0.5">
                      Service Description
                    </label>
                    <input
                      type="text"
                      required
                      value={item.description}
                      onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                      className="w-full text-xs border border-zinc-300 rounded-lg p-1.5 bg-white"
                    />
                  </div>

                  <div className="col-span-3 sm:col-span-2">
                    <label className="block text-[10px] text-zinc-400 font-semibold mb-0.5">
                      Qty
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => handleItemChange(idx, 'quantity', Number(e.target.value))}
                      className="w-full text-xs border border-zinc-300 rounded-lg p-1.5 bg-white"
                    />
                  </div>

                  <div className="col-span-4 sm:col-span-2">
                    <label className="block text-[10px] text-zinc-400 font-semibold mb-0.5">
                      Rate ({currentTenant.currencySymbol})
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={item.unitPrice}
                      onChange={(e) => handleItemChange(idx, 'unitPrice', Number(e.target.value))}
                      className="w-full text-xs border border-zinc-300 rounded-lg p-1.5 bg-white"
                    />
                  </div>

                  <div className="col-span-3 sm:col-span-2">
                    <label className="block text-[10px] text-zinc-400 font-semibold mb-0.5">
                      Discount %
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={item.discountPercent}
                      onChange={(e) => handleItemChange(idx, 'discountPercent', Number(e.target.value))}
                      className="w-full text-xs border border-zinc-300 rounded-lg p-1.5 bg-white"
                    />
                  </div>

                  <div className="col-span-2 sm:col-span-1 text-right pt-4">
                    <button
                      type="button"
                      disabled={items.length <= 1}
                      onClick={() => handleRemoveItem(idx)}
                      className="p-1.5 text-zinc-400 hover:text-rose-600 disabled:opacity-30 rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Totals Summary */}
          <div className="p-4 bg-zinc-900 text-zinc-100 rounded-xl space-y-1.5 text-xs">
            <div className="flex justify-between text-zinc-400">
              <span>Subtotal:</span>
              <span>{currentTenant.currencySymbol}{subtotal.toLocaleString()}</span>
            </div>
            {discountTotal > 0 && (
              <div className="flex justify-between text-emerald-400">
                <span>Discount:</span>
                <span>-{currentTenant.currencySymbol}{discountTotal.toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between text-zinc-400">
              <span>Tax ({currentTenant.defaultTaxRate}%):</span>
              <span>+{currentTenant.currencySymbol}{taxTotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm font-black pt-2 border-t border-zinc-800 text-white">
              <span>Invoice Total:</span>
              <span>{currentTenant.currencySymbol}{grandTotal.toLocaleString()}</span>
            </div>
          </div>

          {/* Payment Terms */}
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Payment Settlement Terms
            </label>
            <input
              type="text"
              value={paymentTerms}
              onChange={(e) => setPaymentTerms(e.target.value)}
              className="w-full text-xs border border-zinc-300 rounded-lg p-2"
            />
          </div>

          {/* Submit */}
          <div className="pt-3 border-t border-zinc-200 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-zinc-600 hover:text-zinc-900 bg-white border border-zinc-200 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs transition-colors"
            >
              {initialInvoice ? 'Save Invoice' : 'Create & Issue Invoice'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
