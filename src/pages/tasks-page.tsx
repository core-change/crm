import { PageShell } from "@/components/layout/page-shell";
import { TasksView } from "@/modules/tasks/tasks-view";

export function TasksPage() {
  return (
    <PageShell title="Tasks" hideHeader>
      <TasksView />
    </PageShell>
  );
}
