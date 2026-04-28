import { PageShell } from "@/components/layout/page-shell";
import { ProjectsView } from "@/modules/projects/projects-view";

export function ProjectsPage() {
  return (
    <PageShell title="Projects" hideHeader>
      <ProjectsView />
    </PageShell>
  );
}
