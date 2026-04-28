"use client";

import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  CircleAlert,
  Clock3,
  FileWarning,
  FolderKanban,
  Info,
  LifeBuoy,
  ListChecks,
  PhoneCall,
  Plus,
  Receipt,
  ShieldAlert,
  ShieldCheck,
  Users,
  Workflow
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { MiniBars, Sparkline } from "@/components/ui/chart";
import { Progress } from "@/components/ui/progress";
import { activities as companyActivities } from "@/data/mock-data";
import { formatCurrency, formatDate, formatRelativeTime } from "@/lib/utils";
import { crmService } from "@/services/crm-service";
import { useAppStore } from "@/store/app-store";
import { ActivityLogType, Priority, Task, TaskStatus } from "@/types";

type TrendDirection = "up" | "down" | "flat";

type FocusItem = {
  id: string;
  label: string;
  title: string;
  meta: string;
  modulePath: string;
  badge?: string;
};

type RecentEntry = {
  id: string;
  title: string;
  meta: string;
  type: "Call" | "Task" | "Meeting" | "System";
  createdAt: string;
  modulePath: string;
};

type QueueItem = {
  id: string;
  title: string;
  meta: string;
  priority: Priority;
  status: string;
  modulePath: string;
  itemType: "task" | "activity";
  sourceId: string;
};

type AlertItem = {
  id: string;
  message: string;
  severity: Extract<Priority, "Low" | "Medium" | "High">;
};

const priorityRank: Record<Priority, number> = {
  Critical: 0,
  High: 1,
  Medium: 2,
  Low: 3
};

const activityTypeStyles: Record<RecentEntry["type"], { icon: typeof PhoneCall }> = {
  Call: { icon: PhoneCall },
  Task: { icon: ListChecks },
  Meeting: { icon: CalendarClock },
  System: { icon: ShieldAlert }
};

function toDate(value?: string) {
  if (!value) {
    return null;
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function dateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function isOverdue(value: string | undefined, now: Date) {
  const date = toDate(value);
  return Boolean(date && startOfDay(date).getTime() < startOfDay(now).getTime());
}

function percentChange(current: number, previous: number) {
  if (previous <= 0) {
    return current > 0 ? 100 : 0;
  }

  return Math.round(((current - previous) / previous) * 100);
}

function trendFromChange(change: number): TrendDirection {
  if (change > 0) {
    return "up";
  }

  if (change < 0) {
    return "down";
  }

  return "flat";
}

function taskPriority(task: Task, now: Date): Priority {
  const dueDate = toDate(task.dueDate);

  if (dueDate && startOfDay(dueDate).getTime() < startOfDay(now).getTime()) {
    const overdueDays = Math.ceil((startOfDay(now).getTime() - startOfDay(dueDate).getTime()) / 86400000);
    return overdueDays >= 3 ? "Critical" : "High";
  }

  if (task.status === "In Progress") {
    return "Medium";
  }

  return "Low";
}

function queueSort(left: QueueItem, right: QueueItem) {
  const priorityDiff = priorityRank[left.priority] - priorityRank[right.priority];
  if (priorityDiff !== 0) {
    return priorityDiff;
  }

  return left.title.localeCompare(right.title);
}

function deriveRecentType(type: ActivityLogType): RecentEntry["type"] {
  if (type === "Call" || type === "Meeting") {
    return type;
  }

  if (type === "System") {
    return "System";
  }

  return "Task";
}

function TrendPill({ change, invert = false }: { change: number; invert?: boolean }) {
  const direction = trendFromChange(change);
  const positive = invert ? direction === "down" : direction === "up";
  const negative = invert ? direction === "up" : direction === "down";

  return (
    <span
      className={[
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium",
        positive ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300" : "",
        negative ? "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300" : "",
        direction === "flat" ? "bg-slate-100 text-slate-700 dark:bg-slate-500/15 dark:text-slate-300" : ""
      ].join(" ")}
    >
      {direction === "down" ? <ArrowDownRight className="h-3.5 w-3.5" /> : <ArrowUpRight className="h-3.5 w-3.5" />}
      <span>{Math.abs(change)}%</span>
    </span>
  );
}

export function DashboardOperationsOverviewCompact() {
  const navigate = useNavigate();
  const now = new Date();
  const todayKey = dateKey(now);
  const company = useAppStore((state) => state.selectedCompany);
  const workspaceSettings = useAppStore((state) => state.workspaceSettings);
  const activityLogs = useAppStore((state) => state.activityLogs);
  const leadStages = useAppStore((state) => state.leadStages);
  const companies = useAppStore((state) => state.companies);
  const updateTask = useAppStore((state) => state.updateTask);
  const updateScheduledActivity = useAppStore((state) => state.updateScheduledActivity);

  const currentCustomers = crmService.getCustomers(company);
  const currentTickets = crmService.getTickets(company);
  const currentInvoices = crmService.getInvoices(company);
  const currentProjects = crmService.getProjects(company);
  const currentTasks = crmService.getTasks(company);
  const currentActivities = crmService.getActivities(company);
  const currentLeads = crmService.getLeads(company);

  const customerIds = new Set(currentCustomers.map((customer) => customer.id));
  const customerById = new Map(currentCustomers.map((customer) => [customer.id, customer]));

  const activeProjects = currentProjects.filter((project) => project.status !== "Completed");
  const revenue = currentInvoices.reduce((total, invoice) => total + invoice.amount, 0);
  const openTickets = currentTickets.filter((ticket) => ticket.status !== "Resolved");
  const overdueTasks = currentTasks.filter((task) => task.status !== "Done" && isOverdue(task.dueDate, now));
  const pendingInvoices = currentInvoices.filter((invoice) => invoice.status === "Pending" || invoice.status === "Overdue");
  const criticalTickets = openTickets.filter((ticket) => ticket.priority === "Critical");
  const highPriorityTickets = openTickets.filter((ticket) => ticket.priority === "Critical" || ticket.priority === "High");
  const meetingsToday = currentActivities.filter(
    (activity) => activity.type === "Meeting" && activity.status !== "Done" && activity.dueDate === todayKey
  );

  const customerTrend = percentChange(
    currentCustomers.length,
    currentCustomers.filter((customer) => new Date(customer.joinedAt).getFullYear() < now.getFullYear()).length || currentCustomers.length
  );
  const openTicketTrend = percentChange(openTickets.length, currentTickets.length || 1) * -1;
  const invoiceTrend = percentChange(
    revenue,
    currentInvoices
      .filter((invoice) => {
        const invoiceDate = toDate(invoice.invoiceDate);
        return Boolean(invoiceDate && invoiceDate.getMonth() === now.getMonth() - 1);
      })
      .reduce((total, invoice) => total + invoice.amount, 0)
  );
  const activeProjectTrend = percentChange(
    activeProjects.length,
    currentProjects.filter((project) => toDate(project.startDate)?.getMonth() !== now.getMonth()).length || activeProjects.length
  );

  const kpis = [
    {
      title: "Customers",
      value: currentCustomers.length.toString(),
      change: customerTrend,
      invert: false,
      meta: `${currentCustomers.filter((customer) => customer.status === "Active").length} active accounts`,
      tooltip: "Total customer records in the current workspace scope.",
      icon: Users,
      path: "/customers"
    },
    {
      title: "Open Tickets",
      value: openTickets.length.toString(),
      change: openTicketTrend,
      invert: true,
      meta: `${criticalTickets.length} critical requiring attention`,
      tooltip: "All unresolved tickets across open, waiting, and in-progress support work.",
      icon: ShieldCheck,
      path: "/tickets"
    },
    {
      title: "Invoice Volume",
      value: formatCurrency(revenue, workspaceSettings),
      change: invoiceTrend,
      invert: false,
      meta: `${pendingInvoices.length} billing items still outstanding`,
      tooltip: "Total invoice amount represented by the current mock billing dataset.",
      icon: Receipt,
      path: "/invoices"
    },
    {
      title: "Active Projects",
      value: activeProjects.length.toString(),
      change: activeProjectTrend,
      invert: false,
      meta: `${currentProjects.filter((project) => project.health === "Risk").length} projects at risk`,
      tooltip: "Projects not yet completed in the selected workspace scope.",
      icon: FolderKanban,
      path: "/projects"
    }
  ];

  const todayFocus: FocusItem[] = [
    ...overdueTasks.map((task) => ({
      id: `task-${task.id}`,
      label: "Overdue Task",
      title: task.title,
      meta: `${task.assignedTo} • due ${task.dueDate ? formatDate(task.dueDate, workspaceSettings) : "unscheduled"}`,
      modulePath: "/tasks",
      badge: taskPriority(task, now)
    })),
    ...highPriorityTickets.map((ticket) => ({
      id: `ticket-${ticket.id}`,
      label: "High Priority Ticket",
      title: ticket.subject,
      meta: `${ticket.assignee} • ${ticket.id}`,
      modulePath: "/tickets",
      badge: ticket.priority
    })),
    ...meetingsToday.map((meeting) => ({
      id: `meeting-${meeting.id}`,
      label: "Meeting Today",
      title: meeting.title,
      meta: `${meeting.priority} priority • ${meeting.status}`,
      modulePath: "/activity",
      badge: meeting.type
    }))
  ].slice(0, 5);

  const recentEntries: RecentEntry[] = [
    ...activityLogs
      .filter((entry) => customerIds.has(entry.customerId))
      .map((entry) => ({
        id: entry.id,
        title: entry.subject,
        meta: `${customerById.get(entry.customerId)?.name ?? "Customer"} • ${entry.createdBy}`,
        type: deriveRecentType(entry.type),
        createdAt: entry.createdAt,
        modulePath: "/activity"
      })),
    ...companyActivities
      .filter((entry) => (company === "ALL" ? true : entry.company === company))
      .map((entry) => ({
        id: entry.id,
        title: `${entry.actor} ${entry.action} ${entry.target}`,
        meta: customerById.get(entry.customerId ?? "")?.name ?? entry.company,
        type: "System" as const,
        createdAt: entry.createdAt,
        modulePath: entry.target.includes("invoice") ? "/invoices" : entry.target.includes("ticket") ? "/tickets" : "/activity"
      }))
  ]
    .sort((left, right) => toDate(right.createdAt)!.getTime() - toDate(left.createdAt)!.getTime())
    .slice(0, 4);

  const priorityQueue: QueueItem[] = [
    ...currentTasks
      .filter((task) => task.status !== "Done")
      .map((task) => ({
        id: `queue-task-${task.id}`,
        title: task.title,
        meta: `${task.assignedTo} • ${task.dueDate ? `due ${formatDate(task.dueDate, workspaceSettings)}` : "no due date"}`,
        priority: taskPriority(task, now),
        status: task.status,
        modulePath: "/tasks",
        itemType: "task" as const,
        sourceId: task.id
      })),
    ...currentActivities
      .filter((activity) => activity.status !== "Done")
      .map((activity) => ({
        id: `queue-activity-${activity.id}`,
        title: activity.title,
        meta: `${activity.type} • due ${formatDate(activity.dueDate, workspaceSettings)}`,
        priority: activity.priority,
        status: activity.status,
        modulePath: "/activity",
        itemType: "activity" as const,
        sourceId: activity.id
      }))
  ]
    .sort(queueSort)
    .slice(0, 5);

  const alerts: AlertItem[] = [
    ...(criticalTickets[0]
      ? [
          {
            id: "alert-critical-ticket",
            message: `${criticalTickets[0].subject} is still open and waiting on ${criticalTickets[0].assignee}.`,
            severity: "High" as const
          }
        ]
      : []),
    ...(pendingInvoices.some((invoice) => invoice.status === "Overdue")
      ? [
          {
            id: "alert-overdue-invoice",
            message: `${pendingInvoices.filter((invoice) => invoice.status === "Overdue").length} invoice(s) are overdue and may block cash collection.`,
            severity: "High" as const
          }
        ]
      : []),
    ...(currentProjects.some((project) => project.health === "Risk")
      ? [
          {
            id: "alert-project-risk",
            message: `${currentProjects.filter((project) => project.health === "Risk").length} active project(s) are flagged as delivery risk.`,
            severity: "Medium" as const
          }
        ]
      : []),
    ...(currentLeads.some((lead) => lead.stage === "Won")
      ? [
          {
            id: "alert-won-leads",
            message: `${currentLeads.filter((lead) => lead.stage === "Won").length} won lead(s) are ready for conversion follow-up.`,
            severity: "Low" as const
          }
        ]
      : [])
  ].slice(0, 3);

  const selectedCompanyId = companies.find((item) => item.name === company)?.id;
  const uniqueStageNames = Array.from(
    new Map(
      leadStages
        .filter((stage) => (company === "ALL" ? true : stage.companyId === selectedCompanyId))
        .sort((left, right) => left.order - right.order)
        .map((stage) => [stage.name, stage.name])
    ).values()
  );

  const stageOrder = uniqueStageNames.length > 0 ? uniqueStageNames : ["Identify", "Qualify", "Develop", "Negotiate", "Won", "Lost"];
  const maxLeadStageCount = Math.max(
    ...stageOrder.map((stageName) => currentLeads.filter((lead) => lead.stage === stageName).length),
    1
  );

  const pipelineBars = stageOrder.map((stageName) => {
    const count = currentLeads.filter((lead) => lead.stage === stageName).length;
    return {
      label: stageName,
      count,
      percent: Math.round((count / maxLeadStageCount) * 100)
    };
  });

  const wonCount = currentLeads.filter((lead) => lead.stage === "Won").length;
  const lostCount = currentLeads.filter((lead) => lead.stage === "Lost").length;

  const performanceBars = [
    { label: "Retention", value: Math.min(96, 62 + currentCustomers.filter((customer) => customer.status === "Active").length * 4) },
    { label: "Resolution rate", value: Math.min(96, 58 + currentTickets.filter((ticket) => ticket.status === "Resolved").length * 12) },
    { label: "Invoice health", value: Math.min(96, 52 + currentInvoices.filter((invoice) => invoice.status === "Paid").length * 11) }
  ];

  function openModule(path: string) {
    navigate(path);
  }

  function handleQueueDone(item: QueueItem) {
    if (item.itemType === "task") {
      updateTask(item.sourceId, { status: "Done" as TaskStatus });
      return;
    }

    updateScheduledActivity(item.sourceId, { status: "Done" });
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.title}
              type="button"
              title={item.tooltip}
              onClick={() => openModule(item.path)}
              className="text-left"
            >
              <Card className="h-full transition-all hover:bg-muted/40">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm text-muted-foreground">{item.title}</p>
                      <Info className="h-3.5 w-3.5 text-muted-foreground" />
                    </div>
                    <h3 className="mt-3 text-2xl font-semibold">{item.value}</h3>
                    <div className="mt-3 flex items-center gap-2">
                      <TrendPill change={item.change} invert={item.invert} />
                      <span className="text-xs text-muted-foreground">{item.meta}</span>
                    </div>
                  </div>
                  <div className="rounded-2xl bg-muted p-3">
                    <Icon className="h-5 w-5 text-foreground" />
                  </div>
                </div>
              </Card>
            </button>
          );
        })}
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)] xl:items-start">
        <div className="space-y-5">
          <Card>
            <CardHeader title="Today Focus" meta="What needs attention first across tasks, support, and meetings" />
            <div className="space-y-3">
              {todayFocus.length > 0 ? (
                todayFocus.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => openModule(item.modulePath)}
                    className="flex w-full items-start justify-between gap-3 rounded-2xl border border-border p-4 text-left transition-all hover:bg-muted/50"
                  >
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{item.label}</p>
                      <p className="mt-1 text-sm font-medium text-foreground">{item.title}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{item.meta}</p>
                    </div>
                    {item.badge ? <Badge>{item.badge}</Badge> : null}
                  </button>
                ))
              ) : (
                <div className="rounded-2xl border border-dashed border-border p-4 text-sm text-muted-foreground">
                  No urgent items surfaced for today in the current mock workspace.
                </div>
              )}
            </div>
          </Card>

          <Card>
            <CardHeader title="Priority Queue" meta="Automatically sorted work queue with quick completion actions" />
            <div className="space-y-3">
              {priorityQueue.map((item) => (
                <div
                  key={item.id}
                  className={[
                    "flex flex-col gap-3 rounded-2xl border p-4 transition-all md:flex-row md:items-center md:justify-between",
                    item.priority === "Critical"
                      ? "border-rose-300 bg-rose-50/40 dark:border-rose-500/40 dark:bg-rose-500/10"
                      : "border-border hover:bg-muted/50"
                  ].join(" ")}
                >
                  <div>
                    <p className="text-sm font-medium text-foreground">{item.title}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{item.meta}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge>{item.priority}</Badge>
                    <Badge>{item.status}</Badge>
                    <Button variant="ghost" onClick={() => handleQueueDone(item)}>
                      <CheckCircle2 className="mr-2 h-4 w-4" />
                      Mark Done
                    </Button>
                    <Button variant="secondary" onClick={() => openModule(item.modulePath)}>
                      Open Task
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <div className="grid gap-5 xl:grid-cols-2 xl:items-start">
            <div className="space-y-5">
              <Card>
                <CardHeader title="Revenue performance" meta="Current workspace revenue trend and operational quality snapshot" />
                <div className="space-y-4">
                  <Sparkline values={[36, 54, 43, 60, 64, 71, 88, 82]} />
                  <div className="flex items-center justify-between gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">This quarter</p>
                      <p className="mt-1 font-semibold">{formatCurrency(revenue * 3, workspaceSettings)}</p>
                    </div>
                    <div className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-300">
                      <ArrowUpRight className="h-4 w-4" />
                      <span>{Math.max(invoiceTrend, 0)}% growth</span>
                    </div>
                  </div>
                </div>
              </Card>

              <Card>
                <CardHeader title="Performance Snapshot" meta="Compact quality metrics for daily decision-making" />
                <div className="space-y-4">
                  <MiniBars data={performanceBars} />
                </div>
              </Card>
            </div>

            <Card>
              <CardHeader title="Pipeline Snapshot" meta="Lead distribution by stage with won vs lost visibility" />
              <div className="space-y-4">
                {pipelineBars.map((stage) => (
                  <div key={stage.label} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">{stage.label}</span>
                      <span className="font-medium text-foreground">{stage.count}</span>
                    </div>
                    <Progress value={stage.percent} />
                  </div>
                ))}
                <div className="grid gap-3 pt-2 md:grid-cols-2">
                  <div className="rounded-2xl border border-border p-4">
                    <div className="flex items-center gap-2">
                      <Workflow className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">Won</span>
                    </div>
                    <p className="mt-2 text-2xl font-semibold text-foreground">{wonCount}</p>
                  </div>
                  <div className="rounded-2xl border border-border p-4">
                    <div className="flex items-center gap-2">
                      <ShieldAlert className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">Lost</span>
                    </div>
                    <p className="mt-2 text-2xl font-semibold text-foreground">{lostCount}</p>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>

        <div className="space-y-5 xl:self-start">
          <Card>
            <CardHeader title="Quick Actions" meta="Fast paths into the most-used CRM workflows" />
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
              <Button variant="secondary" onClick={() => openModule("/customers/new")}>
                <Plus className="mr-2 h-4 w-4" />
                Add Customer
              </Button>
              <Button variant="secondary" onClick={() => openModule("/tickets")}>
                <LifeBuoy className="mr-2 h-4 w-4" />
                Create Ticket
              </Button>
              <Button variant="secondary" onClick={() => openModule("/invoices")}>
                <Receipt className="mr-2 h-4 w-4" />
                Create Invoice
              </Button>
              <Button variant="secondary" onClick={() => openModule("/activity")}>
                <CalendarClock className="mr-2 h-4 w-4" />
                Log Activity
              </Button>
            </div>
          </Card>

          <Card>
            <CardHeader title="Recent Activity" meta="Latest customer and system movement with direct navigation" />
            <div className="space-y-3">
              {recentEntries.map((entry) => {
                const Icon = activityTypeStyles[entry.type].icon;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => openModule(entry.modulePath)}
                    className="flex w-full gap-3 rounded-2xl p-2 text-left transition-all hover:bg-muted/50"
                  >
                    <div className="rounded-2xl bg-muted p-2">
                      <Icon className="h-4 w-4 text-foreground" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground">{entry.title}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {entry.type} • {entry.meta}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">{formatRelativeTime(entry.createdAt, now)}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>

          <Card>
            <CardHeader title="Alerts & Risks" meta="Severity-based operational blockers and risks" />
            <div className="space-y-3">
              {alerts.map((item) => (
                <div key={item.id} className="flex gap-3 rounded-2xl border border-border p-4">
                  <CircleAlert className="mt-0.5 h-4 w-4 text-amber-500" />
                  <div className="space-y-2">
                    <Badge>{item.severity}</Badge>
                    <p className="text-sm text-muted-foreground">{item.message}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <CardHeader title="System Health" meta="Daily operating posture across support, tasks, and billing" />
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-2xl border border-border p-4">
                <div className="flex items-center gap-3">
                  <LifeBuoy className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-foreground">Open tickets</span>
                </div>
                <Badge>{String(openTickets.length)}</Badge>
              </div>
              <div className="flex items-center justify-between rounded-2xl border border-border p-4">
                <div className="flex items-center gap-3">
                  <Clock3 className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-foreground">Overdue tasks</span>
                </div>
                <Badge>{String(overdueTasks.length)}</Badge>
              </div>
              <div className="flex items-center justify-between rounded-2xl border border-border p-4">
                <div className="flex items-center gap-3">
                  <FileWarning className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-foreground">Invoice pending</span>
                </div>
                <Badge>{String(pendingInvoices.length)}</Badge>
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader title="Operational Signals" meta="Compact summary of today’s workload pressure points" />
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-2xl border border-border p-4">
                <div>
                  <p className="text-sm font-medium text-foreground">Overdue workload</p>
                  <p className="mt-1 text-xs text-muted-foreground">Tasks and meetings behind today’s line</p>
                </div>
                <Badge>{String(overdueTasks.length + currentActivities.filter((item) => item.status !== "Done" && isOverdue(item.dueDate, now)).length)}</Badge>
              </div>
              <div className="flex items-center justify-between rounded-2xl border border-border p-4">
                <div>
                  <p className="text-sm font-medium text-foreground">Support pressure</p>
                  <p className="mt-1 text-xs text-muted-foreground">High and critical tickets still open</p>
                </div>
                <Badge>{String(highPriorityTickets.length)}</Badge>
              </div>
              <div className="flex items-center justify-between rounded-2xl border border-border p-4">
                <div>
                  <p className="text-sm font-medium text-foreground">Meetings today</p>
                  <p className="mt-1 text-xs text-muted-foreground">Sessions requiring same-day follow-through</p>
                </div>
                <Badge>{String(meetingsToday.length)}</Badge>
              </div>
            </div>
          </Card>

        </div>
      </div>
    </div>
  );
}
