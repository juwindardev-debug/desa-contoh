"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Search, Ticket, CheckCircle2, Circle, Clock, AlertTriangle, ArrowRight, Inbox } from "lucide-react";
import { apiGetByTicket } from "@/lib/store";
import { STATUS_FLOW, STATUS_META, type Pengajuan } from "@/lib/types";
import { StatusBadge } from "@/components/ui/status-badge";
import { cn, formatDate } from "@/lib/utils";

const FLOW_LABEL: Record<string, string> = {
  belum_lengkap: "Diterima, menunggu verifikasi berkas",
  diperiksa: "Sedang diperiksa petugas",
  menunggu_ttd: "Menunggu tanda tangan Kepala Desa",
  siap_diambil: "Siap diambil di kantor desa",
  sudah_diambil: "Selesai — surat telah diambil"
};

export function Lacak() {
  const [q, setQ] = useState("");
  const [result, setResult] = useState<Pengajuan | null | undefined>(undefined);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  const cari = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!q.trim()) return;
    setLoading(true);
    try {
      const r = await apiGetByTicket(q);
      setResult(r);
    } catch {
      setResult(null);
    } finally {
      setSearched(true);
      setLoading(false);
    }
  };

  const flowIndex = result ? STATUS_FLOW.indexOf(result.status) : -1;

  return (
    <div className="space-y-6">
      <div className="card-surface p-6 sm:p-8">
        <h3 className="text-lg font-bold">Lacak status pengajuan</h3>
        <p className="text-sm text-[rgb(var(--muted))]">Masukkan nomor tiket Anda (contoh: <button onClick={() => setQ("SKM-2026-0003")} className="font-semibold text-brand-600 underline">SKM-2026-0003</button>).</p>
        <form onSubmit={cari} className="mt-4 flex flex-col gap-2.5 sm:flex-row">
          <div className="relative flex-1">
            <Ticket className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[rgb(var(--muted))]" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Masukkan nomor tiket"
              className="w-full rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--bg))] py-3 pl-11 pr-4 text-sm outline-none transition focus:border-brand-400"
            />
          </div>
          <button disabled={loading} className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60">
            <Search className="h-4 w-4" /> {loading ? "Mencari…" : "Lacak"}
          </button>
        </form>
      </div>

      {searched && result === null && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card-surface flex flex-col items-center p-10 text-center">
          <Inbox className="h-12 w-12 text-[rgb(var(--muted))]" />
          <p className="mt-3 font-bold">Tiket tidak ditemukan</p>
          <p className="mt-1 text-sm text-[rgb(var(--muted))]">Periksa kembali nomor tiket Anda, atau pastikan pengajuan dibuat di perangkat/browser ini.</p>
        </motion.div>
      )}

      {result && (
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          {/* Header card */}
          <div className="card-surface overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[rgb(var(--border))] bg-[rgb(var(--bg))]/40 p-5">
              <div>
                <p className="text-[11px] font-medium text-[rgb(var(--muted))]">Nomor Tiket</p>
                <p className="text-xl font-extrabold tracking-wide text-brand-700 dark:text-brand-300">{result.id}</p>
                {result.noAntrian && <p className="text-[11px] text-[rgb(var(--muted))]">No. Antrian: <b>{result.noAntrian}</b></p>}
              </div>
              <StatusBadge status={result.status} className="text-sm" />
            </div>

            <div className="grid gap-4 p-5 sm:grid-cols-2">
              <Info k="Jenis layanan" v={result.jenis} />
              <Info k="Pemohon" v={result.nama} />
              <Info k="NIK" v={result.nik} />
              <Info k="WhatsApp" v={result.wa} />
              <Info k="Alamat" v={result.alamat} />
              <Info k="Tanggal pengajuan" v={formatDate(result.createdAt)} />
              <div className="sm:col-span-2"><Info k="Keperluan" v={result.keperluan} /></div>
            </div>

            {result.catatan && result.status === "dibatalkan" && (
              <div className="mx-5 mb-5 flex gap-2 rounded-xl bg-red-500/10 p-3 text-sm text-red-600 dark:text-red-300">
                <AlertTriangle className="h-4 w-4 shrink-0" /> <span>Catatan petugas: {result.catatan}</span>
              </div>
            )}
          </div>

          {/* Progress */}
          <div className="card-surface p-6">
            <h4 className="text-sm font-bold">Progres pengajuan</h4>
            {result.status === "dibatalkan" ? (
              <div className="mt-4 flex items-center gap-3 rounded-2xl bg-red-500/5 p-4 text-sm text-red-600 dark:text-red-300">
                <AlertTriangle className="h-5 w-5" /> Pengajuan dibatalkan. Silakan perbaiki dan ajukan kembali.
              </div>
            ) : (
              <div className="mt-5 grid gap-3 sm:grid-cols-5">
                {STATUS_FLOW.map((s, i) => {
                  const done = i <= flowIndex;
                  const current = i === flowIndex;
                  return (
                    <div key={s} className="relative">
                      <div className="flex items-center gap-2">
                        <span className={cn("grid h-8 w-8 place-items-center rounded-full text-white", done ? "bg-brand-500" : "bg-[rgb(var(--border))] text-[rgb(var(--muted))]")}>
                          {done ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
                        </span>
                        <span className={cn("text-xs font-semibold", current ? "text-brand-600 dark:text-brand-300" : done ? "text-[rgb(var(--fg))]" : "text-[rgb(var(--muted))]")}>
                          {STATUS_META[s].label}
                        </span>
                      </div>
                      <p className="mt-1.5 pl-10 text-[11px] text-[rgb(var(--muted))]">{FLOW_LABEL[s]}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Timeline */}
          <div className="card-surface p-6">
            <h4 className="text-sm font-bold">Riwayat</h4>
            <ol className="relative mt-4 space-y-4 border-l border-dashed border-[rgb(var(--border))] pl-6">
              {result.riwayat.map((r, i) => (
                <li key={i} className="relative">
                  <span className={cn("absolute -left-[31px] mt-0.5 grid h-5 w-5 place-items-center rounded-full text-white", STATUS_META[r.status].dot)}>
                    <CheckCircle2 className="h-3 w-3" />
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={r.status} />
                    <span className="flex items-center gap-1 text-[11px] text-[rgb(var(--muted))]"><Clock className="h-3 w-3" /> {new Date(r.waktu).toLocaleString("id-ID")}</span>
                  </div>
                  {r.catatan && <p className="mt-1 text-xs text-[rgb(var(--muted))]">{r.catatan} · {r.oleh}</p>}
                </li>
              ))}
            </ol>
          </div>

          <a href="/layanan" className="inline-flex items-center gap-2 text-sm font-semibold text-brand-600 dark:text-brand-300">
            Ajukan pengajuan baru <ArrowRight className="h-4 w-4" />
          </a>
        </motion.div>
      )}
    </div>
  );
}

function Info({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <p className="text-[11px] font-medium text-[rgb(var(--muted))]">{k}</p>
      <p className="mt-0.5 text-sm font-semibold">{v}</p>
    </div>
  );
}
