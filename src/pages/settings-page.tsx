import { PageShell } from "@/components/layout/page-shell";
import { SettingsView } from "@/modules/settings/settings-view";

export function SettingsPage() {
  return (
    <PageShell title="Settings" hideHeader className="space-y-0">
      <SettingsView />
    </PageShell>
  );
}
