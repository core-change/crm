import { authorizedFetch } from "@/services/http";
import type { WorkspaceSettings } from "@/lib/workspace-settings";

export const workspaceSettingsService = {
  getWorkspaceSettings: () => authorizedFetch<WorkspaceSettings>("/workspaceSettings"),
  updateWorkspaceSettings: (payload: WorkspaceSettings) =>
    authorizedFetch<WorkspaceSettings>("/workspaceSettings", {
      method: "PUT",
      body: JSON.stringify(payload)
    })
};
