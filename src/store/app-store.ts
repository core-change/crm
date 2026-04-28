"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  activityLogEntries as seedActivityLogEntries,
  companies as seedCompanies,
  roles as seedRoles
} from "@/data/mock-data";
import {
  ActivityLogEntry,
  AuthUser,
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
import { CompanyCode } from "@/types";
import { WorkspaceSettings, defaultWorkspaceSettings } from "@/lib/workspace-settings";

interface AppState {
  companies: Company[];
  leadStages: LeadPipelineStage[];
  customers: Customer[];
  tickets: Ticket[];
  invoices: Invoice[];
  scheduledActivities: ScheduledActivity[];
  activityLogs: ActivityLogEntry[];
  leads: Lead[];
  projects: Project[];
  tasks: Task[];
  users: User[];
  roles: RoleDefinition[];
  selectedCompany: CompanyCode;
  globalSearch: string;
  workspaceSettings: WorkspaceSettings;
  currentUser: AuthUser | null;
  authReady: boolean;
  addCompany: (company: Company) => void;
  setCompanies: (companies: Company[]) => void;
  updateCompany: (companyId: string, updates: Partial<Company>) => void;
  deleteCompany: (companyId: string) => void;
  setLeadStages: (stages: LeadPipelineStage[]) => void;
  setCustomers: (customers: Customer[]) => void;
  setLeads: (leads: Lead[]) => void;
  createCustomer: (customer: Customer) => void;
  createTicket: (ticket: Ticket) => void;
  setTickets: (tickets: Ticket[]) => void;
  updateTicket: (ticketId: string, updates: Partial<Ticket>) => void;
  deleteTicket: (ticketId: string) => void;
  createInvoice: (invoice: Invoice) => void;
  setInvoices: (invoices: Invoice[]) => void;
  deleteInvoice: (invoiceId: string) => void;
  createLeadStage: (stage: LeadPipelineStage) => void;
  updateCustomer: (customerId: string, updates: Partial<Customer>) => void;
  deleteCustomer: (customerId: string) => void;
  updateLeadStage: (stageId: string, updates: Partial<LeadPipelineStage>) => void;
  deleteLeadStage: (stageId: string) => void;
  reorderLeadStages: (companyId: string, orderedStageIds: string[]) => void;
  createScheduledActivity: (activity: ScheduledActivity) => void;
  setScheduledActivities: (activities: ScheduledActivity[]) => void;
  deleteScheduledActivity: (activityId: string) => void;
  createLead: (lead: Lead) => void;
  createProject: (project: Project) => void;
  setProjects: (projects: Project[]) => void;
  updateProject: (projectId: string, updates: Partial<Project>) => void;
  deleteProject: (projectId: string) => void;
  createTask: (task: Task) => void;
  setTasks: (tasks: Task[]) => void;
  createUser: (user: User) => void;
  setUsers: (users: User[]) => void;
  createActivityLog: (activity: ActivityLogEntry) => void;
  updateActivityLog: (activityId: string, updates: Partial<ActivityLogEntry>) => void;
  deleteActivityLog: (activityId: string) => void;
  updateScheduledActivity: (activityId: string, updates: Partial<ScheduledActivity>) => void;
  updateLead: (leadId: string, updates: Partial<Lead>) => void;
  deleteLead: (leadId: string) => void;
  updateUser: (userId: string, updates: Partial<User>) => void;
  updateRole: (roleName: RoleDefinition["name"], permissions: RoleDefinition["permissions"]) => void;
  updateTask: (taskId: string, updates: Partial<Task>) => void;
  deleteTask: (taskId: string) => void;
  setSelectedCompany: (company: CompanyCode) => void;
  setGlobalSearch: (value: string) => void;
  setCurrentUser: (user: AuthUser | null) => void;
  setAuthReady: (value: boolean) => void;
  updateWorkspaceSettings: (updates: Partial<WorkspaceSettings>) => void;
  toggleDarkMode: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      companies: seedCompanies,
      leadStages: [],
      customers: [],
      tickets: [],
      invoices: [],
      scheduledActivities: [],
      activityLogs: seedActivityLogEntries,
      leads: [],
      projects: [],
      tasks: [],
      users: [],
      roles: seedRoles,
      selectedCompany: "ALL",
      globalSearch: "",
      workspaceSettings: defaultWorkspaceSettings,
      currentUser: null,
      authReady: false,
      addCompany: (company) =>
        set((state) => ({
          companies: [...state.companies, company]
        })),
      setCompanies: (companies) => set({ companies }),
      updateCompany: (companyId, updates) =>
        set((state) => ({
          companies: state.companies.map((company) => (company.id === companyId ? { ...company, ...updates } : company))
        })),
      deleteCompany: (companyId) =>
        set((state) => ({
          companies: state.companies.filter((company) => company.id !== companyId)
        })),
      setLeadStages: (leadStages) => set({ leadStages }),
      setCustomers: (customers) => set({ customers }),
      setLeads: (leads) => set({ leads }),
      createCustomer: (customer) =>
        set((state) => ({
          customers: [customer, ...state.customers]
        })),
      createTicket: (ticket) =>
        set((state) => ({
          tickets: [ticket, ...state.tickets]
        })),
      setTickets: (tickets) => set({ tickets }),
      updateTicket: (ticketId, updates) =>
        set((state) => ({
          tickets: state.tickets.map((ticket) => (ticket.id === ticketId ? { ...ticket, ...updates } : ticket))
        })),
      deleteTicket: (ticketId) =>
        set((state) => ({
          tickets: state.tickets.filter((ticket) => ticket.id !== ticketId)
        })),
      createInvoice: (invoice) =>
        set((state) => ({
          invoices: [invoice, ...state.invoices]
        })),
      setInvoices: (invoices) => set({ invoices }),
      deleteInvoice: (invoiceId) =>
        set((state) => ({
          invoices: state.invoices.filter((invoice) => (invoice.recordId ?? invoice.id) !== invoiceId)
        })),
      createLeadStage: (stage) =>
        set((state) => ({
          leadStages: [...state.leadStages, stage].sort((left, right) => left.order - right.order)
        })),
      updateCustomer: (customerId, updates) =>
        set((state) => ({
          customers: state.customers.map((customer) => (customer.id === customerId ? { ...customer, ...updates } : customer))
        })),
      deleteCustomer: (customerId) =>
        set((state) => ({
          customers: state.customers.filter((customer) => customer.id !== customerId)
        })),
      updateLeadStage: (stageId, updates) =>
        set((state) => ({
          leadStages: state.leadStages
            .map((stage) => (stage.id === stageId ? { ...stage, ...updates } : stage))
            .sort((left, right) => left.order - right.order)
        })),
      deleteLeadStage: (stageId) =>
        set((state) => ({
          leadStages: state.leadStages.filter((stage) => stage.id !== stageId)
        })),
      reorderLeadStages: (companyId, orderedStageIds) =>
        set((state) => {
          const orderMap = new Map(orderedStageIds.map((id, index) => [id, index + 1]));

          return {
            leadStages: state.leadStages
              .map((stage) =>
                stage.companyId === companyId && orderMap.has(stage.id)
                  ? { ...stage, order: orderMap.get(stage.id) ?? stage.order }
                  : stage
              )
              .sort((left, right) => left.order - right.order)
          };
        }),
      createScheduledActivity: (activity) =>
        set((state) => ({
          scheduledActivities: [activity, ...state.scheduledActivities]
        })),
      setScheduledActivities: (scheduledActivities) => set({ scheduledActivities }),
      deleteScheduledActivity: (activityId) =>
        set((state) => ({
          scheduledActivities: state.scheduledActivities.filter((activity) => activity.id !== activityId)
        })),
      createLead: (lead) =>
        set((state) => ({
          leads: [lead, ...state.leads]
        })),
      createProject: (project) =>
        set((state) => ({
          projects: [project, ...state.projects]
        })),
      setProjects: (projects) => set({ projects }),
      updateProject: (projectId, updates) =>
        set((state) => ({
          projects: state.projects.map((project) => (project.id === projectId ? { ...project, ...updates } : project))
        })),
      deleteProject: (projectId) =>
        set((state) => ({
          projects: state.projects.filter((project) => project.id !== projectId)
        })),
      createTask: (task) =>
        set((state) => ({
          tasks: [task, ...state.tasks]
        })),
      setTasks: (tasks) => set({ tasks }),
      createUser: (user) =>
        set((state) => ({
          users: [user, ...state.users]
        })),
      setUsers: (users) => set({ users }),
      createActivityLog: (activity) =>
        set((state) => ({
          activityLogs: [activity, ...state.activityLogs].sort(
            (left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime()
          )
        })),
      updateActivityLog: (activityId, updates) =>
        set((state) => ({
          activityLogs: state.activityLogs
            .map((activity) => (activity.id === activityId ? { ...activity, ...updates } : activity))
            .sort((left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime())
        })),
      deleteActivityLog: (activityId) =>
        set((state) => ({
          activityLogs: state.activityLogs.filter((activity) => activity.id !== activityId)
        })),
      updateScheduledActivity: (activityId, updates) =>
        set((state) => ({
          scheduledActivities: state.scheduledActivities.map((activity) =>
            activity.id === activityId ? { ...activity, ...updates } : activity
          )
        })),
      updateLead: (leadId, updates) =>
        set((state) => ({
          leads: state.leads.map((lead) => (lead.id === leadId ? { ...lead, ...updates } : lead))
        })),
      deleteLead: (leadId) =>
        set((state) => ({
          leads: state.leads.filter((lead) => lead.id !== leadId)
        })),
      updateUser: (userId, updates) =>
        set((state) => ({
          users: state.users.map((user) => (user.id === userId ? { ...user, ...updates } : user))
        })),
      updateRole: (roleName, permissions) =>
        set((state) => ({
          roles: state.roles.map((role) => (role.name === roleName ? { ...role, permissions } : role))
        })),
      updateTask: (taskId, updates) =>
        set((state) => ({
          tasks: state.tasks.map((task) => (task.id === taskId ? { ...task, ...updates } : task))
        })),
      deleteTask: (taskId) =>
        set((state) => ({
          tasks: state.tasks.filter((task) => task.id !== taskId)
        })),
      setSelectedCompany: (selectedCompany) => set({ selectedCompany }),
      setGlobalSearch: (globalSearch) => set({ globalSearch }),
      setCurrentUser: (currentUser) => set({ currentUser }),
      setAuthReady: (authReady) => set({ authReady }),
      updateWorkspaceSettings: (updates) =>
        set((state) => ({
          workspaceSettings: {
            ...state.workspaceSettings,
            ...updates
          }
        })),
      toggleDarkMode: () =>
        set((state) => ({
          workspaceSettings: {
            ...state.workspaceSettings,
            theme: state.workspaceSettings.theme === "dark" ? "light" : "dark"
          }
        }))
    }),
    {
      name: "corechange-crm-app-store",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        workspaceSettings: state.workspaceSettings
      })
    }
  )
);
