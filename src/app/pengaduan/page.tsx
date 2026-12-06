"use client";

import { useState } from "react";
import { DetailPage } from "@/components/layout/detail-page";
import { village } from "@/lib/data";
import { MessageCircle, CheckCircle2, Send, Phone } from "lucide-react";

export default function Page() {
  const [form, setForm] = useState({ nama: "", wa: "", topik: "Infrastruktur & Fasilitas", pesan: "" });
  const [sent, setSent] = useState(false);

  return (
    <DetailPage
      eyebrow="Layanan"
      title={<>Pengaduan <span className="text-gradient">Warga</span></>}
      description="Sampaikan aspirasi, keluhan, atau laporan Anda. Ditindaklanjuti maksimal 3 hari kerja."
      icon={<MessageCircle className="h-7 w-7" />}
      breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Layanan" }, { label: "Pengaduan Warga" }]}
    >
      <div className="card-surface p-7 sm:p-9">
        {sent ? (
          <div className="flex flex-col items-center py-10 text-center">
            <CheckCircle2 className="h-14 w-14 text-brand-500" />
            <h3 className="mt-4 text-xl font-extrabold">Terima kasih!</h3>
            <p className="mt-2 max-w-md text-sm text-[rgb(var(--muted))]">
              Pengaduan Anda telah kami terima. Petugas desa akan menindaklanjuti dan menghubungi Anda melalui WhatsApp.
            </p>
            <button onClick={() => { setSent(false); setForm({ nama: "", wa: "", topik: "Infrastruktur & Fasilitas", pesan: "" }); }} className="mt-5 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700">
              Kirim Pengaduan Lain
            </button>
          </div>
        ) : (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await fetch("/api/pengaduan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
              } catch {}
              setSent(true);
            }}
            className="space-y-4"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[rgb(var(--muted))]">Nama lengkap</label>
                <input required value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} placeholder="Nama Anda" className="w-full rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--bg))] px-4 py-2.5 text-sm outline-none focus:border-brand-400" />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[rgb(var(--muted))]">Nomor WhatsApp</label>
                <input required value={form.wa} onChange={(e) => setForm({ ...form, wa: e.target.value.replace(/\D/g, "") })} placeholder="08xxxxxxxxxx" inputMode="numeric" className="w-full rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--bg))] px-4 py-2.5 text-sm outline-none focus:border-brand-400" />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[rgb(var(--muted))]">Kategori</label>
              <select value={form.topik} onChange={(e) => setForm({ ...form, topik: e.target.value })} className="w-full rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--bg))] px-4 py-2.5 text-sm outline-none focus:border-brand-400">
                {["Infrastruktur & Fasilitas", "Layanan Administrasi", "Kesehatan & Pendidikan", "Keamanan & Ketertiban", "Lingkungan", "Lainnya"].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[rgb(var(--muted))]">Isi pengaduan</label>
              <textarea required rows={5} value={form.pesan} onChange={(e) => setForm({ ...form, pesan: e.target.value })} placeholder="Tuliskan aspirasi atau laporan Anda secara jelas..." className="w-full resize-none rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--bg))] px-4 py-3 text-sm outline-none focus:border-brand-400" />
            </div>
            <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-brand-500 py-3 text-sm font-bold text-white shadow-soft transition hover:shadow-glow sm:w-auto sm:px-8">
              Kirim Pengaduan <Send className="h-4 w-4" />
            </button>
            <p className="flex items-center gap-2 text-xs text-[rgb(var(--muted))]">
              <Phone className="h-3.5 w-3.5" /> Atau hubungi WhatsApp desa: {village.whatsapp.replace("62", "+62 ")}
            </p>
          </form>
        )}
      </div>
    </DetailPage>
  );
}
