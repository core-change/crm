import { crmService } from "@/services/crm-service";
import type { Customer, Invoice, Ticket } from "@/types";

type ListQuery = {
  page?: number;
  pageSize?: number;
  search?: string;
};

type PaginatedResult<T> = {
  data: T[];
  page: number;
  pageSize: number;
  total: number;
};

const DEFAULT_PAGE = 1;
const DEFAULT_PAGE_SIZE = 10;

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

function paginate<T>(items: T[], query?: ListQuery): PaginatedResult<T> {
  const page = query?.page ?? DEFAULT_PAGE;
  const pageSize = query?.pageSize ?? DEFAULT_PAGE_SIZE;
  const startIndex = (page - 1) * pageSize;

  return {
    data: items.slice(startIndex, startIndex + pageSize),
    page,
    pageSize,
    total: items.length
  };
}

export async function getCustomers(query?: ListQuery): Promise<PaginatedResult<Customer>> {
  const customers = crmService.getCustomers("ALL", query?.search ?? "");

  return paginate(customers, query);
}

export async function getCustomerById(customerId: string): Promise<Customer | null> {
  return crmService.getCustomerById(customerId) ?? null;
}

export async function getTickets(query?: ListQuery): Promise<PaginatedResult<Ticket>> {
  const tickets = crmService
    .getTickets("ALL")
    .filter((ticket) =>
      `${ticket.subject} ${ticket.company} ${ticket.priority} ${ticket.assignee}`
        .toLowerCase()
        .includes((query?.search ?? "").toLowerCase())
    );

  return paginate(tickets, query);
}

export async function getInvoices(query?: ListQuery): Promise<PaginatedResult<Invoice>> {
  const invoices = crmService
    .getInvoices("ALL")
    .filter((invoice) =>
      `${invoice.id} ${invoice.company} ${invoice.status}`.toLowerCase().includes((query?.search ?? "").toLowerCase())
    );

  return paginate(invoices, query);
}
