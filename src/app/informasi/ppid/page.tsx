import { DetailPage } from "@/components/layout/detail-page";
import { FolderOpen, Clock, Megaphone, FileSearch, Mail } from "lucide-react";
import { village } from "@/lib/data";

export const metadata = { title: "PPID / Keterbukaan Informasi" };

const kategori = [
  { icon: Clock, title: "Informasi Berkala", desc: "Profil desa, APBDes, laporan realisasi, dan data statistik yang diperbarui rutin.", items: ["Profil & struktur organisasi", "APBDes & laporan keuangan", "Data kependudukan"] },
  { icon: Megaphone, title: "Informasi Serta Merta", desc: "Informasi yang wajib diumumkan segera karena menyangkut hajat hidup warga.", items: ["Bencana & keadaan darurat", "Pengumuman penting desa"] },
  { icon: FileSearch, title: "Informasi Setiap Saat", desc: "Informasi yang dapat diakses warga kapan pun sesuai ketentuan.", items: ["Produk hukum desa", "Dokumen perencanaan", "Laporan kegiatan"] }
];

export default function Page() {
  return (
    <DetailPage
      eyebrow="Informasi"
      title={<>PPID & <span className="text-gradient">Keterbukaan Informasi</span></>}
      description="Layanan informasi publik Desa Contoh sesuai UU Keterbukaan Informasi Publik."
      icon={<FolderOpen className="h-7 w-7" />}
      breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Informasi" }, { label: "PPID" }]}
    >
      <div className="space-y-4">
        {kategori.map((k) => (
          <div key={k.title} className="card-surface p-6">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-300"><k.icon className="h-5 w-5" /></span>
              <div>
                <p className="font-bold">{k.title}</p>
                <p className="text-xs text-[rgb(var(--muted))]">{k.desc}</p>
              </div>
            </div>
            <ul className="mt-3 flex flex-wrap gap-2">
              {k.items.map((it) => (
                <li key={it} className="rounded-full bg-[rgb(var(--bg))] px-3 py-1 text-xs text-[rgb(var(--muted))]">{it}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="card-surface mt-6 flex items-center gap-3 p-5">
        <Mail className="h-5 w-5 text-brand-500" />
        <p className="text-sm text-[rgb(var(--muted))]">Permohonan informasi: <a href={`mailto:${village.email}`} className="font-semibold text-brand-600">{village.email}</a> · {village.phone}</p>
      </div>
    </DetailPage>
  );
}
