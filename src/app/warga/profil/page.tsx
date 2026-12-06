"use client";

import { useState } from "react";
import { WargaShell } from "@/components/warga/shell";
import { useWarga } from "@/lib/warga";
import { User, ShieldCheck, KeyRound, CheckCircle2 } from "lucide-react";

export default function WargaProfil() {
  const { warga } = useWarga();
  const [lama, setLama] = useState("");
  const [baru, setBaru] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const gantiPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(""); setErr("");
    const res = await fetch("/api/warga/pin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lama, baru }) });
    const j = await res.json();
    if (res.ok) { setMsg("PIN berhasil diubah."); setLama(""); setBaru(""); }
    else setErr(j.error || "Gagal");
  };

  return (
    <WargaShell>
      <div className="mb-5">
        <h1 className="text-2xl font-extrabold">Profil Saya</h1>
        <p className="text-sm text-[rgb(var(--muted))]">Data akun & keamanan.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card-surface p-6">
          <h3 className="flex items-center gap-2 text-lg font-bold"><User className="h-5 w-5 text-brand-500" /> Biodata</h3>
          <dl className="mt-4 space-y-3 text-sm">
            <Row k="Nama" v={warga?.nama ?? "-"} />
            <Row k="NIK" v={warga?.nik ?? "-"} />
            <Row k="Alamat" v={warga?.alamat ?? "-"} />
            <Row k="WhatsApp" v={warga?.wa ?? "-"} />
            <Row k="Email" v={warga?.email ?? "-"} />
            <div className="flex items-center justify-between border-b border-dashed border-[rgb(var(--border))] pb-2">
              <span className="text-[rgb(var(--muted))]">Status Akun</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-brand-500/15 px-2.5 py-1 text-[11px] font-bold text-brand-600 dark:text-brand-300"><ShieldCheck className="h-3.5 w-3.5" /> {warga?.verified ? "Terverifikasi" : "Menunggu"}</span>
            </div>
          </dl>
        </div>

        <div className="card-surface p-6">
          <h3 className="flex items-center gap-2 text-lg font-bold"><KeyRound className="h-5 w-5 text-brand-500" /> Ganti PIN</h3>
          <form onSubmit={gantiPin} className="mt-4 space-y-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[rgb(var(--muted))]">PIN lama</label>
              <input type="password" value={lama} onChange={(e) => setLama(e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" className="w-full rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--bg))] px-4 py-2.5 text-sm outline-none focus:border-brand-400" />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[rgb(var(--muted))]">PIN baru (4–6 digit)</label>
              <input type="password" value={baru} onChange={(e) => setBaru(e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" className="w-full rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--bg))] px-4 py-2.5 text-sm outline-none focus:border-brand-400" />
            </div>
            {msg && <p className="flex items-center gap-2 rounded-lg bg-brand-500/10 px-3 py-2 text-xs text-brand-600 dark:text-brand-300"><CheckCircle2 className="h-4 w-4" /> {msg}</p>}
            {err && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-300">{err}</p>}
            <button className="w-full rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700">Simpan PIN Baru</button>
          </form>
        </div>
      </div>
    </WargaShell>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-dashed border-[rgb(var(--border))] pb-2 last:border-0">
      <span className="shrink-0 text-[rgb(var(--muted))]">{k}</span>
      <span className="text-right font-semibold">{v}</span>
    </div>
  );
}
