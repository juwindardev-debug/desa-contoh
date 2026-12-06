"use client";

import { useEffect, useState } from "react";
import { WargaShell } from "@/components/warga/shell";
import { getJson } from "@/lib/warga";
import { cn } from "@/lib/utils";
import { MessageSquare, MailOpen, Inbox } from "lucide-react";

type Pesan = { id: number; judul: string; isi: string; dari: string; dibaca: boolean; createdAt: string };

export default function WargaPesan() {
  const [list, setList] = useState<Pesan[]>([]);
  const [open, setOpen] = useState<Pesan | null>(null);

  const load = () => getJson("/api/warga/pesan").then((j) => setList(j.data)).catch(() => {});
  useEffect(() => { load(); }, []);

  const buka = async (p: Pesan) => {
    setOpen(p);
    if (!p.dibaca) {
      await fetch(`/api/warga/pesan/${p.id}`, { method: "PATCH" });
      setList((l) => l.map((x) => (x.id === p.id ? { ...x, dibaca: true } : x)));
    }
  };

  return (
    <WargaShell>
      <div className="mb-5">
        <h1 className="text-2xl font-extrabold">Pesan Masuk</h1>
        <p className="text-sm text-[rgb(var(--muted))]">Pesan & informasi dari Pemerintah Desa.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-2.5">
          {list.length === 0 && <div className="card-surface p-10 text-center text-sm text-[rgb(var(--muted))]">Tidak ada pesan.</div>}
          {list.map((p) => (
            <button key={p.id} onClick={() => buka(p)} className={cn("flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition", open?.id === p.id ? "border-brand-400 bg-brand-500/5" : "border-[rgb(var(--border))] hover:border-brand-400")}>
              <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-xl", p.dibaca ? "bg-[rgb(var(--bg))] text-[rgb(var(--muted))]" : "bg-brand-500/10 text-brand-600 dark:text-brand-300")}><MessageSquare className="h-5 w-5" /></span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate text-sm font-semibold">{p.judul}</p>
                  {!p.dibaca && <span className="h-2 w-2 shrink-0 rounded-full bg-brand-500" />}
                </div>
                <p className="truncate text-[11px] text-[rgb(var(--muted))]">{p.dari} · {new Date(p.createdAt).toLocaleDateString("id-ID")}</p>
              </div>
            </button>
          ))}
        </div>

        <div className="card-surface p-6">
          {open ? (
            <>
              <div className="flex items-center gap-2 text-xs text-[rgb(var(--muted))]"><MailOpen className="h-4 w-4" /> {open.dari} · {new Date(open.createdAt).toLocaleString("id-ID")}</div>
              <h3 className="mt-2 text-lg font-extrabold">{open.judul}</h3>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[rgb(var(--muted))]">{open.isi}</p>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-center text-[rgb(var(--muted))]">
              <Inbox className="h-12 w-12" />
              <p className="mt-3 text-sm">Pilih pesan untuk membacanya.</p>
            </div>
          )}
        </div>
      </div>
    </WargaShell>
  );
}
