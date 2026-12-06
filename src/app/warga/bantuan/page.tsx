"use client";

import { useEffect, useState } from "react";
import { WargaShell } from "@/components/warga/shell";
import { getJson } from "@/lib/warga";
import { HandHeart, CheckCircle2 } from "lucide-react";

type Bantuan = { id: number; namaProgram: string; tahun: string; status: string; keterangan?: string; createdAt: string };

export default function WargaBantuan() {
  const [list, setList] = useState<Bantuan[]>([]);
  useEffect(() => { getJson("/api/warga/bantuan").then((j) => setList(j.data)).catch(() => {}); }, []);

  return (
    <WargaShell>
      <div className="mb-5">
        <h1 className="text-2xl font-extrabold">Bantuan Penduduk</h1>
        <p className="text-sm text-[rgb(var(--muted))]">Program bantuan sosial yang Anda terima.</p>
      </div>

      {list.length === 0 ? (
        <div className="card-surface flex flex-col items-center p-12 text-center">
          <HandHeart className="h-12 w-12 text-[rgb(var(--muted))]" />
          <p className="mt-3 font-bold">Belum ada data bantuan</p>
          <p className="mt-1 text-sm text-[rgb(var(--muted))]">Anda belum terdaftar dalam program bantuan.</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {list.map((b) => (
            <div key={b.id} className="card-surface p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-300"><HandHeart className="h-5 w-5" /></span>
                  <div>
                    <p className="font-bold">{b.namaProgram}</p>
                    <p className="text-[11px] text-[rgb(var(--muted))]">Tahun {b.tahun}</p>
                  </div>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand-500/15 px-2.5 py-1 text-[11px] font-bold text-brand-600 dark:text-brand-300"><CheckCircle2 className="h-3.5 w-3.5" /> {b.status}</span>
              </div>
              {b.keterangan && <p className="mt-3 text-xs text-[rgb(var(--muted))]">{b.keterangan}</p>}
            </div>
          ))}
        </div>
      )}
    </WargaShell>
  );
}
