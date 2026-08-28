import React, { useState, useEffect } from 'react';
import {
  X,
  Plus,
  Trash2,
  FileText,
  Building,
  User,
  Phone,
  Mail,
  Calendar,
  DollarSign,
  Percent,
} from 'lucide-react';
import { useCRM } from '../../context/CRMContext';
import { LineItem, Quotation } from '../../types/crm';

interface QuotationEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialQuote?: Quotation | null;
  initialLeadId?: string;
}

export const QuotationEditorModal: React.FC<QuotationEditorModalProps> = ({
  isOpen,
  onClose,
  initialQuote,
  initialLeadId,
}) => {
  const {
    currentTenant,
    currentUser,
    leads,
    addQuotation,
    updateQuotation,
  } = useCRM();

  const [selectedLeadId, setSelectedLeadId] = useState<string>(
    initialQuote?.leadId || initialLeadId || ''
  );
  const [clientName, setClientName] = useState<string>(initialQuote?.clientName || '');
  const [clientCompany, setClientCompany] = useState<string>(initialQuote?.clientCompany || '');
  const [clientEmail, setClientEmail] = useState<string>(initialQuote?.clientEmail || '');
  const [clientPhone, setClientPhone] = useState<string>(initialQuote?.clientPhone || '');
  const [clientAddress, setClientAddress] = useState<string>(initialQuote?.clientAddress || '');
  const [issueDate, setIssueDate] = useState<string>(
    initialQuote?.issueDate || new Date().toISOString().split('T')[0]
  );
  const [validUntilDate, setValidUntilDate] = useState<string>(() => {
    if (initialQuote?.validUntilDate) return initialQuote.validUntilDate;
    const d = new Date();
    d.setDate(d.getDate() + 15);
    return d.toISOString().split('T')[0];
  });

  const [items, setItems] = useState<LineItem[]>(() => {
    if (initialQuote?.items && initialQuote.items.length > 0) return initialQuote.items;
    return [
      {
        id: `item-${Date.now()}-1`,
        description: 'Enterprise Cloud Solution & Implementation',
        quantity: 1,
        unitPrice: 15000,
        discountPercent: 0,
        taxPercent: currentTenant.defaultTaxRate,
        total: 15000,
      },
    ];
  });

  const [termsAndConditions, setTermsAndConditions] = useState<string>(
    initialQuote?.termsAndConditions || currentTenant.termsAndConditions
  );
  const [notes, setNotes] = useState<string>(initialQuote?.notes || '');
  const [status, setStatus] = useState<Quotation['status']>(initialQuote?.status || 'sent');

  // Auto-fill from selected lead
  useEffect(() => {
    if (selectedLeadId && !initialQuote) {
      const lead = leads.find((l) => l.id === selectedLeadId);
      if (lead) {
        setClientName(lead.name);
        setClientCompany(lead.company);
        setClientEmail(lead.email || '');
        setClientPhone(lead.phone || '');
      }
    }
  }, [selectedLeadId, leads, initialQuote]);

  if (!isOpen) return null;

  // Item calculations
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
        description: 'Additional Service / Licensing Tier',
        quantity: 1,
        unitPrice: 5000,
        discountPercent: 0,
        taxPercent: currentTenant.defaultTaxRate,
        total: 5000,
      },
    ]);
  };

  const handleRemoveItem = (index: number) => {
    if (items.length > 1) {
      setItems((prev) => prev.filter((_, i) => i !== index));
    }
  };

  // Grand totals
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

    if (initialQuote) {
      updateQuotation(initialQuote.id, {
        leadId: selectedLeadId || undefined,
        clientName,
        clientCompany,
        clientEmail,
        clientPhone,
        clientAddress,
        issueDate,
        validUntilDate,
        items,
        subtotal,
        discountTotal,
        taxTotal,
        grandTotal,
        termsAndConditions,
        notes,
        status,
      });
    } else {
      addQuotation({
        leadId: selectedLeadId || undefined,
        clientName,
        clientCompany,
        clientEmail,
        clientPhone,
        clientAddress,
        issueDate,
        validUntilDate,
        items,
        subtotal,
        discountTotal,
        taxTotal,
        grandTotal,
        currency: currentTenant.defaultCurrency,
        currencySymbol: currentTenant.currencySymbol,
        termsAndConditions,
        notes,
        status,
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
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-zinc-900">
                {initialQuote ? `Edit Quotation ${initialQuote.quotationNumber}` : 'Create Commercial Quotation'}
              </h2>
              <p className="text-[11px] text-zinc-500">
                Company: {currentTenant.name} ({currentTenant.currencySymbol})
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
          {/* Quick Autofill from Lead */}
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Select Prospect Lead (Autofills contact info)
            </label>
            <select
              value={selectedLeadId}
              onChange={(e) => setSelectedLeadId(e.target.value)}
              className="w-full text-xs border border-zinc-300 rounded-lg p-2 bg-zinc-50 font-medium"
            >
              <option value="">-- Custom Client / No Linked Lead --</option>
              {leads.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name} - {l.company} ({l.countryCode || currentTenant.countryCode} {l.phone})
                </option>
              ))}
            </select>
          </div>

          {/* Client Details */}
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
                placeholder="Marcus Vance"
                className="w-full text-xs border border-zinc-300 rounded-lg p-2 focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Client Organization / Company *
              </label>
              <input
                type="text"
                required
                value={clientCompany}
                onChange={(e) => setClientCompany(e.target.value)}
                placeholder="HyperScale Corp"
                className="w-full text-xs border border-zinc-300 rounded-lg p-2 focus:ring-1 focus:ring-indigo-500"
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
                placeholder="mvance@hyperscale.io"
                className="w-full text-xs border border-zinc-300 rounded-lg p-2 focus:ring-1 focus:ring-indigo-500"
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
                placeholder="4155550192"
                className="w-full text-xs border border-zinc-300 rounded-lg p-2 focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Dates & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Issue Date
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
                Valid Until Date
              </label>
              <input
                type="date"
                required
                value={validUntilDate}
                onChange={(e) => setValidUntilDate(e.target.value)}
                className="w-full text-xs border border-zinc-300 rounded-lg p-2"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full text-xs border border-zinc-300 rounded-lg p-2 capitalize"
              >
                <option value="draft">Draft</option>
                <option value="sent">Sent to Client</option>
                <option value="accepted">Accepted</option>
                <option value="rejected">Rejected</option>
                <option value="expired">Expired</option>
              </select>
            </div>
          </div>

          {/* Dynamic Line Items */}
          <div className="space-y-2 pt-2 border-t border-zinc-200">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-zinc-800 uppercase tracking-wider">
                Quotation Line Items & Scope
              </label>
              <button
                type="button"
                onClick={handleAddItem}
                className="flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800"
              >
                <Plus className="w-3.5 h-3.5" /> Add Item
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
                      Description / Deliverable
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
                <span>Discount Total:</span>
                <span>-{currentTenant.currencySymbol}{discountTotal.toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between text-zinc-400">
              <span>Estimated Tax ({currentTenant.defaultTaxRate}%):</span>
              <span>+{currentTenant.currencySymbol}{taxTotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm font-black pt-2 border-t border-zinc-800 text-white">
              <span>Grand Total:</span>
              <span>{currentTenant.currencySymbol}{grandTotal.toLocaleString()}</span>
            </div>
          </div>

          {/* Terms & Conditions */}
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Terms & Conditions
            </label>
            <textarea
              rows={3}
              value={termsAndConditions}
              onChange={(e) => setTermsAndConditions(e.target.value)}
              className="w-full text-xs border border-zinc-300 rounded-lg p-2"
            />
          </div>

          {/* Submit */}
          <div className="pt-3 border-t border-zinc-200 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-zinc-600 hover:text-zinc-900 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-lg shadow-xs transition-colors"
            >
              {initialQuote ? 'Save Quotation Changes' : 'Generate Quotation'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
