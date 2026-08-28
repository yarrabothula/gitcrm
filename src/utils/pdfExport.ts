import jsPDF from 'jspdf';
import { Invoice, Quotation, CompanyTenant, User } from '../types/crm';
import { formatDate, formatCurrency } from './formatters';

/**
 * Downloads a self-contained, standalone offline HTML invoice file
 * that can be opened and printed in any browser without internet connection.
 */
export function downloadInvoiceLocalHtml(
  invoice: Invoice,
  tenant: CompanyTenant,
  user?: User
) {
  const itemsHtml = invoice.items
    .map(
      (item) => `
    <tr>
      <td style="padding: 12px; border-bottom: 1px solid #e2e8f0; font-weight: 500; color: #0f172a;">${item.description}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e2e8f0; text-align: center; color: #475569;">${item.quantity}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e2e8f0; text-align: right; color: #334155;">${invoice.currencySymbol}${item.unitPrice.toLocaleString()}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e2e8f0; text-align: center; color: #475569;">${item.discountPercent > 0 ? `${item.discountPercent}%` : '—'}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e2e8f0; text-align: right; font-weight: bold; color: #0f172a;">${invoice.currencySymbol}${item.total.toLocaleString()}</td>
    </tr>
  `
    )
    .join('');

  const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Invoice #${invoice.invoiceNumber} - ${invoice.clientCompany}</title>
  <style>
    @media print {
      body { margin: 0; padding: 20px; font-size: 12pt; }
      .no-print { display: none !important; }
      .page-break { page-break-after: always; }
    }
    * { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      margin: 0;
      padding: 40px 20px;
      background-color: #f8fafc;
      color: #0f172a;
    }
    .invoice-card {
      max-width: 800px;
      margin: 0 auto;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 16px;
      padding: 48px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.05);
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 2px solid #0f172a;
      padding-bottom: 24px;
    }
    .brand {
      display: flex;
      gap: 16px;
      align-items: center;
    }
    .logo-badge {
      width: 54px;
      height: 54px;
      background: ${tenant.themeColor || '#2563eb'};
      color: #ffffff;
      font-weight: 900;
      font-size: 20px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .company-title {
      font-size: 20px;
      font-weight: 800;
      color: #0f172a;
      margin: 0;
    }
    .company-sub {
      font-size: 12px;
      color: #64748b;
      margin-top: 4px;
    }
    .invoice-meta {
      text-align: right;
    }
    .invoice-label {
      font-size: 24px;
      font-weight: 900;
      color: #0f172a;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .invoice-num {
      font-size: 15px;
      font-weight: 700;
      color: #2563eb;
      margin-top: 2px;
    }
    .date-row {
      font-size: 12px;
      color: #475569;
      margin-top: 6px;
    }
    .billing-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
      margin: 32px 0;
      font-size: 13px;
    }
    .bill-box {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 16px;
    }
    .box-label {
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      color: #94a3b8;
      margin-bottom: 6px;
    }
    .table-container {
      margin: 24px 0;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13px;
    }
    thead th {
      background: #0f172a;
      color: #ffffff;
      padding: 10px 12px;
      text-align: left;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .summary-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
      margin-top: 24px;
      padding-top: 20px;
      border-top: 1px solid #e2e8f0;
      font-size: 13px;
    }
    .bank-box {
      background: #f1f5f9;
      border: 1px solid #cbd5e1;
      border-radius: 12px;
      padding: 16px;
    }
    .calc-box {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 16px;
    }
    .calc-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 8px;
      color: #475569;
    }
    .calc-total {
      display: flex;
      justify-content: space-between;
      font-size: 16px;
      font-weight: 800;
      color: #0f172a;
      border-top: 2px solid #0f172a;
      padding-top: 10px;
      margin-top: 10px;
    }
    .btn-bar {
      max-width: 800px;
      margin: 0 auto 16px auto;
      display: flex;
      gap: 12px;
      justify-content: flex-end;
    }
    .btn {
      padding: 8px 16px;
      border-radius: 8px;
      font-weight: 600;
      font-size: 13px;
      cursor: pointer;
      border: none;
    }
    .btn-primary { background: #2563eb; color: #fff; }
    .btn-secondary { background: #e2e8f0; color: #0f172a; }
  </style>
</head>
<body>
  <div class="btn-bar no-print">
    <button class="btn btn-secondary" onclick="window.close()">Close</button>
    <button class="btn btn-primary" onclick="window.print()">Print / Save as PDF</button>
  </div>

  <div class="invoice-card">
    <div class="header">
      <div class="brand">
        <div class="logo-badge">${tenant.logoInitials}</div>
        <div>
          <h1 class="company-title">${tenant.name}</h1>
          <div class="company-sub">${tenant.industry}</div>
          <div class="company-sub">${tenant.address}, ${tenant.city}, ${tenant.country}</div>
          <div class="company-sub">Tax ID / GST: <strong>${tenant.taxRegistrationNumber}</strong></div>
        </div>
      </div>
      <div class="invoice-meta">
        <div class="invoice-label">TAX INVOICE</div>
        <div class="invoice-num">#${invoice.invoiceNumber}</div>
        <div class="date-row">Date: <strong>${formatDate(invoice.issueDate)}</strong></div>
        <div class="date-row">Due: <strong style="color: #e11d48;">${formatDate(invoice.dueDate)}</strong></div>
      </div>
    </div>

    <div class="billing-grid">
      <div class="bill-box">
        <div class="box-label">Billed To</div>
        <div style="font-weight: 700; font-size: 15px; color: #0f172a;">${invoice.clientName}</div>
        <div style="font-weight: 600; color: #334155;">${invoice.clientCompany}</div>
        <div style="color: #64748b; margin-top: 4px;">${invoice.clientAddress || 'Address on record'}</div>
        <div style="color: #64748b;">Phone: ${invoice.clientPhone}</div>
        ${invoice.clientEmail ? `<div style="color: #64748b;">Email: ${invoice.clientEmail}</div>` : ''}
      </div>

      <div class="bill-box">
        <div class="box-label">Issued By</div>
        <div style="font-weight: 700; font-size: 15px; color: #0f172a;">${tenant.name}</div>
        <div style="color: #64748b; margin-top: 4px;">${tenant.email}</div>
        <div style="color: #64748b;">${tenant.phone}</div>
        <div style="color: #64748b; margin-top: 4px;">Account Manager: <strong>${user?.name || 'Accounts Desk'}</strong></div>
      </div>
    </div>

    <div class="table-container">
      <table>
        <thead>
          <tr>
            <th style="border-top-left-radius: 8px;">Description / Milestone</th>
            <th style="text-align: center;">Qty</th>
            <th style="text-align: right;">Unit Price</th>
            <th style="text-align: center;">Disc %</th>
            <th style="text-align: right; border-top-right-radius: 8px;">Total</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHtml}
        </tbody>
      </table>
    </div>

    <div class="summary-grid">
      <div class="bank-box">
        <div class="box-label" style="color: #334155;">Bank Transfer Settlement</div>
        <div style="font-size: 12px; color: #334155; line-height: 1.6;">
          <div>Account Name: <strong>${tenant.bankDetails.accountName}</strong></div>
          <div>Bank: <strong>${tenant.bankDetails.bankName}</strong></div>
          <div>Account No: <strong>${tenant.bankDetails.accountNumber}</strong></div>
          <div>IFSC / Swift / Routing: <strong>${tenant.bankDetails.routingOrIfsc}</strong></div>
          ${tenant.bankDetails.upiId ? `<div>UPI ID: <strong>${tenant.bankDetails.upiId}</strong></div>` : ''}
        </div>
      </div>

      <div class="calc-box">
        <div class="calc-row">
          <span>Subtotal:</span>
          <span>${invoice.currencySymbol}${invoice.subtotal.toLocaleString()}</span>
        </div>
        ${
          invoice.discountTotal > 0
            ? `<div class="calc-row" style="color: #16a34a;">
                 <span>Discount:</span>
                 <span>-${invoice.currencySymbol}${invoice.discountTotal.toLocaleString()}</span>
               </div>`
            : ''
        }
        <div class="calc-row">
          <span>Tax / VAT (${tenant.defaultTaxRate}%):</span>
          <span>${invoice.currencySymbol}${invoice.taxTotal.toLocaleString()}</span>
        </div>
        <div class="calc-total">
          <span>Grand Total:</span>
          <span>${invoice.currencySymbol}${invoice.grandTotal.toLocaleString()}</span>
        </div>
        <div class="calc-row" style="margin-top: 8px; color: #16a34a; font-weight: 600;">
          <span>Amount Paid:</span>
          <span>${invoice.currencySymbol}${invoice.amountPaid.toLocaleString()}</span>
        </div>
        <div class="calc-row" style="font-weight: 800; color: ${invoice.amountDue > 0 ? '#e11d48' : '#16a34a'};">
          <span>Balance Due:</span>
          <span>${invoice.currencySymbol}${invoice.amountDue.toLocaleString()}</span>
        </div>
      </div>
    </div>

    ${
      invoice.notes
        ? `<div style="margin-top: 24px; padding: 12px 16px; background: #f8fafc; border-left: 3px solid #2563eb; border-radius: 4px; font-size: 12px; color: #475569;">
             <strong>Notes & Terms:</strong> ${invoice.notes}
           </div>`
        : ''
    }
  </div>
</body>
</html>`;

  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Invoice-${invoice.invoiceNumber}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Downloads a direct PDF document using jsPDF (vector layout)
 */
export function downloadInvoicePdf(
  invoice: Invoice,
  tenant: CompanyTenant,
  user?: User
) {
  try {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    let y = 20;

    // Header Background Accent
    doc.setFillColor(15, 23, 42); // slate-900
    doc.rect(0, 0, pageWidth, 12, 'F');

    // Company Header
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(15, 23, 42);
    doc.text(tenant.name, 14, (y += 5));

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text(`${tenant.industry} • ${tenant.address}, ${tenant.city}`, 14, (y += 5));
    doc.text(`Tax ID: ${tenant.taxRegistrationNumber} • Phone: ${tenant.phone}`, 14, (y += 4.5));

    // Invoice Title & Meta (Right aligned)
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(37, 99, 235);
    doc.text('TAX INVOICE', pageWidth - 14, 25, { align: 'right' });

    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(`#${invoice.invoiceNumber}`, pageWidth - 14, 31, { align: 'right' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    doc.text(`Issue Date: ${formatDate(invoice.issueDate)}`, pageWidth - 14, 37, { align: 'right' });
    doc.text(`Due Date: ${formatDate(invoice.dueDate)}`, pageWidth - 14, 42, { align: 'right' });

    // Divider
    y += 10;
    doc.setDrawColor(226, 232, 240);
    doc.line(14, y, pageWidth - 14, y);

    // Bill To & Issued By Boxes
    y += 6;
    const colWidth = (pageWidth - 36) / 2;

    // Left: Bill To
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(14, y, colWidth, 34, 2, 2, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text('BILLED TO CLIENT', 18, y + 6);

    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(invoice.clientName, 18, y + 12);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 65, 85);
    doc.text(invoice.clientCompany, 18, y + 17);
    doc.text(`Phone: ${invoice.clientPhone}`, 18, y + 22);
    if (invoice.clientEmail) {
      doc.text(`Email: ${invoice.clientEmail}`, 18, y + 27);
    }

    // Right: Issued By
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(18 + colWidth, y, colWidth, 34, 2, 2, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text('ISSUED BY', 22 + colWidth, y + 6);

    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(tenant.name, 22 + colWidth, y + 12);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 65, 85);
    doc.text(tenant.email, 22 + colWidth, y + 17);
    doc.text(`Officer: ${user?.name || 'Accounts Team'}`, 22 + colWidth, y + 22);

    // Line Items Table Header
    y += 42;
    doc.setFillColor(15, 23, 42);
    doc.rect(14, y, pageWidth - 28, 8, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);
    doc.text('ITEM / MILESTONE DESCRIPTION', 18, y + 5.5);
    doc.text('QTY', pageWidth - 80, y + 5.5, { align: 'center' });
    doc.text('RATE', pageWidth - 55, y + 5.5, { align: 'right' });
    doc.text('DISC', pageWidth - 35, y + 5.5, { align: 'center' });
    doc.text('TOTAL', pageWidth - 18, y + 5.5, { align: 'right' });

    // Rows
    y += 8;
    invoice.items.forEach((item, idx) => {
      const rowBg = idx % 2 === 0 ? 255 : 248;
      doc.setFillColor(rowBg, rowBg, rowBg);
      doc.rect(14, y, pageWidth - 28, 9, 'F');

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(15, 23, 42);

      // Truncate long descriptions
      const desc = item.description.length > 45 ? `${item.description.substring(0, 42)}...` : item.description;
      doc.text(desc, 18, y + 6);
      doc.text(String(item.quantity), pageWidth - 80, y + 6, { align: 'center' });
      doc.text(`${invoice.currencySymbol}${item.unitPrice.toLocaleString()}`, pageWidth - 55, y + 6, { align: 'right' });
      doc.text(item.discountPercent > 0 ? `${item.discountPercent}%` : '—', pageWidth - 35, y + 6, { align: 'center' });
      
      doc.setFont('helvetica', 'bold');
      doc.text(`${invoice.currencySymbol}${item.total.toLocaleString()}`, pageWidth - 18, y + 6, { align: 'right' });

      y += 9;
    });

    // Summary Section
    y += 8;
    const summaryY = y;

    // Bank Details on Left
    doc.setFillColor(241, 245, 249);
    doc.roundedRect(14, summaryY, colWidth, 38, 2, 2, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(15, 23, 42);
    doc.text('BANK WIRE SETTLEMENT DETAILS', 18, summaryY + 6);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(51, 65, 85);
    doc.text(`Account: ${tenant.bankDetails.accountName}`, 18, summaryY + 13);
    doc.text(`Bank: ${tenant.bankDetails.bankName}`, 18, summaryY + 18);
    doc.text(`Number: ${tenant.bankDetails.accountNumber}`, 18, summaryY + 23);
    doc.text(`IFSC / Swift: ${tenant.bankDetails.routingOrIfsc}`, 18, summaryY + 28);
    if (tenant.bankDetails.upiId) {
      doc.text(`UPI: ${tenant.bankDetails.upiId}`, 18, summaryY + 33);
    }

    // Calculations on Right
    const calcX = 18 + colWidth;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);

    doc.text('Subtotal:', calcX, summaryY + 6);
    doc.text(`${invoice.currencySymbol}${invoice.subtotal.toLocaleString()}`, pageWidth - 18, summaryY + 6, { align: 'right' });

    if (invoice.discountTotal > 0) {
      doc.text('Discount:', calcX, summaryY + 12);
      doc.text(`-${invoice.currencySymbol}${invoice.discountTotal.toLocaleString()}`, pageWidth - 18, summaryY + 12, { align: 'right' });
    }

    doc.text(`Tax (${tenant.defaultTaxRate}%):`, calcX, summaryY + 18);
    doc.text(`${invoice.currencySymbol}${invoice.taxTotal.toLocaleString()}`, pageWidth - 18, summaryY + 18, { align: 'right' });

    doc.setDrawColor(15, 23, 42);
    doc.line(calcX, summaryY + 22, pageWidth - 14, summaryY + 22);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text('Grand Total:', calcX, summaryY + 28);
    doc.text(`${invoice.currencySymbol}${invoice.grandTotal.toLocaleString()}`, pageWidth - 18, summaryY + 28, { align: 'right' });

    doc.setFontSize(9);
    doc.setTextColor(225, 29, 72);
    doc.text('Amount Due:', calcX, summaryY + 35);
    doc.text(`${invoice.currencySymbol}${invoice.amountDue.toLocaleString()}`, pageWidth - 18, summaryY + 35, { align: 'right' });

    // Footer
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `Generated by ${tenant.name} Multi-Tenant CRM • Official Accounting Record`,
      pageWidth / 2,
      285,
      { align: 'center' }
    );

    // Save as file
    doc.save(`Invoice-${invoice.invoiceNumber}.pdf`);
  } catch (err) {
    console.warn('PDF export fallback to HTML download:', err);
    downloadInvoiceLocalHtml(invoice, tenant, user);
  }
}

/**
 * Downloads a self-contained offline HTML quotation proposal
 */
export function downloadQuotationLocalHtml(
  quotation: Quotation,
  tenant: CompanyTenant,
  user?: User
) {
  const itemsHtml = quotation.items
    .map(
      (item) => `
    <tr>
      <td style="padding: 12px; border-bottom: 1px solid #e2e8f0; font-weight: 500; color: #0f172a;">${item.description}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e2e8f0; text-align: center; color: #475569;">${item.quantity}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e2e8f0; text-align: right; color: #334155;">${quotation.currencySymbol}${item.unitPrice.toLocaleString()}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e2e8f0; text-align: center; color: #475569;">${item.discountPercent > 0 ? `${item.discountPercent}%` : '—'}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e2e8f0; text-align: right; font-weight: bold; color: #0f172a;">${quotation.currencySymbol}${item.total.toLocaleString()}</td>
    </tr>
  `
    )
    .join('');

  const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Quotation #${quotation.quotationNumber} - ${quotation.clientCompany}</title>
  <style>
    @media print {
      body { margin: 0; padding: 20px; font-size: 12pt; }
      .no-print { display: none !important; }
    }
    * { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      margin: 0;
      padding: 40px 20px;
      background-color: #f8fafc;
      color: #0f172a;
    }
    .card {
      max-width: 800px;
      margin: 0 auto;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 16px;
      padding: 48px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.05);
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 2px solid #0f172a;
      padding-bottom: 24px;
    }
    .logo-badge {
      width: 54px;
      height: 54px;
      background: ${tenant.themeColor || '#2563eb'};
      color: #ffffff;
      font-weight: 900;
      font-size: 20px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13px;
      margin: 24px 0;
    }
    thead th {
      background: #0f172a;
      color: #ffffff;
      padding: 10px 12px;
      text-align: left;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
    }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <div style="display: flex; gap: 16px; align-items: center;">
        <div class="logo-badge">${tenant.logoInitials}</div>
        <div>
          <h1 style="font-size: 20px; font-weight: 800; margin: 0;">${tenant.name}</h1>
          <div style="font-size: 12px; color: #64748b;">${tenant.address}, ${tenant.city}, ${tenant.country}</div>
          <div style="font-size: 12px; color: #64748b;">Tax Registration: ${tenant.taxRegistrationNumber}</div>
        </div>
      </div>
      <div style="text-align: right;">
        <div style="font-size: 22px; font-weight: 900; color: #0f172a;">COMMERCIAL PROPOSAL</div>
        <div style="font-size: 14px; font-weight: 700; color: #2563eb;">#${quotation.quotationNumber}</div>
        <div style="font-size: 12px; color: #64748b; margin-top: 4px;">Valid Until: <strong>${formatDate(quotation.validUntilDate)}</strong></div>
      </div>
    </div>

    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin: 28px 0; font-size: 13px;">
      <div style="background: #f8fafc; padding: 16px; border-radius: 12px; border: 1px solid #e2e8f0;">
        <div style="font-size: 10px; font-weight: 700; color: #94a3b8; text-transform: uppercase;">Proposal Prepared For:</div>
        <div style="font-weight: 700; font-size: 14px; color: #0f172a; margin-top: 4px;">${quotation.clientName}</div>
        <div style="color: #334155; font-weight: 600;">${quotation.clientCompany}</div>
        <div style="color: #64748b;">Phone: ${quotation.clientPhone}</div>
      </div>
      <div style="background: #f8fafc; padding: 16px; border-radius: 12px; border: 1px solid #e2e8f0;">
        <div style="font-size: 10px; font-weight: 700; color: #94a3b8; text-transform: uppercase;">Account Executive:</div>
        <div style="font-weight: 700; font-size: 14px; color: #0f172a; margin-top: 4px;">${user?.name || 'Commercial Team'}</div>
        <div style="color: #64748b;">${tenant.email}</div>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th>Deliverable / Scope Item</th>
          <th style="text-align: center;">Qty</th>
          <th style="text-align: right;">Unit Price</th>
          <th style="text-align: center;">Disc %</th>
          <th style="text-align: right;">Total</th>
        </tr>
      </thead>
      <tbody>
        ${itemsHtml}
      </tbody>
    </table>

    <div style="display: flex; justify-content: flex-end; margin-top: 20px;">
      <div style="width: 280px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; font-size: 13px;">
        <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
          <span>Subtotal:</span>
          <span>${quotation.currencySymbol}${quotation.subtotal.toLocaleString()}</span>
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
          <span>Tax (${tenant.defaultTaxRate}%):</span>
          <span>${quotation.currencySymbol}${quotation.taxTotal.toLocaleString()}</span>
        </div>
        <div style="display: flex; justify-content: space-between; font-size: 16px; font-weight: 800; border-top: 2px solid #0f172a; padding-top: 8px; margin-top: 8px;">
          <span>Grand Total:</span>
          <span>${quotation.currencySymbol}${quotation.grandTotal.toLocaleString()}</span>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;

  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Quotation-${quotation.quotationNumber}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
