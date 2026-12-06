"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  User,
  Upload,
  ClipboardCheck,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Copy,
  Check,
  X,
  Clock,
  Info,
  PartyPopper
} from "lucide-react";
import { layanan } from "@/lib/data";
import { iconMap } from "@/components/ui/icon-map";
import { apiCreatePengajuan } from "@/lib/store";
import type { Pengajuan } from "@/lib/types";
import { cn } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/status-badge";

const STEPS = [
  { id: 0, label: "Pilih Layanan", icon: FileText },
  { id: 1, label: "Data Diri", icon: User },
  { id: 2, label: "Dokumen", icon: Upload },
  { id: 3, label: "Konfirmasi", icon: ClipboardCheck }
];

export function Wizard({ onSubmitted }: { onSubmitted?: (p: Pengajuan) => void }) {
  const [step, setStep] = useState(0);
  const [jenis, setJenis] = useState<string>(layanan[0].nama);
  const [form, setForm] = useState({ nama: "", nik: "", alamat: "", wa: "", keperluan: "" });
  const [files, setFiles] = useState<{ ktp?: FileData; kk?: FileData; pendukung?: FileData }>({});
  const [result, setResult] = useState<Pengajuan | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const selected = useMemo(() => layanan.find((l) => l.nama === jenis) ?? layanan[0], [jenis]);

  const validateData = () => {
    if (!form.nama.trim() || form.nama.trim().length < 3) return "Nama lengkap minimal 3 karakter.";
    if (!/^\d{16}$/.test(form.nik.trim())) return "NIK harus 16 digit angka.";
    if (!form.alamat.trim()) return "Alamat wajib diisi.";
    if (!/^0\d{8,13}$/.test(form.wa.trim())) return "Nomor WhatsApp tidak valid (contoh: 081234567890).";
    if (!form.keperluan.trim()) return "Keperluan pengajuan wajib diisi.";
    return "";
  };

  const next = () => {
    setError("");
    if (step === 1) {
      const e = validateData();
      if (e) {
        setError(e);
        return;
      }
    }
    if (step === 2) {
      if (!files.ktp || !files.kk) {
        setError("Dokumen KTP dan Kartu Keluarga wajib diunggah.");
        return;
      }
    }
    setStep((s) => Math.min(s + 1, 3));
  };

  const submit = async () => {
    setError("");
    setSubmitting(true);
    try {
      const arr = [files.ktp, files.kk, files.pendukung].filter(Boolean) as FileData[];
      const dokumen = arr.map((f) => f.name);
      const uploads = arr.map((f) => ({ name: f.name, type: f.type, data: f.data }));
      const p = await apiCreatePengajuan({ jenis, ...form, dokumen, files: uploads });
      setResult(p);
      onSubmitted?.(p);
      setStep(0);
    } catch (e: any) {
      setError(e.message || "Gagal mengirim pengajuan. Coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => {
    setResult(null);
    setStep(0);
    setForm({ nama: "", nik: "", alamat: "", wa: "", keperluan: "" });
    setFiles({});
  };

  const copyTicket = () => {
    if (!result) return;
    navigator.clipboard?.writeText(result.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  // ===== SUCCESS SCREEN =====
  if (result) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="card-surface overflow-hidden p-8 text-center">
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 220, damping: 14, delay: 0.1 }}
          className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-brand-500/15 text-brand-600 dark:text-brand-300"
        >
          <PartyPopper className="h-10 w-10" />
        </motion.span>
        <h3 className="mt-5 text-2xl font-extrabold">Pengajuan berhasil dikirim!</h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-[rgb(var(--muted))]">
          Simpan nomor tiket berikut untuk melacak status pengajuan Anda. Petugas akan memverifikasi maksimal 1×24 jam kerja.
        </p>

        <div className="mx-auto mt-6 flex max-w-sm items-center justify-between gap-3 rounded-2xl border border-brand-500/30 bg-brand-500/5 px-5 py-4">
          <div className="text-left">
            <p className="text-[11px] font-medium text-[rgb(var(--muted))]">Nomor Tiket</p>
            <p className="text-xl font-extrabold tracking-wide text-brand-700 dark:text-brand-300">{result.id}</p>
          </div>
          <button
            onClick={copyTicket}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-brand-700"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? "Tersalin" : "Salin"}
          </button>
        </div>

        <div className="mx-auto mt-5 max-w-sm space-y-2 rounded-2xl border border-[rgb(var(--border))] p-4 text-left text-sm">
          <div className="flex justify-between gap-4"><span className="text-[rgb(var(--muted))]">Jenis</span><span className="text-right font-semibold">{result.jenis}</span></div>
          <div className="flex justify-between gap-4"><span className="text-[rgb(var(--muted))]">Pemohon</span><span className="text-right font-semibold">{result.nama}</span></div>
          <div className="flex items-center justify-between gap-4"><span className="text-[rgb(var(--muted))]">Status</span><StatusBadge status={result.status} /></div>
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a href="/layanan?tab=lacak" className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700">
            Lacak Status <ArrowRight className="h-4 w-4" />
          </a>
          <button onClick={reset} className="inline-flex items-center gap-2 rounded-full border border-[rgb(var(--border))] px-5 py-3 text-sm font-semibold transition hover:border-brand-400">
            Ajukan Lagi
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="card-surface overflow-hidden">
      {/* Stepper */}
      <div className="border-b border-[rgb(var(--border))] bg-[rgb(var(--bg))]/40 p-5">
        <div className="flex items-center justify-between">
          {STEPS.map((s, i) => {
            const Icon = s.icon;
            const active = step === i;
            const done = step > i;
            return (
              <div key={s.id} className="flex flex-1 items-center last:flex-none">
                <div className="flex flex-col items-center gap-1.5">
                  <span
                    className={cn(
                      "grid h-10 w-10 place-items-center rounded-full border-2 transition",
                      done
                        ? "border-brand-500 bg-brand-500 text-white"
                        : active
                        ? "border-brand-500 bg-brand-500/10 text-brand-600 dark:text-brand-300"
                        : "border-[rgb(var(--border))] text-[rgb(var(--muted))]"
                    )}
                  >
                    {done ? <Check className="h-5 w-5" /> : <Icon className="h-5 w-5" />}
                  </span>
                  <span className={cn("text-[10px] font-semibold sm:text-xs", active || done ? "text-brand-600 dark:text-brand-300" : "text-[rgb(var(--muted))]")}>
                    {s.label}
                  </span>
                </div>
                {i < STEPS.length - 1 && (
                  <div className={cn("mx-2 h-0.5 flex-1 rounded-full", step > i ? "bg-brand-500" : "bg-[rgb(var(--border))]")} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="p-6 sm:p-8">
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.28 }}>
            {/* STEP 0 — pilih layanan */}
            {step === 0 && (
              <div>
                <h3 className="text-lg font-bold">Pilih jenis layanan</h3>
                <p className="text-sm text-[rgb(var(--muted))]">Pilih layanan administrasi yang ingin Anda ajukan.</p>
                <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  {layanan.map((l) => {
                    const Icon = iconMap[l.icon] ?? FileText;
                    const active = jenis === l.nama;
                    return (
                      <button
                        key={l.nama}
                        onClick={() => setJenis(l.nama)}
                        className={cn(
                          "flex items-start gap-3 rounded-2xl border p-3.5 text-left transition",
                          active ? "border-brand-500 bg-brand-500/5 ring-1 ring-brand-500/30" : "border-[rgb(var(--border))] hover:border-brand-400"
                        )}
                      >
                        <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-xl", active ? "bg-brand-500 text-white" : "bg-brand-500/10 text-brand-600 dark:text-brand-300")}>
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold leading-snug">{l.nama}</span>
                          <span className="mt-0.5 flex items-center gap-1 text-[11px] text-[rgb(var(--muted))]"><Clock className="h-3 w-3" /> {l.durasi}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div className="mt-4 flex gap-2 rounded-2xl bg-blue-500/5 p-3 text-xs text-blue-700 dark:text-blue-300">
                  <Info className="h-4 w-4 shrink-0" />
                  <span>Syarat untuk <b>{selected.nama}</b>: {selected.syarat.join(", ")}.</span>
                </div>
              </div>
            )}

            {/* STEP 1 — data diri */}
            {step === 1 && (
              <div>
                <h3 className="text-lg font-bold">Lengkapi data diri</h3>
                <p className="text-sm text-[rgb(var(--muted))]">Data digunakan untuk keperluan surat dan dijamin kerahasiaannya.</p>
                <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
                  <Field label="Nama lengkap" value={form.nama} onChange={(v) => setForm({ ...form, nama: v })} placeholder="Sesuai KTP" />
                  <Field label="NIK (16 digit)" value={form.nik} onChange={(v) => setForm({ ...form, nik: v.replace(/\D/g, "").slice(0, 16) })} placeholder="3520xxxxxxxxxxxx" inputMode="numeric" />
                  <Field label="Nomor WhatsApp" value={form.wa} onChange={(v) => setForm({ ...form, wa: v.replace(/\D/g, "") })} placeholder="08xxxxxxxxxx" inputMode="numeric" />
                  <Field label="Alamat" value={form.alamat} onChange={(v) => setForm({ ...form, alamat: v })} placeholder="Dusun / RT / RW" />
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-semibold text-[rgb(var(--muted))]">Keperluan pengajuan</label>
                    <textarea
                      rows={3}
                      value={form.keperluan}
                      onChange={(e) => setForm({ ...form, keperluan: e.target.value })}
                      placeholder="Jelaskan keperluan pengajuan surat..."
                      className="w-full resize-none rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--bg))] px-4 py-3 text-sm outline-none transition focus:border-brand-400"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2 — dokumen */}
            {step === 2 && (
              <div>
                <h3 className="text-lg font-bold">Unggah dokumen</h3>
                <p className="text-sm text-[rgb(var(--muted))]">Format JPG/PNG/PDF, maksimal 2 MB per dokumen.</p>
                <div className="mt-4 space-y-3">
                  <UploadBox label="Kartu Tanda Penduduk (KTP)" required value={files.ktp} onChange={(f) => setFiles({ ...files, ktp: f })} onClear={() => setFiles({ ...files, ktp: undefined })} />
                  <UploadBox label="Kartu Keluarga (KK)" required value={files.kk} onChange={(f) => setFiles({ ...files, kk: f })} onClear={() => setFiles({ ...files, kk: undefined })} />
                  <UploadBox label="Dokumen pendukung (opsional)" value={files.pendukung} onChange={(f) => setFiles({ ...files, pendukung: f })} onClear={() => setFiles({ ...files, pendukung: undefined })} />
                </div>
              </div>
            )}

            {/* STEP 3 — konfirmasi */}
            {step === 3 && (
              <div>
                <h3 className="text-lg font-bold">Periksa & konfirmasi</h3>
                <p className="text-sm text-[rgb(var(--muted))]">Pastikan seluruh data sudah benar sebelum dikirim.</p>
                <div className="mt-4 space-y-2.5 rounded-2xl border border-[rgb(var(--border))] p-4 text-sm">
                  <Row k="Jenis layanan" v={jenis} />
                  <Row k="Nama" v={form.nama} />
                  <Row k="NIK" v={form.nik} />
                  <Row k="WhatsApp" v={form.wa} />
                  <Row k="Alamat" v={form.alamat} />
                  <Row k="Keperluan" v={form.keperluan} />
                  <Row k="Dokumen" v={[files.ktp, files.kk, files.pendukung].filter(Boolean).map((f) => (f as FileData).name).join(", ")} />
                </div>
                <label className="mt-4 flex items-start gap-2.5 text-xs text-[rgb(var(--muted))]">
                  <input type="checkbox" required className="mt-0.5 h-4 w-4 rounded border-[rgb(var(--border))] accent-brand-600" />
                  Saya menyatakan data yang diisi benar dan bersedia mengikuti ketentuan pelayanan desa.
                </label>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {error && (
          <motion.p initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="mt-4 flex items-center gap-2 rounded-xl bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-600 dark:text-red-300">
            <Info className="h-4 w-4 shrink-0" /> {error}
          </motion.p>
        )}

        {/* Nav buttons */}
        <div className="mt-6 flex items-center justify-between gap-3">
          <button
            onClick={() => setStep((s) => Math.max(s - 1, 0))}
            disabled={step === 0}
            className="inline-flex items-center gap-2 rounded-full border border-[rgb(var(--border))] px-5 py-2.5 text-sm font-semibold transition hover:border-brand-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" /> Kembali
          </button>
          {step < 3 ? (
            <button onClick={next} className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700">
              Lanjut <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button onClick={submit} disabled={submitting} className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-brand-600 to-brand-500 px-6 py-2.5 text-sm font-semibold text-white shadow-soft transition hover:shadow-glow disabled:cursor-not-allowed disabled:opacity-60">
              {submitting ? "Mengirim…" : "Kirim Pengajuan"} <CheckCircle2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  inputMode
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  inputMode?: "text" | "numeric";
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold text-[rgb(var(--muted))]">{label}</label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        inputMode={inputMode}
        className="w-full rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--bg))] px-4 py-2.5 text-sm outline-none transition focus:border-brand-400"
      />
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-dashed border-[rgb(var(--border))] pb-2 last:border-0 last:pb-0">
      <span className="shrink-0 text-[rgb(var(--muted))]">{k}</span>
      <span className="text-right font-semibold">{v || "—"}</span>
    </div>
  );
}

type FileData = { name: string; type: string; data: string };

function readFileAsBase64(file: File): Promise<FileData> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const res = String(reader.result || "");
      const base64 = res.includes(",") ? res.split(",")[1] : res;
      resolve({ name: file.name, type: file.type || "application/octet-stream", data: base64 });
    };
    reader.onerror = () => reject(new Error("Gagal membaca file"));
    reader.readAsDataURL(file);
  });
}

function UploadBox({
  label,
  required,
  value,
  onChange,
  onClear
}: {
  label: string;
  required?: boolean;
  value?: FileData;
  onChange: (f: FileData) => void;
  onClear: () => void;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 rounded-2xl border border-dashed p-4 transition",
        value ? "border-brand-500/50 bg-brand-500/5" : "border-[rgb(var(--border))]"
      )}
    >
      <div className="flex items-center gap-3">
        <span className={cn("grid h-10 w-10 place-items-center rounded-xl", value ? "bg-brand-500 text-white" : "bg-[rgb(var(--bg))] text-[rgb(var(--muted))]")}>
          {value ? <Check className="h-5 w-5" /> : <Upload className="h-5 w-5" />}
        </span>
        <div>
          <p className="text-sm font-semibold">
            {label} {required && <span className="text-red-500">*</span>}
          </p>
          <p className="text-[11px] text-[rgb(var(--muted))]">{value ? value.name : "Belum ada file dipilih"}</p>
        </div>
      </div>
      {value ? (
        <button onClick={onClear} className="grid h-8 w-8 place-items-center rounded-full text-red-500 transition hover:bg-red-500/10">
          <X className="h-4 w-4" />
        </button>
      ) : (
        <label className="cursor-pointer rounded-full bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-brand-700">
          Pilih File
          <input
            type="file"
            className="hidden"
            accept="image/*,.pdf"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              if (f.size > 1_500_000) {
                alert("Ukuran file maksimal 1.5 MB");
                return;
              }
              try {
                onChange(await readFileAsBase64(f));
              } catch {
                alert("Gagal membaca file");
              }
            }}
          />
        </label>
      )}
    </div>
  );
}
