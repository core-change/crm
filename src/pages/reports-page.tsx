import { PageShell } from "@/components/layout/page-shell";
import { ReportsView } from "@/modules/reports/reports-view";

export function ReportsPage() {
  return (
    <PageShell title="Reports">
      <ReportsView />
    </PageShell>
  );
}
