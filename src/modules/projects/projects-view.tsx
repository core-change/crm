"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckSquare, Plus, Search, Users, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Select } from "@/components/ui/select";
import { crmService } from "@/services/crm-service";
import { customersService } from "@/services/customers-service";
import { userManagementService } from "@/services/user-management-service";
import { workItemsService } from "@/services/work-items-service";
import { useAppStore } from "@/store/app-store";
import { Project, ProjectHealth, ProjectStatus, Task } from "@/types";
import { formatDate } from "@/lib/utils";

type ProjectForm = {
  name: string;
  customerId: string;
  customerSearch: string;
  userIds: string[];
  startDate: string;
  dueDate: string;
  status: ProjectStatus;
  health: ProjectHealth;
  progress: number;
  description: string;
};

function dateKey(offsetDays = 0) {
  const next = new Date();
  next.setDate(next.getDate() + offsetDays);
  return next.toISOString().slice(0, 10);
}

function getInitialForm(): ProjectForm {
  return {
    name: "",
    customerId: "",
    customerSearch: "",
    userIds: [],
    startDate: dateKey(),
    dueDate: dateKey(7),
    status: "Planning",
    health: "Healthy",
    progress: 0,
    description: ""
  };
}

function buildProjectForm(project: Project, customerName?: string | null): ProjectForm {
  return {
    name: project.name,
    customerId: project.customerId,
    customerSearch: customerName ?? "",
    userIds: project.userIds,
    startDate: project.startDate,
    dueDate: project.dueDate,
    status: project.status,
    health: project.health,
    progress: project.progress,
    description: project.description
  };
}

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function ProjectsView() {
  const company = useAppStore((state) => state.selectedCompany);
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [customerPickerOpen, setCustomerPickerOpen] = useState(false);
  const [userPickerOpen, setUserPickerOpen] = useState(false);
  const [form, setForm] = useState<ProjectForm>(() => getInitialForm());
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pageError, setPageError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteModalProject, setDeleteModalProject] = useState<Project | null>(null);
  const customers = useMemo(() => crmService.getCustomers(company), [company]);
  const users = useMemo(() => crmService.getUsers(company), [company]);
  const tickets = useMemo(() => crmService.getTickets(company), [company]);
  const data = useAppStore((state) => crmService.getProjects(state.selectedCompany));
  const taskData = useAppStore((state) => crmService.getTasks(state.selectedCompany));
  const createProjectInStore = useAppStore((state) => state.createProject);
  const updateProjectInStore = useAppStore((state) => state.updateProject);
  const deleteProjectInStore = useAppStore((state) => state.deleteProject);
  const createTaskInStore = useAppStore((state) => state.createTask);
  const setCustomers = useAppStore((state) => state.setCustomers);
  const setProjects = useAppStore((state) => state.setProjects);
  const setTasks = useAppStore((state) => state.setTasks);
  const setTickets = useAppStore((state) => state.setTickets);
  const setUsers = useAppStore((state) => state.setUsers);
  const selectedProject = useMemo(
    () => data.find((project) => project.id === selectedProjectId) ?? null,
    [data, selectedProjectId]
  );
  const selectedCustomer = useMemo(
    () =>
      selectedProject
        ? customers.find((item) => item.id === selectedProject.customerId) ??
          crmService.getCustomerById(selectedProject.customerId) ??
          null
        : null,
    [customers, selectedProject]
  );
  const filteredCustomers = useMemo(() => {
    const search = form.customerSearch.trim().toLowerCase();
    if (!search) {
      return customers;
    }

    return customers.filter((customer) =>
      `${customer.name} ${customer.contact} ${customer.company}`.toLowerCase().includes(search)
    );
  }, [customers, form.customerSearch]);
  const selectedUsers = useMemo(
    () => users.filter((user) => form.userIds.includes(user.id)),
    [form.userIds, users]
  );
  const detailTasks = useMemo(
    () => (selectedProject ? taskData.filter((task) => task.projectId === selectedProject.id) : []),
    [selectedProject, taskData]
  );

  useEffect(() => {
    void loadProjectWorkspace();
  }, []);

  async function loadProjectWorkspace() {
    setIsLoading(true);
    setPageError(null);

    try {
      const [customerResponse, projectResponse, taskResponse, ticketResponse, userResponse] = await Promise.all([
        customersService.getCustomers(),
        workItemsService.getProjects(),
        workItemsService.getTasks(),
        workItemsService.getTickets(),
        userManagementService.getUsers()
      ]);

      setCustomers(customerResponse);
      setProjects(projectResponse);
      setTasks(taskResponse);
      setTickets(ticketResponse);
      setUsers(userResponse);
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "Unable to load projects.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    if (!createOpen && !selectedProject) {
      return;
    }

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeDrawer();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [createOpen, selectedProject]);

  useEffect(() => {
    if (!selectedProject || createOpen) {
      return;
    }

    setForm(buildProjectForm(selectedProject, selectedCustomer?.name));
    setErrors({});
    setCustomerPickerOpen(false);
    setUserPickerOpen(false);
  }, [createOpen, selectedCustomer?.name, selectedProject]);

  function closeDrawer() {
    setCreateOpen(false);
    setSelectedProjectId(null);
    setForm(getInitialForm());
    setErrors({});
    setCustomerPickerOpen(false);
    setUserPickerOpen(false);
  }

  function openCreateDrawer() {
    setSelectedProjectId(null);
    setCreateOpen(true);
    setForm(getInitialForm());
    setErrors({});
    setCustomerPickerOpen(false);
    setUserPickerOpen(false);
  }

  function openEditDrawer(projectId: string) {
    setCreateOpen(false);
    setSelectedProjectId(projectId);
    setCustomerPickerOpen(false);
    setUserPickerOpen(false);
  }

  function validate(nextForm: ProjectForm) {
    const nextErrors: Record<string, string> = {};
    if (!nextForm.name.trim()) {
      nextErrors.name = "Project name is required.";
    }
    if (!nextForm.customerId) {
      nextErrors.customerId = "Customer is required.";
    }
    if (!nextForm.startDate) {
      nextErrors.startDate = "Start date is required.";
    }
    if (!nextForm.dueDate) {
      nextErrors.dueDate = "Due date is required.";
    }
    return nextErrors;
  }

  function updateForm<K extends keyof ProjectForm>(key: K, value: ProjectForm[K]) {
    const nextForm = { ...form, [key]: value };
    setForm(nextForm);
    setErrors(validate(nextForm));
  }

  function toggleUser(userId: string) {
    const userIds = form.userIds.includes(userId)
      ? form.userIds.filter((id) => id !== userId)
      : [...form.userIds, userId];
    updateForm("userIds", userIds);
  }

  function selectCustomer(customerId: string) {
    const customer = customers.find((item) => item.id === customerId);
    if (!customer) {
      return;
    }

    const nextForm = {
      ...form,
      customerId: customer.id,
      customerSearch: customer.name
    };
    setForm(nextForm);
    setErrors(validate(nextForm));
    setCustomerPickerOpen(false);
  }

  async function submitProject() {
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const customer = customers.find((item) => item.id === form.customerId);
    if (!customer) {
      return;
    }

    const assignedUsers = users.filter((user) => form.userIds.includes(user.id));
    const now = new Date().toISOString();
    const projectPayload: Omit<Project, "id" | "company"> = {
      customerId: customer.id,
      name: form.name.trim(),
      description: form.description.trim() || "New project created from the CRM workspace.",
      progress: form.progress,
      owner: assignedUsers[0]?.name ?? customer.contact,
      status: form.status,
      startDate: form.startDate,
      dueDate: form.dueDate,
      health: form.health,
      userIds: form.userIds,
      tasks: selectedProject?.tasks ?? [],
      ticketIds:
        selectedProject?.ticketIds ??
        tickets.filter((ticket) => ticket.customerId === customer.id).map((ticket) => ticket.id),
      activity:
        selectedProject?.activity ??
        [
          { id: `pa-${Date.now()}-1`, action: "Project created", createdAt: now },
          { id: `pa-${Date.now()}-2`, action: `Status changed to ${form.status}`, createdAt: now }
        ]
    };

    setIsSaving(true);
    setPageError(null);

    try {
      if (selectedProject) {
        const updatedProject = await workItemsService.updateProject(selectedProject.id, projectPayload);
        updateProjectInStore(selectedProject.id, updatedProject);
        closeDrawer();
        return;
      }

      const createdProject = await workItemsService.createProject(projectPayload);
      createProjectInStore(createdProject);

      const kickoffTask = await workItemsService.createTask({
        projectId: createdProject.id,
        customerId: customer.id,
        title: "Kickoff and project planning",
        description: "Initial project kickoff task created with the project.",
        relatedToType: "Customer",
        relatedToId: customer.id,
        assignedTo: assignedUsers[0]?.name ?? users[0]?.name ?? "Admin",
        status: "Not Started",
        dueDate: form.dueDate
      });
      createTaskInStore(kickoffTask);
      closeDrawer();
    } catch (error) {
      setPageError(error instanceof Error ? error.message : `Unable to ${selectedProject ? "update" : "create"} project.`);
    } finally {
      setIsSaving(false);
    }
  }

  async function addTask() {
    if (!selectedProject) {
      return;
    }

    const fallbackUserId = selectedProject.userIds[0] ?? users[0]?.id ?? "";
    try {
      const nextTask: Task = await workItemsService.createTask({
      projectId: selectedProject.id,
      customerId: selectedProject.customerId,
      title: `New task ${taskData.filter((task) => task.projectId === selectedProject.id).length + 1}`,
      description: `Task created from ${selectedProject.name}.`,
      relatedToType: "Customer",
      relatedToId: selectedProject.customerId,
      assignedTo: users.find((item) => item.id === fallbackUserId)?.name ?? "Admin",
      status: "Not Started",
      dueDate: selectedProject.dueDate
      });
      createTaskInStore(nextTask);
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "Unable to create task.");
    }
  }

  const drawerOpen = createOpen || Boolean(selectedProject);
  const detailTickets = useMemo(
    () => (selectedProject ? tickets.filter((ticket) => selectedProject.ticketIds.includes(ticket.id)) : []),
    [selectedProject, tickets]
  );
  const formSelectedCustomer = customers.find((customer) => customer.id === form.customerId) ?? null;
  const isSubmitDisabled = Object.keys(validate(form)).length > 0;

  async function confirmDeleteProject() {
    if (!deleteModalProject) {
      return;
    }

    setIsDeleting(true);
    setPageError(null);

    try {
      await workItemsService.deleteProject(deleteModalProject.id);
      deleteProjectInStore(deleteModalProject.id);
      if (selectedProjectId === deleteModalProject.id) {
        closeDrawer();
      }
      setDeleteModalProject(null);
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "Unable to delete project.");
    } finally {
      setIsDeleting(false);
    }
  }
  return (
    <>
      <div className="space-y-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">Projects</h1>
          <Button onClick={openCreateDrawer}>
            <Plus className="mr-2 h-4 w-4" />
            Create Project
          </Button>
        </div>

        {pageError ? (
          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            {pageError}
          </div>
        ) : null}

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {isLoading ? (
            <Card className="p-8 text-center text-sm text-muted-foreground md:col-span-2 xl:col-span-3">Loading projects...</Card>
          ) : null}
          {!isLoading && data.map((project) => {
            const cardUsers = users.filter((user) => project.userIds.includes(user.id));
            return (
              <Card
                key={project.id}
                className="cursor-pointer hover:-translate-y-0.5 hover:shadow-soft active:translate-y-0"
                onClick={() => openEditDrawer(project.id)}
                title={project.description}
              >
                <CardHeader title={project.name} meta={`${project.owner} • Due ${formatDate(project.dueDate)}`} />
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge>{project.company}</Badge>
                    <Badge>{project.health}</Badge>
                  </div>
                </div>
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex -space-x-2">
                    {cardUsers.map((user) => (
                      <div
                        key={user.id}
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-slate-900 text-[11px] font-semibold text-white dark:bg-white dark:text-slate-900"
                        title={user.name}
                      >
                        {initials(user.name)}
                      </div>
                    ))}
                  </div>
                  <Badge>{project.status}</Badge>
                </div>
                <div>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Progress</span>
                    <span className="font-medium">{project.progress}%</span>
                  </div>
                  <Progress value={project.progress} />
                </div>
              </Card>
            );
          })}
          {!isLoading && data.length === 0 ? (
            <Card className="p-8 text-center text-sm text-muted-foreground md:col-span-2 xl:col-span-3">No projects found.</Card>
          ) : null}
        </div>
      </div>

      <div
        className={`fixed inset-0 z-50 transition-all duration-300 ${drawerOpen ? "pointer-events-auto bg-slate-950/55 backdrop-blur-sm" : "pointer-events-none bg-transparent"}`}
        onClick={closeDrawer}
      >
        <aside
          className={`absolute inset-y-0 right-0 flex h-full w-full max-w-[500px] flex-col border-l border-border bg-background shadow-2xl transition-transform duration-300 ${drawerOpen ? "translate-x-0" : "translate-x-full"}`}
          onClick={(event) => event.stopPropagation()}
        >
          <div className="flex items-start justify-between border-b border-border px-6 py-5">
            <div>
              <h2 className="text-lg font-semibold text-foreground">{selectedProject ? "Edit Project" : "Create Project"}</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {selectedProject
                  ? "Update project information, ownership, progress, and delivery dates."
                  : "Create a new project without changing the current project cards."}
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

          <>
            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
              {selectedProject ? (
                <Card className="space-y-3 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-lg font-semibold text-foreground">{selectedProject.name}</p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {selectedCustomer?.name ?? "Unknown customer"}
                        {selectedCustomer?.company ? ` • ${selectedCustomer.company}` : ""}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Badge>{selectedProject.status}</Badge>
                      <Badge>{selectedProject.health}</Badge>
                    </div>
                  </div>
                  <div className="grid gap-3 md:grid-cols-3">
                    <div>
                      <p className="text-xs uppercase tracking-wide text-muted-foreground">Created Tasks</p>
                      <p className="mt-1 text-sm font-medium text-foreground">{detailTasks.length}</p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-wide text-muted-foreground">Related Tickets</p>
                      <p className="mt-1 text-sm font-medium text-foreground">{detailTickets.length}</p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-wide text-muted-foreground">Last Activity</p>
                      <p className="mt-1 text-sm font-medium text-foreground">
                        {selectedProject.activity[0] ? formatDate(selectedProject.activity[0].createdAt) : "No activity"}
                      </p>
                    </div>
                  </div>
                </Card>
              ) : null}

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Project Name</label>
                  <Input value={form.name} onChange={(event) => updateForm("name", event.target.value)} placeholder="New project name" />
                  {errors.name ? <p className="text-xs text-rose-500">{errors.name}</p> : null}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Customer</label>
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      value={form.customerSearch}
                      onFocus={() => setCustomerPickerOpen(true)}
                      onChange={(event) => {
                        const value = event.target.value;
                        setForm((current) => ({ ...current, customerSearch: value, customerId: "" }));
                        setErrors(validate({ ...form, customerSearch: value, customerId: "" }));
                        setCustomerPickerOpen(true);
                      }}
                      className="pl-9"
                      placeholder="Search customer"
                    />
                    {customerPickerOpen ? (
                      <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-10 overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
                        <div className="max-h-56 overflow-y-auto p-2">
                          {filteredCustomers.map((customer) => (
                            <button
                              key={customer.id}
                              type="button"
                              onClick={() => selectCustomer(customer.id)}
                              className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition-all hover:bg-muted"
                            >
                              <div>
                                <p className="text-sm font-medium text-foreground">{customer.name}</p>
                                <p className="text-xs text-muted-foreground">{customer.contact} • {customer.company}</p>
                              </div>
                              <Badge>{customer.company}</Badge>
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </div>
                  {errors.customerId ? <p className="text-xs text-rose-500">{errors.customerId}</p> : null}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Company</label>
                  <div className="flex min-h-[46px] items-center rounded-xl border border-border bg-card px-3.5 py-2.5">
                    {formSelectedCustomer ? <Badge>{formSelectedCustomer.company}</Badge> : <span className="text-sm text-muted-foreground">Select a customer</span>}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Assigned Users</label>
                  <button
                    type="button"
                    onClick={() => setUserPickerOpen((value) => !value)}
                    className="flex w-full items-center justify-between rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-foreground transition-all hover:bg-muted/70"
                  >
                    <span>{form.userIds.length ? `${form.userIds.length} user(s) selected` : "Select assigned users"}</span>
                    <Users className="h-4 w-4 text-muted-foreground" />
                  </button>
                  {userPickerOpen ? (
                    <div className="space-y-2 rounded-2xl border border-border bg-card p-2">
                      {users.map((user) => (
                        <button
                          key={user.id}
                          type="button"
                          onClick={() => toggleUser(user.id)}
                          className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition-all hover:bg-muted"
                        >
                          <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-[11px] font-semibold text-white dark:bg-white dark:text-slate-900">
                              {initials(user.name)}
                            </div>
                            <span className="text-sm text-foreground">{user.name}</span>
                          </div>
                          {form.userIds.includes(user.id) ? <Badge>{user.status}</Badge> : null}
                        </button>
                      ))}
                    </div>
                  ) : null}

                  {selectedUsers.length ? (
                    <div className="flex flex-wrap gap-2">
                      {selectedUsers.map((user) => (
                        <Badge key={user.id}>{user.name}</Badge>
                      ))}
                    </div>
                  ) : null}
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Start Date</label>
                    <Input type="date" value={form.startDate} onChange={(event) => updateForm("startDate", event.target.value)} />
                    {errors.startDate ? <p className="text-xs text-rose-500">{errors.startDate}</p> : null}
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Due Date</label>
                    <Input type="date" value={form.dueDate} onChange={(event) => updateForm("dueDate", event.target.value)} />
                    {errors.dueDate ? <p className="text-xs text-rose-500">{errors.dueDate}</p> : null}
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Status</label>
                    <Select value={form.status} onChange={(event) => updateForm("status", event.target.value as ProjectStatus)}>
                      <option>Planning</option>
                      <option>In Progress</option>
                      <option>Completed</option>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Health</label>
                    <Select value={form.health} onChange={(event) => updateForm("health", event.target.value as ProjectHealth)}>
                      <option>Healthy</option>
                      <option>Watch</option>
                      <option>Risk</option>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Progress</label>
                  <div className="rounded-2xl border border-border bg-card p-4">
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={form.progress}
                      onChange={(event) => updateForm("progress", Number(event.target.value))}
                      className="w-full accent-white"
                    />
                    <div className="mt-3 flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Current progress</span>
                      <span className="font-medium text-foreground">{form.progress}%</span>
                    </div>
                    <div className="mt-3">
                      <Progress value={form.progress} />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Description</label>
                  <textarea
                    rows={5}
                    value={form.description}
                    onChange={(event) => updateForm("description", event.target.value)}
                    placeholder="Describe the project scope and goals"
                    className="w-full resize-none rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-slate-300 focus:ring-2 focus:ring-slate-200 dark:focus:border-slate-600 dark:focus:ring-slate-800"
                  />
                </div>

              {selectedProject ? (
                <>
                  <section className="rounded-2xl border border-border bg-card/80 p-5">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-foreground">Tasks</p>
                      <Button variant="secondary" onClick={addTask}>
                        <CheckSquare className="mr-2 h-4 w-4" />
                        Add Task
                      </Button>
                    </div>
                    <div className="mt-4 space-y-3">
                      {detailTasks.length ? (
                        detailTasks.map((task) => (
                          <div key={task.id} className="flex items-center justify-between rounded-xl border border-border bg-muted px-4 py-3">
                            <div>
                              <p className="text-sm font-medium text-foreground">{task.title}</p>
                              <p className="mt-1 text-xs text-muted-foreground">{task.assignedTo}</p>
                            </div>
                            <Badge>{task.status}</Badge>
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-muted-foreground">No tasks created for this project yet.</p>
                      )}
                    </div>
                  </section>

                  <section className="rounded-2xl border border-border bg-card/80 p-5">
                    <p className="text-sm font-medium text-foreground">Related Tickets</p>
                    <div className="mt-4 space-y-3">
                      {detailTickets.length ? (
                        detailTickets.map((ticket) => (
                          <div key={ticket.id} className="flex items-center justify-between rounded-xl border border-border bg-muted px-4 py-3">
                            <div>
                              <p className="text-sm font-medium text-foreground">{ticket.id}</p>
                              <p className="mt-1 text-xs text-muted-foreground">{ticket.subject}</p>
                            </div>
                            <Badge>{ticket.status}</Badge>
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-muted-foreground">No related tickets for this project yet.</p>
                      )}
                    </div>
                  </section>
                </>
              ) : null}
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-border bg-background px-6 py-4">
              <div>
                {selectedProject ? (
                  <Button
                    type="button"
                    variant="destructive"
                    onClick={() => setDeleteModalProject(selectedProject)}
                    disabled={isDeleting || isSaving}
                  >
                    Delete Project
                  </Button>
                ) : null}
              </div>
              <div className="flex items-center justify-end gap-3">
                <Button variant="ghost" onClick={closeDrawer}>
                  Cancel
                </Button>
                <Button disabled={isSubmitDisabled || isSaving} onClick={() => void submitProject()}>
                  {isSaving ? "Saving..." : selectedProject ? "Save Project" : "Create Project"}
                </Button>
              </div>
            </div>
          </>
        </aside>
      </div>

      <ConfirmationDialog
        open={Boolean(deleteModalProject)}
        onCancel={() => setDeleteModalProject(null)}
        onConfirm={() => void confirmDeleteProject()}
        title="Delete Project?"
        cancelLabel="Keep Project"
        confirmLabel={isDeleting ? "Deleting..." : "Delete Project"}
        confirmDisabled={isDeleting}
        cancelDisabled={isDeleting}
        description={
          <p>
            Are you sure you want to delete{" "}
            <span className="font-semibold text-foreground">{deleteModalProject?.name ?? "this project"}</span>?
          </p>
        }
      />
    </>
  );
}

