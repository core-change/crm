import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { cn } from "@/lib/utils";

export type DataTableColumn = {
  key: string;
  label: string;
  sortable?: boolean;
  sortDirection?: "asc" | "desc" | null;
  onSort?: () => void;
  align?: "left" | "right" | "center";
};

export type PageSizeOption = 25 | 50 | 100 | "All";

function normalizeColumn(column: string | DataTableColumn): DataTableColumn {
  if (typeof column === "string") {
    return { key: column, label: column };
  }

  return column;
}

function SortIcon({ direction }: { direction?: "asc" | "desc" | null }) {
  if (direction === "asc") {
    return <ArrowUp className="h-3.5 w-3.5 text-foreground" />;
  }

  if (direction === "desc") {
    return <ArrowDown className="h-3.5 w-3.5 text-foreground" />;
  }

  return <ChevronsUpDown className="h-3.5 w-3.5 text-muted-foreground/70" />;
}

export function DataTable({ columns, children }: { columns: Array<string | DataTableColumn>; children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <div className="max-h-[520px] overflow-auto overscroll-contain">
        <table className="w-full min-w-[640px] border-separate border-spacing-0 text-left sm:min-w-[760px]">
          <thead className="sticky top-0 z-10 bg-card/95 backdrop-blur">
            <tr>
              {columns.map((column) => {
                const normalized = normalizeColumn(column);
                const isActive = Boolean(normalized.sortDirection);

                return (
                <th
                  key={normalized.key}
                  className={cn(
                    "border-b border-border px-4 py-3 text-xs font-medium uppercase tracking-wide text-muted-foreground",
                    normalized.align === "right" && "text-right",
                    normalized.align === "center" && "text-center"
                  )}
                >
                  {normalized.sortable ? (
                    <button
                      type="button"
                      onClick={normalized.onSort}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-md transition-colors hover:text-foreground",
                        normalized.align === "right" && "ml-auto",
                        normalized.align === "center" && "mx-auto",
                        isActive && "text-foreground"
                      )}
                      aria-label={`Sort by ${normalized.label}`}
                    >
                      <span>{normalized.label}</span>
                      <SortIcon direction={normalized.sortDirection} />
                    </button>
                  ) : (
                    normalized.label
                  )}
                </th>
              )})}
            </tr>
          </thead>
          <tbody>{children}</tbody>
        </table>
      </div>
    </div>
  );
}

export function TableRow({
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLTableRowElement> & { children: React.ReactNode }) {
  return (
    <tr className={cn("transition-all hover:bg-muted/50", className)} {...props}>
      {children}
    </tr>
  );
}

export function TableCell({ children, className }: { children: React.ReactNode; className?: string }) {
  return <td className={cn("border-b border-border px-4 py-3 align-top text-sm text-foreground", className)}>{children}</td>;
}

export function DataTableFooter({
  totalItems,
  page,
  totalPages,
  pageSize,
  onPageSizeChange,
  onPrevious,
  onNext
}: {
  totalItems: number;
  page: number;
  totalPages: number;
  pageSize: PageSizeOption;
  onPageSizeChange: (value: string) => void;
  onPrevious: () => void;
  onNext: () => void;
}) {
  const effectivePageSize = pageSize === "All" ? Math.max(totalItems, 1) : pageSize;
  const startItem = totalItems === 0 ? 0 : (page - 1) * effectivePageSize + 1;
  const endItem = totalItems === 0 ? 0 : Math.min(page * effectivePageSize, totalItems);

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card px-4 py-3 shadow-sm sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
        <p className="text-sm text-muted-foreground">
          Showing {startItem}-{endItem} of {totalItems}
        </p>
        <div className="w-full sm:w-[120px]">
          <Select value={String(pageSize)} onChange={(event) => onPageSizeChange(event.target.value)}>
            <option value="25">25</option>
            <option value="50">50</option>
            <option value="100">100</option>
            <option value="All">All</option>
          </Select>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="secondary" disabled={page === 1} onClick={onPrevious}>
          Previous
        </Button>
        <Button variant="secondary" disabled={page === totalPages} onClick={onNext}>
          Next
        </Button>
      </div>
    </div>
  );
}
