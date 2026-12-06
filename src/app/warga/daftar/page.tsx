"use client";

import { useState } from "react";
import { apiWargaRegister } from "@/lib/warga";
import { village } from "@/lib/data";
import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { ArrowLeft, CheckCircle2, UserPlus, Info } from "lucide-react";

export default function WargaDaftar() {
  const [form, setForm] = useState({ nik: "", nama: "", alamat: "", wa: "", email: "", pin: "", pin2: "" });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    if (form.pin !== form.pin2) return setErr("Konfirmasi PIN tidak sama.");
    setLoading(true);
    const res = await apiWargaRegister({ nik: form.nik, nama: form.nama, alamat: form.alamat, wa: form.wa, email: form.email || undefined, pin: form.pin });
    setLoading(false);
    if (res.ok) setDone(true);
    else setErr(res.error || "Gagal mendaftar");
  };

  return (
    <div className="relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-ink-950 px-5 py-16">
      <div className="absolute inset-0 bg-grid opacity-[0.07]" />
      <div className="blob left-[-6%] top-[10%] h-80 w-80 bg-brand-600/40" />
      <div className="absolute right-5 top-5"><ThemeToggle /></div>

      <div className="relative w-full max-w-lg">
        <a href="/warga/login" className="mb-6 inline-flex items-center gap-2 text-sm text-white/60 transition hover:text-white"><ArrowLeft className="h-4 w-4" /> Kembali ke login</a>
        <div className="overflow-hidden rounded-4xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <Logo size={48} />
            <div>
              <p className="text-xs font-medium text-white/50">{village.name}</p>
              <h1 className="text-xl font-extrabold text-white">Daftar Akun Layanan Mandiri</h1>
            </div>
          </div>

          {done ? (
            <div className="mt-8 flex flex-col items-center py-6 text-center">
              <CheckCircle2 className="h-14 w-14 text-brand-300" />
              <p className="mt-3 text-lg font-bold text-white">Pendaftaran berhasil!</p>
              <p className="mt-1 max-w-sm text-sm text-white/60">Akun Anda menunggu <b>verifikasi admin desa</b>. Setelah diverifikasi, Anda bisa masuk dengan NIK & PIN.</p>
              <a href="/warga/login" className="mt-5 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-brand-800 transition hover:bg-brand-50">Ke Halaman Login</a>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-6 space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="NIK (16 digit)" value={form.nik} onChange={(v) => setForm({ ...form, nik: v.replace(/\D/g, "").slice(0, 16) })} placeholder="16 digit" numeric />
                <Field label="Nama lengkap" value={form.nama} onChange={(v) => setForm({ ...form, nama: v })} placeholder="Sesuai KTP" />
              </div>
              <Field label="Alamat" value={form.alamat} onChange={(v) => setForm({ ...form, alamat: v })} placeholder="Dusun / RT / RW" />
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Nomor WhatsApp" value={form.wa} onChange={(v) => setForm({ ...form, wa: v.replace(/\D/g, "") })} placeholder="08xxxxxxxxxx" numeric />
                <Field label="Email (opsional)" value={form.email} onChange={(v) => setForm({ ...form, email: v })} placeholder="email@contoh.com" />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="PIN (4–6 digit)" value={form.pin} onChange={(v) => setForm({ ...form, pin: v.replace(/\D/g, "").slice(0, 6) })} placeholder="••••" numeric password />
                <Field label="Ulangi PIN" value={form.pin2} onChange={(v) => setForm({ ...form, pin2: v.replace(/\D/g, "").slice(0, 6) })} placeholder="••••" numeric password />
              </div>
              {err && <p className="rounded-lg bg-red-500/15 px-3 py-2 text-xs text-red-300">{err}</p>}
              <button disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-500 to-brand-600 py-3 text-sm font-bold text-white transition hover:shadow-glow disabled:opacity-60">
                {loading ? "Mendaftar…" : "Daftar"} <UserPlus className="h-4 w-4" />
              </button>
              <p className="flex items-start gap-1.5 text-[11px] text-white/40"><Info className="mt-0.5 h-3.5 w-3.5 shrink-0" /> Data Anda hanya digunakan untuk keperluan layanan desa dan dijaga kerahasiaannya.</p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, placeholder, numeric, password }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; numeric?: boolean; password?: boolean }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold text-white/70">{label}</label>
      <input type={password ? "password" : "text"} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} inputMode={numeric ? "numeric" : "text"} className="w-full rounded-xl border border-white/15 bg-white/10 py-2.5 px-4 text-sm text-white placeholder:text-white/40 outline-none focus:border-brand-400 focus:bg-white/15" />
    </div>
  );
}
