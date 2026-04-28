"use client";

import { ChangeEvent, DragEvent, useEffect, useMemo, useState } from "react";
import { Plus, Search, Trash2, Upload, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { DataTable, DataTableFooter, TableCell, TableRow, type DataTableColumn, type PageSizeOption } from "@/components/ui/table";
import { customersService } from "@/services/customers-service";
import { crmService } from "@/services/crm-service";
import { userManagementService } from "@/services/user-management-service";
import { workItemsService } from "@/services/work-items-service";
import { useAppStore } from "@/store/app-store";
import { Customer, Priority, Ticket, TicketStatus } from "@/types";
import { cn, formatDate } from "@/lib/utils";

const issueTypes = ["Bug Report", "Billing", "Feature Request", "Account Access", "Integration", "General Support"];
const priorities: Priority[] = ["Low", "Medium", "High", "Critical"];
const statuses: TicketStatus[] = ["Open", "In Progress", "Waiting", "Resolved"];

type TicketFormState = {
  title: string;
  company: string;
  customerId: string;
  customerSearch: string;
  issueType: string;
  priority: Priority;
  status: TicketStatus;
  assignee: string;
  description: string;
};
type TicketSortKey = "subject" | "company" | "status" | "priority" | "assignee" | "updatedAt";

const initialFormState: TicketFormState = {
  title: "",
  company: "",
  customerId: "",
  customerSearch: "",
  issueType: "Bug Report",
  priority: "Medium",
  status: "Open",
  assignee: "",
  description: ""
};

function buildTicketForm(ticket: Ticket, customer?: Customer | null): TicketFormState {
  return {
    title: ticket.subject,
    company: customer?.company ?? ticket.company,
    customerId: ticket.customerId,
    customerSearch: customer?.name ?? "",
    issueType: ticket.issueType || "General Support",
    priority: ticket.priority,
    status: ticket.status,
    assignee: ticket.assignee === "Unassigned" ? "" : ticket.assignee,
    description: ticket.description ?? ""
  };
}

export function TicketsView() {
  const company = useAppStore((state) => state.selectedCompany);
  const tickets = useAppStore((state) => crmService.getTickets(state.selectedCompany));
  const allCustomers = useAppStore((state) => state.customers);
  const createTicket = useAppStore((state) => state.createTicket);
  const updateTicket = useAppStore((state) => state.updateTicket);
  const deleteTicket = useAppStore((state) => state.deleteTicket);
  const setCustomers = useAppStore((state) => state.setCustomers);
  const setTickets = useAppStore((state) => state.setTickets);
  const setUsers = useAppStore((state) => state.setUsers);
  const [status, setStatus] = useState("All");
  const [priority, setPriority] = useState("All");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [customerPickerOpen, setCustomerPickerOpen] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [attachments, setAttachments] = useState<File[]>([]);
  const [form, setForm] = useState<TicketFormState>(initialFormState);
  const [errors, setErrors] = useState<Partial<Record<"title" | "customerId" | "description", string>>>({});
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSizeOption>(25);
  const [sortKey, setSortKey] = useState<TicketSortKey>("updatedAt");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [pageError, setPageError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteModalTicket, setDeleteModalTicket] = useState<Ticket | null>(null);

  const data = useMemo(() => {
    return tickets
      .filter((item) => (status === "All" ? true : item.status === status))
      .filter((item) => (priority === "All" ? true : item.priority === priority));
  }, [priority, status, tickets]);
  const sortedData = useMemo(() => {
    const direction = sortDirection === "asc" ? 1 : -1;

    return [...data].sort((left, right) => {
      const leftValue = left[sortKey];
      const rightValue = right[sortKey];
      return String(leftValue).localeCompare(String(rightValue), undefined, { sensitivity: "base" }) * direction;
    });
  }, [data, sortDirection, sortKey]);
  const effectivePageSize = pageSize === "All" ? Math.max(sortedData.length, 1) : pageSize;
  const paginatedData = sortedData.slice((page - 1) * effectivePageSize, page * effectivePageSize);
  const totalPages = Math.max(1, Math.ceil(sortedData.length / effectivePageSize));
  const columns: DataTableColumn[] = [
    { key: "ticket", label: "Ticket", sortable: true, sortDirection: sortKey === "subject" ? sortDirection : null, onSort: () => handleSort("subject") },
    { key: "company", label: "Company", sortable: true, sortDirection: sortKey === "company" ? sortDirection : null, onSort: () => handleSort("company") },
    { key: "status", label: "Status", sortable: true, sortDirection: sortKey === "status" ? sortDirection : null, onSort: () => handleSort("status") },
    { key: "priority", label: "Priority", sortable: true, sortDirection: sortKey === "priority" ? sortDirection : null, onSort: () => handleSort("priority") },
    { key: "assignee", label: "Assignee", sortable: true, sortDirection: sortKey === "assignee" ? sortDirection : null, onSort: () => handleSort("assignee") },
    { key: "updated", label: "Updated", sortable: true, sortDirection: sortKey === "updatedAt" ? sortDirection : null, onSort: () => handleSort("updatedAt") },
    { key: "actions", label: "Actions" }
  ];

  const companyOptions = useMemo(
    () => Array.from(new Set(allCustomers.map((customer) => customer.company))).sort((left, right) => left.localeCompare(right)),
    [allCustomers]
  );
  const availableCustomers = useMemo(() => {
    if (!form.company) {
      return allCustomers;
    }

    return allCustomers.filter((customer) => customer.company === form.company);
  }, [allCustomers, form.company]);
  const selectedTicket = useMemo(() => tickets.find((item) => item.id === selectedTicketId) ?? null, [selectedTicketId, tickets]);
  const selectedCustomer = useMemo(() => {
    const customerId = form.customerId || selectedTicket?.customerId;
    return customerId
      ? allCustomers.find((item) => item.id === customerId) ?? crmService.getCustomerById(customerId) ?? null
      : null;
  }, [allCustomers, form.customerId, selectedTicket]);
  const availableAssignees = useMemo(() => {
    const assigneeCompany = selectedCustomer?.company ?? company;
    return crmService.getUsers(assigneeCompany);
  }, [company, selectedCustomer]);
  const filteredCustomers = useMemo(() => {
    const search = form.customerSearch.trim().toLowerCase();
    if (!search) {
      return availableCustomers;
    }

    return availableCustomers.filter((item) =>
      `${item.name} ${item.contact} ${item.email} ${item.company}`.toLowerCase().includes(search)
    );
  }, [availableCustomers, form.customerSearch]);

  useEffect(() => {
    void loadTicketWorkspace();
  }, []);

  async function loadTicketWorkspace() {
    setIsLoading(true);
    setPageError(null);

    try {
      const [customerResponse, ticketResponse, userResponse] = await Promise.all([
        customersService.getCustomers(),
        workItemsService.getTickets(),
        userManagementService.getUsers()
      ]);

      setCustomers(customerResponse);
      setTickets(ticketResponse);
      setUsers(userResponse);
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "Unable to load tickets.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    if (!drawerOpen && !selectedTicket) {
      return;
    }

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeDrawer();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [drawerOpen, selectedTicket]);

  useEffect(() => {
    setPage((current) => Math.min(current, totalPages));
  }, [totalPages]);

  useEffect(() => {
    if (!selectedTicket) {
      return;
    }

    const ticketCustomer = allCustomers.find((item) => item.id === selectedTicket.customerId) ?? crmService.getCustomerById(selectedTicket.customerId) ?? null;
    setForm(buildTicketForm(selectedTicket, ticketCustomer));
    setAttachments([]);
    setErrors({});
    setCustomerPickerOpen(false);
  }, [allCustomers, selectedTicket]);

  function resetForm() {
    setForm({ ...initialFormState, company: company === "ALL" ? "" : company });
    setAttachments([]);
    setErrors({});
    setCustomerPickerOpen(false);
    setDragActive(false);
  }

  function handleSort(nextKey: TicketSortKey) {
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

  function closeDrawer() {
    setDrawerOpen(false);
    setSelectedTicketId(null);
    resetForm();
  }

  function openTicket(ticketId: string) {
    setDrawerOpen(false);
    setSelectedTicketId(ticketId);
  }

  function validate(nextForm: TicketFormState) {
    const nextErrors: Partial<Record<"title" | "customerId" | "description", string>> = {};

    if (!nextForm.title.trim()) {
      nextErrors.title = "Title is required.";
    }

    if (!nextForm.customerId) {
      nextErrors.customerId = "Customer is required.";
    }

    return nextErrors;
  }

  function updateForm<K extends keyof TicketFormState>(key: K, value: TicketFormState[K]) {
    const nextForm = { ...form, [key]: value };
    setForm(nextForm);
    setErrors(validate(nextForm));
  }

  function handleCompanyChange(nextCompany: string) {
    const nextForm = {
      ...form,
      company: nextCompany,
      customerId: selectedCustomer?.company === nextCompany ? form.customerId : "",
      customerSearch: selectedCustomer?.company === nextCompany ? form.customerSearch : "",
      assignee: selectedCustomer?.company === nextCompany ? form.assignee : ""
    };

    setForm(nextForm);
    setCustomerPickerOpen(false);
    setErrors(validate(nextForm));
  }

  function handleCustomerSelect(customer: Customer) {
    const nextForm = {
      ...form,
      company: customer.company,
      customerId: customer.id,
      customerSearch: customer.name,
      assignee: ""
    };

    setForm(nextForm);
    setCustomerPickerOpen(false);
    setErrors(validate(nextForm));
  }

  function handleCustomerSearchChange(event: ChangeEvent<HTMLInputElement>) {
    const value = event.target.value;
    const nextForm = {
      ...form,
      customerSearch: value,
      customerId: selectedCustomer?.name === value ? form.customerId : ""
    };

    setForm(nextForm);
    setCustomerPickerOpen(true);
    setErrors(validate(nextForm));
  }

  function handleAttachmentChange(event: ChangeEvent<HTMLInputElement>) {
    const nextFiles = Array.from(event.target.files ?? []);
    if (!nextFiles.length) {
      return;
    }

    setAttachments((current) => [...current, ...nextFiles]);
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragActive(false);
    const nextFiles = Array.from(event.dataTransfer.files ?? []);
    if (!nextFiles.length) {
      return;
    }

    setAttachments((current) => [...current, ...nextFiles]);
  }

  function removeAttachment(index: number) {
    setAttachments((current) => current.filter((_, currentIndex) => currentIndex !== index));
  }

  async function handleSubmit() {
    const nextErrors = validate(form);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0 || !selectedCustomer) {
      return;
    }

    setIsSaving(true);
    setPageError(null);

    try {
      const payload = {
        customerId: selectedCustomer.id,
        subject: form.title.trim(),
        issueType: form.issueType,
        description: form.description.trim(),
        status: form.status,
        priority: form.priority,
        assignee: form.assignee || "Unassigned",
        updatedAt: new Date().toISOString(),
        createdBy: selectedTicket?.createdBy
      };

      if (selectedTicket) {
        const updatedTicket = await workItemsService.updateTicket(selectedTicket.id, payload);
        updateTicket(selectedTicket.id, updatedTicket);
        closeDrawer();
        return;
      }

      const createdTicket = await workItemsService.createTicket(payload);

      createTicket(createdTicket);
      closeDrawer();
    } catch (error) {
      setPageError(error instanceof Error ? error.message : selectedTicket ? "Unable to update ticket." : "Unable to create ticket.");
    } finally {
      setIsSaving(false);
    }
  }

  async function confirmDeleteTicket() {
    if (!deleteModalTicket) {
      return;
    }

    setIsDeleting(true);
    setPageError(null);

    try {
      await workItemsService.deleteTicket(deleteModalTicket.id);
      deleteTicket(deleteModalTicket.id);
      setDeleteModalTicket(null);
      closeDrawer();
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "Unable to delete ticket.");
    } finally {
      setIsDeleting(false);
    }
  }

  const activeDrawerOpen = drawerOpen || Boolean(selectedTicket);
  const isSubmitDisabled = Object.keys(validate(form)).length > 0;
  return (
    <>
      <div className="space-y-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">Tickets</h1>

          <div className="flex flex-col gap-3 md:flex-row md:items-center xl:flex-1 xl:justify-end">
            <Select value={status} onChange={(event) => setStatus(event.target.value)}>
              <option>All</option>
              <option>Open</option>
              <option>In Progress</option>
              <option>Waiting</option>
              <option>Resolved</option>
            </Select>
            <Select value={priority} onChange={(event) => setPriority(event.target.value)}>
              <option>All</option>
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
              <option>Critical</option>
            </Select>
            <Button className={cn("md:shrink-0")} onClick={() => setDrawerOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Create Ticket
            </Button>
          </div>
        </div>

        {pageError ? (
          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            {pageError}
          </div>
        ) : null}

        <DataTable columns={columns}>
          {isLoading ? (
            <TableRow>
              <td colSpan={7} className="border-b border-border px-4 py-10 text-center text-sm text-muted-foreground">
                Loading tickets...
              </td>
            </TableRow>
          ) : null}

          {!isLoading && paginatedData.map((ticket) => {
            const ticketCustomer = allCustomers.find((customer) => customer.id === ticket.customerId);

            return (
              <TableRow key={ticket.id}>
                <TableCell>
                  <button type="button" onClick={() => openTicket(ticket.id)} className="text-left">
                    <p className="font-medium">{ticket.subject}</p>
                    <p className="text-xs text-muted-foreground">
                      {[ticket.issueType, ticketCustomer?.name].filter(Boolean).join(" - ") || "Support request"}
                    </p>
                  </button>
                </TableCell>
                <TableCell><Badge>{ticket.company}</Badge></TableCell>
                <TableCell><Badge>{ticket.status}</Badge></TableCell>
                <TableCell><Badge>{ticket.priority}</Badge></TableCell>
                <TableCell>{ticket.assignee}</TableCell>
                <TableCell>{formatDate(ticket.updatedAt)}</TableCell>
                <TableCell>
                  <Button
                    variant="ghost"
                    onClick={() => setDeleteModalTicket(ticket)}
                    disabled={isDeleting}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}

          {!isLoading && paginatedData.length === 0 ? (
            <TableRow>
              <td colSpan={7} className="border-b border-border px-4 py-10 text-center text-sm text-muted-foreground">
                No tickets found.
              </td>
            </TableRow>
          ) : null}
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
        className={`fixed inset-0 z-50 transition-all duration-300 ${activeDrawerOpen ? "pointer-events-auto bg-slate-950/30 backdrop-blur-sm" : "pointer-events-none bg-transparent"}`}
        onClick={closeDrawer}
      >
        <aside
          className={`absolute inset-y-0 right-0 flex h-full w-full max-w-[420px] flex-col border-l border-border bg-white shadow-2xl transition-transform duration-300 dark:bg-card ${activeDrawerOpen ? "translate-x-0" : "translate-x-full"}`}
          onClick={(event) => event.stopPropagation()}
        >
          <div className="flex items-start justify-between border-b border-border px-6 py-5">
            <div>
              <h2 className="text-lg font-semibold text-foreground">{selectedTicket ? "Edit Ticket" : "Create Ticket"}</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {selectedTicket ? "Update ticket details, ownership, priority, and status." : "Add a new support request"}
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

          {activeDrawerOpen ? (
          <>
            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            {selectedTicket ? (
              <div className="rounded-2xl border border-border bg-card p-4 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-medium text-foreground">{selectedTicket.subject}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {[selectedTicket.issueType, selectedCustomer?.name].filter(Boolean).join(" - ") || "Support request"}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">Last updated {formatDate(selectedTicket.updatedAt)}</p>
                  </div>
                  <div className="flex gap-2">
                    <Badge>{selectedTicket.priority}</Badge>
                    <Badge>{selectedTicket.status}</Badge>
                  </div>
                </div>
              </div>
            ) : null}

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Title</label>
              <Input
                value={form.title}
                onChange={(event) => updateForm("title", event.target.value)}
                placeholder="Brief summary of the issue"
              />
              {errors.title ? <p className="text-xs text-rose-600">{errors.title}</p> : null}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Customer</label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={form.customerSearch}
                  onChange={handleCustomerSearchChange}
                  onFocus={() => setCustomerPickerOpen(true)}
                  placeholder="Search customer"
                  className="pl-9"
                />
                {customerPickerOpen ? (
                  <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-10 overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
                    <div className="max-h-56 overflow-y-auto p-2">
                      {filteredCustomers.length ? (
                        filteredCustomers.map((customer) => (
                          <button
                            key={customer.id}
                            type="button"
                            onClick={() => handleCustomerSelect(customer)}
                            className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition-all hover:bg-muted"
                          >
                            <div>
                              <p className="text-sm font-medium text-foreground">{customer.name}</p>
                              <p className="text-xs text-muted-foreground">{customer.contact} • {customer.company}</p>
                            </div>
                            <Badge>{customer.company}</Badge>
                          </button>
                        ))
                      ) : (
                        <p className="px-3 py-6 text-center text-sm text-muted-foreground">No customers match your search.</p>
                      )}
                    </div>
                  </div>
                ) : null}
              </div>
              {errors.customerId ? <p className="text-xs text-rose-600">{errors.customerId}</p> : null}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Company</label>
              <Select value={form.company} onChange={(event) => handleCompanyChange(event.target.value)}>
                <option value="">All companies</option>
                {companyOptions.map((companyOption) => (
                  <option key={companyOption} value={companyOption}>
                    {companyOption}
                  </option>
                ))}
              </Select>
              <p className="text-xs text-muted-foreground">
                Ticket company is saved from the selected customer. Choose a company, then select a customer from that company.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Issue Type</label>
                <Select value={form.issueType} onChange={(event) => updateForm("issueType", event.target.value)}>
                  {issueTypes.map((issueType) => (
                    <option key={issueType}>{issueType}</option>
                  ))}
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Priority</label>
                <div className="grid grid-cols-2 gap-2">
                  {priorities.map((priorityOption) => (
                    <button
                      key={priorityOption}
                      type="button"
                      onClick={() => updateForm("priority", priorityOption)}
                      className={`flex items-center justify-center rounded-xl border px-3 py-2 transition-all ${form.priority === priorityOption ? "border-slate-300 bg-muted ring-2 ring-slate-200 dark:border-slate-600 dark:ring-slate-800" : "border-border bg-card hover:bg-muted/70"}`}
                    >
                      <Badge>{priorityOption}</Badge>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Status</label>
                <Select value={form.status} onChange={(event) => updateForm("status", event.target.value as TicketStatus)}>
                  {statuses.map((statusOption) => (
                    <option key={statusOption}>{statusOption}</option>
                  ))}
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Assignee</label>
                <Select value={form.assignee} onChange={(event) => updateForm("assignee", event.target.value)}>
                  <option value="">Unassigned</option>
                  {availableAssignees.map((user) => (
                    <option key={user.id} value={user.name}>
                      {user.name}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Description</label>
              <textarea
                value={form.description}
                onChange={(event) => updateForm("description", event.target.value)}
                placeholder="Describe the issue, impact, and any relevant details"
                rows={6}
                className="w-full resize-none rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-slate-300 focus:ring-2 focus:ring-slate-200 dark:focus:border-slate-600 dark:focus:ring-slate-800"
              />
              {errors.description ? <p className="text-xs text-rose-600">{errors.description}</p> : null}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Attachments</label>
              <label
                onDragOver={(event) => {
                  event.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
                className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed px-4 py-6 text-center transition-all ${dragActive ? "border-slate-300 bg-muted dark:border-slate-600" : "border-border bg-card hover:bg-muted/60"}`}
              >
                <input type="file" multiple className="sr-only" onChange={handleAttachmentChange} />
                <div className="rounded-full bg-muted p-3">
                  <Upload className="h-5 w-5 text-muted-foreground" />
                </div>
                <p className="mt-3 text-sm font-medium text-foreground">Drag and drop files here</p>
                <p className="mt-1 text-xs text-muted-foreground">or click to browse attachments</p>
              </label>

              {attachments.length ? (
                <div className="space-y-2">
                  {attachments.map((file, index) => (
                    <div key={`${file.name}-${index}`} className="flex items-center justify-between rounded-xl border border-border bg-card px-3 py-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">{file.name}</p>
                        <p className="text-xs text-muted-foreground">{Math.max(1, Math.round(file.size / 1024))} KB</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeAttachment(index)}
                        className="rounded-lg p-2 text-muted-foreground transition-all hover:bg-muted hover:text-foreground"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          </div>

          <div className="sticky bottom-0 flex flex-wrap items-center justify-end gap-3 border-t border-border bg-white px-6 py-4 dark:bg-card">
            <div className="flex items-center justify-end gap-3">
              <Button variant="ghost" onClick={closeDrawer}>
                Cancel
              </Button>
              <Button disabled={isSubmitDisabled || isSaving} onClick={() => void handleSubmit()}>
                {isSaving ? "Saving..." : selectedTicket ? "Save Ticket" : "Create Ticket"}
              </Button>
            </div>
          </div>
          </>
          ) : null}
        </aside>
      </div>

      <ConfirmationDialog
        open={Boolean(deleteModalTicket)}
        onCancel={() => setDeleteModalTicket(null)}
        onConfirm={() => void confirmDeleteTicket()}
        title="Delete Ticket?"
        cancelLabel="Keep Ticket"
        confirmLabel={isDeleting ? "Deleting..." : "Delete Ticket"}
        confirmDisabled={isDeleting}
        cancelDisabled={isDeleting}
        description={(
          <>
            <p>
              Are you sure you want to delete <span className="font-semibold text-foreground">{deleteModalTicket?.subject ?? "this ticket"}</span>?
            </p>
          </>
        )}
      />
    </>
  );
}
