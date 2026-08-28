import React, { useState } from 'react';
import {
  X,
  CreditCard,
  DollarSign,
  Calendar,
  Building,
  CheckCircle2,
  FileText,
} from 'lucide-react';
import { useCRM } from '../../context/CRMContext';
import { Invoice, PaymentRecord } from '../../types/crm';
import { formatCurrency } from '../../utils/formatters';

interface RecordPaymentModalProps {
  invoice: Invoice;
  isOpen: boolean;
  onClose: () => void;
}

export const RecordPaymentModal: React.FC<RecordPaymentModalProps> = ({
  invoice,
  isOpen,
  onClose,
}) => {
  const { recordPayment } = useCRM();

  const [amount, setAmount] = useState<number>(invoice.amountDue);
  const [paymentDate, setPaymentDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentRecord['paymentMethod']>('bank_transfer');
  const [transactionReference, setTransactionReference] = useState<string>('');
  const [notes, setNotes] = useState<string>('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (amount <= 0) return;

    recordPayment(invoice.id, {
      amount: Number(amount),
      paymentDate,
      paymentMethod,
      transactionReference,
      notes,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl border border-zinc-200 w-full max-w-md flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between bg-emerald-50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold">
              <CreditCard className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-zinc-900">Record Client Payment</h2>
              <p className="text-[11px] text-zinc-500">
                Invoice #{invoice.invoiceNumber} • {invoice.clientCompany}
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Summary Box */}
          <div className="p-3 bg-zinc-50 rounded-xl border border-zinc-200 text-xs flex items-center justify-between">
            <div>
              <span className="text-zinc-500 block text-[11px]">Total Invoice</span>
              <span className="font-bold text-zinc-900">
                {invoice.currencySymbol}{invoice.grandTotal.toLocaleString()}
              </span>
            </div>
            <div>
              <span className="text-zinc-500 block text-[11px]">Already Paid</span>
              <span className="font-bold text-emerald-600">
                {invoice.currencySymbol}{invoice.amountPaid.toLocaleString()}
              </span>
            </div>
            <div>
              <span className="text-zinc-500 block text-[11px]">Remaining Due</span>
              <span className="font-black text-rose-600">
                {invoice.currencySymbol}{invoice.amountDue.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Amount Input */}
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Payment Received Amount ({invoice.currencySymbol}) *
            </label>
            <div className="relative">
              <DollarSign className="w-3.5 h-3.5 absolute left-3 top-3 text-zinc-400" />
              <input
                type="number"
                min="0.01"
                max={invoice.amountDue}
                step="any"
                required
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="w-full pl-9 pr-3 py-2 text-xs border border-zinc-300 rounded-lg font-bold text-zinc-900 focus:ring-1 focus:ring-emerald-500"
              />
            </div>
            {amount < invoice.amountDue && (
              <p className="text-[10px] text-amber-600 mt-1">
                Partial payment detected. Invoice will be marked as "Partially Paid".
              </p>
            )}
          </div>

          {/* Date & Method */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Payment Date
              </label>
              <input
                type="date"
                required
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
                className="w-full text-xs border border-zinc-300 rounded-lg p-2"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                Payment Method
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as any)}
                className="w-full text-xs border border-zinc-300 rounded-lg p-2 capitalize"
              >
                <option value="bank_transfer">Bank Wire / Transfer</option>
                <option value="upi">UPI / Instant Pay</option>
                <option value="stripe">Stripe / Card</option>
                <option value="cheque">Cheque</option>
                <option value="cash">Cash</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          {/* Reference */}
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Transaction ID / Wire Reference
            </label>
            <input
              type="text"
              value={transactionReference}
              onChange={(e) => setTransactionReference(e.target.value)}
              placeholder="e.g. TXN-984021948 or Cheque #492"
              className="w-full text-xs border border-zinc-300 rounded-lg p-2"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">
              Internal Settlement Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Verified in corporate account..."
              className="w-full text-xs border border-zinc-300 rounded-lg p-2"
            />
          </div>

          {/* Submit */}
          <div className="pt-2 border-t border-zinc-200 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-zinc-600 hover:text-zinc-900 bg-white border border-zinc-200 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs transition-colors"
            >
              Confirm Payment Record
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
