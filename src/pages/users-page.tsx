import { PageShell } from "@/components/layout/page-shell";
import { DynamicUsersView } from "@/modules/users/users-view.dynamic";

export function UsersPage() {
  return (
    <PageShell title="Users" hideHeader>
      <DynamicUsersView />
    </PageShell>
  );
}
