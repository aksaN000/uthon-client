"use client";

import { authClient } from "./auth-client";
import { apiFetch } from "./api";

let cached: { token: string; expiresAt: number } | null = null;
let pending: Promise<string> | null = null;

export async function getApiToken() {
  if (cached && cached.expiresAt > Date.now()) return cached.token;
  pending ??= authClient
    .token()
    .then(({ data, error }) => {
      if (error || !data?.token) throw new Error("Please log in to continue");
      cached = { token: data.token, expiresAt: Date.now() + 12 * 60 * 1000 };
      return data.token;
    })
    .finally(() => {
      pending = null;
    });
  return pending;
}

export function clearApiToken() {
  cached = null;
  pending = null;
}

export async function authedFetch<T>(path: string, init: RequestInit = {}) {
  return apiFetch<T>(path, { ...init, token: await getApiToken() });
}

export function sendJson<T>(path: string, method: "POST" | "PATCH" | "PUT" | "DELETE", body?: unknown) {
  return authedFetch<T>(path, { method, body: body === undefined ? undefined : JSON.stringify(body) });
}
