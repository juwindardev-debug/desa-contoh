import { DetailPage } from "@/components/layout/detail-page";
import { Handshake, CheckCircle2, TrendingUp, Users, MapPin } from "lucide-react";
import { village } from "@/lib/data";

export const metadata = { title: "Investasi & Kemitraan" };

const alasan = [
  { icon: TrendingUp, title: "Ekonomi tumbuh", desc: "Status Desa Mandiri dengan pertumbuhan UMKM yang stabil." },
  { icon: Users, title: "SDM siap", desc: "Warga terlatih digital & gotong royong yang kuat." },
  { icon: MapPin, title: "Lokasi strategis", desc: "Dekat jalur utama & pusat pertumbuhan wilayah." }
];

const peluang = ["Agrowisata & homestay", "Pengolahan hasil pertanian", "Kuliner & oleh-oleh khas", "Digitalisasi UMKM"];

export default function Page() {
  return (
    <DetailPage
      eyebrow="Potensi"
      title={<>Investasi & <span className="text-gradient">Kemitraan</span></>}
      description="Peluang kolaborasi untuk memajukan ekonomi Desa Contoh bersama."
      icon={<Handshake className="h-7 w-7" />}
      breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Potensi" }, { label: "Investasi & Kemitraan" }]}
    >
      <div className="grid gap-4 sm:grid-cols-3">
        {alasan.map((a) => (
          <div key={a.title} className="card-surface p-5">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-300"><a.icon className="h-5 w-5" /></span>
            <p className="mt-3 font-bold">{a.title}</p>
            <p className="mt-1 text-xs text-[rgb(var(--muted))]">{a.desc}</p>
          </div>
        ))}
      </div>

      <div className="card-surface mt-6 p-7">
        <h3 className="text-lg font-bold">Peluang Kemitraan</h3>
        <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
          {peluang.map((p) => (
            <li key={p} className="flex items-center gap-2.5 text-sm text-[rgb(var(--muted))]">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-500" /> {p}
            </li>
          ))}
        </ul>
        <a href={`mailto:${village.email}`} className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700">
          <Handshake className="h-4 w-4" /> Jajaki Kerja Sama
        </a>
      </div>
    </DetailPage>
  );
}
