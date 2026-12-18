import type { Scan, ScanSummary, User } from "../types";

const API_BASE_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

const request = (path: string, init: RequestInit = {}) =>
  fetch(`${API_BASE_URL}${path}`, { ...init, credentials: "include" });

export async function registerAccount(data: { name: string; email: string; password: string }): Promise<User> {
  const result = await handle<{ user: User }>(await request("/api/auth/register", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data),
  }));
  return result.user;
}

export async function loginAccount(data: { email: string; password: string }): Promise<User> {
  const result = await handle<{ user: User }>(await request("/api/auth/login", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data),
  }));
  return result.user;
}

export async function fetchCurrentUser(): Promise<User> {
  return (await handle<{ user: User }>(await request("/api/auth/me"))).user;
}

export async function logoutAccount(): Promise<void> {
  await handle<void>(await request("/api/auth/logout", { method: "POST" }));
}

export async function uploadScan(file: File): Promise<Scan> {
  const form = new FormData();
  form.append("image", file);
  return handle<Scan>(await request("/api/scans", { method: "POST", body: form }));
}

export async function fetchHistory(): Promise<ScanSummary[]> {
  return handle<ScanSummary[]>(await request("/api/scans"));
}

export async function fetchScan(id: number): Promise<Scan> {
  return handle<Scan>(await request(`/api/scans/${id}`));
}

export async function removeScan(id: number): Promise<void> {
  await handle<void>(await request(`/api/scans/${id}`, { method: "DELETE" }));
}
