"use client";

import { useEffect, useState } from "react";
import { WargaShell } from "@/components/warga/shell";
import { apiWargaSuratList, readFileBase64, type FileData } from "@/lib/warga";
import { layanan } from "@/lib/data";
import { STATUS_META, type Pengajuan } from "@/lib/types";
import { StatusBadge } from "@/components/ui/status-badge";
import { cn, formatDate } from "@/lib/utils";
import { FilePlus2, Upload, X, Check, CheckCircle2, Copy, ArrowRight, Clock, Info, Download } from "lucide-react";

export default function WargaSurat() {
  const [list, setList] = useState<Pengajuan[]>([]);
  const [tab, setTab] = useState<"ajukan" | "riwayat">("ajukan");
  const [jenis, setJenis] = useState(layanan[0].nama);
  const [keperluan, setKeperluan] = useState("");
  const [files, setFiles] = useState<{ ktp?: FileData; kk?: FileData; pendukung?: FileData }>({});
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Pengajuan | null>(null);
  const [copied, setCopied] = useState(false);

  const load = () => apiWargaSuratList().then(setList).catch(() => {});
  useEffect(() => { load(); }, []);

  const submit = async () => {
    setErr("");
    if (!keperluan.trim()) return setErr("Keperluan wajib diisi.");
    if (!files.ktp || !files.kk) return setErr("KTP dan KK wajib diunggah.");
    setBusy(true);
    try {
      const arr = [files.ktp, files.kk, files.pendukung].filter(Boolean) as FileData[];
      const res = await fetch("/api/warga/surat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jenis, keperluan, files: arr })
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || "Gagal");
      setResult(j.data);
      setJenis(layanan[0].nama); setKeperluan(""); setFiles({});
      load();
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  };

  const copyTicket = () => { if (result) { navigator.clipboard?.writeText(result.id); setCopied(true); setTimeout(() => setCopied(false), 1600); } };

  return (
    <WargaShell>
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold">Ajukan Surat</h1>
          <p className="text-sm text-[rgb(var(--muted))]">Ajukan surat administrasi & pantau statusnya.</p>
        </div>
        <div className="inline-flex rounded-full border border-[rgb(var(--border))] p-1 text-xs font-semibold">
          {(["ajukan", "riwayat"] as const).map((t) => (
            <button key={t} onClick={() => { setTab(t); setResult(null); }} className={cn("rounded-full px-3.5 py-1.5 capitalize", tab === t ? "bg-brand-600 text-white" : "text-[rgb(var(--muted))]")}>{t === "ajukan" ? "Ajukan" : `Riwayat (${list.length})`}</button>
          ))}
        </div>
      </div>

      {tab === "ajukan" && (
        result ? (
          <div className="card-surface mx-auto max-w-lg p-8 text-center">
            <CheckCircle2 className="mx-auto h-14 w-14 text-brand-500" />
            <h3 className="mt-3 text-xl font-extrabold">Pengajuan Terkirim!</h3>
            <p className="mt-1 text-sm text-[rgb(var(--muted))]">Simpan nomor tiket & antrian Anda.</p>
            <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-brand-500/30 bg-brand-500/5 px-5 py-4">
              <div className="text-left">
                <p className="text-[11px] text-[rgb(var(--muted))]">Nomor Tiket</p>
                <p className="text-xl font-extrabold text-brand-700 dark:text-brand-300">{result.id}</p>
                <p className="text-[11px] text-[rgb(var(--muted))]">Antrian: {result.noAntrian}</p>
              </div>
              <button onClick={copyTicket} className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3 py-2 text-xs font-semibold text-white">{copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}{copied ? "Tersalin" : "Salin"}</button>
            </div>
            <div className="mt-4 flex justify-center gap-3">
              <button onClick={() => setResult(null)} className="rounded-full border border-[rgb(var(--border))] px-5 py-2.5 text-sm font-semibold">Ajukan Lagi</button>
              <button onClick={() => { setTab("riwayat"); setResult(null); }} className="rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white">Lihat Riwayat</button>
            </div>
          </div>
        ) : (
          <div className="card-surface p-6 sm:p-8">
            <h3 className="text-lg font-bold">Pilih layanan & lengkapi</h3>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {layanan.map((l) => (
                <button key={l.nama} onClick={() => setJenis(l.nama)} className={cn("flex items-start gap-3 rounded-2xl border p-3.5 text-left transition", jenis === l.nama ? "border-brand-500 bg-brand-500/5 ring-1 ring-brand-500/30" : "border-[rgb(var(--border))] hover:border-brand-400")}>
                  <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-xl", jenis === l.nama ? "bg-brand-500 text-white" : "bg-brand-500/10 text-brand-600 dark:text-brand-300")}><FilePlus2 className="h-4 w-4" /></span>
                  <span className="min-w-0"><span className="block text-sm font-semibold leading-snug">{l.nama}</span><span className="mt-0.5 flex items-center gap-1 text-[11px] text-[rgb(var(--muted))]"><Clock className="h-3 w-3" /> {l.durasi}</span></span>
                </button>
              ))}
            </div>

            <div className="mt-4 flex gap-2 rounded-2xl bg-blue-500/5 p-3 text-xs text-blue-700 dark:text-blue-300"><Info className="h-4 w-4 shrink-0" /> Syarat {jenis}: {layanan.find((l) => l.nama === jenis)?.syarat.join(", ")}.</div>

            <label className="mt-4 mb-1.5 block text-xs font-semibold text-[rgb(var(--muted))]">Keperluan pengajuan</label>
            <textarea rows={3} value={keperluan} onChange={(e) => setKeperluan(e.target.value)} placeholder="Jelaskan keperluan surat..." className="w-full resize-none rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--bg))] px-4 py-3 text-sm outline-none focus:border-brand-400" />

            <div className="mt-4 space-y-2.5">
              <UploadBox label="Kartu Tanda Penduduk (KTP)" required value={files.ktp} onChange={(f) => setFiles({ ...files, ktp: f })} onClear={() => setFiles({ ...files, ktp: undefined })} />
              <UploadBox label="Kartu Keluarga (KK)" required value={files.kk} onChange={(f) => setFiles({ ...files, kk: f })} onClear={() => setFiles({ ...files, kk: undefined })} />
              <UploadBox label="Dokumen pendukung (opsional)" value={files.pendukung} onChange={(f) => setFiles({ ...files, pendukung: f })} onClear={() => setFiles({ ...files, pendukung: undefined })} />
            </div>

            {err && <p className="mt-4 flex items-center gap-2 rounded-xl bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-600 dark:text-red-300"><Info className="h-4 w-4" /> {err}</p>}

            <button onClick={submit} disabled={busy} className="mt-5 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-brand-600 to-brand-500 px-6 py-2.5 text-sm font-semibold text-white shadow-soft transition hover:shadow-glow disabled:opacity-60">
              {busy ? "Mengirim…" : "Kirim Pengajuan"} <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )
      )}

      {tab === "riwayat" && (
        <div className="space-y-3">
          {list.length === 0 && <div className="card-surface p-10 text-center text-sm text-[rgb(var(--muted))]">Belum ada pengajuan.</div>}
          {list.map((p) => (
            <div key={p.id} className="card-surface p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-bold">{p.jenis}</p>
                  <p className="text-[11px] text-[rgb(var(--muted))]">{p.id}{p.noAntrian ? ` · ${p.noAntrian}` : ""} · {formatDate(p.createdAt)}</p>
                  <p className="mt-1 text-xs text-[rgb(var(--muted))]">{p.keperluan}</p>
                </div>
                <StatusBadge status={p.status} />
              </div>
              <div className="mt-3 flex items-center gap-2">
                {p.status === "siap_diambil" || p.status === "sudah_diambil" ? (
                  <a href={`/api/pengajuan/${p.id}/pdf`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-brand-600 px-3.5 py-1.5 text-xs font-semibold text-white"><Download className="h-3.5 w-3.5" /> Unduh Surat</a>
                ) : null}
                <a href={`/layanan?tab=lacak`} className="inline-flex items-center gap-1.5 rounded-full border border-[rgb(var(--border))] px-3.5 py-1.5 text-xs font-semibold">Lacak</a>
              </div>
            </div>
          ))}
        </div>
      )}
    </WargaShell>
  );
}

function UploadBox({ label, required, value, onChange, onClear }: { label: string; required?: boolean; value?: FileData; onChange: (f: FileData) => void; onClear: () => void }) {
  return (
    <div className={cn("flex items-center justify-between gap-3 rounded-2xl border border-dashed p-4", value ? "border-brand-500/50 bg-brand-500/5" : "border-[rgb(var(--border))]")}>
      <div className="flex items-center gap-3">
        <span className={cn("grid h-10 w-10 place-items-center rounded-xl", value ? "bg-brand-500 text-white" : "bg-[rgb(var(--bg))] text-[rgb(var(--muted))]")}>{value ? <Check className="h-5 w-5" /> : <Upload className="h-5 w-5" />}</span>
        <div><p className="text-sm font-semibold">{label} {required && <span className="text-red-500">*</span>}</p><p className="text-[11px] text-[rgb(var(--muted))]">{value ? value.name : "Belum ada file"}</p></div>
      </div>
      {value ? (
        <button onClick={onClear} className="grid h-8 w-8 place-items-center rounded-full text-red-500 hover:bg-red-500/10"><X className="h-4 w-4" /></button>
      ) : (
        <label className="cursor-pointer rounded-full bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-700">Pilih File
          <input type="file" className="hidden" accept="image/*,.pdf" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; if (f.size > 1_500_000) return alert("Maks 1.5 MB"); try { onChange(await readFileBase64(f)); } catch { alert("Gagal baca file"); } }} />
        </label>
      )}
    </div>
  );
}
