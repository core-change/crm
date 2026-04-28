import { Customer, Invoice } from "@/types";
import { formatCurrency, formatDate } from "@/lib/utils";

function escapePdfText(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function pdfText(x: number, y: number, text: string, font = "F1", size = 12) {
  return `BT /${font} ${size} Tf 1 0 0 1 ${x} ${y} Tm (${escapePdfText(text)}) Tj ET`;
}

function pdfLine(x1: number, y1: number, x2: number, y2: number) {
  return `${x1} ${y1} m ${x2} ${y2} l S`;
}

function pdfRect(x: number, y: number, width: number, height: number) {
  return `${x} ${y} ${width} ${height} re S`;
}

function buildPdfContent(invoice: Invoice, customer?: Customer) {
  const subtotal = invoice.amount;
  const vatAmount = (invoice.amount * invoice.vatRate) / 100;
  const grandTotal = subtotal + vatAmount;
  const left = 48;
  const right = 547;
  const commands: string[] = [
    "0.09 0.12 0.2 RG",
    "0.09 0.12 0.2 rg",
    pdfText(left, 800, "CoreChange CRM", "F2", 14),
    pdfText(left, 772, "Invoice", "F2", 28),
    pdfText(left, 748, invoice.id, "F2", 18),
    pdfText(400, 800, `Status: ${invoice.status}`, "F2", 11),
    pdfText(400, 782, `Company: ${invoice.company}`, "F2", 11),
    pdfText(400, 764, `Due Date: ${formatDate(invoice.dueDate)}`, "F2", 11),
    pdfLine(left, 736, right, 736),
    pdfText(left, 710, "Bill To", "F2", 13),
    pdfText(left, 690, customer?.name ?? "Unknown Customer", "F2", 12),
    pdfText(left, 672, customer?.contact ?? "Unknown Contact"),
    pdfText(left, 654, customer?.email ?? "Unknown Email"),
    pdfText(left, 636, customer?.phone ?? "Unknown Phone"),
    pdfText(320, 710, "Invoice Details", "F2", 13),
    pdfText(320, 690, `Invoice Date: ${formatDate(invoice.invoiceDate)}`),
    pdfText(320, 672, `Due Date: ${formatDate(invoice.dueDate)}`),
    pdfText(320, 654, `VAT Rate: ${invoice.vatRate}%`),
    pdfText(320, 636, `Customer Company: ${invoice.company}`),
    pdfRect(left, 520, right - left, 88),
    pdfLine(260, 520, 260, 608),
    pdfLine(320, 520, 320, 608),
    pdfLine(420, 520, 420, 608),
    pdfLine(left, 584, right, 584),
    pdfText(58, 592, "Item", "F2", 11),
    pdfText(278, 592, "Qty", "F2", 11),
    pdfText(338, 592, "Price", "F2", 11),
    pdfText(438, 592, "Total", "F2", 11)
  ];

  let y = 560;
  invoice.items.forEach((item, index) => {
    if (index > 0) {
      commands.push(pdfLine(left, y + 16, right, y + 16));
    }

    commands.push(pdfText(58, y, item.label));
    commands.push(pdfText(284, y, String(item.quantity)));
    commands.push(pdfText(338, y, formatCurrency(item.price)));
    commands.push(pdfText(438, y, formatCurrency(item.total)));
    y -= 22;
  });

  commands.push(
    pdfLine(left, 474, right, 474),
    pdfText(320, 442, "Subtotal", "F2", 11),
    pdfText(448, 442, formatCurrency(subtotal), "F2", 11),
    pdfText(320, 420, "VAT Amount", "F2", 11),
    pdfText(448, 420, formatCurrency(vatAmount), "F2", 11),
    pdfLine(320, 408, right, 408),
    pdfText(320, 384, "Grand Total", "F2", 14),
    pdfText(430, 384, formatCurrency(grandTotal), "F2", 16),
    pdfLine(left, 350, right, 350),
    pdfText(left, 326, "Included Services", "F2", 13)
  );

  let notesY = 304;
  invoice.items.forEach((item) => {
    commands.push(pdfText(left, notesY, `- ${item.label} x${item.quantity} - ${formatCurrency(item.total)}`));
    notesY -= 18;
  });

  commands.push(
    pdfText(left, 238, "Thank you for your business.", "F2", 12),
    pdfText(left, 220, "This document is generated from the CRM static invoice data."),
    pdfText(left, 202, "Open and Download now use the same generated invoice document.")
  );

  return commands.join("\n");
}

function getByteLength(value: string) {
  return new TextEncoder().encode(value).length;
}

export function createInvoicePdfBytes(invoice: Invoice, customer?: Customer) {
  const content = buildPdfContent(invoice, customer);
  const contentLength = getByteLength(content);

  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>",
    `<< /Length ${contentLength} >>\nstream\n${content}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>"
  ];

  let pdf = "%PDF-1.4\n";
  const offsets = [0];

  objects.forEach((object, index) => {
    offsets.push(getByteLength(pdf));
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });

  const xrefOffset = getByteLength(pdf);
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let index = 1; index < offsets.length; index += 1) {
    pdf += `${String(offsets[index]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return new TextEncoder().encode(pdf);
}

export function createInvoicePdfBlob(invoice: Invoice, customer?: Customer) {
  return new Blob([createInvoicePdfBytes(invoice, customer)], { type: "application/pdf" });
}
