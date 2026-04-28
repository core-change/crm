"use client";

import { Card } from "@/components/ui/card";
import { crmService } from "@/services/crm-service";
import { useAppStore } from "@/store/app-store";
import { formatDate as formatWorkspaceDate } from "@/lib/utils";

export function ActivityTimeline() {
  const company = useAppStore((state) => state.selectedCompany);
  const workspaceSettings = useAppStore((state) => state.workspaceSettings);
  const data = crmService.getActivities(company);
  const formatDate = (value: string) => formatWorkspaceDate(value, workspaceSettings);

  return (
    <Card>
      <div className="space-y-6">
        {data.map((activity) => (
          <div key={activity.id} className="flex gap-3 sm:gap-4">
            <div className="relative flex flex-col items-center">
              <div className="h-3 w-3 shrink-0 rounded-full bg-slate-900 dark:bg-white" />
              <div className="mt-2 h-full w-px bg-border" />
            </div>
            <div className="min-w-0 pb-5">
              <p className="text-sm text-foreground">
                <span className="font-medium">{activity.title}</span>{" "}
                <span className="text-muted-foreground">{activity.status}</span>
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {activity.type} · {formatDate(activity.dueDate)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
