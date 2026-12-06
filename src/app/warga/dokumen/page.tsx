"use client";

import { useEffect, useState } from "react";
import { WargaShell } from "@/components/warga/shell";
import { getJson, readFileBase64, type FileData } from "@/lib/warga";
import { formatDate } from "@/lib/utils";
import { FolderOpen, Upload, Trash2, Download, FileText } from "lucide-react";

type Doc = { id: number; nama: string; tipe: string; createdAt: string };

export default function WargaDokumen() {
  const [docs, setDocs] = useState<Doc[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const load = () => getJson("/api/warga/dokumen").then((j) => setDocs(j.data)).catch(() => {});
  useEffect(() => { load(); }, []);

  const upload = async (f: FileData) => {
    setErr(""); setBusy(true);
    try {
      const res = await fetch("/api/warga/dokumen", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || "Gagal unggah");
      load();
    } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  };
  const del = async (id: number) => {
    await fetch(`/api/warga/dokumen/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <WargaShell>
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold">Dokumen Saya</h1>
          <p className="text-sm text-[rgb(var(--muted))]">Simpan & kelola berkas pribadi Anda (KTP, KK, dll).</p>
        </div>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700">
          <Upload className="h-4 w-4" /> {busy ? "Mengunggah…" : "Unggah Dokumen"}
          <input type="file" className="hidden" accept="image/*,.pdf" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; if (f.size > 1_500_000) return setErr("Maks 1.5 MB"); try { await upload(await readFileBase64(f)); } catch { setErr("Gagal baca file"); } }} />
        </label>
      </div>

      {err && <p className="mb-4 rounded-xl bg-red-500/10 px-3.5 py-2.5 text-xs text-red-600 dark:text-red-300">{err}</p>}

      {docs.length === 0 ? (
        <div className="card-surface flex flex-col items-center p-12 text-center">
          <FolderOpen className="h-12 w-12 text-[rgb(var(--muted))]" />
          <p className="mt-3 font-bold">Belum ada dokumen</p>
          <p className="mt-1 text-sm text-[rgb(var(--muted))]">Unggah berkas pribadi Anda untuk disimpan aman.</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {docs.map((d) => (
            <div key={d.id} className="card-surface flex items-center gap-3 p-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-300"><FileText className="h-5 w-5" /></span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{d.nama}</p>
                <p className="text-[11px] text-[rgb(var(--muted))]">{formatDate(d.createdAt)}</p>
              </div>
              <a href={`/api/warga/dokumen/${d.id}`} target="_blank" rel="noreferrer" className="grid h-8 w-8 place-items-center rounded-lg text-brand-600 hover:bg-brand-500/10"><Download className="h-4 w-4" /></a>
              <button onClick={() => del(d.id)} className="grid h-8 w-8 place-items-center rounded-lg text-red-500 hover:bg-red-500/10"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
      )}
    </WargaShell>
  );
}
