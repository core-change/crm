import { clearCurrentUser, getAuthToken } from "@/lib/auth";
import { API_BASE_URL } from "@/services/api";
import type { Lead, LeadPipelineStage } from "@/types";

type ApiResponse<T> = {
  success: boolean;
  data: T;
  message: string;
};

type LeadPayload = Omit<Lead, "id" | "activity" | "stageId" | "createdAt" | "updatedAt"> & {
  stage: string;
};

type LeadStagePayload = {
  company: string;
  name: string;
  order?: number;
};

async function authorizedFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getAuthToken();
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: token ? `Bearer ${token}` : "",
      ...(init?.headers ?? {})
    }
  });

  const rawResponse = await response.text();
  let result: ApiResponse<T> | null = null;

  try {
    result = rawResponse ? (JSON.parse(rawResponse) as ApiResponse<T>) : null;
  } catch {
    if (response.status === 401) {
      clearCurrentUser();
      throw new Error("Your session has expired. Please sign in again.");
    }

    if (!response.ok) {
      throw new Error("The server returned a non-JSON error response.");
    }

    throw new Error("The server returned an invalid JSON response.");
  }

  if (response.status === 401) {
    clearCurrentUser();
    throw new Error(result?.message || "Your session has expired. Please sign in again.");
  }

  if (!result || !response.ok || !result.success) {
    throw new Error(result?.message || "Request failed");
  }

  return result.data;
}

export const leadsService = {
  getLeads: () => authorizedFetch<Lead[]>("/leads"),
  getLeadById: (leadId: string) => authorizedFetch<Lead>(`/leads/${leadId}`),
  createLead: (payload: LeadPayload) =>
    authorizedFetch<Lead>("/leads", {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  updateLead: (leadId: string, payload: LeadPayload) =>
    authorizedFetch<Lead>(`/leads/${leadId}`, {
      method: "PUT",
      body: JSON.stringify(payload)
    }),
  deleteLead: (leadId: string) =>
    authorizedFetch<{ leadId: string }>(`/leads/${leadId}`, {
      method: "DELETE"
    }),
  getLeadStages: (company?: string) =>
    authorizedFetch<LeadPipelineStage[]>(company ? `/leadstages?company=${encodeURIComponent(company)}` : "/leadstages"),
  createLeadStage: (payload: LeadStagePayload) =>
    authorizedFetch<LeadPipelineStage>("/leadstages", {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  updateLeadStage: (stageId: string, payload: { name: string }) =>
    authorizedFetch<LeadPipelineStage>(`/leadstages/${stageId}`, {
      method: "PUT",
      body: JSON.stringify(payload)
    }),
  reorderLeadStages: (company: string, orderedStageIds: string[]) =>
    authorizedFetch<LeadPipelineStage[]>("/leadstages/reorder", {
      method: "PUT",
      body: JSON.stringify({ company, orderedStageIds })
    }),
  deleteLeadStage: (stageId: string) =>
    authorizedFetch<{ stageId: string }>(`/leadstages/${stageId}`, {
      method: "DELETE"
    })
};
