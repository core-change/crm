export type CompanyCode = string;
export interface AuthUser {
  id: string;
  name: string;
  email: string;
  roles?: string[];
}

export type CustomerStatus = "Active" | "Onboarding" | "At Risk" | "Inactive";
export type TicketStatus = "Open" | "In Progress" | "Waiting" | "Resolved";
export type Priority = "Low" | "Medium" | "High" | "Critical";
export type InvoiceStatus = "Paid" | "Pending" | "Overdue" | "Draft";
export type UserRole = "Admin" | "Support" | "Developer" | "Sales";
export type ProjectStatus = "Planning" | "In Progress" | "Completed";
export type ProjectHealth = "Healthy" | "Watch" | "Risk";
export type ProjectTaskStatus = "Todo" | "In Progress" | "Done";
export type TaskStatus = "Not Started" | "In Progress" | "Done";
export type TaskRelatedToType = "Customer" | "Lead";
export type ActivityType = "Meeting" | "Call" | "Task";
export type ActivityStatus = "Not Started" | "In Progress" | "Done";
export type ActivityLogType = "Note" | "Call" | "Meeting" | "System";
export type LeadStage = string;
export type LeadSource = "Website" | "Referral" | "Cold Call" | "Other";
export type PermissionModule =
  | "Dashboard"
  | "Companies"
  | "Customers"
  | "Tickets"
  | "Invoices"
  | "Projects"
  | "Tasks"
  | "Users"
  | "Reports";

export interface InvoiceItem {
  label: string;
  quantity: number;
  price: number;
  total: number;
}

export interface Company {
  id: string;
  name: string;
  description: string;
  accent: string;
}

export interface Customer {
  id: string;
  company: string;
  name: string;
  contact: string;
  phone: string;
  email: string;
  technicalContactPerson?: string;
  technicalContactEmail?: string;
  technicalContactPhoneNumber?: string;
  status: CustomerStatus;
  industry: string;
  value: number;
  joinedAt: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  billingContact?: string;
  billingEmail?: string;
  installationAddress?: string;
  billingAddress?: string;
  invoiceEmail?: string;
  licenseAgreement?: "No" | "Monthly license" | "Quarterly license" | "Half-year license" | "Yearly license";
  smsCostInclOre?: number;
  premiumSmsProfitPercent?: number;
  cleancashPeriod?: "Monthly" | "Quarterly" | "Half-yearly" | "Yearly";
  cleancashStartDate?: string;
  moblinkGuid?: string;
  vatNumber?: string;
  paymentTerms?: string;
  smsNumber?: string;
  smsOptIn?: boolean;
  smsEnabled?: boolean;
  portalAccess?: boolean;
  preferredLanguage?: string;
  timezone?: string;
  internalNotes?: string;
  createdBy?: string;
  createdAt?: string;
}

export interface Ticket {
  id: string;
  company: string;
  customerId: string;
  subject: string;
  issueType?: string;
  description?: string;
  status: TicketStatus;
  priority: Priority;
  assignee: string;
  createdBy?: string;
  createdAt?: string;
  updatedAt: string;
}

export interface Invoice {
  recordId?: string;
  id: string;
  company: string;
  customerId: string;
  amount: number;
  invoiceDate: string;
  vatRate: 6 | 12 | 25;
  status: InvoiceStatus;
  dueDate: string;
  pdfUrl: string;
  items: InvoiceItem[];
  createdBy?: string;
  createdAt?: string;
}

export interface Project {
  id: string;
  company: string;
  customerId: string;
  name: string;
  description: string;
  progress: number;
  owner: string;
  status: ProjectStatus;
  startDate: string;
  dueDate: string;
  health: ProjectHealth;
  userIds: string[];
  tasks: ProjectTask[];
  ticketIds: string[];
  activity: ProjectActivity[];
}

export interface ProjectTask {
  id: string;
  name: string;
  status: ProjectTaskStatus;
  assignedUserId: string;
}

export interface ProjectActivity {
  id: string;
  action: string;
  createdAt: string;
}

export interface Task {
  id: string;
  company: string;
  projectId?: string;
  customerId?: string;
  title: string;
  description?: string;
  relatedToType: TaskRelatedToType;
  relatedToId: string;
  assignedTo: string;
  status: TaskStatus;
  dueDate?: string;
  createdBy?: string;
  createdAt?: string;
}

export interface Activity {
  id: string;
  company: string;
  customerId?: string;
  actor: string;
  action: string;
  target: string;
  createdAt: string;
}

export interface ActivityLogEntry {
  id: string;
  type: ActivityLogType;
  subject: string;
  message: string;
  customerId: string;
  createdBy: string;
  createdAt: string;
}

export interface ScheduledActivity {
  id: string;
  company: string;
  title: string;
  type: ActivityType;
  priority: Extract<Priority, "Low" | "Medium" | "High">;
  status: ActivityStatus;
  dueDate: string;
  description?: string;
  linkedTo: {
    leadId?: string;
    projectId?: string;
    taskId?: string;
    customerId?: string;
  };
  createdBy?: string;
  createdAt?: string;
}

export interface LeadActivity {
  id: string;
  action: string;
  createdAt: string;
  createdBy?: string;
}

export interface LeadPipelineStage {
  id: string;
  name: string;
  order: number;
  companyId: string;
  company?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Lead {
  id: string;
  companyName: string;
  contact: string;
  email: string;
  phone: string;
  industry: string;
  source: LeadSource;
  stage: LeadStage;
  stageId?: string;
  value: number;
  company: string;
  notes: string;
  activity: LeadActivity[];
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  company: string;
  companyAccess: string[];
  email: string;
  status: "Online" | "Busy" | "Offline" | "Active" | "Inactive";
}

export interface RolePermission {
  module: PermissionModule;
  view: boolean;
  create: boolean;
  edit: boolean;
  delete: boolean;
}

export interface RoleDefinition {
  id: string;
  name: UserRole;
  description: string;
  permissions: RolePermission[];
}
