import type { Scan, ScanSummary } from "../types";

// Set VITE_API_URL to the deployed Express API URL in production.
const API_BASE_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export async function uploadScan(file: File): Promise<Scan> {
  const form = new FormData();
  form.append("image", file);
  const res = await fetch(`${API_BASE_URL}/api/scans`, { method: "POST", body: form });
  return handle<Scan>(res);
}

export async function fetchHistory(): Promise<ScanSummary[]> {
  return handle<ScanSummary[]>(await fetch(`${API_BASE_URL}/api/scans`));
}

export async function fetchScan(id: number): Promise<Scan> {
  return handle<Scan>(await fetch(`${API_BASE_URL}/api/scans/${id}`));
}

export async function removeScan(id: number): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/api/scans/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Could not delete scan");
}
