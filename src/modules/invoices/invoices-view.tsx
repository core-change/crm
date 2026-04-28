"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Download, Eye, FilePlus2, Plus, Trash2, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { DataTable, DataTableFooter, TableCell, TableRow, type DataTableColumn, type PageSizeOption } from "@/components/ui/table";
import { crmService } from "@/services/crm-service";
import { customersService } from "@/services/customers-service";
import { invoicesService } from "@/services/invoices-service";
import { useAppStore } from "@/store/app-store";
import { Customer, Invoice, InvoiceItem, InvoiceStatus } from "@/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { createInvoicePdfBlob } from "@/lib/invoice-pdf";

type CreateInvoiceForm = {
  customerId: string;
  invoiceDate: string;
  dueDate: string;
  vatRate: "6" | "12" | "25";
  status: InvoiceStatus;
  items: InvoiceItem[];
};
type InvoiceSortKey = "id" | "company" | "amount" | "vatRate" | "status" | "dueDate";

const initialForm: CreateInvoiceForm = {
  customerId: "",
  invoiceDate: "2026-04-13",
  dueDate: "2026-04-27",
  vatRate: "25",
  status: "Pending",
  items: [
    { label: "POS Subscription", quantity: 1, price: 0, total: 0 }
  ]
};

function getInvoiceAmount(items: InvoiceItem[]) {
  return items.reduce((sum, item) => sum + item.total, 0);
}

function getInvoiceKey(invoice: Invoice) {
  return invoice.recordId ?? invoice.id;
}

export function InvoicesView() {
  const company = useAppStore((state) => state.selectedCompany);
  const workspaceSettings = useAppStore((state) => state.workspaceSettings);
  const invoices = useAppStore((state) => crmService.getInvoices(state.selectedCompany));
  const createInvoice = useAppStore((state) => state.createInvoice);
  const deleteInvoiceFromStore = useAppStore((state) => state.deleteInvoice);
  const setCustomers = useAppStore((state) => state.setCustomers);
  const setInvoices = useAppStore((state) => state.setInvoices);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(null);
  const [createDrawerOpen, setCreateDrawerOpen] = useState(false);
  const [form, setForm] = useState<CreateInvoiceForm>(initialForm);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [pdfPreviewUrl, setPdfPreviewUrl] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSizeOption>(25);
  const [sortKey, setSortKey] = useState<InvoiceSortKey>("dueDate");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [pageError, setPageError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteModalInvoice, setDeleteModalInvoice] = useState<Invoice | null>(null);
  const previewUrlRef = useRef<string | null>(null);
  const customers = useMemo(() => crmService.getCustomers(company), [company]);
  const data = useMemo(() => invoices, [invoices]);

  const selectedInvoice = useMemo(
    () => data.find((invoice) => getInvoiceKey(invoice) === selectedInvoiceId) ?? null,
    [data, selectedInvoiceId]
  );
  const selectedCustomer = useMemo(
    () => (selectedInvoice ? crmService.getCustomerById(selectedInvoice.customerId) ?? customers.find((item) => item.id === selectedInvoice.customerId) ?? null : null),
    [customers, selectedInvoice]
  );
  const sortedData = useMemo(() => {
    const direction = sortDirection === "asc" ? 1 : -1;

    return [...data].sort((left, right) => {
      const leftValue = left[sortKey];
      const rightValue = right[sortKey];

      if (typeof leftValue === "number" && typeof rightValue === "number") {
        return (leftValue - rightValue) * direction;
      }

      return String(leftValue).localeCompare(String(rightValue), undefined, { sensitivity: "base" }) * direction;
    });
  }, [data, sortDirection, sortKey]);
  const effectivePageSize = pageSize === "All" ? Math.max(sortedData.length, 1) : pageSize;
  const paginatedData = sortedData.slice((page - 1) * effectivePageSize, page * effectivePageSize);
  const totalPages = Math.max(1, Math.ceil(sortedData.length / effectivePageSize));
  const columns: DataTableColumn[] = [
    { key: "invoice", label: "Invoice", sortable: true, sortDirection: sortKey === "id" ? sortDirection : null, onSort: () => handleSort("id") },
    { key: "company", label: "Company", sortable: true, sortDirection: sortKey === "company" ? sortDirection : null, onSort: () => handleSort("company") },
    { key: "amount", label: "Amount", sortable: true, sortDirection: sortKey === "amount" ? sortDirection : null, onSort: () => handleSort("amount") },
    { key: "vat", label: "VAT", sortable: true, sortDirection: sortKey === "vatRate" ? sortDirection : null, onSort: () => handleSort("vatRate") },
    { key: "status", label: "Status", sortable: true, sortDirection: sortKey === "status" ? sortDirection : null, onSort: () => handleSort("status") },
    { key: "dueDate", label: "Due Date", sortable: true, sortDirection: sortKey === "dueDate" ? sortDirection : null, onSort: () => handleSort("dueDate") },
    { key: "actions", label: "Actions" }
  ];

  useEffect(() => {
    void loadInvoiceWorkspace();
  }, []);

  useEffect(() => {
    if (!selectedInvoice && !createDrawerOpen) {
      return;
    }

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setSelectedInvoiceId(null);
        setCreateDrawerOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [createDrawerOpen, selectedInvoice]);

  useEffect(() => {
    setPage((current) => Math.min(current, totalPages));
  }, [totalPages]);

  useEffect(() => {
    if (!selectedInvoice || !selectedCustomer) {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = null;
      }
      setPdfPreviewUrl(null);
      return;
    }

    let cancelled = false;
    const invoice = selectedInvoice;
    const customer = selectedCustomer;

    function loadPreview() {
      const objectUrl = buildPdfObjectUrl(invoice, customer);
      if (cancelled) {
        URL.revokeObjectURL(objectUrl);
        return;
      }

      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }

      previewUrlRef.current = objectUrl;
      setPdfPreviewUrl(objectUrl);
    }

    loadPreview();

    return () => {
      cancelled = true;
    };
  }, [selectedCustomer, selectedInvoice]);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  function closeDrawer() {
    setSelectedInvoiceId(null);
    setCreateDrawerOpen(false);
    setForm(initialForm);
    setFormErrors({});
  }

  async function loadInvoiceWorkspace() {
    setIsLoading(true);
    setPageError(null);

    try {
      const [customerResponse, invoiceResponse] = await Promise.all([
        customersService.getCustomers(),
        invoicesService.getInvoices()
      ]);

      setCustomers(customerResponse);
      setInvoices(invoiceResponse);
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "Unable to load invoices.");
    } finally {
      setIsLoading(false);
    }
  }

  function openInvoice(invoiceId: string) {
    setCreateDrawerOpen(false);
    setSelectedInvoiceId(invoiceId);
  }

  function buildPdfObjectUrl(invoice: Invoice, customer?: Customer | null) {
    return URL.createObjectURL(createInvoicePdfBlob(invoice, customer ?? undefined));
  }

  function handleSort(nextKey: InvoiceSortKey) {
    setPage(1);
    if (sortKey === nextKey) {
      setSortDirection((current) => (current === "asc" ? "desc" : "asc"));
      return;
    }

    setSortKey(nextKey);
    setSortDirection("asc");
  }

  function handlePageSizeChange(value: string) {
    setPageSize(value === "All" ? "All" : Number(value) as Exclude<PageSizeOption, "All">);
    setPage(1);
  }

  function downloadInvoice(invoice: Invoice, customer?: Customer | null) {
    const objectUrl = buildPdfObjectUrl(invoice, customer);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = `${invoice.id}.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  }

  function openPdf(invoice: Invoice, customer?: Customer | null) {
    const objectUrl = buildPdfObjectUrl(invoice, customer);
    window.open(objectUrl, "_blank", "noopener,noreferrer");
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);
  }

  function updateItem(index: number, key: keyof InvoiceItem, value: string | number) {
    const nextItems = form.items.map((item, itemIndex) => {
      if (itemIndex !== index) {
        return item;
      }

      const nextItem = {
        ...item,
        [key]: typeof value === "number" ? value : value
      } as InvoiceItem;

      const quantity = Number(nextItem.quantity) || 0;
      const price = Number(nextItem.price) || 0;
      return {
        ...nextItem,
        quantity,
        price,
        total: quantity * price
      };
    });

    setForm((current) => ({ ...current, items: nextItems }));
  }

  function addItem() {
    setForm((current) => ({
      ...current,
      items: [...current.items, { label: "", quantity: 1, price: 0, total: 0 }]
    }));
  }

  function removeItem(index: number) {
    setForm((current) => ({
      ...current,
      items: current.items.filter((_, itemIndex) => itemIndex !== index)
    }));
  }

  function validateForm(nextForm: CreateInvoiceForm) {
    const errors: Record<string, string> = {};

    if (!nextForm.customerId) {
      errors.customerId = "Customer is required.";
    }
    if (!nextForm.invoiceDate) {
      errors.invoiceDate = "Invoice date is required.";
    }
    if (!nextForm.dueDate) {
      errors.dueDate = "Due date is required.";
    }
    if (!nextForm.items.length) {
      errors.items = "Add at least one line item.";
    }

    nextForm.items.forEach((item, index) => {
      if (!item.label.trim()) {
        errors[`item-label-${index}`] = "Item name is required.";
      }
      if (item.quantity <= 0) {
        errors[`item-quantity-${index}`] = "Qty must be greater than 0.";
      }
      if (item.price <= 0) {
        errors[`item-price-${index}`] = "Price must be greater than 0.";
      }
    });

    return errors;
  }

  async function handleCreateInvoice() {
    const errors = validateForm(form);
    setFormErrors(errors);

    if (Object.keys(errors).length > 0) {
      return;
    }

    const customer = customers.find((item) => item.id === form.customerId);
    if (!customer) {
      setFormErrors({ customerId: "Customer is required." });
      return;
    }

    setIsSaving(true);

    try {
      const nextInvoice = await invoicesService.createInvoice({
        customerId: customer.id,
        invoiceDate: form.invoiceDate,
        dueDate: form.dueDate,
        vatRate: Number(form.vatRate) as 6 | 12 | 25,
        status: form.status,
        items: form.items.map((item) => ({
          ...item,
          label: item.label.trim(),
          quantity: Number(item.quantity) || 0,
          price: Number(item.price) || 0,
          total: (Number(item.quantity) || 0) * (Number(item.price) || 0)
        }))
      });

      createInvoice(nextInvoice);
      setCreateDrawerOpen(false);
      setForm(initialForm);
      setFormErrors({});
      setSelectedInvoiceId(getInvoiceKey(nextInvoice));
    } catch (error) {
      setFormErrors({
        submit: error instanceof Error ? error.message : "Unable to create invoice."
      });
    } finally {
      setIsSaving(false);
    }
  }

  async function confirmDeleteInvoice() {
    if (!deleteModalInvoice) {
      return;
    }

    const invoiceId = getInvoiceKey(deleteModalInvoice);
    setIsDeleting(true);

    try {
      await invoicesService.deleteInvoice(invoiceId);
      deleteInvoiceFromStore(invoiceId);

      if (selectedInvoiceId === invoiceId) {
        closeDrawer();
      }

      setDeleteModalInvoice(null);
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "Unable to delete invoice.");
    } finally {
      setIsDeleting(false);
    }
  }

  const drawerOpen = Boolean(selectedInvoice) || createDrawerOpen;
  const subtotal = selectedInvoice?.amount ?? 0;
  const vatAmount = selectedInvoice ? (selectedInvoice.amount * selectedInvoice.vatRate) / 100 : 0;
  const grandTotal = subtotal + vatAmount;
  const isCreateDisabled = Object.keys(validateForm(form)).length > 0;
  return (
    <>
      <div className="space-y-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">Invoices</h1>
          <Button onClick={() => setCreateDrawerOpen(true)}>
            <FilePlus2 className="mr-2 h-4 w-4" />
            Create Invoice
          </Button>
        </div>

        {pageError ? (
          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            {pageError}
          </div>
        ) : null}

        <DataTable columns={columns}>
          {isLoading ? (
            <TableRow>
              <td className="border-b border-border px-4 py-10 text-center text-sm text-muted-foreground" colSpan={7}>
                Loading invoices...
              </td>
            </TableRow>
          ) : null}
          {!isLoading && paginatedData.length === 0 ? (
            <TableRow>
              <td className="border-b border-border px-4 py-10 text-center text-sm text-muted-foreground" colSpan={7}>
                No invoices found.
              </td>
            </TableRow>
          ) : null}
          {!isLoading && paginatedData.map((invoice) => (
            <TableRow key={getInvoiceKey(invoice)} className="group">
              <TableCell>
                <button
                  type="button"
                  onClick={() => openInvoice(getInvoiceKey(invoice))}
                  className="font-medium text-foreground transition-all hover:text-slate-300"
                >
                  {invoice.id}
                </button>
              </TableCell>
              <TableCell><Badge>{invoice.company}</Badge></TableCell>
              <TableCell>{formatCurrency(invoice.amount, workspaceSettings)}</TableCell>
              <TableCell>{invoice.vatRate}%</TableCell>
              <TableCell><Badge>{invoice.status}</Badge></TableCell>
              <TableCell>{formatDate(invoice.dueDate, workspaceSettings)}</TableCell>
              <TableCell>
                <div className="flex items-center gap-1 opacity-100 transition-all md:opacity-70 md:group-hover:opacity-100">
                  <button
                    type="button"
                    onClick={() => openInvoice(getInvoiceKey(invoice))}
                    className="rounded-lg border border-border bg-card p-2 text-muted-foreground transition-all hover:bg-muted hover:text-foreground"
                    aria-label={`View ${invoice.id}`}
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadInvoice(invoice, crmService.getCustomerById(invoice.customerId) ?? customers.find((item) => item.id === invoice.customerId))}
                    className="rounded-lg border border-border bg-card p-2 text-muted-foreground transition-all hover:bg-muted hover:text-foreground"
                    aria-label={`Download ${invoice.id}`}
                  >
                    <Download className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteModalInvoice(invoice)}
                    className="rounded-lg border border-border bg-card p-2 text-muted-foreground transition-all hover:bg-rose-500/10 hover:text-rose-300"
                    aria-label={`Delete ${invoice.id}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </DataTable>
        <DataTableFooter
          totalItems={sortedData.length}
          page={page}
          totalPages={totalPages}
          pageSize={pageSize}
          onPageSizeChange={handlePageSizeChange}
          onPrevious={() => setPage((value) => value - 1)}
          onNext={() => setPage((value) => value + 1)}
        />
      </div>

      <div
        className={`fixed inset-0 z-50 transition-all duration-300 ${drawerOpen ? "pointer-events-auto bg-slate-950/55 backdrop-blur-sm" : "pointer-events-none bg-transparent"}`}
        onClick={closeDrawer}
      >
        <aside
          className={`absolute inset-y-0 right-0 flex h-full w-full max-w-[560px] flex-col border-l border-border bg-background shadow-2xl transition-transform duration-300 ${drawerOpen ? "translate-x-0" : "translate-x-full"}`}
          onClick={(event) => event.stopPropagation()}
        >
          <div className="flex items-start justify-between border-b border-border px-4 py-5 sm:px-6">
            <div>
              <h2 className="text-lg font-semibold text-foreground">
                {selectedInvoice ? "Invoice Preview" : "Create Invoice"}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {selectedInvoice ? "Review invoice details, totals, and PDF preview." : "Invoice creation UI placeholder for the next step."}
              </p>
            </div>
            <button
              type="button"
              onClick={closeDrawer}
              className="rounded-lg p-2 text-muted-foreground transition-all hover:bg-muted hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {selectedInvoice && selectedCustomer ? (
            <>
              <div className="flex-1 space-y-6 overflow-y-auto px-4 py-5 sm:px-6">
                <section className="rounded-2xl border border-border bg-card/80 p-5 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-wide text-muted-foreground">Invoice</p>
                      <h3 className="mt-1 text-2xl font-semibold text-foreground">{selectedInvoice.id}</h3>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge>{selectedInvoice.status}</Badge>
                      <Badge>{selectedInvoice.company}</Badge>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between rounded-xl border border-border bg-muted px-4 py-3">
                    <span className="text-sm text-muted-foreground">Due Date</span>
                    <span className="text-sm font-medium text-foreground">{formatDate(selectedInvoice.dueDate, workspaceSettings)}</span>
                  </div>
                </section>

                <section className="grid gap-4 lg:grid-cols-2">
                  <div className="rounded-2xl border border-border bg-card/80 p-5">
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">Customer Info</p>
                    <div className="mt-4 space-y-3">
                      <div>
                        <p className="text-sm font-medium text-foreground">{selectedCustomer.name}</p>
                        <p className="text-sm text-muted-foreground">{selectedCustomer.contact}</p>
                      </div>
                      <div className="text-sm text-muted-foreground">{selectedCustomer.email}</div>
                      <div className="text-sm text-muted-foreground">{selectedCustomer.phone}</div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-border bg-card/80 p-5">
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">Invoice Info</p>
                    <div className="mt-4 space-y-3 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Invoice Date</span>
                        <span className="font-medium text-foreground">{formatDate(selectedInvoice.invoiceDate, workspaceSettings)}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Due Date</span>
                        <span className="font-medium text-foreground">{formatDate(selectedInvoice.dueDate, workspaceSettings)}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">VAT</span>
                        <span className="font-medium text-foreground">{selectedInvoice.vatRate}%</span>
                      </div>
                    </div>
                  </div>
                </section>

                <section className="overflow-hidden rounded-2xl border border-border bg-card/80">
                  <div className="border-b border-border px-5 py-4">
                    <p className="text-sm font-medium text-foreground">Line Items</p>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[420px] text-left">
                      <thead className="bg-muted">
                        <tr>
                          {["Item", "Qty", "Price", "Total"].map((label) => (
                            <th key={label} className="px-5 py-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                              {label}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {selectedInvoice.items.map((item) => (
                          <tr key={item.label} className="border-t border-border">
                            <td className="px-5 py-3 text-sm font-medium text-foreground">{item.label}</td>
                            <td className="px-5 py-3 text-sm text-foreground">{item.quantity}</td>
                            <td className="px-5 py-3 text-sm text-foreground">{formatCurrency(item.price, workspaceSettings)}</td>
                            <td className="px-5 py-3 text-sm text-foreground">{formatCurrency(item.total, workspaceSettings)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>

                <section className="rounded-2xl border border-border bg-card/80 p-5">
                  <p className="text-sm font-medium text-foreground">Totals</p>
                  <div className="mt-4 space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span className="text-foreground">{formatCurrency(subtotal, workspaceSettings)}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">VAT Amount</span>
                      <span className="text-foreground">{formatCurrency(vatAmount, workspaceSettings)}</span>
                    </div>
                    <div className="flex items-center justify-between border-t border-border pt-3">
                      <span className="text-sm font-medium text-foreground">Grand Total</span>
                      <span className="text-xl font-semibold text-foreground">{formatCurrency(grandTotal, workspaceSettings)}</span>
                    </div>
                  </div>
                </section>

                <section className="rounded-2xl border border-border bg-card/80 p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-foreground">Invoice PDF Preview</p>
                      <p className="mt-1 text-sm text-muted-foreground">Live preview generated from this invoice&apos;s static CRM data.</p>
                    </div>
                    <Button variant="secondary" onClick={() => openPdf(selectedInvoice, selectedCustomer)}>
                      Open PDF
                    </Button>
                  </div>
                  <div className="mt-4 overflow-hidden rounded-2xl border border-border bg-muted">
                    {pdfPreviewUrl ? (
                      <iframe
                        src={`${pdfPreviewUrl}#toolbar=0&navpanes=0&scrollbar=0`}
                        title={`${selectedInvoice.id} PDF preview`}
                        className="h-[320px] w-full bg-white"
                      />
                    ) : (
                      <div className="flex h-[320px] items-center justify-center text-sm text-muted-foreground">Generating invoice preview...</div>
                    )}
                  </div>
                </section>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-border bg-background px-4 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-6">
                <Button variant="ghost" onClick={closeDrawer}>
                  Close
                </Button>
                <Button variant="secondary" onClick={() => openPdf(selectedInvoice, selectedCustomer)}>
                  Open PDF
                </Button>
                <Button onClick={() => downloadInvoice(selectedInvoice, selectedCustomer)}>
                  <Download className="mr-2 h-4 w-4" />
                  Download PDF
                </Button>
              </div>
            </>
          ) : (
            <div className="flex flex-1 flex-col overflow-y-auto px-4 py-5 sm:px-6">
              <div className="space-y-5">
                {formErrors.submit ? (
                  <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
                    {formErrors.submit}
                  </div>
                ) : null}
                <section className="grid gap-4 lg:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Customer</label>
                    <Select
                      value={form.customerId}
                      onChange={(event) => setForm((current) => ({ ...current, customerId: event.target.value }))}
                    >
                      <option value="">Select customer</option>
                      {customers.map((customer) => (
                        <option key={customer.id} value={customer.id}>
                          {customer.name}
                        </option>
                      ))}
                    </Select>
                    {formErrors.customerId ? <p className="text-xs text-rose-500">{formErrors.customerId}</p> : null}
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Status</label>
                    <Select
                      value={form.status}
                      onChange={(event) => setForm((current) => ({ ...current, status: event.target.value as InvoiceStatus }))}
                    >
                      <option value="Draft">Draft</option>
                      <option value="Pending">Pending</option>
                      <option value="Paid">Paid</option>
                      <option value="Overdue">Overdue</option>
                    </Select>
                  </div>
                </section>

                <section className="grid gap-4 lg:grid-cols-3">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Invoice Date</label>
                    <Input
                      type="date"
                      value={form.invoiceDate}
                      onChange={(event) => setForm((current) => ({ ...current, invoiceDate: event.target.value }))}
                    />
                    {formErrors.invoiceDate ? <p className="text-xs text-rose-500">{formErrors.invoiceDate}</p> : null}
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Due Date</label>
                    <Input
                      type="date"
                      value={form.dueDate}
                      onChange={(event) => setForm((current) => ({ ...current, dueDate: event.target.value }))}
                    />
                    {formErrors.dueDate ? <p className="text-xs text-rose-500">{formErrors.dueDate}</p> : null}
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">VAT</label>
                    <Select
                      value={form.vatRate}
                      onChange={(event) => setForm((current) => ({ ...current, vatRate: event.target.value as "6" | "12" | "25" }))}
                    >
                      <option value="6">6%</option>
                      <option value="12">12%</option>
                      <option value="25">25%</option>
                    </Select>
                  </div>
                </section>

                <section className="rounded-2xl border border-border bg-card/70 p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-foreground">Line Items</p>
                      <p className="mt-1 text-sm text-muted-foreground">Add the services included on this invoice.</p>
                    </div>
                    <Button variant="secondary" onClick={addItem}>
                      <Plus className="mr-2 h-4 w-4" />
                      Add Item
                    </Button>
                  </div>

                  <div className="mt-4 space-y-4">
                    {form.items.map((item, index) => (
                      <div key={index} className="rounded-2xl border border-border bg-muted p-4">
                        <div className="grid gap-3 lg:grid-cols-[1.7fr_0.7fr_0.9fr_auto]">
                          <div className="space-y-2">
                            <label className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Item</label>
                            <Input
                              value={item.label}
                              onChange={(event) => updateItem(index, "label", event.target.value)}
                              placeholder="Service name"
                            />
                            {formErrors[`item-label-${index}`] ? <p className="text-xs text-rose-500">{formErrors[`item-label-${index}`]}</p> : null}
                          </div>
                          <div className="space-y-2">
                            <label className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Qty</label>
                            <Input
                              type="number"
                              min="1"
                              value={item.quantity}
                              onChange={(event) => updateItem(index, "quantity", Number(event.target.value))}
                            />
                            {formErrors[`item-quantity-${index}`] ? <p className="text-xs text-rose-500">{formErrors[`item-quantity-${index}`]}</p> : null}
                          </div>
                          <div className="space-y-2">
                            <label className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Price</label>
                            <Input
                              type="number"
                              min="0"
                              value={item.price}
                              onChange={(event) => updateItem(index, "price", Number(event.target.value))}
                            />
                            {formErrors[`item-price-${index}`] ? <p className="text-xs text-rose-500">{formErrors[`item-price-${index}`]}</p> : null}
                          </div>
                          <div className="flex items-end">
                            <button
                              type="button"
                              onClick={() => removeItem(index)}
                              disabled={form.items.length === 1}
                              className="rounded-lg border border-border bg-card p-2 text-muted-foreground transition-all hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                        <div className="mt-3 flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Line Total</span>
                          <span className="font-medium text-foreground">{formatCurrency(item.total, workspaceSettings)}</span>
                        </div>
                      </div>
                    ))}
                    {formErrors.items ? <p className="text-xs text-rose-500">{formErrors.items}</p> : null}
                  </div>
                </section>

                <section className="rounded-2xl border border-border bg-card/70 p-5">
                  <p className="text-sm font-medium text-foreground">Invoice Summary</p>
                  <div className="mt-4 space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span className="text-foreground">{formatCurrency(getInvoiceAmount(form.items), workspaceSettings)}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">VAT Amount</span>
                      <span className="text-foreground">
                        {formatCurrency((getInvoiceAmount(form.items) * Number(form.vatRate)) / 100, workspaceSettings)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between border-t border-border pt-3">
                      <span className="text-sm font-medium text-foreground">Grand Total</span>
                      <span className="text-xl font-semibold text-foreground">
                        {formatCurrency(
                          getInvoiceAmount(form.items) + (getInvoiceAmount(form.items) * Number(form.vatRate)) / 100,
                          workspaceSettings
                        )}
                      </span>
                    </div>
                  </div>
                </section>
              </div>

              <div className="sticky bottom-0 mt-6 flex flex-col-reverse gap-3 border-t border-border bg-background px-1 py-4 sm:flex-row sm:items-center sm:justify-end">
                <Button variant="ghost" onClick={closeDrawer}>
                  Cancel
                </Button>
                <Button disabled={isCreateDisabled || isSaving} onClick={() => void handleCreateInvoice()}>
                  {isSaving ? "Saving..." : "Create Invoice"}
                </Button>
              </div>
            </div>
          )}
        </aside>
      </div>

      <ConfirmationDialog
        open={Boolean(deleteModalInvoice)}
        onCancel={() => setDeleteModalInvoice(null)}
        onConfirm={() => void confirmDeleteInvoice()}
        title="Delete Invoice?"
        confirmLabel={isDeleting ? "Deleting..." : "Delete Invoice"}
        confirmDisabled={isDeleting}
        cancelDisabled={isDeleting}
        description={(
          <p>
            Are you sure you want to delete <span className="font-semibold text-foreground">{deleteModalInvoice?.id ?? "this invoice"}</span>?
          </p>
        )}
      />
    </>
  );
}
