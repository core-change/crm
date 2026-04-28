"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Plus, Trash2, X } from "lucide-react";
import { PageShell } from "@/components/layout/page-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Tabs } from "@/components/ui/tabs";
import { getCurrentUser } from "@/lib/auth";
import { customersService } from "@/services/customers-service";
import { crmService } from "@/services/crm-service";
import { leadsService } from "@/services/leads-service";
import { workItemsService } from "@/services/work-items-service";
import { useAppStore } from "@/store/app-store";
import { ActivityStatus, ActivityType, CompanyCode, ScheduledActivity } from "@/types";
import { formatDate } from "@/lib/utils";

const activityTypes: ActivityType[] = ["Meeting", "Call", "Task"];
const activityPriorities: Array<ScheduledActivity["priority"]> = ["Low", "Medium", "High"];
const activityStatuses: ActivityStatus[] = ["Not Started", "In Progress", "Done"];

function todayDateKey() {
  return toDateKey(new Date());
}

type ActivityForm = {
  title: string;
  type: ActivityType;
  priority: ScheduledActivity["priority"];
  status: ActivityStatus;
  dueDate: string;
  description: string;
  leadId: string;
  projectId: string;
  taskId: string;
  customerId: string;
};

const initialForm: ActivityForm = {
  title: "",
  type: "Meeting",
  priority: "Medium",
  status: "Not Started",
  dueDate: todayDateKey(),
  description: "",
  leadId: "",
  projectId: "",
  taskId: "",
  customerId: ""
};

function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function startOfWeek(date: Date) {
  const next = new Date(date);
  const day = next.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  next.setDate(next.getDate() + diff);
  next.setHours(0, 0, 0, 0);
  return next;
}

function sameDay(left: Date, right: Date) {
  return (
    left.getFullYear() === right.getFullYear() &&
    left.getMonth() === right.getMonth() &&
    left.getDate() === right.getDate()
  );
}

function toDateKey(value: Date) {
  return value.toISOString().slice(0, 10);
}

function priorityAccent(priority: ScheduledActivity["priority"]) {
  if (priority === "High") {
    return "border-rose-400 bg-rose-50/70 dark:bg-rose-500/10";
  }
  if (priority === "Medium") {
    return "border-amber-400 bg-amber-50/70 dark:bg-amber-500/10";
  }
  return "border-slate-300 bg-slate-50/70 dark:border-slate-700 dark:bg-slate-500/10";
}

function buildForm(activity: ScheduledActivity): ActivityForm {
  return {
    title: activity.title,
    type: activity.type,
    priority: activity.priority,
    status: activity.status,
    dueDate: activity.dueDate,
    description: activity.description ?? "",
    leadId: activity.linkedTo.leadId ?? "",
    projectId: activity.linkedTo.projectId ?? "",
    taskId: activity.linkedTo.taskId ?? "",
    customerId: activity.linkedTo.customerId ?? ""
  };
}

export function ActivitiesView() {
  const selectedCompany = useAppStore((state) => state.selectedCompany);
  const globalSearch = useAppStore((state) => state.globalSearch);
  const workspaceSettings = useAppStore((state) => state.workspaceSettings);
  const createScheduledActivity = useAppStore((state) => state.createScheduledActivity);
  const updateScheduledActivity = useAppStore((state) => state.updateScheduledActivity);
  const deleteScheduledActivity = useAppStore((state) => state.deleteScheduledActivity);
  const companyOptions = useAppStore((state) => state.companies);
  const leads = useAppStore((state) => state.leads);
  const projects = useAppStore((state) => state.projects);
  const tasks = useAppStore((state) => state.tasks);
  const customers = useAppStore((state) => state.customers);
  const scheduledActivities = useAppStore((state) => state.scheduledActivities);
  const setCustomers = useAppStore((state) => state.setCustomers);
  const setLeads = useAppStore((state) => state.setLeads);
  const setProjects = useAppStore((state) => state.setProjects);
  const setTasks = useAppStore((state) => state.setTasks);
  const setScheduledActivities = useAppStore((state) => state.setScheduledActivities);
  const [activeTab, setActiveTab] = useState("List");
  const [calendarTab, setCalendarTab] = useState("Month View");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [dateFromFilter, setDateFromFilter] = useState("");
  const [dateToFilter, setDateToFilter] = useState("");
  const [focusDate, setFocusDate] = useState(new Date("2026-04-13"));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedActivityId, setSelectedActivityId] = useState<string | null>(null);
  const [form, setForm] = useState<ActivityForm>(initialForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pageError, setPageError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteModalActivity, setDeleteModalActivity] = useState<ScheduledActivity | null>(null);

  const activities = useMemo(
    () => crmService.getActivities(selectedCompany),
    [scheduledActivities.length, selectedCompany]
  );

  const filteredActivities = useMemo(() => {
    const search = globalSearch.trim().toLowerCase();
    return activities.filter((activity) => {
      const matchesPriority = priorityFilter === "All" || activity.priority === priorityFilter;
      const matchesType = typeFilter === "All" || activity.type === typeFilter;
      const matchesDateFrom = !dateFromFilter || activity.dueDate >= dateFromFilter;
      const matchesDateTo = !dateToFilter || activity.dueDate <= dateToFilter;
      const matchesSearch =
        !search ||
        `${activity.title} ${activity.description ?? ""}`.toLowerCase().includes(search);
      return matchesPriority && matchesType && matchesDateFrom && matchesDateTo && matchesSearch;
    });
  }, [activities, dateFromFilter, dateToFilter, globalSearch, priorityFilter, typeFilter]);

  const selectedActivity = useMemo(
    () => activities.find((activity) => activity.id === selectedActivityId) ?? null,
    [activities, selectedActivityId]
  );

  const projectsForCompany = useMemo(
    () => crmService.getProjects(selectedCompany),
    [selectedCompany, projects.length]
  );
  const tasksForCompany = useMemo(
    () => crmService.getTasks(selectedCompany),
    [selectedCompany, tasks.length]
  );
  const leadsForCompany = useMemo(
    () => crmService.getLeads(selectedCompany),
    [selectedCompany, leads.length]
  );
  const customersForCompany = useMemo(
    () => crmService.getCustomers(selectedCompany),
    [customers.length, selectedCompany]
  );

  useEffect(() => {
    void loadActivityWorkspace();
  }, []);

  async function loadActivityWorkspace() {
    setIsLoading(true);
    setPageError(null);

    try {
      const [activityResponse, customerResponse, leadResponse, projectResponse, taskResponse] = await Promise.all([
        workItemsService.getActivities(),
        customersService.getCustomers(),
        leadsService.getLeads(),
        workItemsService.getProjects(),
        workItemsService.getTasks()
      ]);

      setScheduledActivities(activityResponse);
      setCustomers(customerResponse);
      setLeads(leadResponse);
      setProjects(projectResponse);
      setTasks(taskResponse);
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "Unable to load activities.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    if (!drawerOpen && !selectedActivity) {
      return;
    }

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeDrawer();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [drawerOpen, selectedActivity]);

  useEffect(() => {
    if (!selectedActivity || drawerOpen) {
      return;
    }

    setForm(buildForm(selectedActivity));
    setErrors({});
  }, [drawerOpen, selectedActivity]);

  function closeDrawer() {
    setDrawerOpen(false);
    setSelectedActivityId(null);
    setForm(initialForm);
    setErrors({});
  }

  function validate(nextForm: ActivityForm) {
    const nextErrors: Record<string, string> = {};
    if (!nextForm.title.trim()) {
      nextErrors.title = "Title is required.";
    }
    if (!nextForm.dueDate) {
      nextErrors.dueDate = "Due date is required.";
    }
    return nextErrors;
  }

  function updateForm<K extends keyof ActivityForm>(key: K, value: ActivityForm[K]) {
    const nextForm = { ...form, [key]: value };
    setForm(nextForm);
    setErrors(validate(nextForm));
  }

  function resolveCompany(nextForm: ActivityForm) {
    const linkedLead = leads.find((lead) => lead.id === nextForm.leadId);
    const linkedProject = projects.find((project) => project.id === nextForm.projectId);
    const linkedTask = tasks.find((task) => task.id === nextForm.taskId);
    const linkedCustomer = customers.find((customer) => customer.id === nextForm.customerId);

    return (
      linkedLead?.company ??
      linkedProject?.company ??
      linkedTask?.company ??
      linkedCustomer?.company ??
      (selectedCompany === "ALL" ? companyOptions[0]?.name : selectedCompany) ??
      "Implema BI AB"
    );
  }

  async function submitActivity() {
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const currentUser = getCurrentUser();
    const payload = {
      company: resolveCompany(form),
      leadId: form.leadId || undefined,
      projectId: form.projectId || undefined,
      taskId: form.taskId || undefined,
      customerId: form.customerId || undefined,
      title: form.title.trim(),
      type: form.type,
      priority: form.priority,
      status: form.status,
      dueDate: form.dueDate,
      description: form.description.trim(),
      createdBy: selectedActivity?.createdBy ?? currentUser?.name ?? "Admin"
    };

    setIsSaving(true);
    setPageError(null);

    if (selectedActivity) {
      try {
        const updatedActivity = await workItemsService.updateActivity(selectedActivity.id, payload);
        updateScheduledActivity(selectedActivity.id, updatedActivity);
        closeDrawer();
      } catch (error) {
        setPageError(error instanceof Error ? error.message : "Unable to update activity.");
      } finally {
        setIsSaving(false);
      }
      return;
    }

    try {
      const activity = await workItemsService.createActivity(payload);
      createScheduledActivity(activity);
      closeDrawer();
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "Unable to create activity.");
    } finally {
      setIsSaving(false);
    }
  }

  async function confirmDeleteActivity() {
    if (!deleteModalActivity) {
      return;
    }

    setIsDeleting(true);
    setPageError(null);

    try {
      await workItemsService.deleteActivity(deleteModalActivity.id);
      deleteScheduledActivity(deleteModalActivity.id);
      setDeleteModalActivity(null);
      if (selectedActivityId === deleteModalActivity.id) {
        closeDrawer();
      }
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "Unable to delete activity.");
    } finally {
      setIsDeleting(false);
    }
  }

  function toggleComplete(activity: ScheduledActivity) {
    const nextStatus = activity.status === "Done" ? "Not Started" : "Done";
    void workItemsService
      .updateActivity(activity.id, {
        company: activity.company,
        leadId: activity.linkedTo.leadId,
        projectId: activity.linkedTo.projectId,
        taskId: activity.linkedTo.taskId,
        customerId: activity.linkedTo.customerId,
        title: activity.title,
        type: activity.type,
        priority: activity.priority,
        status: nextStatus,
        dueDate: activity.dueDate,
        description: activity.description ?? "",
        createdBy: activity.createdBy ?? getCurrentUser()?.name ?? "Admin"
      })
      .then((updatedActivity) => updateScheduledActivity(activity.id, updatedActivity))
      .catch((error) => setPageError(error instanceof Error ? error.message : "Unable to update activity."));
  }

  function openNewActivity() {
    setSelectedActivityId(null);
    setForm({
      ...initialForm,
      dueDate: todayDateKey()
    });
    setErrors({});
    setDrawerOpen(true);
  }

  function getLinkedBadges(activity: ScheduledActivity) {
    const badges: string[] = [];
    if (activity.linkedTo.leadId) {
      badges.push("Lead");
    }
    if (activity.linkedTo.projectId) {
      badges.push("Project");
    }
    if (activity.linkedTo.taskId) {
      badges.push("Task");
    }
    if (activity.linkedTo.customerId) {
      badges.push("Customer");
    }
    return badges;
  }

  const monthStart = startOfMonth(focusDate);
  const monthGridStart = startOfWeek(monthStart);
  const monthDays = Array.from({ length: 42 }, (_, index) => {
    const next = new Date(monthGridStart);
    next.setDate(monthGridStart.getDate() + index);
    return next;
  });
  const weekStart = startOfWeek(focusDate);
  const weekDays = Array.from({ length: 7 }, (_, index) => {
    const next = new Date(weekStart);
    next.setDate(weekStart.getDate() + index);
    return next;
  });

  const actions = <Button onClick={openNewActivity}><Plus className="mr-2 h-4 w-4" />New Activity</Button>;

  return (
    <PageShell title="Activities" actions={actions}>
      {pageError ? (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
          {pageError}
        </div>
      ) : null}

      <Tabs tabs={["List", "Calendar"]} active={activeTab} onChange={setActiveTab} />

      {activeTab === "List" ? (
        <div className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Priority</label>
              <Select value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)}>
                <option>All</option>
                {activityPriorities.map((priority) => (
                  <option key={priority}>{priority}</option>
                ))}
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Type</label>
              <Select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
                <option>All</option>
                {activityTypes.map((type) => (
                  <option key={type}>{type}</option>
                ))}
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">From Date</label>
              <Input type="date" value={dateFromFilter} onChange={(event) => setDateFromFilter(event.target.value)} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">To Date</label>
              <Input type="date" value={dateToFilter} onChange={(event) => setDateToFilter(event.target.value)} />
            </div>
          </div>

          <div className="space-y-3">
            {isLoading ? <Card className="p-8 text-center text-sm text-muted-foreground">Loading activities...</Card> : null}
            {!isLoading && filteredActivities.length ? (
              filteredActivities.map((activity) => (
                <Card
                  key={activity.id}
                  className="flex cursor-pointer items-start gap-4 p-4 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md dark:hover:border-slate-700"
                  onClick={() => setSelectedActivityId(activity.id)}
                >
                  <input
                    type="checkbox"
                    checked={activity.status === "Done"}
                    onClick={(event) => event.stopPropagation()}
                    onChange={() => toggleComplete(activity)}
                    className="mt-1 h-4 w-4 rounded border-border text-slate-900 focus:ring-slate-400 dark:text-white"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-foreground">{activity.title}</p>
                        <p className="mt-1 text-sm text-muted-foreground">{formatDate(activity.dueDate, workspaceSettings)}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge>{activity.priority}</Badge>
                        <Badge>{activity.type}</Badge>
                        <Badge>{activity.status}</Badge>
                        <Button
                          variant="ghost"
                          onClick={(event) => {
                            event.stopPropagation();
                            setDeleteModalActivity(activity);
                          }}
                          disabled={isDeleting}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {getLinkedBadges(activity).map((tag) => (
                        <Badge key={`${activity.id}-${tag}`}>{tag}</Badge>
                      ))}
                    </div>
                  </div>
                </Card>
              ))
            ) : null}
            {!isLoading && filteredActivities.length === 0 ? (
              <Card className="p-8 text-center text-sm text-muted-foreground">No activities scheduled</Card>
            ) : null}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <Tabs tabs={["Month View", "Week View"]} active={calendarTab} onChange={setCalendarTab} />
            <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
              <Button
                variant="secondary"
                onClick={() =>
                  setFocusDate((current) => {
                    const next = new Date(current);
                    if (calendarTab === "Month View") {
                      next.setMonth(next.getMonth() - 1);
                    } else {
                      next.setDate(next.getDate() - 7);
                    }
                    return next;
                  })
                }
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <div className="rounded-xl border border-border bg-card px-4 py-2 text-sm font-medium text-foreground shadow-sm">
                {focusDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
              </div>
              <Button
                variant="secondary"
                onClick={() =>
                  setFocusDate((current) => {
                    const next = new Date(current);
                    if (calendarTab === "Month View") {
                      next.setMonth(next.getMonth() + 1);
                    } else {
                      next.setDate(next.getDate() + 7);
                    }
                    return next;
                  })
                }
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {calendarTab === "Month View" ? (
            <div className="overflow-x-auto">
              <div className="grid min-w-[980px] grid-cols-7 overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
                  <div key={day} className="border-b border-border bg-muted/40 px-4 py-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {day}
                  </div>
                ))}
                {monthDays.map((day) => {
                  const dayKey = toDateKey(day);
                  const dayActivities = filteredActivities.filter((activity) => activity.dueDate === dayKey);
                  const inMonth = day.getMonth() === focusDate.getMonth();

                  return (
                    <div key={dayKey} className="min-h-[150px] border-b border-r border-border p-3 last:border-r-0">
                      <p className={`text-sm font-medium ${inMonth ? "text-foreground" : "text-muted-foreground/50"}`}>
                        {day.getDate()}
                      </p>
                      <div className="mt-3 space-y-2">
                        {dayActivities.length ? (
                          dayActivities.map((activity) => (
                            <button
                              key={activity.id}
                              type="button"
                              onClick={() => setSelectedActivityId(activity.id)}
                              className={`block w-full rounded-xl border-l-4 px-3 py-2 text-left text-xs text-foreground transition-all hover:shadow-sm ${priorityAccent(activity.priority)}`}
                            >
                              <p className="font-medium">{activity.title}</p>
                              <p className="mt-1 text-[11px] text-muted-foreground">{activity.type}</p>
                            </button>
                          ))
                        ) : (
                          <p className="text-xs text-muted-foreground">No activities scheduled</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <div className="grid min-w-[980px] grid-cols-7 gap-4">
                {weekDays.map((day) => {
                  const dayKey = toDateKey(day);
                  const dayActivities = filteredActivities.filter((activity) => activity.dueDate === dayKey);
                  return (
                    <Card key={dayKey} className="space-y-3 p-4">
                      <div className="border-b border-border pb-3">
                        <p className="text-xs uppercase tracking-wide text-muted-foreground">
                          {day.toLocaleDateString("en-US", { weekday: "short" })}
                        </p>
                        <p className="mt-1 text-sm font-semibold text-foreground">{formatDate(dayKey, workspaceSettings)}</p>
                      </div>
                      <div className="space-y-2">
                        {dayActivities.length ? (
                          dayActivities.map((activity) => (
                            <button
                              key={activity.id}
                              type="button"
                              onClick={() => setSelectedActivityId(activity.id)}
                              className={`block w-full rounded-2xl border border-border px-3 py-3 text-left transition-all hover:border-slate-300 hover:shadow-sm dark:hover:border-slate-700 ${priorityAccent(activity.priority)}`}
                            >
                              <p className="text-sm font-medium text-foreground">{activity.title}</p>
                              <div className="mt-2 flex flex-wrap gap-2">
                                <Badge>{activity.priority}</Badge>
                                <Badge>{activity.type}</Badge>
                              </div>
                            </button>
                          ))
                        ) : (
                          <p className="text-sm text-muted-foreground">No activities scheduled</p>
                        )}
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      <div
        className={`fixed inset-0 z-50 transition-all duration-300 ${drawerOpen || selectedActivity ? "pointer-events-auto bg-slate-950/55 backdrop-blur-sm" : "pointer-events-none bg-transparent"}`}
        onClick={closeDrawer}
      >
        <aside
          className={`absolute inset-y-0 right-0 flex h-full w-full max-w-[480px] flex-col border-l border-border bg-background shadow-2xl transition-transform duration-300 ${drawerOpen || selectedActivity ? "translate-x-0" : "translate-x-full"}`}
          onClick={(event) => event.stopPropagation()}
        >
          <div className="flex items-start justify-between border-b border-border px-4 py-5 sm:px-6">
            <div>
              <h2 className="text-lg font-semibold text-foreground">
                {selectedActivity ? "Edit Activity" : "New Activity"}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Manage meetings, follow-ups, and linked execution work.
              </p>
            </div>
            <button
              type="button"
              onClick={closeDrawer}
              className="rounded-lg p-2 text-muted-foreground transition-all hover:bg-muted hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 space-y-5 overflow-y-auto px-4 py-5 sm:px-6">
            {selectedActivity ? (
              <Card className="space-y-3 p-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Created By</span>
                  <span className="font-medium text-foreground">{selectedActivity.createdBy ?? "Admin"}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Created At</span>
                  <span className="font-medium text-foreground">
                    {formatDate(selectedActivity.createdAt ?? selectedActivity.dueDate, workspaceSettings)}
                  </span>
                </div>
              </Card>
            ) : null}

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Title</label>
              <Input value={form.title} onChange={(event) => updateForm("title", event.target.value)} placeholder="Activity title" />
              {errors.title ? <p className="text-xs text-rose-500">{errors.title}</p> : null}
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Type</label>
                <Select value={form.type} onChange={(event) => updateForm("type", event.target.value as ActivityType)}>
                  {activityTypes.map((type) => (
                    <option key={type}>{type}</option>
                  ))}
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Priority</label>
                <Select value={form.priority} onChange={(event) => updateForm("priority", event.target.value as ScheduledActivity["priority"])}>
                  {activityPriorities.map((priority) => (
                    <option key={priority}>{priority}</option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Status</label>
                <Select value={form.status} onChange={(event) => updateForm("status", event.target.value as ActivityStatus)}>
                  {activityStatuses.map((status) => (
                    <option key={status}>{status}</option>
                  ))}
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Due Date</label>
                <Input type="date" value={form.dueDate} onChange={(event) => updateForm("dueDate", event.target.value)} />
                {errors.dueDate ? <p className="text-xs text-rose-500">{errors.dueDate}</p> : null}
              </div>
            </div>

            <Card className="space-y-4 p-4">
              <div className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-muted-foreground" />
                <p className="text-sm font-semibold text-foreground">Connect To</p>
              </div>
              <div className="space-y-3">
                <Select value={form.leadId} onChange={(event) => updateForm("leadId", event.target.value)}>
                  <option value="">Lead (optional)</option>
                  {leadsForCompany.map((lead) => (
                    <option key={lead.id} value={lead.id}>{lead.companyName}</option>
                  ))}
                </Select>
                <Select value={form.projectId} onChange={(event) => updateForm("projectId", event.target.value)}>
                  <option value="">Project (optional)</option>
                  {projectsForCompany.map((project) => (
                    <option key={project.id} value={project.id}>{project.name}</option>
                  ))}
                </Select>
                <Select value={form.taskId} onChange={(event) => updateForm("taskId", event.target.value)}>
                  <option value="">Task (optional)</option>
                  {tasksForCompany.map((task) => (
                    <option key={task.id} value={task.id}>{task.title}</option>
                  ))}
                </Select>
                <Select value={form.customerId} onChange={(event) => updateForm("customerId", event.target.value)}>
                  <option value="">Customer (optional)</option>
                  {customersForCompany.map((customer) => (
                    <option key={customer.id} value={customer.id}>{customer.name}</option>
                  ))}
                </Select>
              </div>
            </Card>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Description</label>
              <textarea
                value={form.description}
                onChange={(event) => updateForm("description", event.target.value)}
                rows={5}
                placeholder="Add notes, agenda, or execution details."
                className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-slate-300 focus:ring-2 focus:ring-slate-200 dark:focus:border-slate-600 dark:focus:ring-slate-800"
              />
            </div>
          </div>

          <div className="sticky bottom-0 flex flex-col-reverse gap-3 border-t border-border bg-background px-4 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-6">
            <div className="flex gap-3">
              <Button variant="ghost" onClick={closeDrawer}>Cancel</Button>
              <Button onClick={() => void submitActivity()} disabled={Object.keys(validate(form)).length > 0 || isSaving}>
                {isSaving ? "Saving..." : selectedActivity ? "Save Activity" : "Create Activity"}
              </Button>
            </div>
          </div>
        </aside>
      </div>

      <ConfirmationDialog
        open={Boolean(deleteModalActivity)}
        onCancel={() => setDeleteModalActivity(null)}
        onConfirm={() => void confirmDeleteActivity()}
        title="Delete Activity?"
        cancelLabel="Keep Activity"
        confirmLabel={isDeleting ? "Deleting..." : "Delete Activity"}
        confirmDisabled={isDeleting}
        cancelDisabled={isDeleting}
        description={(
          <>
            <p>
              Are you sure you want to delete <span className="font-semibold text-foreground">{deleteModalActivity?.title ?? "this activity"}</span>?
            </p>
          </>
        )}
      />
    </PageShell>
  );
}
