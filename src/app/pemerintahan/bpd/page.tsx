import { DetailPage } from "@/components/layout/detail-page";
import { Gavel, CheckCircle2, Users2 } from "lucide-react";

export const metadata = { title: "BPD" };

const anggota = [
  { nama: "Sutrisno", jabatan: "Ketua", dapil: "Dapil 1" },
  { nama: "Hadi Purnomo", jabatan: "Wakil Ketua", dapil: "Dapil 2" },
  { nama: "Sri Wahyuni", jabatan: "Sekretaris", dapil: "Dapil 1" },
  { nama: "Bambang S.", jabatan: "Anggota", dapil: "Dapil 3" },
  { nama: "Dewi Lestari", jabatan: "Anggota", dapil: "Dapil 2" }
];

const fungsi = [
  "Membahas dan menyepakati Rancangan Peraturan Desa bersama Kepala Desa.",
  "Menampung dan menyalurkan aspirasi masyarakat desa.",
  "Melakukan pengawasan kinerja Kepala Desa.",
  "Mengevaluasi laporan keterangan penyelenggaraan pemerintahan desa."
];

export default function Page() {
  return (
    <DetailPage
      eyebrow="Pemerintahan"
      title={<>Badan Permusyawaratan <span className="text-gradient">Desa (BPD)</span></>}
      description="Lembaga yang mewakili warga dalam penyelenggaraan pemerintahan desa."
      icon={<Gavel className="h-7 w-7" />}
      breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Pemerintahan" }, { label: "BPD" }]}
    >
      <div className="card-surface p-7">
        <h3 className="flex items-center gap-2 text-lg font-bold"><Users2 className="h-5 w-5 text-brand-500" /> Anggota BPD</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {anggota.map((a) => (
            <div key={a.nama} className="flex items-center gap-3 rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--bg))]/60 p-4">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-500/10 text-sm font-bold text-brand-600 dark:text-brand-300">{a.nama.slice(0, 1)}</span>
              <div>
                <p className="text-sm font-bold">{a.nama}</p>
                <p className="text-[11px] text-[rgb(var(--muted))]">{a.jabatan} · {a.dapil}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card-surface mt-6 p-7">
        <h3 className="text-lg font-bold">Fungsi & Tugas</h3>
        <ul className="mt-4 space-y-3">
          {fungsi.map((f, i) => (
            <li key={i} className="flex gap-2.5 text-sm text-[rgb(var(--muted))]">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
              {f}
            </li>
          ))}
        </ul>
      </div>
    </DetailPage>
  );
}
