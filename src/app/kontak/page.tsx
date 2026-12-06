import { DetailPage } from "@/components/layout/detail-page";
import { MapEmbed } from "@/components/ui/map-embed";
import { village } from "@/lib/data";
import { Phone, Mail, MapPin, Clock, MessageCircle, FileText } from "lucide-react";

export const metadata = { title: "Kontak & Jam Layanan" };

export default function Page() {
  const kontak = [
    { icon: MapPin, label: "Alamat Kantor", value: village.address },
    { icon: Phone, label: "Telepon", value: village.phone, href: `tel:${village.phone}` },
    { icon: Mail, label: "Email", value: village.email, href: `mailto:${village.email}` },
    { icon: Clock, label: "Jam Layanan", value: village.jamKerja }
  ];

  return (
    <DetailPage
      eyebrow="Pelayanan"
      title={<>Kontak & <span className="text-gradient">Jam Layanan</span></>}
      description="Hubungi Pemerintah Desa Contoh atau kunjungi kantor kami."
      icon={<Phone className="h-7 w-7" />}
      breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Pelayanan" }, { label: "Kontak & Jam Layanan" }]}
    >
      <div className="mb-5 flex items-start gap-3 rounded-2xl border border-gold-500/30 bg-gold-400/10 p-4 text-sm text-gold-800 dark:text-gold-200">
        <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-gold-400/30 text-xs font-bold">!</span>
        <p><b>Data contoh/simulasi.</b> Nomor telepon, alamat, dan email di halaman ini adalah placeholder untuk demonstrasi — <b>bukan kontak resmi</b>. Ganti dengan kontak resmi desa sebelum publikasi.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {kontak.map((k) => (
          <div key={k.label} className="card-surface flex items-start gap-3 p-5">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-300"><k.icon className="h-5 w-5" /></span>
            <div>
              <p className="text-xs font-medium text-[rgb(var(--muted))]">{k.label}</p>
              {k.href ? (
                <a href={k.href} className="text-sm font-semibold hover:text-brand-600">{k.value}</a>
              ) : (
                <p className="text-sm font-semibold">{k.value}</p>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="card-surface mt-6 overflow-hidden">
        <MapEmbed className="h-[320px] w-full" />
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <a href="/pengaduan" className="group card-surface flex items-center gap-3 p-5 transition hover:border-brand-400 hover:shadow-soft">
          <MessageCircle className="h-5 w-5 text-brand-500" />
          <div><p className="font-bold">Kirim Pengaduan</p><p className="text-xs text-[rgb(var(--muted))]">Sampaikan aspirasi Anda</p></div>
        </a>
        <a href="/layanan" className="group card-surface flex items-center gap-3 p-5 transition hover:border-brand-400 hover:shadow-soft">
          <FileText className="h-5 w-5 text-brand-500" />
          <div><p className="font-bold">Layanan Mandiri</p><p className="text-xs text-[rgb(var(--muted))]">Ajukan surat online</p></div>
        </a>
      </div>
    </DetailPage>
  );
}
