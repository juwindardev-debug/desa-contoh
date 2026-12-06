"use client";

import { useEffect, useState } from "react";
import { WargaShell } from "@/components/warga/shell";
import { getJson } from "@/lib/warga";
import { STATUS_META, type Pengajuan } from "@/lib/types";
import { StatusBadge } from "@/components/ui/status-badge";
import { cn, formatDate } from "@/lib/utils";
import { FileText, Clock, CheckCircle2, MessageSquare, FilePlus2, FolderOpen, ArrowUpRight, Star, HandHeart } from "lucide-react";

type Dash = {
  warga: { nama: string; nik: string; verified: boolean };
  counts: Record<string, number>;
  unread: number;
  dokumen: number;
  bantuan: number;
  terbaru: Pengajuan[];
};

export default function WargaDashboard() {
  const [d, setD] = useState<Dash | null>(null);
  useEffect(() => { getJson("/api/warga/dashboard").then(setD).catch(() => {}); }, []);

  const cards = d
    ? [
        { label: "Total Pengajuan", value: d.counts.total, icon: FileText, tone: "bg-brand-500/10 text-brand-600 dark:text-brand-300" },
        { label: "Perlu Dilengkapi", value: d.counts.belum_lengkap, icon: Clock, tone: "bg-ink-500/15 text-ink-600" },
        { label: "Sedang Diproses", value: (d.counts.diperiksa || 0) + (d.counts.menunggu_ttd || 0), icon: Clock, tone: "bg-blue-500/10 text-blue-600" },
        { label: "Siap Diambil", value: d.counts.siap_diambil, icon: CheckCircle2, tone: "bg-gold-400/15 text-gold-600" },
        { label: "Pesan Belum Dibaca", value: d.unread, icon: MessageSquare, tone: "bg-purple-500/15 text-purple-600" }
      ]
    : [];

  return (
    <WargaShell>
      <div className="space-y-6">
        <div className="rounded-3xl bg-gradient-to-br from-brand-700 via-brand-800 to-ink-950 p-6 text-white shadow-glow sm:p-8">
          <div className="blob -right-6 -top-10 h-40 w-40 bg-brand-400/30" />
          <p className="relative text-xs font-semibold uppercase tracking-widest text-brand-200">Assalamualaikum,</p>
          <h1 className="relative mt-1 text-2xl font-extrabold sm:text-3xl">{d?.warga.nama ?? "Warga"}</h1>
          <p className="relative mt-2 text-sm text-white/70">Selamat datang di Layanan Mandiri. Kelola surat, dokumen, dan pesan Anda di satu tempat.</p>
          <div className="relative mt-5 flex flex-wrap gap-2">
            <a href="/warga/surat" className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-bold text-brand-800"><FilePlus2 className="h-4 w-4" /> Ajukan Surat</a>
            <a href="/warga/pesan" className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-sm font-semibold text-white backdrop-blur"><MessageSquare className="h-4 w-4" /> Pesan {d && d.unread > 0 ? `(${d.unread})` : ""}</a>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {cards.map((c) => (
            <div key={c.label} className="card-surface p-4">
              <span className={cn("grid h-9 w-9 place-items-center rounded-xl", c.tone)}><c.icon className="h-4 w-4" /></span>
              <p className="mt-2 text-2xl font-extrabold">{c.value}</p>
              <p className="text-[11px] text-[rgb(var(--muted))]">{c.label}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div className="card-surface p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Pengajuan Terbaru</h3>
              <a href="/warga/surat" className="text-xs font-semibold text-brand-600 dark:text-brand-300">Lihat semua</a>
            </div>
            <div className="mt-4 space-y-2.5">
              {d && d.terbaru.length === 0 && <p className="rounded-xl bg-[rgb(var(--bg))]/60 p-4 text-sm text-[rgb(var(--muted))]">Belum ada pengajuan. Mulai dengan mengajukan surat.</p>}
              {d?.terbaru.map((p) => (
                <div key={p.id} className="flex items-center gap-3 rounded-xl border border-[rgb(var(--border))] p-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand-500/10 text-brand-600 dark:text-brand-300"><FileText className="h-4 w-4" /></span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{p.jenis}</p>
                    <p className="truncate text-[11px] text-[rgb(var(--muted))]">{p.id}{p.noAntrian ? ` · ${p.noAntrian}` : ""} · {formatDate(p.createdAt)}</p>
                  </div>
                  <StatusBadge status={p.status} />
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <SurveiCard />
            <div className="card-surface p-5">
              <h4 className="text-sm font-bold">Pintasan</h4>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <a href="/warga/dokumen" className="rounded-xl border border-[rgb(var(--border))] p-3 text-center transition hover:border-brand-400"><FolderOpen className="mx-auto h-5 w-5 text-brand-500" /><p className="mt-1 text-xs font-semibold">Dokumen</p><p className="text-[10px] text-[rgb(var(--muted))]">{d?.dokumen ?? 0} berkas</p></a>
                <a href="/warga/bantuan" className="rounded-xl border border-[rgb(var(--border))] p-3 text-center transition hover:border-brand-400"><HandHeart className="mx-auto h-5 w-5 text-brand-500" /><p className="mt-1 text-xs font-semibold">Bantuan</p><p className="text-[10px] text-[rgb(var(--muted))]">{d?.bantuan ?? 0} program</p></a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </WargaShell>
  );
}

function SurveiCard() {
  const [bintang, setBintang] = useState(0);
  const [komentar, setKomentar] = useState("");
  const [sent, setSent] = useState(false);
  const submit = async () => {
    if (!bintang) return;
    await fetch("/api/warga/survei", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bintang, komentar }) });
    setSent(true);
  };
  return (
    <div className="card-surface p-5">
      <h4 className="flex items-center gap-2 text-sm font-bold"><Star className="h-4 w-4 text-gold-500" /> Beri Penilaian Layanan</h4>
      {sent ? (
        <p className="mt-3 text-sm text-brand-600 dark:text-brand-300">Terima kasih atas penilaian Anda! ⭐</p>
      ) : (
        <>
          <div className="mt-3 flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} onClick={() => setBintang(n)} aria-label={`${n} bintang`} className={cn("text-2xl transition", n <= bintang ? "text-gold-500" : "text-[rgb(var(--border))]")}>★</button>
            ))}
          </div>
          <textarea rows={2} value={komentar} onChange={(e) => setKomentar(e.target.value)} placeholder="Komentar (opsional)" className="mt-2 w-full resize-none rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--bg))] px-3 py-2 text-xs outline-none focus:border-brand-400" />
          <button onClick={submit} disabled={!bintang} className="mt-2 w-full rounded-xl bg-brand-600 py-2 text-xs font-semibold text-white transition hover:bg-brand-700 disabled:opacity-50">Kirim Penilaian</button>
        </>
      )}
    </div>
  );
}
