import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/layout/page-shell";
import { CustomersView } from "@/modules/customers/customers-view";

export function CustomersPage() {
  return (
    <PageShell title="Customers" actions={<Button>Export List</Button>}>
      <CustomersView />
    </PageShell>
  );
}
