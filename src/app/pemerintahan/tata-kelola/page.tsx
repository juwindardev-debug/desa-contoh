import { DetailPage } from "@/components/layout/detail-page";
import { ClipboardList, ShieldCheck, FileCheck2, Scale } from "lucide-react";

export const metadata = { title: "Tata Kelola & SOP" };

const prinsip = [
  { icon: ShieldCheck, title: "Transparan", desc: "Informasi anggaran & kebijakan terbuka untuk warga." },
  { icon: Scale, title: "Akuntabel", desc: "Setiap kegiatan dapat dipertanggungjawabkan." },
  { icon: FileCheck2, title: "Tertib Administrasi", desc: "Dokumen & arsip desa terkelola rapi." }
];

const sop = [
  { nama: "Pelayanan Surat Administrasi", sla: "1 hari kerja" },
  { nama: "Pengelolaan Keuangan Desa", sla: "Sesuai Permendagri" },
  { nama: "Musyawarah Desa & RKPDes", sla: "Tahunan" },
  { nama: "Penanganan Pengaduan Warga", sla: "Maks. 3 hari kerja" },
  { nama: "Pengadaan Barang/Jasa Desa", sla: "Sesuai regulasi" }
];

export default function Page() {
  return (
    <DetailPage
      eyebrow="Pemerintahan"
      title={<>Tata Kelola & <span className="text-gradient">SOP</span></>}
      description="Prinsip tata kelola pemerintahan desa yang baik (good governance)."
      icon={<ClipboardList className="h-7 w-7" />}
      breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Pemerintahan" }, { label: "Tata Kelola & SOP" }]}
    >
      <div className="grid gap-4 sm:grid-cols-3">
        {prinsip.map((p) => (
          <div key={p.title} className="card-surface p-5">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-300"><p.icon className="h-5 w-5" /></span>
            <p className="mt-3 font-bold">{p.title}</p>
            <p className="mt-1 text-xs text-[rgb(var(--muted))]">{p.desc}</p>
          </div>
        ))}
      </div>

      <div className="card-surface mt-6 p-7">
        <h3 className="text-lg font-bold">Standar Operasional Prosedur</h3>
        <ul className="mt-4 divide-y divide-[rgb(var(--border))]">
          {sop.map((s) => (
            <li key={s.nama} className="flex items-center justify-between gap-3 py-3">
              <span className="text-sm font-medium">{s.nama}</span>
              <span className="shrink-0 rounded-full bg-brand-500/10 px-2.5 py-1 text-[11px] font-semibold text-brand-600 dark:text-brand-300">{s.sla}</span>
            </li>
          ))}
        </ul>
      </div>
    </DetailPage>
  );
}
