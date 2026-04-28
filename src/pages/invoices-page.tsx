import { PageShell } from "@/components/layout/page-shell";
import { InvoicesView } from "@/modules/invoices/invoices-view";

export function InvoicesPage() {
  return (
    <PageShell title="Invoices" hideHeader>
      <InvoicesView />
    </PageShell>
  );
}
