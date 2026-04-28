"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Progress } from "@/components/ui/progress";
import { Tabs } from "@/components/ui/tabs";
import { crmService } from "@/services/crm-service";
import { formatCurrency as formatWorkspaceCurrency, formatDate as formatWorkspaceDate } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";

const detailTabs = ["Overview", "Tickets", "Invoices", "Projects", "Tasks", "Activity Log"];

export function CustomerDetail({ customerId }: { customerId: string }) {
  const [activeTab, setActiveTab] = useState("Overview");
  const workspaceSettings = useAppStore((state) => state.workspaceSettings);
  const customer = crmService.getCustomerById(customerId);
  const formatCurrency = (value: number) => formatWorkspaceCurrency(value, workspaceSettings);
  const formatDate = (value: string) => formatWorkspaceDate(value, workspaceSettings);

  const detail = useMemo(() => {
    if (!customer) {
      return null;
    }

    return {
      tickets: crmService.getTickets(customer.company).filter((item) => item.customerId === customer.id),
      invoices: crmService.getInvoices(customer.company).filter((item) => item.customerId === customer.id),
      projects: crmService.getProjects(customer.company).filter((item) => item.customerId === customer.id),
      tasks: crmService
        .getTasks(customer.company)
        .filter((item) => (item.relatedToType === "Customer" && item.relatedToId === customer.id) || item.customerId === customer.id),
      activities: crmService.getActivities(customer.company).filter((item) => item.linkedTo.customerId === customer.id)
    };
  }, [customer]);

  if (!customer || !detail) {
    return <EmptyState title="Customer not found" description="This mock detail page is ready for an API-driven customer lookup later." />;
  }

  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-br from-card via-card to-muted/60">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Badge>{customer.company}</Badge>
              <Badge>{customer.status}</Badge>
            </div>
            <h2 className="text-3xl font-semibold">{customer.name}</h2>
            <p className="mt-2 break-words text-sm text-muted-foreground">
              {customer.contact} • {customer.email} • {customer.phone}
            </p>
          </div>
          <div className="grid w-full gap-3 rounded-2xl border border-border bg-background/70 p-4 sm:w-auto sm:min-w-[260px]">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Contract value</span>
              <span className="font-semibold">{formatCurrency(customer.value)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Joined</span>
              <span className="font-semibold">{formatDate(customer.joinedAt)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Industry</span>
              <span className="font-semibold">{customer.industry}</span>
            </div>
          </div>
        </div>
      </Card>

      <Tabs tabs={detailTabs} active={activeTab} onChange={setActiveTab} />

      {activeTab === "Overview" ? (
        <div className="grid gap-6 xl:grid-cols-3">
          <Card>
            <CardHeader title="Customer health" meta="Composite score powered by service-ready metrics" />
            <div className="space-y-4">
              <div>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Engagement</span>
                  <span className="font-semibold">82%</span>
                </div>
                <Progress value={82} />
              </div>
              <div>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Delivery confidence</span>
                  <span className="font-semibold">71%</span>
                </div>
                <Progress value={71} />
              </div>
            </div>
          </Card>
          <Card className="xl:col-span-2">
            <CardHeader title="Snapshot" meta="High-level relationship summary" />
            <div className="grid gap-4 md:grid-cols-4">
              {[
                ["Tickets", detail.tickets.length],
                ["Invoices", detail.invoices.length],
                ["Projects", detail.projects.length],
                ["Tasks", detail.tasks.length]
              ].map(([label, value]) => (
                <div key={label as string} className="rounded-2xl border border-border p-4">
                  <p className="text-sm text-muted-foreground">{label}</p>
                  <p className="mt-2 text-2xl font-semibold">{value}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      ) : null}

      {activeTab === "Tickets" ? (
        <Card>
          <CardHeader title="Tickets" meta="Customer support workload" />
          <div className="space-y-3">
            {detail.tickets.map((ticket) => (
              <div key={ticket.id} className="flex flex-col gap-3 rounded-2xl border border-border p-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="font-medium">{ticket.subject}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{ticket.assignee}</p>
                </div>
                <div className="flex gap-2">
                  <Badge>{ticket.priority}</Badge>
                  <Badge>{ticket.status}</Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>
      ) : null}

      {activeTab === "Invoices" ? (
        <Card>
          <CardHeader title="Invoices" meta="Billing history with VAT labeling" />
          <div className="space-y-3">
            {detail.invoices.map((invoice) => (
              <div key={invoice.id} className="rounded-2xl border border-border p-4">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="font-medium">{invoice.id}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {formatCurrency(invoice.amount)} • VAT {invoice.vatRate}%
                    </p>
                  </div>
                  <Badge>{invoice.status}</Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>
      ) : null}

      {activeTab === "Projects" ? (
        <Card>
          <CardHeader title="Projects" meta="Delivery status overview" />
          <div className="space-y-4">
            {detail.projects.map((project) => (
              <div key={project.id} className="rounded-2xl border border-border p-4">
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <p className="font-medium">{project.name}</p>
                    <p className="text-sm text-muted-foreground">{project.owner}</p>
                  </div>
                  <Badge>{project.health}</Badge>
                </div>
                <Progress value={project.progress} />
              </div>
            ))}
          </div>
        </Card>
      ) : null}

      {activeTab === "Tasks" ? (
        <Card>
          <CardHeader title="Tasks" meta="Action items linked to this customer" />
          <div className="space-y-3">
            {detail.tasks.map((task) => (
              <div key={task.id} className="flex flex-col gap-3 rounded-2xl border border-border p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-medium">{task.title}</p>
                  <p className="text-sm text-muted-foreground">{task.dueDate ? formatDate(task.dueDate) : "No due date"}</p>
                </div>
                <Badge>{task.status}</Badge>
              </div>
            ))}
          </div>
        </Card>
      ) : null}

      {activeTab === "Activity Log" ? (
        <Card>
          <CardHeader title="Activity log" meta="Scheduled work and follow-ups connected to this customer" />
          <div className="space-y-6">
            {detail.activities.map((activity) => (
              <div key={activity.id} className="flex gap-3 sm:gap-4">
                <div className="mt-1 h-3 w-3 shrink-0 rounded-full bg-slate-900 dark:bg-white" />
                <div className="min-w-0">
                  <p className="text-sm">
                    <span className="font-medium">{activity.title}</span> {activity.status.toLowerCase()}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {activity.type} • {formatDate(activity.dueDate)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      ) : null}
    </div>
  );
}
