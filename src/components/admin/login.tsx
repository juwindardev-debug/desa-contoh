"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Lock, User, Eye, EyeOff, ShieldCheck, ArrowLeft, Info } from "lucide-react";
import { apiLogin } from "@/lib/auth";
import { village } from "@/lib/data";

const DEMO_USER = "admin";
const DEMO_PASS = "admin123";

export function AdminLogin({ onSuccess }: { onSuccess: () => void }) {
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErr("");
    const res = await apiLogin(user, pass);
    setLoading(false);
    if (res.ok) onSuccess();
    else setErr(res.error || "Username atau password salah.");
  };

  const fillDemo = () => {
    setUser(DEMO_USER);
    setPass(DEMO_PASS);
    setErr("");
  };

  return (
    <div className="relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-ink-950 px-5 py-16">
      <div className="absolute inset-0 bg-grid opacity-[0.07]" />
      <div className="blob left-[-6%] top-[10%] h-80 w-80 bg-brand-600/40" />
      <div className="blob right-[-4%] bottom-[5%] h-80 w-80 bg-gold-500/20" />

      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="relative w-full max-w-md">
        <a href="/" className="mb-6 inline-flex items-center gap-2 text-sm text-white/60 transition hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Kembali ke website
        </a>

        <div className="overflow-hidden rounded-4xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700">
              <ShieldCheck className="h-6 w-6 text-white" />
            </span>
            <div>
              <p className="text-xs font-medium text-white/50">{village.name}</p>
              <h1 className="text-xl font-extrabold text-white">Dashboard Admin</h1>
            </div>
          </div>

          <p className="mt-4 text-sm text-white/60">Masuk untuk mengelola pengajuan layanan warga.</p>

          <form onSubmit={submit} className="mt-6 space-y-3.5">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-white/70">Username</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                <input
                  value={user}
                  onChange={(e) => setUser(e.target.value)}
                  placeholder="Masukkan username"
                  className="w-full rounded-xl border border-white/15 bg-white/10 py-3 pl-11 pr-4 text-sm text-white placeholder:text-white/40 outline-none transition focus:border-brand-400 focus:bg-white/15"
                />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-white/70">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                <input
                  type={show ? "text" : "password"}
                  value={pass}
                  onChange={(e) => setPass(e.target.value)}
                  placeholder="Masukkan password"
                  className="w-full rounded-xl border border-white/15 bg-white/10 py-3 pl-11 pr-11 text-sm text-white placeholder:text-white/40 outline-none transition focus:border-brand-400 focus:bg-white/15"
                />
                <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white">
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {err && <p className="rounded-lg bg-red-500/15 px-3 py-2 text-xs text-red-300">{err}</p>}

            <button disabled={loading} className="w-full rounded-xl bg-gradient-to-r from-brand-500 to-brand-600 py-3 text-sm font-bold text-white transition hover:shadow-glow disabled:opacity-60">
              {loading ? "Memproses…" : "Masuk Dashboard"}
            </button>
          </form>

          <button onClick={fillDemo} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 py-2.5 text-xs font-medium text-white/60 transition hover:border-brand-400 hover:text-white">
            <Info className="h-3.5 w-3.5" /> Gunakan akun demo ({DEMO_USER} / {DEMO_PASS})
          </button>
        </div>

        <p className="mt-5 text-center text-[11px] text-white/30">Autentikasi aman via cookie sesi terenkripsi (JWT).</p>
      </motion.div>
    </div>
  );
}
