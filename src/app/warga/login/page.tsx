"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiWargaLogin } from "@/lib/warga";
import { village } from "@/lib/data";
import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { ArrowLeft, Eye, EyeOff, LogIn, ShieldCheck, Info, UserPlus } from "lucide-react";

export default function WargaLogin() {
  const router = useRouter();
  const [nik, setNik] = useState("");
  const [pin, setPin] = useState("");
  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErr("");
    const res = await apiWargaLogin(nik, pin);
    setLoading(false);
    if (res.ok) router.replace("/warga");
    else setErr(res.error || "Gagal masuk");
  };

  const demo = () => { setNik("3520011203900001"); setPin("123456"); setErr(""); };

  return (
    <div className="relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-ink-950 px-5 py-16">
      <div className="absolute inset-0 bg-grid opacity-[0.07]" />
      <div className="blob left-[-6%] top-[10%] h-80 w-80 bg-brand-600/40" />
      <div className="blob right-[-4%] bottom-[5%] h-80 w-80 bg-gold-500/20" />

      <div className="absolute right-5 top-5"><ThemeToggle /></div>

      <div className="relative w-full max-w-md">
        <a href="/" className="mb-6 inline-flex items-center gap-2 text-sm text-white/60 transition hover:text-white"><ArrowLeft className="h-4 w-4" /> Kembali ke website</a>
        <div className="overflow-hidden rounded-4xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <Logo size={48} />
            <div>
              <p className="text-xs font-medium text-white/50">{village.name}</p>
              <h1 className="text-xl font-extrabold text-white">Layanan Mandiri Warga</h1>
            </div>
          </div>
          <p className="mt-4 text-sm text-white/60">Masuk dengan <b>NIK</b> dan <b>PIN</b> Anda.</p>

          <form onSubmit={submit} className="mt-6 space-y-3.5">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-white/70">NIK (16 digit)</label>
              <input value={nik} onChange={(e) => setNik(e.target.value.replace(/\D/g, "").slice(0, 16))} inputMode="numeric" placeholder="16 digit NIK" className="w-full rounded-xl border border-white/15 bg-white/10 py-3 px-4 text-sm text-white placeholder:text-white/40 outline-none focus:border-brand-400 focus:bg-white/15" />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-white/70">PIN</label>
              <div className="relative">
                <input type={show ? "text" : "password"} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" placeholder="••••••" className="w-full rounded-xl border border-white/15 bg-white/10 py-3 px-4 pr-11 text-sm text-white placeholder:text-white/40 outline-none focus:border-brand-400 focus:bg-white/15" />
                <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white">{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
              </div>
            </div>
            {err && <p className="rounded-lg bg-red-500/15 px-3 py-2 text-xs text-red-300">{err}</p>}
            <button disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-500 to-brand-600 py-3 text-sm font-bold text-white transition hover:shadow-glow disabled:opacity-60">
              {loading ? "Memproses…" : "Masuk"} <LogIn className="h-4 w-4" />
            </button>
          </form>

          <button onClick={demo} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 py-2.5 text-xs font-medium text-white/60 transition hover:border-brand-400 hover:text-white">
            <Info className="h-3.5 w-3.5" /> Akun demo (NIK 3520011203900001 · PIN 123456)
          </button>

          <div className="mt-4 flex items-center justify-between text-xs">
            <a href="/warga/daftar" className="inline-flex items-center gap-1.5 font-semibold text-brand-300 hover:text-brand-200"><UserPlus className="h-3.5 w-3.5" /> Daftar akun baru</a>
            <span className="inline-flex items-center gap-1.5 text-white/40"><ShieldCheck className="h-3.5 w-3.5" /> Data aman</span>
          </div>
        </div>
      </div>
    </div>
  );
}
