import {
  activityLogEntries,
  companies,
  customers,
  leadStages,
  leads,
  roles
} from "@/data/mock-data";
import { useAppStore } from "@/store/app-store";
import { CompanyCode, Customer } from "@/types";

function byCompany<T extends { company: Exclude<CompanyCode, "ALL"> }>(items: T[], company: CompanyCode) {
  if (company === "ALL") {
    return items;
  }

  return items.filter((item) => item.company === company);
}

function getCustomerScopedItems(customer: Customer) {
  const state = useAppStore.getState();

  return {
    tickets: byCompany(state.tickets, customer.company).filter((item) => item.customerId === customer.id),
    invoices: byCompany(state.invoices, customer.company).filter((item) => item.customerId === customer.id),
    projects: byCompany(state.projects, customer.company).filter((item) => item.customerId === customer.id),
    tasks: byCompany(state.tasks, customer.company).filter(
      (item) => (item.relatedToType === "Customer" && item.relatedToId === customer.id) || item.customerId === customer.id
    ),
    scheduledActivities: byCompany(state.scheduledActivities, customer.company).filter(
      (item) => item.linkedTo.customerId === customer.id
    ),
    activityLogs: (state.activityLogs ?? activityLogEntries).filter((item) => item.customerId === customer.id)
  };
}

export const crmService = {
  getCompanies: () => companies,
  getLeadStages: (companyId: string) =>
    (useAppStore.getState().leadStages ?? leadStages)
      .filter((stage) => stage.companyId === companyId)
      .sort((left, right) => left.order - right.order),
  getLeadStageDeleteBlockers: (stageId: string) => {
    const state = useAppStore.getState();
    const stage = (state.leadStages ?? leadStages).find((item) => item.id === stageId);

    if (!stage) {
      return ["Stage not found."];
    }

    const activeLeadCount = (state.leads ?? leads).filter(
      (lead) => lead.company === companies.find((company) => company.id === stage.companyId)?.name && lead.stage === stage.name
    ).length;

    return activeLeadCount > 0 ? ["Cannot delete stage with active leads"] : [];
  },
  getCustomers: (company: CompanyCode, search = "") =>
    byCompany(useAppStore.getState().customers ?? customers, company).filter((item) =>
      `${item.name} ${item.contact} ${item.email} ${item.phone}`.toLowerCase().includes(search.toLowerCase())
    ),
  getCustomerById: (id: string) => (useAppStore.getState().customers ?? customers).find((item) => item.id === id),
  getCustomerWorkspace: (customerId: string) => {
    const customer = (useAppStore.getState().customers ?? customers).find((item) => item.id === customerId);

    if (!customer) {
      return null;
    }

    return {
      customer,
      ...getCustomerScopedItems(customer)
    };
  },
  getCustomerInvoices: (customerId: string) => useAppStore.getState().invoices.filter((item) => item.customerId === customerId),
  getCustomerDeleteBlockers: (customerId: string) => {
    const state = useAppStore.getState();
    const customer = (state.customers ?? customers).find((item) => item.id === customerId);

    if (!customer) {
      return [];
    }

    const blockers: string[] = [];
    const activeInvoices = state.invoices.filter((invoice) => invoice.customerId === customerId && invoice.status !== "Paid");

    if (activeInvoices.length > 0) {
      blockers.push("Customer has active invoices.");
    }

    if (customer.status === "Active") {
      blockers.push("Customer is marked as Active.");
    }

    return blockers;
  },
  getLeads: (company: CompanyCode) => byCompany(useAppStore.getState().leads ?? leads, company),
  getTickets: (company: CompanyCode) => byCompany(useAppStore.getState().tickets, company),
  getInvoices: (company: CompanyCode) => byCompany(useAppStore.getState().invoices, company),
  getProjects: (company: CompanyCode) => byCompany(useAppStore.getState().projects, company),
  getTasks: (company: CompanyCode) => byCompany(useAppStore.getState().tasks, company),
  getActivities: (company: CompanyCode) => byCompany(useAppStore.getState().scheduledActivities, company),
  getActivityLogs: (customerId: string) =>
    (useAppStore.getState().activityLogs ?? activityLogEntries).filter((item) => item.customerId === customerId),
  getUsers: (company: CompanyCode) => byCompany(useAppStore.getState().users, company),
  getRoles: () => useAppStore.getState().roles ?? roles
};
