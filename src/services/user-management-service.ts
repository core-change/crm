import { clearCurrentUser, getAuthToken } from "@/lib/auth";
import { API_BASE_URL } from "@/services/api";
import type { Company, RoleDefinition, User } from "@/types";

type ApiResponse<T> = {
  success: boolean;
  data: T;
  message: string;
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

export const userManagementService = {
  getUsers: () => authorizedFetch<User[]>("/user"),
  getRoles: () => authorizedFetch<RoleDefinition[]>("/lookups/roles"),
  getCompanies: () => authorizedFetch<Company[]>("/lookups/companies"),
  createUser: (payload: object) =>
    authorizedFetch<User>("/user", {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  updateUser: (userId: string, payload: object) =>
    authorizedFetch<User>(`/user/${userId}`, {
      method: "PUT",
      body: JSON.stringify(payload)
    }),
  softDeleteUser: (userId: string) =>
    authorizedFetch<{ userId: string; isActive: boolean }>(`/user/${userId}`, {
      method: "DELETE"
    })
};
