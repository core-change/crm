import { clearCurrentUser, getAuthToken } from "@/lib/auth";
import { API_BASE_URL } from "@/services/api";
import type { Company } from "@/types";

type ApiResponse<T> = {
  success: boolean;
  data: T;
  message: string;
};

type CompanyPayload = {
  name: string;
  description: string;
  accent: string;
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
    result = rawResponse ? JSON.parse(rawResponse) as ApiResponse<T> : null;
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

export const companiesService = {
  getCompanies: () => authorizedFetch<Company[]>("/companies"),
  createCompany: (payload: CompanyPayload) =>
    authorizedFetch<Company>("/companies", {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  updateCompany: (companyId: string, payload: CompanyPayload) =>
    authorizedFetch<Company>(`/companies/${companyId}`, {
      method: "PUT",
      body: JSON.stringify(payload)
    }),
  deleteCompany: (companyId: string) =>
    authorizedFetch<Company>(`/companies/${companyId}`, {
      method: "DELETE"
    })
};
