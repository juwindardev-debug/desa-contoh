"use client";

import { useCallback, useEffect, useState } from "react";
import type { Pengajuan, PengajuanStatus, NewPengajuanInput } from "./types";

// ============================================================
//  API client (menggantikan localStorage) — memanggil route /api
// ============================================================

export async function apiCreatePengajuan(input: NewPengajuanInput): Promise<Pengajuan> {
  const res = await fetch("/api/pengajuan", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input)
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(j.error || "Gagal mengirim pengajuan");
  return j.data as Pengajuan;
}

export async function apiGetByTicket(id: string): Promise<Pengajuan | null> {
  const res = await fetch(`/api/pengajuan/${encodeURIComponent(id.trim())}`, { cache: "no-store" });
  if (res.status === 404) return null;
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(j.error || "Gagal memuat data");
  return j.data as Pengajuan;
}

export async function apiUpdateStatus(id: string, status: PengajuanStatus, catatan?: string): Promise<Pengajuan> {
  const res = await fetch(`/api/pengajuan/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status, catatan })
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(j.error || "Gagal memperbarui status");
  return j.data as Pengajuan;
}

export function usePengajuan() {
  const [data, setData] = useState<Pengajuan[]>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string>("");

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/pengajuan", { cache: "no-store" });
      if (res.status === 401) {
        setError("unauth");
        return;
      }
      const j = await res.json();
      setData((j.data as Pengajuan[]) ?? []);
      setError("");
    } catch (e: any) {
      setError(e.message);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { data, ready, error, refresh };
}

export function useStats(data: Pengajuan[]) {
  const by = (s: PengajuanStatus) => data.filter((p) => p.status === s).length;
  return {
    total: data.length,
    belum_lengkap: by("belum_lengkap"),
    diperiksa: by("diperiksa"),
    menunggu_ttd: by("menunggu_ttd"),
    siap_diambil: by("siap_diambil"),
    sudah_diambil: by("sudah_diambil"),
    dibatalkan: by("dibatalkan")
  };
}
