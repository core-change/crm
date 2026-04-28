import { authorizedFetch } from "@/services/http";
import type { Project, ScheduledActivity, Task, Ticket } from "@/types";

type ProjectPayload = Omit<Project, "id" | "company"> & {
  createdBy?: string;
};

type TaskPayload = Omit<Task, "id" | "company" | "createdAt"> & {
  createdBy?: string;
};

type ActivityPayload = {
  company?: string;
  leadId?: string;
  projectId?: string;
  taskId?: string;
  customerId?: string;
  title: string;
  type: ScheduledActivity["type"];
  priority: ScheduledActivity["priority"];
  status: ScheduledActivity["status"];
  dueDate: string;
  description?: string;
  createdBy?: string;
};

type TicketPayload = {
  customerId: string;
  subject: string;
  issueType?: string;
  description?: string;
  status: Ticket["status"];
  priority: Ticket["priority"];
  assignee: string;
  updatedAt?: string;
  createdBy?: string;
};

export const workItemsService = {
  getProjects: () => authorizedFetch<Project[]>("/projects"),
  createProject: (payload: ProjectPayload) =>
    authorizedFetch<Project>("/projects", {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  updateProject: (projectId: string, payload: ProjectPayload) =>
    authorizedFetch<Project>(`/projects/${projectId}`, {
      method: "PUT",
      body: JSON.stringify(payload)
    }),
  deleteProject: (projectId: string) =>
    authorizedFetch<{ projectId: string }>(`/projects/${projectId}`, {
      method: "DELETE"
    }),

  getTasks: () => authorizedFetch<Task[]>("/tasks"),
  createTask: (payload: TaskPayload) =>
    authorizedFetch<Task>("/tasks", {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  updateTask: (taskId: string, payload: TaskPayload) =>
    authorizedFetch<Task>(`/tasks/${taskId}`, {
      method: "PUT",
      body: JSON.stringify(payload)
    }),
  deleteTask: (taskId: string) =>
    authorizedFetch<{ taskId: string }>(`/tasks/${taskId}`, {
      method: "DELETE"
    }),

  getActivities: () => authorizedFetch<ScheduledActivity[]>("/activities"),
  createActivity: (payload: ActivityPayload) =>
    authorizedFetch<ScheduledActivity>("/activities", {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  updateActivity: (activityId: string, payload: ActivityPayload) =>
    authorizedFetch<ScheduledActivity>(`/activities/${activityId}`, {
      method: "PUT",
      body: JSON.stringify(payload)
    }),
  deleteActivity: (activityId: string) =>
    authorizedFetch<{ activityId: string }>(`/activities/${activityId}`, {
      method: "DELETE"
    }),

  getTickets: () => authorizedFetch<Ticket[]>("/tickets"),
  createTicket: (payload: TicketPayload) =>
    authorizedFetch<Ticket>("/tickets", {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  updateTicket: (ticketId: string, payload: TicketPayload) =>
    authorizedFetch<Ticket>(`/tickets/${ticketId}`, {
      method: "PUT",
      body: JSON.stringify(payload)
    }),
  deleteTicket: (ticketId: string) =>
    authorizedFetch<{ ticketId: string }>(`/tickets/${ticketId}`, {
      method: "DELETE"
    })
};
