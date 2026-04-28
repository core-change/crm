import { PageShell } from "@/components/layout/page-shell";
import { TicketsView } from "@/modules/tickets/tickets-view";

export function TicketsPage() {
  return (
    <PageShell title="Tickets" hideHeader>
      <TicketsView />
    </PageShell>
  );
}
