"use client";

import type { AdminSession } from "./types";

export async function apiLogin(
  username: string,
  password: string
): Promise<{ ok: boolean; name?: string; error?: string }> {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password })
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) return { ok: false, error: j.error || "Gagal masuk" };
  return { ok: true, name: j.name };
}

export async function apiLogout(): Promise<void> {
  await fetch("/api/auth/logout", { method: "POST" });
}

export async function apiMe(): Promise<AdminSession | null> {
  try {
    const res = await fetch("/api/auth/me", { cache: "no-store" });
    if (!res.ok) return null;
    const j = await res.json();
    return { user: j.user, name: j.name };
  } catch {
    return null;
  }
}
