"use client";

import { village, allNavLinks } from "@/lib/data";
import { Logo } from "@/components/ui/logo";
import { MapPin, Phone, Mail, Clock, Facebook, Instagram, Youtube, ArrowUp, Send } from "lucide-react";
import { useState } from "react";

export function Footer() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const submitNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true); setErr("");
    try {
      const res = await fetch("/api/newsletter", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || "Gagal");
      setSent(true); setEmail("");
    } catch (e: any) { setErr(e.message); } finally { setLoading(false); }
  };

  return (
    <footer className="relative overflow-hidden bg-ink-950 text-white/70">
      <div className="blob left-[-6%] top-[-30%] h-72 w-72 bg-brand-600/30" />
      <div className="blob right-[-4%] bottom-[-40%] h-80 w-80 bg-gold-500/20" />

      {/* CTA strip */}
      <div className="container-px relative z-10 pt-16">
        <div className="overflow-hidden rounded-4xl border border-white/10 bg-gradient-to-br from-brand-700 via-brand-800 to-ink-950 p-8 shadow-glow sm:p-12">
          <div className="grid items-center gap-8 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <h3 className="text-balance text-2xl font-extrabold text-white sm:text-3xl">
                Dapatkan kabar & program desa langsung di email Anda
              </h3>
              <p className="mt-2 max-w-xl text-sm text-white/70">
                Buletin bulanan berisi agenda, pengumuman, dan peluang pemberdayaan warga Desa {village.shortName}.
              </p>
            </div>
            <form onSubmit={submitNewsletter} className="flex w-full flex-col gap-2">
              <div className="flex w-full flex-col gap-3 sm:flex-row">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email Anda"
                  aria-label="Email untuk buletin"
                  className="w-full rounded-2xl border border-white/15 bg-white/10 px-4 py-3.5 text-sm text-white placeholder:text-white/50 outline-none transition focus:border-brand-400 focus:bg-white/15"
                />
                <button disabled={loading} className="flex items-center justify-center gap-2 rounded-2xl bg-white px-6 py-3.5 text-sm font-bold text-brand-800 transition hover:bg-brand-50 disabled:opacity-70">
                  {sent ? "Terdaftar ✓" : loading ? "Memproses…" : "Langganan"}
                  {!sent && !loading && <Send className="h-4 w-4" />}
                </button>
              </div>
              {err && <p className="text-xs text-red-300">{err}</p>}
              {sent && <p className="text-xs text-brand-200">Terima kasih! Email Anda terdaftar untuk buletin desa.</p>}
            </form>
          </div>
        </div>
      </div>

      <div className="container-px relative z-10 grid gap-10 py-16 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-3">
            <Logo size={44} />
            <div>
              <p className="text-base font-extrabold text-white">{village.name}</p>
              <p className="text-xs text-white/50">{village.tagline}</p>
            </div>
          </div>
          <p className="mt-5 text-sm leading-relaxed text-white/60">
            Portal resmi Pemerintah Desa {village.shortName}. Mewujudkan pelayanan publik yang transparan,
            cepat, dan berdaya guna melalui transformasi digital.
          </p>
          <div className="mt-5 flex gap-2.5">
            {[
              { Icon: Facebook, href: village.social.facebook, label: "Facebook" },
              { Icon: Instagram, href: village.social.instagram, label: "Instagram" },
              { Icon: Youtube, href: village.social.youtube, label: "YouTube" }
            ].map(({ Icon, href, label }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/5 transition hover:border-brand-400 hover:bg-brand-500/20 hover:text-white"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <p className="text-sm font-bold uppercase tracking-widest text-white">Jelajahi</p>
          <ul className="mt-5 grid grid-cols-2 gap-2.5 text-sm">
            {allNavLinks.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="text-white/60 transition hover:text-brand-300">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-sm font-bold uppercase tracking-widest text-white">Kontak</p>
          <ul className="mt-5 space-y-3.5 text-sm">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
              <span className="text-white/60">{village.address}</span>
            </li>
            <li className="flex gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
              <a href={`tel:${village.phone}`} className="text-white/60 hover:text-white">
                {village.phone} <span className="ml-1 rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-white/70">contoh</span>
              </a>
            </li>
            <li className="flex gap-3">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
              <a href={`mailto:${village.email}`} className="text-white/60 hover:text-white">{village.email}</a>
            </li>
            <li className="flex gap-3">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
              <span className="text-white/60">{village.jamKerja}</span>
            </li>
          </ul>
          <p className="mt-3 text-[11px] italic text-white/40">Kontak & alamat bersifat contoh (data simulasi) — bukan kontak resmi.</p>
        </div>

        <div>
          <p className="text-sm font-bold uppercase tracking-widest text-white">Lokasi Kantor</p>
          <div className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-white/5">
            <div className="grid h-40 place-items-center text-center">
              <div className="flex flex-col items-center gap-1.5 text-white/60">
                <MapPin className="h-6 w-6 text-brand-300" />
                <span className="text-xs font-semibold text-white/80">Peta Lokasi (Contoh)</span>
                <span className="text-[11px]">Peta tidak ditampilkan pada data contoh.</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 border-t border-white/10">
        <div className="container-px flex flex-col items-center justify-between gap-3 py-6 text-xs text-white/40 sm:flex-row">
          <p>© {new Date().getFullYear()} Pemerintah {village.name}. Seluruh hak cipta dilindungi.</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <a href="/kebijakan-privasi" className="transition hover:text-brand-300">Kebijakan Privasi</a>
            <a href="/syarat-ketentuan" className="transition hover:text-brand-300">Syarat &amp; Ketentuan</a>
            <a href="/kontak" className="transition hover:text-brand-300">Kontak</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
