"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Circle, Plus, Search, Trash2, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { getCurrentUser } from "@/lib/auth";
import { crmService } from "@/services/crm-service";
import { customersService } from "@/services/customers-service";
import { userManagementService } from "@/services/user-management-service";
import { workItemsService } from "@/services/work-items-service";
import { useAppStore } from "@/store/app-store";
import { Task, TaskStatus } from "@/types";
import { formatDate } from "@/lib/utils";

type TaskForm = {
  title: string;
  description: string;
  projectId: string;
  projectSearch: string;
  assignedTo: string;
  status: TaskStatus;
  dueDate: string;
};

function todayDateKey() {
  return new Date().toISOString().slice(0, 10);
}

const initialForm: TaskForm = {
  title: "",
  description: "",
  projectId: "",
  projectSearch: "",
  assignedTo: "Admin",
  status: "Not Started",
  dueDate: todayDateKey()
};

function buildTaskForm(task: Task, projectName = ""): TaskForm {
  return {
    title: task.title,
    description: task.description ?? "",
    projectId: task.projectId ?? "",
    projectSearch: projectName,
    assignedTo: task.assignedTo,
    status: task.status,
    dueDate: task.dueDate ?? ""
  };
}

export function TasksView() {
  const company = useAppStore((state) => state.selectedCompany);
  const workspaceSettings = useAppStore((state) => state.workspaceSettings);
  const tasks = useAppStore((state) => crmService.getTasks(state.selectedCompany));
  const createTask = useAppStore((state) => state.createTask);
  const updateTask = useAppStore((state) => state.updateTask);
  const deleteTask = useAppStore((state) => state.deleteTask);
  const setCustomers = useAppStore((state) => state.setCustomers);
  const setProjects = useAppStore((state) => state.setProjects);
  const setTasks = useAppStore((state) => state.setTasks);
  const setUsers = useAppStore((state) => state.setUsers);
  const projects = useMemo(() => crmService.getProjects(company), [company, tasks]);
  const users = useMemo(() => crmService.getUsers(company), [company, tasks]);
  const customers = useMemo(() => crmService.getCustomers(company), [company, tasks]);
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [projectPickerOpen, setProjectPickerOpen] = useState(false);
  const [form, setForm] = useState<TaskForm>(initialForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pageError, setPageError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteModalTask, setDeleteModalTask] = useState<Task | null>(null);

  const selectedTask = useMemo(() => tasks.find((task) => task.id === selectedTaskId) ?? null, [tasks, selectedTaskId]);
  const filteredProjects = useMemo(() => {
    const search = form.projectSearch.trim().toLowerCase();
    if (!search) {
      return projects;
    }

    return projects.filter((project) => `${project.name} ${project.company}`.toLowerCase().includes(search));
  }, [form.projectSearch, projects]);
  const formProject = projects.find((project) => project.id === form.projectId);
  const formCustomer = customers.find((customer) => customer.id === formProject?.customerId);

  useEffect(() => {
    void loadTaskWorkspace();
  }, []);

  async function loadTaskWorkspace() {
    setIsLoading(true);
    setPageError(null);

    try {
      const [customerResponse, projectResponse, taskResponse, userResponse] = await Promise.all([
        customersService.getCustomers(),
        workItemsService.getProjects(),
        workItemsService.getTasks(),
        userManagementService.getUsers()
      ]);

      setCustomers(customerResponse);
      setProjects(projectResponse);
      setTasks(taskResponse);
      setUsers(userResponse);
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "Unable to load tasks.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    if (!createOpen && !selectedTask) {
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
  }, [createOpen, selectedTask]);

  useEffect(() => {
    const currentUser = getCurrentUser();
    setForm((current) => (current.assignedTo ? current : { ...current, assignedTo: currentUser?.name ?? "Admin" }));
  }, []);

  useEffect(() => {
    if (!selectedTask || createOpen) {
      return;
    }

    const project = projects.find((item) => item.id === selectedTask.projectId);
    setForm(buildTaskForm(selectedTask, project?.name ?? ""));
    setErrors({});
    setProjectPickerOpen(false);
  }, [createOpen, projects, selectedTask]);

  function closeDrawer() {
    const currentUser = getCurrentUser();
    setCreateOpen(false);
    setSelectedTaskId(null);
    setProjectPickerOpen(false);
    setForm({ ...initialForm, assignedTo: currentUser?.name ?? "Admin" });
    setErrors({});
  }

  function openCreateTask() {
    const currentUser = getCurrentUser();
    setSelectedTaskId(null);
    setCreateOpen(true);
    setProjectPickerOpen(false);
    setForm({ ...initialForm, assignedTo: currentUser?.name ?? "Admin" });
    setErrors({});
  }

  function validate(nextForm: TaskForm) {
    const nextErrors: Record<string, string> = {};
    if (!nextForm.title.trim()) {
      nextErrors.title = "Task title is required.";
    }
    if (!nextForm.projectId) {
      nextErrors.projectId = "Project is required.";
    }
    return nextErrors;
  }

  function updateForm<K extends keyof TaskForm>(key: K, value: TaskForm[K]) {
    const nextForm = { ...form, [key]: value };
    setForm(nextForm);
    setErrors(validate(nextForm));
  }

  function selectProject(projectId: string) {
    const project = projects.find((item) => item.id === projectId);
    if (!project) {
      return;
    }

    const nextForm = {
      ...form,
      projectId: project.id,
      projectSearch: project.name
    };
    setForm(nextForm);
    setErrors(validate(nextForm));
    setProjectPickerOpen(false);
  }

  function toTaskPayload(task?: Task) {
    const currentUser = getCurrentUser();
    return {
      projectId: form.projectId || undefined,
      customerId: formProject?.customerId || task?.customerId,
      title: form.title.trim(),
      description: form.description.trim(),
      relatedToType: task?.relatedToType ?? "Customer",
      relatedToId: formProject?.customerId ?? task?.relatedToId ?? "",
      assignedTo: form.assignedTo || currentUser?.name || "Admin",
      status: form.status,
      dueDate: form.dueDate || undefined,
      createdBy: task?.createdBy ?? currentUser?.name ?? "Admin"
    };
  }

  function toggleDone(task: Task) {
    void workItemsService
      .updateTask(task.id, {
        projectId: task.projectId,
        customerId: task.customerId,
        title: task.title,
        description: task.description ?? "",
        relatedToType: task.relatedToType,
        relatedToId: task.relatedToId,
        assignedTo: task.assignedTo,
        status: task.status === "Done" ? "Not Started" : "Done",
        dueDate: task.dueDate,
        createdBy: task.createdBy ?? getCurrentUser()?.name ?? "Admin"
      })
      .then((updatedTask) => updateTask(task.id, updatedTask))
      .catch((error) => setPageError(error instanceof Error ? error.message : "Unable to update task."));
  }

  async function submitTask() {
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSaving(true);
    setPageError(null);

    try {
      if (selectedTask) {
        const updatedTask = await workItemsService.updateTask(selectedTask.id, toTaskPayload(selectedTask));
        updateTask(selectedTask.id, updatedTask);
        closeDrawer();
        return;
      }

      const taskData = await workItemsService.createTask(toTaskPayload());
      createTask(taskData);
      closeDrawer();
    } catch (error) {
      setPageError(error instanceof Error ? error.message : selectedTask ? "Unable to update task." : "Unable to create task.");
    } finally {
      setIsSaving(false);
    }
  }

  async function confirmDeleteTask() {
    if (!deleteModalTask) {
      return;
    }

    setIsDeleting(true);
    setPageError(null);

    try {
      await workItemsService.deleteTask(deleteModalTask.id);
      deleteTask(deleteModalTask.id);
      setDeleteModalTask(null);
      if (selectedTaskId === deleteModalTask.id) {
        closeDrawer();
      }
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "Unable to delete task.");
    } finally {
      setIsDeleting(false);
    }
  }

  const drawerOpen = createOpen || Boolean(selectedTask);
  const isSubmitDisabled = Object.keys(validate(form)).length > 0;
  return (
    <>
      <div className="space-y-4">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">Tasks</h1>
          <Button onClick={openCreateTask}>
            <Plus className="mr-2 h-4 w-4" />
            Create Task
          </Button>
        </div>

        {pageError ? (
          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            {pageError}
          </div>
        ) : null}

        <div className="space-y-3">
          {isLoading ? <Card className="p-8 text-center text-sm text-muted-foreground">Loading tasks...</Card> : null}
          {!isLoading && tasks.map((task) => {
            const taskProject = projects.find((project) => project.id === task.projectId);
            const done = task.status === "Done";

            return (
              <Card
                key={task.id}
                className="flex cursor-pointer flex-col gap-4 transition-all hover:-translate-y-0.5 hover:shadow-soft md:flex-row md:items-center md:justify-between"
                onClick={() => setSelectedTaskId(task.id)}
              >
                <div className="flex items-start gap-3">
                  <button
                    onClick={(event) => {
                      event.stopPropagation();
                      toggleDone(task);
                    }}
                    className="mt-0.5 text-muted-foreground transition-all hover:text-foreground"
                  >
                    {done ? <CheckCircle2 className="h-5 w-5 text-emerald-500" /> : <Circle className="h-5 w-5" />}
                  </button>
                  <div className="text-left">
                    <p className={`font-medium ${done ? "text-muted-foreground line-through" : "text-foreground"}`}>{task.title}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {task.dueDate ? `Due ${formatDate(task.dueDate, workspaceSettings)}` : "No due date"}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      {taskProject ? <Badge>{taskProject.name}</Badge> : null}
                      <Badge>{task.relatedToType}</Badge>
                      <Badge>{task.status}</Badge>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">{task.assignedTo}</span>
                  <Button
                    variant="ghost"
                    onClick={(event) => {
                      event.stopPropagation();
                      setSelectedTaskId(task.id);
                    }}
                  >
                    Open
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={(event) => {
                      event.stopPropagation();
                      setDeleteModalTask(task);
                    }}
                    disabled={isDeleting}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </Card>
            );
          })}
          {!isLoading && tasks.length === 0 ? (
            <Card className="p-8 text-center text-sm text-muted-foreground">No tasks found.</Card>
          ) : null}
        </div>
      </div>

      <div
        className={`fixed inset-0 z-50 transition-all duration-300 ${drawerOpen ? "pointer-events-auto bg-slate-950/55 backdrop-blur-sm" : "pointer-events-none bg-transparent"}`}
        onClick={closeDrawer}
      >
        <aside
          className={`absolute inset-y-0 right-0 flex h-full w-full max-w-[460px] flex-col border-l border-border bg-background shadow-2xl transition-transform duration-300 ${drawerOpen ? "translate-x-0" : "translate-x-full"}`}
          onClick={(event) => event.stopPropagation()}
        >
          <div className="flex items-start justify-between border-b border-border px-6 py-5">
            <div>
              <h2 className="text-lg font-semibold text-foreground">{selectedTask ? "Edit Task" : "Create Task"}</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {selectedTask ? "Update task information and keep execution moving." : "Create a new task and link it to a project."}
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
              {selectedTask ? (
                <Card className="space-y-3 p-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Created By</span>
                    <span className="font-medium text-foreground">{selectedTask.createdBy ?? "Admin"}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Created At</span>
                    <span className="font-medium text-foreground">
                      {formatDate(selectedTask.createdAt ?? selectedTask.dueDate ?? new Date().toISOString(), workspaceSettings)}
                    </span>
                  </div>
                </Card>
              ) : null}

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Task Title</label>
                  <Input value={form.title} onChange={(event) => updateForm("title", event.target.value)} placeholder="New task title" />
                  {errors.title ? <p className="text-xs text-rose-500">{errors.title}</p> : null}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Description</label>
                  <textarea
                    rows={4}
                    value={form.description}
                    onChange={(event) => updateForm("description", event.target.value)}
                    placeholder="Add context for the task"
                    className="w-full resize-none rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-slate-300 focus:ring-2 focus:ring-slate-200 dark:focus:border-slate-600 dark:focus:ring-slate-800"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Project</label>
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      value={form.projectSearch}
                      onFocus={() => setProjectPickerOpen(true)}
                      onChange={(event) => {
                        const value = event.target.value;
                        setForm((current) => ({ ...current, projectSearch: value, projectId: "" }));
                        setErrors(validate({ ...form, projectSearch: value, projectId: "" }));
                        setProjectPickerOpen(true);
                      }}
                      className="pl-9"
                      placeholder="Search project"
                    />
                    {projectPickerOpen ? (
                      <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-10 overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
                        <div className="max-h-56 overflow-y-auto p-2">
                          {filteredProjects.map((project) => (
                            <button
                              key={project.id}
                              type="button"
                              onClick={() => selectProject(project.id)}
                              className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition-all hover:bg-muted"
                            >
                              <div>
                                <p className="text-sm font-medium text-foreground">{project.name}</p>
                                <p className="text-xs text-muted-foreground">{project.company}</p>
                              </div>
                              <Badge>{project.health}</Badge>
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </div>
                  {errors.projectId ? <p className="text-xs text-rose-500">{errors.projectId}</p> : null}
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Customer</label>
                    <div className="flex min-h-[46px] items-center rounded-xl border border-border bg-card px-3.5 py-2.5">
                      {formCustomer ? <span className="text-sm text-foreground">{formCustomer.name}</span> : <span className="text-sm text-muted-foreground">Select a project</span>}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Company</label>
                    <div className="flex min-h-[46px] items-center rounded-xl border border-border bg-card px-3.5 py-2.5">
                      {formProject ? <Badge>{formProject.company}</Badge> : <span className="text-sm text-muted-foreground">Select a project</span>}
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Assigned User</label>
                    <Select value={form.assignedTo} onChange={(event) => updateForm("assignedTo", event.target.value)}>
                      {users.map((user) => (
                        <option key={user.id} value={user.name}>
                          {user.name}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Status</label>
                    <Select value={form.status} onChange={(event) => updateForm("status", event.target.value as TaskStatus)}>
                      <option>Not Started</option>
                      <option>In Progress</option>
                      <option>Done</option>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Due Date</label>
                  <Input type="date" value={form.dueDate} onChange={(event) => updateForm("dueDate", event.target.value)} />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-border bg-background px-6 py-4">
                <div className="flex items-center justify-end gap-3">
                  <Button variant="ghost" onClick={closeDrawer}>
                    Cancel
                  </Button>
                  <Button disabled={isSubmitDisabled || isSaving} onClick={() => void submitTask()}>
                    {isSaving ? "Saving..." : selectedTask ? "Save Task" : "Create Task"}
                  </Button>
                </div>
              </div>
          </>
        </aside>
      </div>

      <ConfirmationDialog
        open={Boolean(deleteModalTask)}
        onCancel={() => setDeleteModalTask(null)}
        onConfirm={() => void confirmDeleteTask()}
        title="Delete Task?"
        cancelLabel="Keep Task"
        confirmLabel={isDeleting ? "Deleting..." : "Delete Task"}
        confirmDisabled={isDeleting}
        cancelDisabled={isDeleting}
        description={(
          <>
            <p>
              Are you sure you want to delete <span className="font-semibold text-foreground">{deleteModalTask?.title ?? "this task"}</span>?
            </p>
          </>
        )}
      />
    </>
  );
}
