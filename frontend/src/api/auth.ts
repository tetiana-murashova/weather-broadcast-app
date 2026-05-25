import type { LoginResponse } from "../types/auth";

export async function login(
  username: string,
  password: string
): Promise<LoginResponse> {
  const res = await fetch("/api/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(
      typeof data.error === "string" ? data.error : "Login failed"
    );
  }

  return data as LoginResponse;
}
