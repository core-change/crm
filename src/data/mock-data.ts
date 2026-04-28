import {
  Activity,
  ActivityLogEntry,
  Company,
  Customer,
  Invoice,
  Lead,
  LeadPipelineStage,
  Project,
  RoleDefinition,
  ScheduledActivity,
  Task,
  Ticket,
  User
} from "@/types";

export const companies: Company[] = [
  { id: "co-1", name: "Implema BI AB", description: "Support and success accounts", accent: "bg-slate-900" },
  { id: "co-2", name: "Spearhead Consulting AB", description: "Payments and compliance workflows", accent: "bg-emerald-600" },
  { id: "co-3", name: "FocalPay Sweden AB", description: "Project delivery accounts", accent: "bg-sky-600" },
  { id: "co-4", name: "Core Change AB", description: "Core internal and enterprise customers", accent: "bg-amber-500" }
];

export const customers: Customer[] = [];

export const tickets: Ticket[] = [
  { id: "tic-1042", company: "Implema BI AB", customerId: "cus-1", subject: "Upgrade SLA workflow", status: "In Progress", priority: "High", assignee: "Sana Khan", updatedAt: "2026-04-09T12:00:00.000Z" },
  { id: "tic-1043", company: "Spearhead Consulting AB", customerId: "cus-2", subject: "Payment sync timeout", status: "Open", priority: "Critical", assignee: "Ali Raza", updatedAt: "2026-04-10T08:20:00.000Z" },
  { id: "tic-1044", company: "FocalPay Sweden AB", customerId: "cus-3", subject: "Reporting export mismatch", status: "Waiting", priority: "Medium", assignee: "Nina Ross", updatedAt: "2026-04-08T16:40:00.000Z" },
  { id: "tic-1045", company: "Core Change AB", customerId: "cus-4", subject: "Invoice PDF branding", status: "Resolved", priority: "Low", assignee: "Jules Park", updatedAt: "2026-04-07T10:00:00.000Z" }
];

export const invoices: Invoice[] = [
  {
    id: "inv-3001",
    company: "Implema BI AB",
    customerId: "cus-1",
    amount: 8400,
    invoiceDate: "2026-04-01",
    vatRate: 25,
    status: "Paid",
    dueDate: "2026-04-21",
    pdfUrl: "generated-client-side",
    items: [
      { label: "POS Subscription", quantity: 1, price: 5000, total: 5000 },
      { label: "Support", quantity: 1, price: 3400, total: 3400 }
    ]
  },
  {
    id: "inv-3002",
    company: "Spearhead Consulting AB",
    customerId: "cus-2",
    amount: 5400,
    invoiceDate: "2026-04-04",
    vatRate: 12,
    status: "Pending",
    dueDate: "2026-04-16",
    pdfUrl: "generated-client-side",
    items: [
      { label: "POS Subscription", quantity: 1, price: 4200, total: 4200 },
      { label: "Support", quantity: 1, price: 1200, total: 1200 }
    ]
  },
  {
    id: "inv-3003",
    company: "FocalPay Sweden AB",
    customerId: "cus-3",
    amount: 3200,
    invoiceDate: "2026-03-20",
    vatRate: 6,
    status: "Overdue",
    dueDate: "2026-04-03",
    pdfUrl: "generated-client-side",
    items: [
      { label: "Reporting Add-on", quantity: 1, price: 2200, total: 2200 },
      { label: "Support", quantity: 1, price: 1000, total: 1000 }
    ]
  },
  {
    id: "inv-3004",
    company: "Core Change AB",
    customerId: "cus-4",
    amount: 12600,
    invoiceDate: "2026-04-10",
    vatRate: 25,
    status: "Draft",
    dueDate: "2026-04-28",
    pdfUrl: "generated-client-side",
    items: [
      { label: "Enterprise Subscription", quantity: 1, price: 9800, total: 9800 },
      { label: "Support", quantity: 1, price: 2800, total: 2800 }
    ]
  }
];

export const projects: Project[] = [
  {
    id: "pro-1",
    company: "Implema BI AB",
    customerId: "cus-1",
    name: "Customer health cockpit",
    description: "Build a shared customer health workspace with reporting, SLA views, and onboarding signals.",
    progress: 72,
    owner: "Sana Khan",
    status: "In Progress",
    startDate: "2026-03-18",
    dueDate: "2026-05-10",
    health: "Healthy",
    userIds: ["usr-1"],
    tasks: [
      { id: "pt-1", name: "Finalize SLA widget", status: "Done", assignedUserId: "usr-1" },
      { id: "pt-2", name: "Review onboarding metrics", status: "In Progress", assignedUserId: "usr-1" }
    ],
    ticketIds: ["tic-1042"],
    activity: [
      { id: "pa-1", action: "Project created", createdAt: "2026-03-18T09:00:00.000Z" },
      { id: "pa-2", action: "Task updated: Review onboarding metrics", createdAt: "2026-04-09T11:30:00.000Z" },
      { id: "pa-3", action: "Status changed to In Progress", createdAt: "2026-03-22T14:10:00.000Z" }
    ]
  },
  {
    id: "pro-2",
    company: "Spearhead Consulting AB",
    customerId: "cus-2",
    name: "VAT automation rollout",
    description: "Launch billing automation and validation rules for the finance team.",
    progress: 44,
    owner: "Ali Raza",
    status: "Planning",
    startDate: "2026-04-08",
    dueDate: "2026-05-22",
    health: "Watch",
    userIds: ["usr-2"],
    tasks: [
      { id: "pt-3", name: "Map VAT edge cases", status: "Todo", assignedUserId: "usr-2" },
      { id: "pt-4", name: "Prepare rollout checklist", status: "In Progress", assignedUserId: "usr-2" }
    ],
    ticketIds: ["tic-1043"],
    activity: [
      { id: "pa-4", action: "Project created", createdAt: "2026-04-08T10:00:00.000Z" },
      { id: "pa-5", action: "Task updated: Prepare rollout checklist", createdAt: "2026-04-10T12:20:00.000Z" },
      { id: "pa-6", action: "Status changed to Planning", createdAt: "2026-04-08T10:30:00.000Z" }
    ]
  },
  {
    id: "pro-3",
    company: "FocalPay Sweden AB",
    customerId: "cus-3",
    name: "Data migration sprint",
    description: "Stabilize migration tooling and align exports before customer handoff.",
    progress: 28,
    owner: "Nina Ross",
    status: "In Progress",
    startDate: "2026-03-25",
    dueDate: "2026-05-05",
    health: "Risk",
    userIds: ["usr-3"],
    tasks: [
      { id: "pt-5", name: "Validate export parity", status: "In Progress", assignedUserId: "usr-3" },
      { id: "pt-6", name: "Document rollback plan", status: "Todo", assignedUserId: "usr-3" }
    ],
    ticketIds: ["tic-1044"],
    activity: [
      { id: "pa-7", action: "Project created", createdAt: "2026-03-25T09:40:00.000Z" },
      { id: "pa-8", action: "Status changed to In Progress", createdAt: "2026-03-28T13:15:00.000Z" },
      { id: "pa-9", action: "Task updated: Validate export parity", createdAt: "2026-04-08T16:00:00.000Z" }
    ]
  },
  {
    id: "pro-4",
    company: "Core Change AB",
    customerId: "cus-4",
    name: "Enterprise workspace launch",
    description: "Coordinate launch assets, enable portal workflows, and polish enterprise onboarding.",
    progress: 86,
    owner: "Jules Park",
    status: "Completed",
    startDate: "2026-02-10",
    dueDate: "2026-04-29",
    health: "Healthy",
    userIds: ["usr-4"],
    tasks: [
      { id: "pt-7", name: "Ship portal polish", status: "Done", assignedUserId: "usr-4" },
      { id: "pt-8", name: "Approve launch assets", status: "Done", assignedUserId: "usr-4" }
    ],
    ticketIds: ["tic-1045"],
    activity: [
      { id: "pa-10", action: "Project created", createdAt: "2026-02-10T08:30:00.000Z" },
      { id: "pa-11", action: "Task updated: Ship portal polish", createdAt: "2026-04-09T09:10:00.000Z" },
      { id: "pa-12", action: "Status changed to Completed", createdAt: "2026-04-10T17:00:00.000Z" }
    ]
  }
];

export const tasks: Task[] = [
  {
    id: "tsk-1",
    projectId: "pro-1",
    company: "Implema BI AB",
    customerId: "cus-1",
    title: "Review Q2 onboarding journey",
    description: "Validate onboarding milestones and prepare next-quarter follow-up notes.",
    relatedToType: "Customer",
    relatedToId: "cus-1",
    assignedTo: "Sana Khan",
    status: "In Progress",
    dueDate: "2026-04-12",
    createdBy: "Admin",
    createdAt: "2026-04-02T09:00:00.000Z"
  },
  {
    id: "tsk-2",
    projectId: "pro-2",
    company: "Spearhead Consulting AB",
    customerId: "cus-2",
    title: "Confirm VAT mapping with finance",
    description: "Review automation edge cases with the finance team before rollout.",
    relatedToType: "Customer",
    relatedToId: "cus-2",
    assignedTo: "Ali Raza",
    status: "Done",
    dueDate: "2026-04-08",
    createdBy: "Admin",
    createdAt: "2026-04-03T10:30:00.000Z"
  },
  {
    id: "tsk-3",
    projectId: "pro-3",
    company: "FocalPay Sweden AB",
    customerId: "cus-3",
    title: "Prepare incident retrospective",
    description: "Summarize migration blockers and next steps after the export mismatch issue.",
    relatedToType: "Customer",
    relatedToId: "cus-3",
    assignedTo: "Nina Ross",
    status: "Not Started",
    dueDate: "2026-04-11",
    createdBy: "Admin",
    createdAt: "2026-04-04T12:00:00.000Z"
  },
  {
    id: "tsk-4",
    projectId: "pro-4",
    company: "Core Change AB",
    customerId: "cus-4",
    title: "Ship customer portal polish",
    description: "Finalize the last launch polish items before portal handoff.",
    relatedToType: "Customer",
    relatedToId: "cus-4",
    assignedTo: "Jules Park",
    status: "In Progress",
    dueDate: "2026-04-19",
    createdBy: "Admin",
    createdAt: "2026-04-05T14:20:00.000Z"
  },
  {
    id: "tsk-5",
    company: "Implema BI AB",
    title: "Follow up with Polar Metrics",
    description: "Call the lead after the discovery deck is reviewed.",
    relatedToType: "Lead",
    relatedToId: "lead-1",
    assignedTo: "Admin",
    status: "Not Started",
    dueDate: "2026-04-18",
    createdBy: "Admin",
    createdAt: "2026-04-12T09:15:00.000Z"
  }
];

export const activities: Activity[] = [
  { id: "act-1", company: "Implema BI AB", customerId: "cus-1", actor: "Sana Khan", action: "updated", target: "Northwind Labs onboarding checklist", createdAt: "2026-04-10T07:12:00.000Z" },
  { id: "act-2", company: "Spearhead Consulting AB", customerId: "cus-2", actor: "Ali Raza", action: "opened", target: "ticket tic-1043", createdAt: "2026-04-10T08:20:00.000Z" },
  { id: "act-3", company: "FocalPay Sweden AB", customerId: "cus-3", actor: "Nina Ross", action: "shared", target: "risk review summary", createdAt: "2026-04-09T15:05:00.000Z" },
  { id: "act-4", company: "Core Change AB", customerId: "cus-4", actor: "Jules Park", action: "approved", target: "invoice inv-3004", createdAt: "2026-04-09T09:48:00.000Z" }
];

export const activityLogEntries: ActivityLogEntry[] = [
  {
    id: "activity-call-cus-1",
    type: "Call",
    subject: "Follow-up call",
    message: "Discussed onboarding milestones and support expectations for the next rollout phase.",
    customerId: "cus-1",
    createdBy: "Admin",
    createdAt: "2026-04-12T14:30:00.000Z"
  },
  {
    id: "activity-note-cus-1",
    type: "Note",
    subject: "Customer feedback",
    message: "Requested clarification around invoice scheduling before the next finance review.",
    customerId: "cus-1",
    createdBy: "Admin",
    createdAt: "2026-04-11T10:15:00.000Z"
  },
  {
    id: "activity-note-cus-2",
    type: "Note",
    subject: "VAT rollout note",
    message: "Finance team wants the billing validation checklist shared before go-live.",
    customerId: "cus-2",
    createdBy: "Ali Raza",
    createdAt: "2026-04-10T09:05:00.000Z"
  }
];

export const scheduledActivities: ScheduledActivity[] = [
  {
    id: "sca-1",
    company: "Implema BI AB",
    title: "Sales follow-up with Polar Metrics",
    type: "Call",
    priority: "High",
    status: "Not Started",
    dueDate: "2026-04-14",
    description: "Confirm reporting requirements and timeline for the next discovery step.",
    linkedTo: { leadId: "lead-1" }
  },
  {
    id: "sca-2",
    company: "Spearhead Consulting AB",
    title: "VAT rollout workshop",
    type: "Meeting",
    priority: "Medium",
    status: "In Progress",
    dueDate: "2026-04-15",
    description: "Internal alignment session for rollout readiness and outstanding finance decisions.",
    linkedTo: { projectId: "pro-2", customerId: "cus-2" }
  },
  {
    id: "sca-3",
    company: "FocalPay Sweden AB",
    title: "Validate export parity task review",
    type: "Task",
    priority: "High",
    status: "In Progress",
    dueDate: "2026-04-16",
    description: "Review the current export mismatch findings before stakeholder sync.",
    linkedTo: { taskId: "tsk-3", projectId: "pro-3", customerId: "cus-3" }
  },
  {
    id: "sca-4",
    company: "Core Change AB",
    title: "Enterprise launch checkpoint",
    type: "Meeting",
    priority: "Low",
    status: "Done",
    dueDate: "2026-04-11",
    description: "Launch checkpoint with account team and portal owners.",
    linkedTo: { projectId: "pro-4", customerId: "cus-4" }
  },
  {
    id: "sca-5",
    company: "Implema BI AB",
    title: "Customer onboarding follow-up",
    type: "Call",
    priority: "Medium",
    status: "Not Started",
    dueDate: "2026-04-18",
    description: "Check decision timing and share onboarding outline after commercial sign-off.",
    linkedTo: { leadId: "lead-5" }
  },
  {
    id: "sca-6",
    company: "Implema BI AB",
    title: "Finalize SLA widget review",
    type: "Task",
    priority: "Low",
    status: "Done",
    dueDate: "2026-04-13",
    description: "Close the review cycle and capture notes for the health cockpit team.",
    linkedTo: { projectId: "pro-1", taskId: "tsk-1", customerId: "cus-1" }
  }
];

export const leadStages: LeadPipelineStage[] = [];

export const leads: Lead[] = [];

export const users: User[] = [
  { id: "usr-1", name: "Sana Khan", role: "Admin", company: "Implema BI AB", companyAccess: ["Implema BI AB", "Spearhead Consulting AB", "FocalPay Sweden AB", "Core Change AB"], email: "sana@corechange-crm.dev", status: "Online" },
  { id: "usr-2", name: "Ali Raza", role: "Support", company: "Spearhead Consulting AB", companyAccess: ["Spearhead Consulting AB", "Implema BI AB"], email: "ali@corechange-crm.dev", status: "Busy" },
  { id: "usr-3", name: "Nina Ross", role: "Developer", company: "FocalPay Sweden AB", companyAccess: ["FocalPay Sweden AB"], email: "nina@corechange-crm.dev", status: "Online" },
  { id: "usr-4", name: "Jules Park", role: "Sales", company: "Core Change AB", companyAccess: ["Core Change AB", "Implema BI AB"], email: "jules@corechange-crm.dev", status: "Offline" }
];

export const roles: RoleDefinition[] = [
  {
    id: "role-admin",
    name: "Admin",
    description: "Full workspace access across every CRM module.",
    permissions: [
      { module: "Dashboard", view: true, create: true, edit: true, delete: true },
      { module: "Companies", view: true, create: true, edit: true, delete: true },
      { module: "Customers", view: true, create: true, edit: true, delete: true },
      { module: "Tickets", view: true, create: true, edit: true, delete: true },
      { module: "Invoices", view: true, create: true, edit: true, delete: true },
      { module: "Projects", view: true, create: true, edit: true, delete: true },
      { module: "Tasks", view: true, create: true, edit: true, delete: true },
      { module: "Users", view: true, create: true, edit: true, delete: true },
      { module: "Reports", view: true, create: true, edit: true, delete: true }
    ]
  },
  {
    id: "role-support",
    name: "Support",
    description: "Customer-facing access with limited destructive actions.",
    permissions: [
      { module: "Dashboard", view: true, create: false, edit: false, delete: false },
      { module: "Companies", view: true, create: false, edit: false, delete: false },
      { module: "Customers", view: true, create: true, edit: true, delete: false },
      { module: "Tickets", view: true, create: true, edit: true, delete: false },
      { module: "Invoices", view: true, create: false, edit: false, delete: false },
      { module: "Projects", view: true, create: false, edit: false, delete: false },
      { module: "Tasks", view: true, create: true, edit: true, delete: false },
      { module: "Users", view: true, create: false, edit: false, delete: false },
      { module: "Reports", view: true, create: false, edit: false, delete: false }
    ]
  },
  {
    id: "role-developer",
    name: "Developer",
    description: "Delivery and implementation access across active workspaces.",
    permissions: [
      { module: "Dashboard", view: true, create: false, edit: false, delete: false },
      { module: "Companies", view: true, create: false, edit: false, delete: false },
      { module: "Customers", view: true, create: false, edit: false, delete: false },
      { module: "Tickets", view: true, create: true, edit: true, delete: false },
      { module: "Invoices", view: true, create: false, edit: false, delete: false },
      { module: "Projects", view: true, create: true, edit: true, delete: false },
      { module: "Tasks", view: true, create: true, edit: true, delete: false },
      { module: "Users", view: false, create: false, edit: false, delete: false },
      { module: "Reports", view: true, create: false, edit: false, delete: false }
    ]
  },
  {
    id: "role-sales",
    name: "Sales",
    description: "Pipeline and customer growth access with limited operations controls.",
    permissions: [
      { module: "Dashboard", view: true, create: false, edit: false, delete: false },
      { module: "Companies", view: true, create: true, edit: true, delete: false },
      { module: "Customers", view: true, create: true, edit: true, delete: false },
      { module: "Tickets", view: true, create: false, edit: false, delete: false },
      { module: "Invoices", view: true, create: true, edit: false, delete: false },
      { module: "Projects", view: true, create: false, edit: false, delete: false },
      { module: "Tasks", view: true, create: false, edit: false, delete: false },
      { module: "Users", view: false, create: false, edit: false, delete: false },
      { module: "Reports", view: true, create: false, edit: false, delete: false }
    ]
  }
];
