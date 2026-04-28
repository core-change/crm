import { clearCurrentUser, getAuthToken } from "@/lib/auth";
import { API_BASE_URL } from "@/services/api";

type ApiResponse<T> = {
  success: boolean;
  data: T;
  message: string;
};

function extractServerErrorMessage(rawResponse: string, status: number) {
  const text = rawResponse.trim();

  if (!text) {
    return `The server returned an empty error response (${status}).`;
  }

  const titleMatch = text.match(/<title>(.*?)<\/title>/i);
  if (titleMatch?.[1]) {
    return titleMatch[1].trim();
  }

  const bodyText = text
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (bodyText) {
    return bodyText.slice(0, 240);
  }

  return `The server returned a non-JSON error response (${status}).`;
}

export async function authorizedFetch<T>(path: string, init?: RequestInit): Promise<T> {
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
      throw new Error(extractServerErrorMessage(rawResponse, response.status));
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
