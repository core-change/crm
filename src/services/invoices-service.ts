import { authorizedFetch } from "@/services/http";
import type { Invoice, InvoiceItem, InvoiceStatus } from "@/types";

type InvoicePayload = {
  customerId: string;
  invoiceDate: string;
  dueDate: string;
  vatRate: 6 | 12 | 25;
  status: InvoiceStatus;
  items: InvoiceItem[];
  createdBy?: string;
};

export const invoicesService = {
  getInvoices: () => authorizedFetch<Invoice[]>("/invoices"),
  getInvoiceById: (invoiceId: string) => authorizedFetch<Invoice>(`/invoices/${invoiceId}`),
  createInvoice: (payload: InvoicePayload) =>
    authorizedFetch<Invoice>("/invoices", {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  deleteInvoice: (invoiceId: string) =>
    authorizedFetch<{ invoiceId: string }>(`/invoices/${invoiceId}`, {
      method: "DELETE"
    })
};
