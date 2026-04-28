import type { AuthUser } from "@/types";
import { API_BASE_URL } from "@/services/api";

type ApiResponse<T> = {
  success: boolean;
  data: T;
  message: string;
};

type LoginPayload = {
  email: string;
  password: string;
};

type LoginResponse = {
  token: string;
  expiresAtUtc: string;
  user: {
    id: string;
    name?: string;
    email: string;
    roles?: string[];
  };
};

export async function login(payload: LoginPayload): Promise<{ token: string; user: AuthUser }> {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  const rawResponse = await response.text();
  let result: ApiResponse<LoginResponse> | null = null;

  try {
    result = rawResponse ? JSON.parse(rawResponse) as ApiResponse<LoginResponse> : null;
  } catch {
    if (!response.ok) {
      throw new Error("The server returned a non-JSON error response.");
    }

    throw new Error("The server returned an invalid JSON response.");
  }

  if (!result || !response.ok || !result.success) {
    throw new Error(result?.message || "Invalid credentials");
  }

  return {
    token: result.data.token,
    user: {
      id: result.data.user.id,
      name: result.data.user.name || "Admin",
      email: result.data.user.email,
      roles: result.data.user.roles ?? []
    }
  };
}
