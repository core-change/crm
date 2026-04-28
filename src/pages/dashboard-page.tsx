import { PageShell } from "@/components/layout/page-shell";
import { DashboardOperationsOverviewCompact } from "@/modules/dashboard/dashboard-operations-overview-compact";

export function DashboardPage() {
  return (
    <PageShell title="Dashboard">
      <DashboardOperationsOverviewCompact />
    </PageShell>
  );
}
