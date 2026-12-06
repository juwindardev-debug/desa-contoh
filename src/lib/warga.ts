"use client";

import { useCallback, useEffect, useState } from "react";
import type { Warga, Pengajuan } from "./types";

export async function apiWargaLogin(nik: string, pin: string): Promise<{ ok: boolean; nama?: string; error?: string; needVerify?: boolean }> {
  const res = await fetch("/api/warga/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nik, pin })
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) return { ok: false, error: j.error || "Gagal masuk", needVerify: j.needVerify };
  return { ok: true, nama: j.nama };
}

export async function apiWargaRegister(input: { nik: string; nama: string; alamat: string; wa: string; email?: string; pin: string }): Promise<{ ok: boolean; error?: string }> {
  const res = await fetch("/api/warga/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input)
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) return { ok: false, error: j.error || "Gagal mendaftar" };
  return { ok: true };
}

export async function apiWargaLogout(): Promise<void> {
  await fetch("/api/warga/logout", { method: "POST" });
}

export async function apiWargaMe(): Promise<Warga | null> {
  try {
    const res = await fetch("/api/warga/me", { cache: "no-store" });
    if (!res.ok) return null;
    const j = await res.json();
    return j.authenticated ? (j.warga as Warga) : null;
  } catch {
    return null;
  }
}

export async function getJson(url: string) {
  const res = await fetch(url, { cache: "no-store" });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(j.error || "Gagal memuat");
  return j;
}

export function useWarga() {
  const [warga, setWarga] = useState<Warga | null>(null);
  const [ready, setReady] = useState(false);
  const refresh = useCallback(async () => {
    setWarga(await apiWargaMe());
    setReady(true);
  }, []);
  useEffect(() => {
    refresh();
  }, [refresh]);
  return { warga, ready, refresh };
}

export async function apiWargaSuratList(): Promise<Pengajuan[]> {
  const j = await getJson("/api/warga/surat");
  return j.data as Pengajuan[];
}

export type FileData = { name: string; type: string; data: string };

export function readFileBase64(file: File): Promise<FileData> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const res = String(reader.result || "");
      const data = res.includes(",") ? res.split(",")[1] : res;
      resolve({ name: file.name, type: file.type || "application/octet-stream", data });
    };
    reader.onerror = () => reject(new Error("Gagal membaca file"));
    reader.readAsDataURL(file);
  });
}
