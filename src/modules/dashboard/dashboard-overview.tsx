"use client";

import { ArrowUpRight, CircleAlert, FolderKanban, Receipt, ShieldCheck, Users } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/card";
import { MiniBars, Sparkline } from "@/components/ui/chart";
import { Badge } from "@/components/ui/badge";
import { crmService } from "@/services/crm-service";
import { formatCurrency, formatDate } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";

export function DashboardOverview() {
  const company = useAppStore((state) => state.selectedCompany);
  const currentCustomers = crmService.getCustomers(company);
  const currentTickets = crmService.getTickets(company);
  const currentInvoices = crmService.getInvoices(company);
  const currentProjects = crmService.getProjects(company);
  const currentActivities = crmService.getActivities(company);

  const revenue = currentInvoices.reduce((total, invoice) => total + invoice.amount, 0);
  const openTickets = currentTickets.filter((item) => item.status !== "Resolved").length;

  const kpis = [
    { title: "Customers", value: currentCustomers.length, meta: "+8.2% this month", icon: Users },
    { title: "Open Tickets", value: openTickets, meta: "2 critical today", icon: ShieldCheck },
    { title: "Invoice Volume", value: formatCurrency(revenue), meta: "VAT-ready mock data", icon: Receipt },
    { title: "Active Projects", value: currentProjects.length, meta: "3 nearing delivery", icon: FolderKanban }
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.title}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{item.title}</p>
                  <h3 className="mt-3 text-2xl font-semibold">{item.value}</h3>
                  <p className="mt-2 text-xs text-muted-foreground">{item.meta}</p>
                </div>
                <div className="rounded-2xl bg-muted p-3">
                  <Icon className="h-5 w-5 text-foreground" />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardHeader title="Revenue performance" meta="Minimal reporting trend across the current workspace" />
          <div className="grid gap-6 md:grid-cols-[1.3fr_0.7fr]">
            <div>
              <Sparkline values={[36, 54, 43, 60, 64, 71, 88, 82]} />
              <div className="mt-4 flex items-center gap-6 text-sm">
                <div>
                  <p className="text-muted-foreground">This quarter</p>
                  <p className="mt-1 font-semibold">{formatCurrency(revenue * 3)}</p>
                </div>
                <div className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-300">
                  <ArrowUpRight className="h-4 w-4" />
                  <span>14.4% growth</span>
                </div>
              </div>
            </div>
            <MiniBars
              data={[
                { label: "Retention", value: 84 },
                { label: "Resolution rate", value: 76 },
                { label: "Invoice health", value: 68 }
              ]}
            />
          </div>
        </Card>

        <Card>
          <CardHeader title="Recent activity" meta="Live-ready feed component wired to mock data" />
          <div className="space-y-4">
            {currentActivities.map((activity) => (
              <div key={activity.id} className="flex gap-3">
                <div className="mt-1 h-2.5 w-2.5 rounded-full bg-slate-900 dark:bg-white" />
                <div>
                  <p className="text-sm text-foreground">
                    <span className="font-medium">{activity.title}</span>{" "}
                    <span className="text-muted-foreground">{activity.status}</span>
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {activity.type} • {formatDate(activity.dueDate)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader title="Priority queue" meta="Support focus areas across tickets and projects" />
          <div className="space-y-3">
            {currentTickets.map((ticket) => (
              <div key={ticket.id} className="flex flex-col gap-3 rounded-2xl border border-border p-4 transition-all hover:bg-muted/50 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">{ticket.subject}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {ticket.id} • {ticket.assignee}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge>{ticket.priority}</Badge>
                  <Badge>{ticket.status}</Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader title="Delivery notes" meta="Quick pulse for blockers and team signals" />
          <div className="space-y-4">
            {[
              "Critical payment sync ticket needs backend contract confirmation.",
              "Two customers are ready for invoice automation rollout.",
              "Project migration sprint shows elevated delivery risk."
            ].map((item) => (
              <div key={item} className="flex gap-3 rounded-2xl border border-border p-4">
                <CircleAlert className="mt-0.5 h-4 w-4 text-amber-500" />
                <p className="text-sm text-muted-foreground">{item}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
