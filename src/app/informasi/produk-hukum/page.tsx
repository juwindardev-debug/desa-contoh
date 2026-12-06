import { DetailPage } from "@/components/layout/detail-page";
import { ScrollText, Download, FileText } from "lucide-react";

export const metadata = { title: "Produk Hukum" };

const items = [
  { no: "01/PERDES/2026", nama: "Perdes tentang APBDes Tahun Anggaran 2026", jenis: "Perdes", tahun: "2026" },
  { no: "02/PERDES/2026", nama: "Perdes tentang RKPDes 2026", jenis: "Perdes", tahun: "2026" },
  { no: "03/PERDES/2025", nama: "Perdes tentang BUMDes Maju Bersama", jenis: "Perdes", tahun: "2025" },
  { no: "12/SK/2026", nama: "SK Penetapan Penerima BLT Dana Desa", jenis: "SK Kades", tahun: "2026" },
  { no: "15/SK/2026", nama: "SK Tim Pengelola Kegiatan Pembangunan", jenis: "SK Kades", tahun: "2026" },
  { no: "01/PERKADES/2025", nama: "Perkades tentang SOP Pelayanan Administrasi", jenis: "Perkades", tahun: "2025" }
];

export default function Page() {
  return (
    <DetailPage
      eyebrow="Informasi"
      title={<>Produk <span className="text-gradient">Hukum Desa</span></>}
      description="Peraturan Desa, Peraturan Kepala Desa, dan Surat Keputusan yang berlaku."
      icon={<ScrollText className="h-7 w-7" />}
      breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Informasi" }, { label: "Produk Hukum" }]}
    >
      <div className="space-y-3">
        {items.map((it) => (
          <div key={it.no} className="card-surface flex items-center justify-between gap-4 p-5">
            <div className="flex items-start gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-300"><FileText className="h-5 w-5" /></span>
              <div>
                <p className="text-sm font-bold leading-snug">{it.nama}</p>
                <p className="mt-0.5 text-[11px] text-[rgb(var(--muted))]">No. {it.no} · {it.jenis} · {it.tahun}</p>
              </div>
            </div>
            <a
              href={`/api/produk-hukum/pdf?no=${encodeURIComponent(it.no)}&nama=${encodeURIComponent(it.nama)}&jenis=${encodeURIComponent(it.jenis)}&tahun=${encodeURIComponent(it.tahun)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[rgb(var(--border))] px-3.5 py-2 text-xs font-semibold transition hover:border-brand-400 hover:text-brand-600"
            >
              <Download className="h-3.5 w-3.5" /> Unduh
            </a>
          </div>
        ))}
      </div>
    </DetailPage>
  );
}
