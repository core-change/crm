import { clearCurrentUser, getAuthToken } from "@/lib/auth";
import { API_BASE_URL } from "@/services/api";
import type { Customer } from "@/types";

type ApiResponse<T> = {
  success: boolean;
  data: T;
  message: string;
};

type CustomerPayload = Omit<Customer, "id">;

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

export const customersService = {
  getCustomers: () => authorizedFetch<Customer[]>("/customers"),
  getCustomerById: (customerId: string) => authorizedFetch<Customer>(`/customers/${customerId}`),
  createCustomer: (payload: CustomerPayload) =>
    authorizedFetch<Customer>("/customers", {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  updateCustomer: (customerId: string, payload: CustomerPayload) =>
    authorizedFetch<Customer>(`/customers/${customerId}`, {
      method: "PUT",
      body: JSON.stringify(payload)
    }),
  deleteCustomer: (customerId: string) =>
    authorizedFetch<{ customerId: string }>(`/customers/${customerId}`, {
      method: "DELETE"
    })
};
