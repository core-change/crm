"use client";

import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { DataTable, DataTableFooter, TableCell, TableRow, type DataTableColumn, type PageSizeOption } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { crmService } from "@/services/crm-service";
import { customersService } from "@/services/customers-service";
import { useAppStore } from "@/store/app-store";
import { formatCurrency } from "@/lib/utils";
import type { Customer } from "@/types";

type CustomerSortKey = "company" | "name" | "contact" | "phone" | "email" | "status" | "value";

export function CustomersView() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const pathname = location.pathname;
  const company = useAppStore((state) => state.selectedCompany);
  const globalSearch = useAppStore((state) => state.globalSearch);
  const setCustomers = useAppStore((state) => state.setCustomers);
  const deleteCustomerFromStore = useAppStore((state) => state.deleteCustomer);
  const [status, setStatus] = useState("All");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSizeOption>(25);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [pageError, setPageError] = useState<string | null>(null);
  const [deleteModalCustomer, setDeleteModalCustomer] = useState<Customer | null>(null);
  const [sortKey, setSortKey] = useState<CustomerSortKey>("name");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    void loadCustomers();
  }, []);

  useEffect(() => {
    const notice = searchParams.get("notice");

    if (notice === "updated") {
      setFeedback("Customer updated successfully");
    } else if (notice === "created") {
      setFeedback("Customer created successfully");
    }

    if (!notice) {
      return;
    }

    const params = new URLSearchParams(searchParams.toString());
    params.delete("notice");
    const nextQuery = params.toString();
    navigate(nextQuery ? `${pathname}?${nextQuery}` : pathname, { replace: true });
  }, [navigate, pathname, searchParams]);

  async function loadCustomers() {
    setIsLoading(true);
    setPageError(null);

    try {
      const response = await customersService.getCustomers();
      setCustomers(response);
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "Unable to load customers.");
    } finally {
      setIsLoading(false);
    }
  }

  const filtered = useMemo(() => {
    const base = crmService.getCustomers(company, globalSearch);
    return status === "All" ? base : base.filter((item) => item.status === status);
  }, [company, globalSearch, status]);

  const sorted = useMemo(() => {
    const direction = sortDirection === "asc" ? 1 : -1;

    return [...filtered].sort((left, right) => {
      const leftValue = left[sortKey];
      const rightValue = right[sortKey];

      if (typeof leftValue === "number" && typeof rightValue === "number") {
        return (leftValue - rightValue) * direction;
      }

      return String(leftValue).localeCompare(String(rightValue), undefined, { sensitivity: "base" }) * direction;
    });
  }, [filtered, sortDirection, sortKey]);

  const effectivePageSize = pageSize === "All" ? Math.max(sorted.length, 1) : pageSize;
  const paginated = sorted.slice((page - 1) * effectivePageSize, page * effectivePageSize);
  const totalPages = Math.max(1, Math.ceil(sorted.length / effectivePageSize));

  useEffect(() => {
    setPage((current) => Math.min(current, totalPages));
  }, [totalPages]);

  function handleSort(nextKey: CustomerSortKey) {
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

  const columns: DataTableColumn[] = [
    { key: "company", label: "Company", sortable: true, sortDirection: sortKey === "company" ? sortDirection : null, onSort: () => handleSort("company") },
    { key: "name", label: "Name", sortable: true, sortDirection: sortKey === "name" ? sortDirection : null, onSort: () => handleSort("name") },
    { key: "contact", label: "Contact", sortable: true, sortDirection: sortKey === "contact" ? sortDirection : null, onSort: () => handleSort("contact") },
    { key: "phone", label: "Phone", sortable: true, sortDirection: sortKey === "phone" ? sortDirection : null, onSort: () => handleSort("phone") },
    { key: "email", label: "Email", sortable: true, sortDirection: sortKey === "email" ? sortDirection : null, onSort: () => handleSort("email") },
    { key: "status", label: "Status", sortable: true, sortDirection: sortKey === "status" ? sortDirection : null, onSort: () => handleSort("status") },
    { key: "value", label: "Value", sortable: true, sortDirection: sortKey === "value" ? sortDirection : null, onSort: () => handleSort("value") },
    { key: "actions", label: "Actions", align: "right" }
  ];

  async function confirmDelete() {
    if (!deleteModalCustomer) {
      return;
    }

    setIsDeleting(true);
    setPageError(null);

    try {
      await customersService.deleteCustomer(deleteModalCustomer.id);
      deleteCustomerFromStore(deleteModalCustomer.id);
      setDeleteModalCustomer(null);
      setFeedback("Customer deleted successfully");
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "Unable to delete customer.");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative w-full sm:min-w-[220px]">
              <Input placeholder="Filter customers..." value={globalSearch} readOnly />
            </div>
            <div className="w-full min-w-[180px] sm:w-auto">
              <Select value={status} onChange={(event) => setStatus(event.target.value)}>
                <option>All</option>
                <option>Active</option>
                <option>Onboarding</option>
                <option>At Risk</option>
                <option>Inactive</option>
              </Select>
            </div>
          </div>
          <Button onClick={() => navigate("/customers/new")}>
            <Plus className="mr-2 h-4 w-4" />
            Add Customer
          </Button>
        </div>

        {feedback ? (
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
            {feedback}
          </div>
        ) : null}

        {pageError ? (
          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            {pageError}
          </div>
        ) : null}

        <DataTable columns={columns}>
          {isLoading ? (
            <TableRow>
              <td colSpan={8} className="border-b border-border px-4 py-10 text-center text-sm text-muted-foreground">
                Loading customers...
              </td>
            </TableRow>
          ) : null}

          {!isLoading && paginated.map((customer) => (
            <TableRow key={customer.id} className="group">
              <TableCell><Badge>{customer.company}</Badge></TableCell>
              <TableCell>
                <Link
                  to={`/customers/edit/${customer.id}`}
                  className="cursor-pointer font-medium text-foreground underline-offset-4 transition-all hover:text-slate-600 hover:underline dark:hover:text-slate-300"
                >
                  {customer.name}
                </Link>
              </TableCell>
              <TableCell>{customer.contact}</TableCell>
              <TableCell>{customer.phone}</TableCell>
              <TableCell>{customer.email}</TableCell>
              <TableCell><Badge>{customer.status}</Badge></TableCell>
              <TableCell>{formatCurrency(customer.value)}</TableCell>
              <TableCell>
                <div className="flex items-center justify-end gap-1">
                  <button
                    type="button"
                    title="Edit Customer"
                    aria-label={`Edit ${customer.name}`}
                    onClick={() => navigate(`/customers/edit/${customer.id}`)}
                    className="rounded-lg p-2 text-muted-foreground transition-all hover:bg-muted hover:text-foreground"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    title="Delete Customer"
                    aria-label={`Delete ${customer.name}`}
                    onClick={() => setDeleteModalCustomer(customer)}
                    className="rounded-lg p-2 text-muted-foreground transition-all hover:bg-muted hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </TableCell>
            </TableRow>
          ))}

          {!isLoading && paginated.length === 0 ? (
            <TableRow>
              <td colSpan={8} className="border-b border-border px-4 py-10 text-center text-sm text-muted-foreground">
                No customers found.
              </td>
            </TableRow>
          ) : null}
        </DataTable>

        <DataTableFooter
          totalItems={sorted.length}
          page={page}
          totalPages={totalPages}
          pageSize={pageSize}
          onPageSizeChange={handlePageSizeChange}
          onPrevious={() => setPage((value) => value - 1)}
          onNext={() => setPage((value) => value + 1)}
        />

      <ConfirmationDialog
        open={Boolean(deleteModalCustomer)}
        onCancel={() => setDeleteModalCustomer(null)}
        onConfirm={() => void confirmDelete()}
        title="Delete Customer?"
        cancelLabel="Keep Customer"
        confirmLabel={isDeleting ? "Deleting..." : "Delete Customer"}
        confirmDisabled={isDeleting}
        cancelDisabled={isDeleting}
        description={
          <>
            <p>
              Are you sure you want to delete <span className="font-semibold text-foreground">{deleteModalCustomer?.name ?? "this customer"}</span>?
            </p>
          </>
        }
      />
    </>
  );
}
