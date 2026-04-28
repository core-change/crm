"use client";

import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, CalendarDays, CheckCircle2, FileText, LifeBuoy, Pencil, Phone, ReceiptText, Settings2, Trash2 } from "lucide-react";
import { PageShell } from "@/components/layout/page-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Progress } from "@/components/ui/progress";
import { Select } from "@/components/ui/select";
import { Tabs } from "@/components/ui/tabs";
import { getCurrentUser } from "@/lib/auth";
import { WorkspaceSettings } from "@/lib/workspace-settings";
import { companiesService } from "@/services/companies-service";
import { crmService } from "@/services/crm-service";
import { customersService } from "@/services/customers-service";
import { invoicesService } from "@/services/invoices-service";
import { useAppStore } from "@/store/app-store";
import { formatCurrency as formatWorkspaceCurrency, formatDate as formatWorkspaceDate, formatTime } from "@/lib/utils";
import type { ActivityLogEntry, ActivityLogType, Customer, CustomerStatus, Task, TaskStatus } from "@/types";

type CustomerEditorMode = "create" | "edit";
type TimelineFilter = "All" | "Note" | "Call" | "Task" | "Ticket" | "Invoice" | "System";
type TimelineItemType = ActivityLogType | "Task" | "Ticket" | "Invoice";
type TimelineSource = "Manual" | "System";
type TimelineItem = {
  id: string;
  type: TimelineItemType;
  title: string;
  description: string;
  createdBy: string;
  createdAt: string;
  status?: string;
  source: TimelineSource;
  editable: boolean;
  activityId?: string;
};

type ActivityFormState = {
  type: Exclude<ActivityLogType, "System">;
  subject: string;
  message: string;
  createdAt: string;
};

type CustomerTaskFormState = {
  title: string;
  description: string;
  status: TaskStatus;
  assignedTo: string;
  dueDate: string;
};

type CustomerFormState = {
  company: string;
  name: string;
  contact: string;
  phone: string;
  email: string;
  technicalContactPerson: string;
  technicalContactEmail: string;
  technicalContactPhoneNumber: string;
  status: CustomerStatus;
  industry: string;
  value: string;
  joinedAt: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  billingContact: string;
  billingEmail: string;
  installationAddress: string;
  billingAddress: string;
  invoiceEmail: string;
  licenseAgreement: "No" | "Monthly license" | "Quarterly license" | "Half-year license" | "Yearly license";
  smsCostInclOre: string;
  premiumSmsProfitPercent: string;
  cleancashPeriod: "Monthly" | "Quarterly" | "Half-yearly" | "Yearly";
  cleancashStartDate: string;
  moblinkGuid: string;
  vatNumber: string;
  paymentTerms: string;
  smsNumber: string;
  smsOptIn: boolean;
  smsEnabled: boolean;
  portalAccess: boolean;
  preferredLanguage: string;
  timezone: string;
  internalNotes: string;
};

const statusOptions: CustomerStatus[] = ["Active", "Onboarding", "At Risk", "Inactive"];
const editTabs = ["Customer Info", "Overview", "Tickets", "Invoices", "Projects", "Tasks", "Timeline"];
const timelineFilters: { label: string; value: TimelineFilter }[] = [
  { label: "All", value: "All" },
  { label: "Notes", value: "Note" },
  { label: "Calls", value: "Call" },
  { label: "Tasks", value: "Task" },
  { label: "Tickets", value: "Ticket" },
  { label: "Invoices", value: "Invoice" },
  { label: "System", value: "System" }
];

const defaultFormState: CustomerFormState = {
  company: "Core Change AB",
  name: "",
  contact: "",
  phone: "",
  email: "",
  technicalContactPerson: "",
  technicalContactEmail: "",
  technicalContactPhoneNumber: "",
  status: "Onboarding",
  industry: "",
  value: "",
  joinedAt: new Date().toISOString().slice(0, 10),
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  postalCode: "",
  country: "Sweden",
  billingContact: "",
  billingEmail: "",
  installationAddress: "",
  billingAddress: "",
  invoiceEmail: "",
  licenseAgreement: "No",
  smsCostInclOre: "0",
  premiumSmsProfitPercent: "0",
  cleancashPeriod: "Yearly",
  cleancashStartDate: new Date().toISOString().slice(0, 10),
  moblinkGuid: "00000000-0000-0000-0000-000000000000",
  vatNumber: "",
  paymentTerms: "30 days",
  smsNumber: "",
  smsOptIn: false,
  smsEnabled: false,
  portalAccess: true,
  preferredLanguage: "English",
  timezone: "Europe/Stockholm",
  internalNotes: ""
};

const defaultActivityFormState: ActivityFormState = {
  type: "Note",
  subject: "",
  message: "",
  createdAt: new Date().toISOString().slice(0, 16)
};

const taskStatusOptions: TaskStatus[] = ["Not Started", "In Progress", "Done"];

const defaultCustomerTaskFormState: CustomerTaskFormState = {
  title: "",
  description: "",
  status: "Not Started",
  assignedTo: "Admin",
  dueDate: ""
};

function activityIcon(type: ActivityLogType | "Task" | "Ticket" | "Invoice") {
  switch (type) {
    case "Call":
      return Phone;
    case "Meeting":
      return CalendarDays;
    case "Task":
      return CheckCircle2;
    case "Ticket":
      return LifeBuoy;
    case "Invoice":
      return ReceiptText;
    case "System":
      return Settings2;
    case "Note":
    default:
      return FileText;
  }
}

function formatTimelineRelativeDate(value: string, settings: WorkspaceSettings) {
  const date = new Date(value);
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfTarget = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffInDays = Math.round((startOfToday.getTime() - startOfTarget.getTime()) / 86400000);

  if (diffInDays === 0) {
    return `Today ${formatTime(value, settings)}`;
  }

  if (diffInDays === 1) {
    return "Yesterday";
  }

  return formatWorkspaceDate(value, settings);
}

function getTimelineGroupLabel(value: string, settings: WorkspaceSettings) {
  const date = new Date(value);
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfTarget = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffInDays = Math.round((startOfToday.getTime() - startOfTarget.getTime()) / 86400000);

  if (diffInDays === 0) {
    return "Today";
  }

  if (diffInDays === 1) {
    return "Yesterday";
  }

  return formatWorkspaceDate(value, settings);
}

function formatTimelineTime(value: string, settings: WorkspaceSettings) {
  return formatTime(value, settings);
}

function buildFormState(customer?: Customer | null): CustomerFormState {
  if (!customer) {
    return defaultFormState;
  }

  return {
    company: customer.company,
    name: customer.name,
    contact: customer.contact,
    phone: customer.phone,
    email: customer.email,
    technicalContactPerson: customer.technicalContactPerson ?? "",
    technicalContactEmail: customer.technicalContactEmail ?? "",
    technicalContactPhoneNumber: customer.technicalContactPhoneNumber ?? "",
    status: customer.status,
    industry: customer.industry,
    value: String(customer.value),
    joinedAt: customer.joinedAt,
    addressLine1: customer.addressLine1 ?? "",
    addressLine2: customer.addressLine2 ?? "",
    city: customer.city ?? "",
    state: customer.state ?? "",
    postalCode: customer.postalCode ?? "",
    country: customer.country ?? "Sweden",
    billingContact: customer.billingContact ?? customer.contact,
    billingEmail: customer.billingEmail ?? customer.email,
    installationAddress: customer.installationAddress ?? "",
    billingAddress: customer.billingAddress ?? "",
    invoiceEmail: customer.invoiceEmail ?? customer.billingEmail ?? customer.email,
    licenseAgreement: customer.licenseAgreement ?? "No",
    smsCostInclOre: String(customer.smsCostInclOre ?? 0),
    premiumSmsProfitPercent: String(customer.premiumSmsProfitPercent ?? 0),
    cleancashPeriod: customer.cleancashPeriod ?? "Yearly",
    cleancashStartDate: customer.cleancashStartDate ?? new Date().toISOString().slice(0, 10),
    moblinkGuid: customer.moblinkGuid ?? "00000000-0000-0000-0000-000000000000",
    vatNumber: customer.vatNumber ?? "",
    paymentTerms: customer.paymentTerms ?? "30 days",
    smsNumber: customer.smsNumber ?? customer.phone,
    smsOptIn: customer.smsOptIn ?? false,
    smsEnabled: customer.smsEnabled ?? false,
    portalAccess: customer.portalAccess ?? true,
    preferredLanguage: customer.preferredLanguage ?? "English",
    timezone: customer.timezone ?? "Europe/Stockholm",
    internalNotes: customer.internalNotes ?? ""
  };
}

function toCustomerPayload(form: CustomerFormState, id: string, existingCustomer?: Customer | null): Customer {
  return {
    id,
    company: form.company,
    name: form.name,
    contact: form.contact,
    phone: form.phone,
    email: form.email,
    technicalContactPerson: form.technicalContactPerson,
    technicalContactEmail: form.technicalContactEmail,
    technicalContactPhoneNumber: form.technicalContactPhoneNumber,
    status: form.status,
    industry: form.industry,
    value: Number(form.value) || 0,
    joinedAt: form.joinedAt,
    addressLine1: form.addressLine1,
    addressLine2: form.addressLine2,
    city: form.city,
    state: form.state,
    postalCode: form.postalCode,
    country: form.country,
    billingContact: form.billingContact,
    billingEmail: form.billingEmail,
    installationAddress: form.installationAddress,
    billingAddress: form.billingAddress,
    invoiceEmail: form.invoiceEmail,
    licenseAgreement: form.licenseAgreement,
    smsCostInclOre: Number(form.smsCostInclOre) || 0,
    premiumSmsProfitPercent: Number(form.premiumSmsProfitPercent) || 0,
    cleancashPeriod: form.cleancashPeriod,
    cleancashStartDate: form.cleancashStartDate,
    moblinkGuid: form.moblinkGuid,
    vatNumber: form.vatNumber,
    paymentTerms: form.paymentTerms,
    smsNumber: form.smsNumber,
    smsOptIn: form.smsOptIn,
    smsEnabled: form.smsEnabled,
    portalAccess: form.portalAccess,
    preferredLanguage: form.preferredLanguage,
    timezone: form.timezone,
    internalNotes: form.internalNotes,
    createdBy: existingCustomer?.createdBy,
    createdAt: existingCustomer?.createdAt
  };
}

export function CustomerEditor({ mode, customerId }: { mode: CustomerEditorMode; customerId?: string }) {
  const navigate = useNavigate();
  const companies = useAppStore((state) => state.companies);
  const customers = useAppStore((state) => state.customers);
  const invoices = useAppStore((state) => state.invoices);
  const tasks = useAppStore((state) => state.tasks);
  const users = useAppStore((state) => state.users);
  const workspaceSettings = useAppStore((state) => state.workspaceSettings);
  const setCompanies = useAppStore((state) => state.setCompanies);
  const setCustomers = useAppStore((state) => state.setCustomers);
  const setInvoices = useAppStore((state) => state.setInvoices);
  const createCustomer = useAppStore((state) => state.createCustomer);
  const createTask = useAppStore((state) => state.createTask);
  const updateTask = useAppStore((state) => state.updateTask);
  const deleteTask = useAppStore((state) => state.deleteTask);
  const activityLogs = useAppStore((state) => state.activityLogs);
  const createActivityLog = useAppStore((state) => state.createActivityLog);
  const updateActivityLog = useAppStore((state) => state.updateActivityLog);
  const deleteActivityLog = useAppStore((state) => state.deleteActivityLog);
  const updateCustomer = useAppStore((state) => state.updateCustomer);
  const formatCurrency = (value: number) => formatWorkspaceCurrency(value, workspaceSettings);
  const formatDate = (value: string) => formatWorkspaceDate(value, workspaceSettings);
  const [form, setForm] = useState<CustomerFormState>(defaultFormState);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("Customer Info");
  const [activityModalOpen, setActivityModalOpen] = useState(false);
  const [activityForm, setActivityForm] = useState<ActivityFormState>(defaultActivityFormState);
  const [editingActivityId, setEditingActivityId] = useState<string | null>(null);
  const [activityError, setActivityError] = useState<string | null>(null);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [taskForm, setTaskForm] = useState<CustomerTaskFormState>(defaultCustomerTaskFormState);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [taskError, setTaskError] = useState<string | null>(null);
  const [timelineFilter, setTimelineFilter] = useState<TimelineFilter>("All");
  const [expandedTimelineItems, setExpandedTimelineItems] = useState<string[]>([]);
  const [loadedCustomer, setLoadedCustomer] = useState<Customer | null>(null);
  const [isLoadingCustomer, setIsLoadingCustomer] = useState(mode === "edit");

  const companyOptions = useMemo(() => {
    const names = companies.map((company) => company.name);
    if (!names.includes(form.company)) {
      return [form.company, ...names].filter(Boolean);
    }

    return names;
  }, [companies, form.company]);

  const customer = useMemo(() => {
    if (mode !== "edit" || !customerId) {
      return null;
    }

    return customers.find((item) => item.id === customerId) ?? loadedCustomer ?? null;
  }, [customerId, customers, loadedCustomer, mode]);

  const detail = useMemo(() => {
    if (!customer) {
      return null;
    }

    return crmService.getCustomerWorkspace(customer.id);
  }, [activityLogs, customer, invoices, tasks]);

  useEffect(() => {
    void loadCompanies();
  }, []);

  useEffect(() => {
    void loadCustomer();
  }, [customerId, mode]);

  useEffect(() => {
    if (mode === "create") {
      setForm(defaultFormState);
      setError(null);
      return;
    }

    if (customer) {
      setForm(buildFormState(customer));
      setError(null);
    }
  }, [customer, mode]);

  async function loadCompanies() {
    try {
      const response = await companiesService.getCompanies();
      setCompanies(response);
    } catch {
      // Keep existing company options when lookups are temporarily unavailable.
    }
  }

  async function loadCustomer() {
    if (mode !== "edit" || !customerId) {
      setLoadedCustomer(null);
      setIsLoadingCustomer(false);
      return;
    }

    const existingCustomer = customers.find((item) => item.id === customerId);
    if (existingCustomer) {
      setLoadedCustomer(existingCustomer);
      setIsLoadingCustomer(false);
      return;
    }

    setIsLoadingCustomer(true);

    try {
      const [response, invoiceResponse] = await Promise.all([
        customersService.getCustomerById(customerId),
        invoicesService.getInvoices()
      ]);
      setLoadedCustomer(response);
      setCustomers([response, ...customers.filter((item) => item.id !== response.id)]);
      setInvoices(invoiceResponse);
      setError(null);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load customer.");
    } finally {
      setIsLoadingCustomer(false);
    }
  }

  function updateForm<K extends keyof CustomerFormState>(key: K, value: CustomerFormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function saveCustomer() {
    if (!form.name.trim() || !form.contact.trim() || !form.email.trim()) {
      setError("Customer name, contact, and email are required.");
      return;
    }

    const currentUser = getCurrentUser();
    setIsSaving(true);
    setError(null);

    const payload = {
      ...toCustomerPayload(form, customerId ?? "pending", customer),
      createdBy: customer?.createdBy || currentUser?.name || "Admin"
    };

    try {
      if (mode === "edit" && customerId) {
        const updatedCustomer = await customersService.updateCustomer(customerId, payload);
        updateCustomer(customerId, updatedCustomer);
        setLoadedCustomer(updatedCustomer);
        navigate("/customers?notice=updated");
        return;
      }

      const createdCustomer = await customersService.createCustomer(payload);
      createCustomer(createdCustomer);
      navigate("/customers?notice=created");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to save customer.");
    } finally {
      setIsSaving(false);
    }
  }

  function renderCustomerForm() {
    return (
      <div className="space-y-5 pb-24">
        <Card>
          <CardHeader title="Basic Info" meta="Set the company, lifecycle, and commercial basics for this customer." />
          <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-4">
            <Select value={form.company} onChange={(event) => updateForm("company", event.target.value)}>
              {companyOptions.map((company) => (
                <option key={company} value={company}>
                  {company}
                </option>
              ))}
            </Select>
            <Input value={form.name} onChange={(event) => updateForm("name", event.target.value)} placeholder="Customer name" />
            <Select value={form.status} onChange={(event) => updateForm("status", event.target.value as CustomerStatus)}>
              {statusOptions.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </Select>
            <Input value={form.industry} onChange={(event) => updateForm("industry", event.target.value)} placeholder="Industry" />
          </div>
        </Card>

        <Card>
          <CardHeader title="Contact" meta="Track the primary relationship owner and core communication channels." />
          <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
            <Input value={form.contact} onChange={(event) => updateForm("contact", event.target.value)} placeholder="Primary contact" />
            <Input value={form.email} onChange={(event) => updateForm("email", event.target.value)} placeholder="Email address" type="email" />
            <Input value={form.phone} onChange={(event) => updateForm("phone", event.target.value)} placeholder="Phone number" />
            <Input
              value={form.technicalContactPerson}
              onChange={(event) => updateForm("technicalContactPerson", event.target.value)}
              placeholder="Technical contact person"
            />
            <Input
              value={form.technicalContactEmail}
              onChange={(event) => updateForm("technicalContactEmail", event.target.value)}
              placeholder="Technical contact Email"
              type="email"
            />
            <Input
              value={form.technicalContactPhoneNumber}
              onChange={(event) => updateForm("technicalContactPhoneNumber", event.target.value)}
              placeholder="Technical contact phone number"
            />
          </div>
        </Card>

        <Card>
          <CardHeader title="Address" meta="Store the account address used for deliveries, records, and invoicing references." />
          <div className="grid gap-4">
            <div className="grid gap-4 lg:grid-cols-2">
              <Input value={form.addressLine1} onChange={(event) => updateForm("addressLine1", event.target.value)} placeholder="Address line 1" />
              <Input value={form.addressLine2} onChange={(event) => updateForm("addressLine2", event.target.value)} placeholder="Address line 2" />
            </div>
            <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-4">
              <Input value={form.city} onChange={(event) => updateForm("city", event.target.value)} placeholder="City" />
              <Input value={form.state} onChange={(event) => updateForm("state", event.target.value)} placeholder="State / Region" />
              <Input value={form.postalCode} onChange={(event) => updateForm("postalCode", event.target.value)} placeholder="Postal code" />
              <Input value={form.country} onChange={(event) => updateForm("country", event.target.value)} placeholder="Country" />
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader title="Billing" meta="Keep billing contacts and payment settings alongside the customer profile." />
          <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-foreground">License agreement</label>
              <Select value={form.licenseAgreement} onChange={(event) => updateForm("licenseAgreement", event.target.value as CustomerFormState["licenseAgreement"])}>
                <option value="No">No</option>
                <option value="Monthly license">Monthly license</option>
                <option value="Quarterly license">Quarterly license</option>
                <option value="Half-year license">Half-year license</option>
                <option value="Yearly license">Yearly license</option>
              </Select>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-foreground">Installation Address</label>
              <Input value={form.installationAddress} onChange={(event) => updateForm("installationAddress", event.target.value)} />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-foreground">Billing Address</label>
              <Input value={form.billingAddress} onChange={(event) => updateForm("billingAddress", event.target.value)} />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-foreground">Email for Invoice</label>
              <Input value={form.invoiceEmail} onChange={(event) => updateForm("invoiceEmail", event.target.value)} type="email" />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-foreground">SMS cost (ore/sms) incl.</label>
              <Input value={form.smsCostInclOre} onChange={(event) => updateForm("smsCostInclOre", event.target.value)} type="number" />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-foreground">Premium SMS profit (%)</label>
              <Input value={form.premiumSmsProfitPercent} onChange={(event) => updateForm("premiumSmsProfitPercent", event.target.value)} type="number" />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-foreground">Cleancash Period</label>
              <Select value={form.cleancashPeriod} onChange={(event) => updateForm("cleancashPeriod", event.target.value as CustomerFormState["cleancashPeriod"])}>
                <option value="Monthly">Monthly</option>
                <option value="Quarterly">Quarterly</option>
                <option value="Half-yearly">Half-yearly</option>
                <option value="Yearly">Yearly</option>
              </Select>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-foreground">Cleancash StartDate</label>
              <Input value={form.cleancashStartDate} onChange={(event) => updateForm("cleancashStartDate", event.target.value)} type="date" />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-foreground">Moblink Guid</label>
              <Input value={form.moblinkGuid} onChange={(event) => updateForm("moblinkGuid", event.target.value)} />
            </div>
          </div>
        </Card>

        <div className="sticky bottom-0 z-10 -mx-1 border-t border-border bg-background/95 px-1 pt-4 backdrop-blur supports-[backdrop-filter]:bg-background/85">
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Link to="/customers">
            <Button variant="secondary">Cancel</Button>
            </Link>
            <Button onClick={() => void saveCustomer()} disabled={isSaving || isLoadingCustomer}>
              <CheckCircle2 className="mr-2 h-4 w-4" />
              {isSaving ? "Saving..." : mode === "edit" ? "Update Customer" : "Create Customer"}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const customerTimelineItems = useMemo<TimelineItem[]>(() => {
    if (!customer || !detail) {
      return [];
    }

    const manualActivityItems = detail.activityLogs
      .filter((activity) => activity.customerId === customer.id && activity.type !== "System")
      .map((activity) => ({
        id: `activity-${activity.id}`,
        type: activity.type,
        title: activity.subject,
        description: activity.message,
        createdBy: activity.createdBy,
        createdAt: activity.createdAt,
        status: undefined,
        source: "Manual" as const,
        editable: true,
        activityId: activity.id
      }));

    // POTENTIAL REMOVAL: system-only task status messages overlap with dedicated task timeline entries.
    const systemActivityItems = detail.activityLogs
      .filter((activity) => activity.customerId === customer.id && activity.type === "System")
      .filter(
        (activity) =>
          !detail.tasks.some((task) => activity.subject === `${task.title} created` || activity.subject === `${task.title} completed`)
      )
      .map((activity) => ({
        id: `activity-${activity.id}`,
        type: activity.type,
        title: activity.subject,
        description: activity.message,
        createdBy: activity.createdBy,
        createdAt: activity.createdAt,
        status: undefined,
        source: "System" as const,
        editable: false
      }));

    const taskItems = detail.tasks.map((task) => ({
      id: `task-${task.id}`,
      type: "Task" as const,
      title: task.title,
      description: task.description || `Assigned to ${task.assignedTo}`,
      createdBy: task.createdBy ?? task.assignedTo,
      createdAt: task.createdAt ?? new Date(0).toISOString(),
      status: task.status,
      source: "System" as const,
      editable: false
    }));

    const ticketItems = detail.tickets.map((ticket) => ({
      id: `ticket-${ticket.id}`,
      type: "Ticket" as const,
      title: ticket.subject,
      description: `Assigned to ${ticket.assignee}`,
      createdBy: ticket.assignee,
      createdAt: ticket.updatedAt,
      status: ticket.status,
      source: "System" as const,
      editable: false
    }));

    const invoiceItems = detail.invoices.map((invoice) => ({
      id: `invoice-${invoice.id}`,
      type: "Invoice" as const,
      title: invoice.id,
      description: `${formatCurrency(invoice.amount)} | Due ${formatDate(invoice.dueDate)}`,
      createdBy: "System",
      createdAt: invoice.invoiceDate,
      status: invoice.status,
      source: "System" as const,
      editable: false
    }));

    return [...manualActivityItems, ...systemActivityItems, ...taskItems, ...ticketItems, ...invoiceItems].sort(
      (left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime()
    );
  }, [customer, detail]);

  const filteredTimelineItems = useMemo(() => {
    if (timelineFilter === "All") {
      return customerTimelineItems;
    }

    return customerTimelineItems.filter((item) => item.type === timelineFilter);
  }, [customerTimelineItems, timelineFilter]);

  const groupedTimelineItems = useMemo(() => {
    return filteredTimelineItems.reduce<Record<string, typeof filteredTimelineItems>>((groups, item) => {
      const label = getTimelineGroupLabel(item.createdAt, workspaceSettings);
      if (!groups[label]) {
        groups[label] = [];
      }

      groups[label].push(item);
      return groups;
    }, {});
  }, [filteredTimelineItems, workspaceSettings]);

  function openCreateActivityModal() {
    setEditingActivityId(null);
    setActivityForm({
      ...defaultActivityFormState,
      createdAt: new Date().toISOString().slice(0, 16)
    });
    setActivityError(null);
    setActivityModalOpen(true);
  }

  function openEditActivityModal(activity: ActivityLogEntry) {
    if (activity.type === "System") {
      return;
    }

    setEditingActivityId(activity.id);
    setActivityForm({
      type: activity.type,
      subject: activity.subject,
      message: activity.message,
      createdAt: activity.createdAt.slice(0, 16)
    });
    setActivityError(null);
    setActivityModalOpen(true);
  }

  function updateActivityForm<K extends keyof ActivityFormState>(key: K, value: ActivityFormState[K]) {
    setActivityForm((current) => ({ ...current, [key]: value }));
  }

  function appendSystemActivity(subject: string, message: string) {
    const currentUser = getCurrentUser();
    const nextActivity: ActivityLogEntry = {
      id: `activity-system-${Date.now()}`,
      type: "System",
      subject,
      message,
      customerId: customerId ?? customer?.id ?? "customer-preview",
      createdAt: new Date().toISOString(),
      createdBy: currentUser?.name ?? "Admin"
    };

    createActivityLog(nextActivity);
  }

  function openCreateTaskModal() {
    const currentUser = getCurrentUser();
    setEditingTaskId(null);
    setTaskForm({
      ...defaultCustomerTaskFormState,
      assignedTo: currentUser?.name ?? "Admin"
    });
    setTaskError(null);
    setTaskModalOpen(true);
  }

  function openEditTaskModal(task: Task) {
    setEditingTaskId(task.id);
    setTaskForm({
      title: task.title,
      description: task.description ?? "",
      status: task.status,
      assignedTo: task.assignedTo,
      dueDate: task.dueDate ?? ""
    });
    setTaskError(null);
    setTaskModalOpen(true);
  }

  function updateTaskForm<K extends keyof CustomerTaskFormState>(key: K, value: CustomerTaskFormState[K]) {
    setTaskForm((current) => ({ ...current, [key]: value }));
  }

  function saveTask() {
    if (!customer || !taskForm.title.trim()) {
      setTaskError("Task title is required.");
      return;
    }

    const currentUser = getCurrentUser();
    const now = new Date().toISOString();

    if (editingTaskId) {
      updateTask(editingTaskId, {
        title: taskForm.title.trim(),
        description: taskForm.description.trim(),
        status: taskForm.status,
        assignedTo: taskForm.assignedTo,
        dueDate: taskForm.dueDate || undefined
      });
      setTaskModalOpen(false);
      setEditingTaskId(null);
      setTaskError(null);
      return;
    }

    const newTask: Task = {
      id: `tsk-${Date.now()}`,
      company: customer.company,
      customerId: customer.id,
      title: taskForm.title.trim(),
      description: taskForm.description.trim(),
      relatedToType: "Customer",
      relatedToId: customer.id,
      assignedTo: taskForm.assignedTo,
      status: taskForm.status,
      dueDate: taskForm.dueDate || undefined,
      createdBy: currentUser?.name ?? "Admin",
      createdAt: now
    };

    createTask(newTask);
    appendSystemActivity(`${newTask.title} created`, `Task created and assigned to ${newTask.assignedTo}.`);
    setTaskModalOpen(false);
    setEditingTaskId(null);
    setTaskError(null);
  }

  function updateCustomerTaskStatus(task: Task, status: TaskStatus) {
    updateTask(task.id, { status });
    if (status === "Done" && task.status !== "Done") {
      appendSystemActivity(`${task.title} completed`, "Task marked as completed.");
    }
  }

  function removeCustomerTask(taskId: string) {
    deleteTask(taskId);
  }

  function saveActivity() {
    if (!activityForm.type || !activityForm.subject.trim() || !activityForm.message.trim()) {
      setActivityError("Type, subject, and message are required.");
      return;
    }

    const currentUser = getCurrentUser();
    const nextActivity: ActivityLogEntry = {
      id: editingActivityId ?? `activity-${Date.now()}`,
      type: activityForm.type,
      subject: activityForm.subject.trim(),
      message: activityForm.message.trim(),
      customerId: customerId ?? customer?.id ?? "customer-preview",
      createdAt: new Date(activityForm.createdAt).toISOString(),
      createdBy: currentUser?.name ?? "Admin"
    };

    if (editingActivityId) {
      updateActivityLog(editingActivityId, nextActivity);
    } else {
      createActivityLog(nextActivity);
    }

    setActivityModalOpen(false);
    setEditingActivityId(null);
    setActivityError(null);
  }

  function deleteActivity(activityId: string) {
    deleteActivityLog(activityId);
  }

  function editTimelineActivity(item: TimelineItem) {
    if (!item.editable || !item.activityId) {
      return;
    }

    const activity = detail?.activityLogs.find((entry) => entry.id === item.activityId);
    if (!activity) {
      return;
    }

    openEditActivityModal(activity);
  }

  function deleteTimelineActivity(item: TimelineItem) {
    if (!item.editable || !item.activityId) {
      return;
    }

    deleteActivity(item.activityId);
  }

  function toggleTimelineDescription(itemId: string) {
    setExpandedTimelineItems((current) =>
      current.includes(itemId) ? current.filter((value) => value !== itemId) : [...current, itemId]
    );
  }

  if (mode === "edit" && isLoadingCustomer) {
    return (
      <PageShell
        title="Edit Customer"
        description="Load customer details and update account settings from one reusable form."
        actions={
          <Link to="/customers">
            <Button variant="secondary">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Customers
            </Button>
          </Link>
        }
      >
        <Card>
          <p className="text-sm text-muted-foreground">Loading customer...</p>
        </Card>
      </PageShell>
    );
  }

  if (mode === "edit" && !customer && error) {
    return (
      <PageShell
        title="Edit Customer"
        description="Load customer details and update account settings from one reusable form."
        actions={
              <Link to="/customers">
            <Button variant="secondary">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Customers
            </Button>
              </Link>
        }
      >
        <Card>
          <p className="text-sm text-rose-400">{error}</p>
        </Card>
      </PageShell>
    );
  }

  return (
    <PageShell
      title={mode === "edit" ? "Edit Customer" : "Create Customer"}
      description={
        mode === "edit"
          ? "Relationship view with cross-module tabs for account history, support, billing, projects, and tasks."
          : "Capture the full customer profile across account, contact, billing, messaging, and system settings."
      }
      actions={
          <Link to="/customers">
          <Button variant="secondary">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Customers
          </Button>
          </Link>
      }
    >
      {error ? (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{error}</div>
      ) : null}

      {mode === "create" ? (
        renderCustomerForm()
      ) : customer && detail ? (
        <div className="space-y-6">
          <Card className="bg-gradient-to-br from-card via-card to-muted/60">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <Badge>{customer.company}</Badge>
                  <Badge>{customer.status}</Badge>
                </div>
                <h2 className="text-3xl font-semibold">{customer.name}</h2>
                <p className="mt-2 break-words text-sm text-muted-foreground">
                  {customer.contact} | {customer.email} | {customer.phone}
                </p>
              </div>
              <div className="grid w-full gap-3 rounded-2xl border border-border bg-background/70 p-4 sm:w-auto sm:min-w-[260px]">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Contract value</span>
                  <span className="font-semibold">{formatCurrency(customer.value)}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Joined</span>
                  <span className="font-semibold">{formatDate(customer.joinedAt)}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Industry</span>
                  <span className="font-semibold">{customer.industry}</span>
                </div>
              </div>
            </div>
          </Card>

          <Tabs tabs={editTabs} active={activeTab} onChange={setActiveTab} />

          {activeTab === "Customer Info" ? renderCustomerForm() : null}

          {activeTab === "Overview" ? (
            <div className="grid gap-6 xl:grid-cols-3">
              <Card>
                <CardHeader title="Customer health" meta="Composite score powered by service-ready metrics" />
                <div className="space-y-4">
                  <div>
                    <div className="mb-2 flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Engagement</span>
                      <span className="font-semibold">82%</span>
                    </div>
                    <Progress value={82} />
                  </div>
                  <div>
                    <div className="mb-2 flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Delivery confidence</span>
                      <span className="font-semibold">71%</span>
                    </div>
                    <Progress value={71} />
                  </div>
                </div>
              </Card>
              <Card className="xl:col-span-2">
                <CardHeader title="Snapshot" meta="High-level relationship summary" />
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {[
                    ["Tickets", detail.tickets.length],
                    ["Invoices", detail.invoices.length],
                    ["Projects", detail.projects.length],
                    ["Tasks", detail.tasks.length]
                  ].map(([label, value]) => (
                    <div key={label as string} className="rounded-2xl border border-border p-4">
                      <p className="text-sm text-muted-foreground">{label}</p>
                      <p className="mt-2 text-2xl font-semibold">{value}</p>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          ) : null}

          {activeTab === "Tickets" ? (
            <Card>
              <CardHeader title="Tickets" meta="Customer support workload" />
              <div className="space-y-3">
                {detail.tickets.map((ticket) => (
                  <div
                    key={ticket.id}
                    className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 transition-all hover:border-slate-500/50 hover:bg-muted/20 md:flex-row md:items-center md:justify-between"
                  >
                    <div>
                      <p className="font-medium">{ticket.subject}</p>
                      <p className="mt-1 text-sm text-muted-foreground">{ticket.assignee}</p>
                    </div>
                    <div className="flex gap-2">
                      <Badge>{ticket.priority}</Badge>
                      <Badge>{ticket.status}</Badge>
                    </div>
                  </div>
                ))}
                {detail.tickets.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-border bg-muted/20 px-4 py-8 text-center text-sm text-muted-foreground">
                    No tickets linked to this customer.
                  </div>
                ) : null}
              </div>
            </Card>
          ) : null}

          {activeTab === "Invoices" ? (
            <Card>
              <CardHeader title="Invoices" meta="Billing history with VAT labeling" />
              <div className="space-y-3">
                {detail.invoices.map((invoice) => (
                  <div key={invoice.id} className="rounded-2xl border border-border bg-card p-4 transition-all hover:border-slate-500/50 hover:bg-muted/20">
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                      <div>
                        <p className="font-medium">{invoice.id}</p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {formatCurrency(invoice.amount)} | VAT {invoice.vatRate}%
                        </p>
                      </div>
                      <Badge>{invoice.status}</Badge>
                    </div>
                  </div>
                ))}
                {detail.invoices.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-border bg-muted/20 px-4 py-8 text-center text-sm text-muted-foreground">
                    No invoices available for this customer.
                  </div>
                ) : null}
              </div>
            </Card>
          ) : null}

          {activeTab === "Projects" ? (
            <Card>
              <CardHeader title="Projects" meta="Delivery status overview" />
              <div className="space-y-4">
                {detail.projects.map((project) => (
                  <div key={project.id} className="rounded-2xl border border-border bg-card p-4 transition-all hover:border-slate-500/50 hover:bg-muted/20">
                    <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="font-medium">{project.name}</p>
                        <p className="text-sm text-muted-foreground">{project.owner}</p>
                      </div>
                      <Badge>{project.health}</Badge>
                    </div>
                    <Progress value={project.progress} />
                  </div>
                ))}
                {detail.projects.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-border bg-muted/20 px-4 py-8 text-center text-sm text-muted-foreground">
                    No projects linked to this customer.
                  </div>
                ) : null}
              </div>
            </Card>
          ) : null}

          {activeTab === "Tasks" ? (
            <Card>
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <CardHeader title="Tasks" meta="Action items linked to this customer" />
                <Button onClick={openCreateTaskModal}>
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  Create Task
                </Button>
              </div>
              <div className="space-y-3">
                {detail.tasks.map((task) => (
                  <div key={task.id} className="rounded-2xl border border-border bg-card p-4 transition-all hover:border-slate-500/50 hover:bg-muted/20">
                    <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                      <div>
                        <p className="font-medium">{task.title}</p>
                        <p className="mt-1 text-sm text-muted-foreground">{task.description || "No description added."}</p>
                        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                          <span>Assigned to {task.assignedTo}</span>
                          <span>{task.dueDate ? `Due ${formatDate(task.dueDate)}` : "No due date"}</span>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge>{task.status}</Badge>
                        <Select value={task.status} onChange={(event) => updateCustomerTaskStatus(task, event.target.value as TaskStatus)}>
                          {taskStatusOptions.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </Select>
                      </div>
                    </div>
                    <div className="mt-4 flex flex-wrap justify-end gap-2">
                      <Button variant="secondary" onClick={() => openEditTaskModal(task)}>
                        Edit
                      </Button>
                      {task.status !== "Done" ? (
                        <Button variant="secondary" onClick={() => updateCustomerTaskStatus(task, "Done")}>
                          Mark as Done
                        </Button>
                      ) : null}
                      <Button variant="ghost" onClick={() => removeCustomerTask(task.id)}>
                        Delete
                      </Button>
                    </div>
                  </div>
                ))}
                {detail.tasks.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-border bg-muted/20 px-4 py-8 text-center text-sm text-muted-foreground">
                    No tasks linked to this customer yet.
                  </div>
                ) : null}
              </div>
            </Card>
          ) : null}

          {activeTab === "Timeline" ? (
            <Card>
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <CardHeader title="Timeline" meta="Unified activity feed across manual notes, calls, meetings, tasks, tickets, invoices, and system events." />
                <div className="flex flex-wrap gap-2">
                  <Button onClick={openCreateActivityModal}>
                    <CheckCircle2 className="mr-2 h-4 w-4" />
                    Log Activity
                  </Button>
                </div>
              </div>

              <div className="mb-6 flex flex-wrap gap-2">
                {timelineFilters.map((filter) => (
                  <button
                    key={filter.value}
                    type="button"
                    onClick={() => setTimelineFilter(filter.value)}
                    className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
                      timelineFilter === filter.value
                        ? "border-sky-500/40 bg-sky-500/10 text-sky-300"
                        : "border-border bg-background/60 text-muted-foreground hover:border-slate-500/50 hover:text-foreground"
                    }`}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>

              <div className="space-y-6">
                {(["Today", "Yesterday", "Earlier"] as const).map((groupLabel) => {
                  const items = groupedTimelineItems[groupLabel] ?? [];

                  if (items.length === 0) {
                    return null;
                  }

                  return (
                    <div key={groupLabel} className="space-y-3">
                      <p className="px-1 text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                        {groupLabel}
                      </p>
                      <div className="space-y-3">
                        {items.map((item, index) => {
                          const Icon = activityIcon(item.type);
                          const isLatest = groupLabel === "Today" && index === 0;
                          const isExpanded = expandedTimelineItems.includes(item.id);
                          const description = item.description || "No activity details.";
                          const isLongDescription = description.length > 120;

                          return (
                            <div
                              key={item.id}
                              className={`animate-timeline-in rounded-2xl border p-4 transition-all hover:border-slate-500/50 hover:bg-muted/20 hover:shadow-sm ${
                                isLatest ? "border-sky-500/40 bg-sky-500/5" : "border-border bg-card"
                              }`}
                            >
                              <div className="flex gap-4">
                                <div
                                  className={`mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border ${
                                    isLatest ? "border-sky-500/40 bg-sky-500/10 text-sky-300" : "border-border bg-background/70 text-muted-foreground"
                                  }`}
                                >
                                  <Icon className="h-4 w-4" />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                                    <div className="min-w-0 flex-1">
                                      <div className="flex flex-wrap items-center gap-2">
                                        <Badge>{item.type}</Badge>
                                        <Badge className={item.source === "Manual" ? "bg-slate-100 text-slate-700 dark:bg-slate-500/15 dark:text-slate-300" : "bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300"}>
                                          {item.source}
                                        </Badge>
                                        <p className="font-medium text-foreground">{item.title}</p>
                                        {item.status ? <Badge>{item.status}</Badge> : null}
                                      </div>
                                      <div className="mt-2">
                                        <p
                                          className="text-sm leading-6 text-muted-foreground"
                                          style={
                                            isExpanded
                                              ? undefined
                                              : {
                                                  display: "-webkit-box",
                                                  WebkitBoxOrient: "vertical",
                                                  WebkitLineClamp: 2,
                                                  overflow: "hidden"
                                                }
                                          }
                                        >
                                          {description}
                                        </p>
                                        {isLongDescription ? (
                                          <button
                                            type="button"
                                            onClick={() => toggleTimelineDescription(item.id)}
                                            className="mt-1 text-xs font-medium text-sky-300 transition-colors hover:text-sky-200"
                                          >
                                            {isExpanded ? "View less" : "View more"}
                                          </button>
                                        ) : null}
                                      </div>
                                      <p className="mt-3 text-xs text-muted-foreground">
                                        By: {item.createdBy} | {formatTimelineRelativeDate(item.createdAt, workspaceSettings)}
                                      </p>
                                    </div>
                                    <div className="flex shrink-0 flex-wrap items-center gap-1 sm:justify-end">
                                      <div className="text-xs text-muted-foreground">{formatTimelineTime(item.createdAt, workspaceSettings)}</div>
                                      {item.editable ? (
                                        <>
                                          <button
                                            type="button"
                                            title={`Edit ${item.title}`}
                                            aria-label={`Edit ${item.title}`}
                                            onClick={() => editTimelineActivity(item)}
                                            className="rounded-lg p-2 text-muted-foreground transition-all hover:bg-muted hover:text-foreground"
                                          >
                                            <Pencil className="h-4 w-4" />
                                          </button>
                                          <button
                                            type="button"
                                            title={`Delete ${item.title}`}
                                            aria-label={`Delete ${item.title}`}
                                            onClick={() => deleteTimelineActivity(item)}
                                            className="rounded-lg p-2 text-muted-foreground transition-all hover:bg-muted hover:text-rose-400"
                                          >
                                            <Trash2 className="h-4 w-4" />
                                          </button>
                                        </>
                                      ) : null}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}

                {filteredTimelineItems.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-border bg-muted/20 px-4 py-10 text-center">
                    <p className="text-sm text-muted-foreground">No activity yet</p>
                  </div>
                ) : null}
              </div>
            </Card>
          ) : null}
        </div>
      ) : null}

      <Modal open={activityModalOpen} title={editingActivityId ? "Edit Activity" : "Log Activity"} onClose={() => setActivityModalOpen(false)}>
        <div className="space-y-5">
          {activityError ? (
            <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{activityError}</div>
          ) : null}
          <div className="grid gap-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-foreground">Type</label>
              <Select value={activityForm.type} onChange={(event) => updateActivityForm("type", event.target.value as ActivityFormState["type"])}>
                <option value="Note">Note</option>
                <option value="Call">Call</option>
                <option value="Meeting">Meeting</option>
              </Select>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-foreground">Subject</label>
              <Input value={activityForm.subject} onChange={(event) => updateActivityForm("subject", event.target.value)} placeholder="Subject" />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-foreground">Message</label>
              <textarea
                value={activityForm.message}
                onChange={(event) => updateActivityForm("message", event.target.value)}
                placeholder="Message"
                className="min-h-[140px] w-full rounded-2xl border border-border bg-card px-4 py-3 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-slate-300 focus:ring-2 focus:ring-slate-200 dark:focus:border-slate-600 dark:focus:ring-slate-800"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-foreground">Date / Time</label>
              <Input
                type="datetime-local"
                value={activityForm.createdAt}
                onChange={(event) => updateActivityForm("createdAt", event.target.value)}
              />
            </div>
          </div>
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={() => setActivityModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={saveActivity}>Save Activity</Button>
          </div>
        </div>
      </Modal>

      <Modal open={taskModalOpen} title={editingTaskId ? "Edit Task" : "Create Task"} onClose={() => setTaskModalOpen(false)}>
        <div className="space-y-5">
          {taskError ? (
            <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{taskError}</div>
          ) : null}
          <div className="grid gap-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-foreground">Title</label>
              <Input value={taskForm.title} onChange={(event) => updateTaskForm("title", event.target.value)} placeholder="Task title" />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-foreground">Description</label>
              <textarea
                value={taskForm.description}
                onChange={(event) => updateTaskForm("description", event.target.value)}
                placeholder="Description"
                className="min-h-[140px] w-full rounded-2xl border border-border bg-card px-4 py-3 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-slate-300 focus:ring-2 focus:ring-slate-200 dark:focus:border-slate-600 dark:focus:ring-slate-800"
              />
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-foreground">Status</label>
                <Select value={taskForm.status} onChange={(event) => updateTaskForm("status", event.target.value as TaskStatus)}>
                  {taskStatusOptions.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-foreground">Assigned To</label>
                <Select value={taskForm.assignedTo} onChange={(event) => updateTaskForm("assignedTo", event.target.value)}>
                  {users.map((user) => (
                    <option key={user.id} value={user.name}>
                      {user.name}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-foreground">Due Date</label>
              <Input type="date" value={taskForm.dueDate} onChange={(event) => updateTaskForm("dueDate", event.target.value)} />
            </div>
          </div>
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={() => setTaskModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={saveTask}>Save</Button>
          </div>
        </div>
      </Modal>
    </PageShell>
  );
}

