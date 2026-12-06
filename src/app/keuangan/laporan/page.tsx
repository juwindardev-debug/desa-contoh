import { DetailPage } from "@/components/layout/detail-page";
import { apbdes } from "@/lib/data";
import { formatRupiah } from "@/lib/utils";
import { FileSpreadsheet, Download } from "lucide-react";

export const metadata = { title: "Laporan Realisasi" };

const PERIODE: Record<string, { label: string; factor: number }> = {
  "1": { label: "Semester I (Jan–Jun)", factor: 0.48 },
  "2": { label: "Semester II (Jul–Des)", factor: 0.82 },
  akhir: { label: "Akhir Tahun (Jan–Des)", factor: 1 }
};

export default function Page({ searchParams }: { searchParams: { periode?: string } }) {
  const key = searchParams.periode && PERIODE[searchParams.periode] ? searchParams.periode : "akhir";
  const { label, factor } = PERIODE[key];

  const rows = apbdes.belanja.map((b) => ({
    name: b.name,
    anggaran: b.anggaran,
    realisasi: Math.round(b.realisasi * factor)
  }));
  const totalA = rows.reduce((s, r) => s + r.anggaran, 0);
  const totalR = rows.reduce((s, r) => s + r.realisasi, 0);

  return (
    <DetailPage
      eyebrow="Keuangan"
      title={<>Laporan Realisasi <span className="text-gradient">{label}</span></>}
      description="Realisasi belanja APBDes per bidang, diperbarui tiap periode."
      icon={<FileSpreadsheet className="h-7 w-7" />}
      breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Keuangan" }, { label: "Laporan Realisasi" }]}
    >
      <div className="mb-5 flex flex-wrap gap-2">
        {Object.entries(PERIODE).map(([k, v]) => (
          <a key={k} href={`/keuangan/laporan?periode=${k}`} className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${k === key ? "bg-brand-600 text-white" : "border border-[rgb(var(--border))] text-[rgb(var(--muted))] hover:border-brand-400"}`}>
            {v.label}
          </a>
        ))}
      </div>

      <div className="card-surface overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[rgb(var(--border))] bg-[rgb(var(--bg))]/50 text-left text-[11px] uppercase tracking-wide text-[rgb(var(--muted))]">
              <th className="px-5 py-3 font-bold">Bidang</th>
              <th className="px-5 py-3 text-right font-bold">Anggaran</th>
              <th className="px-5 py-3 text-right font-bold">Realisasi</th>
              <th className="px-5 py-3 text-right font-bold">%</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[rgb(var(--border))]">
            {rows.map((r) => (
              <tr key={r.name}>
                <td className="px-5 py-3 font-medium">{r.name}</td>
                <td className="px-5 py-3 text-right text-[rgb(var(--muted))]">{formatRupiah(r.anggaran, true)}</td>
                <td className="px-5 py-3 text-right font-semibold">{formatRupiah(r.realisasi, true)}</td>
                <td className="px-5 py-3 text-right">
                  <span className="rounded-full bg-brand-500/10 px-2 py-0.5 text-[11px] font-bold text-brand-600 dark:text-brand-300">{Math.round((r.realisasi / r.anggaran) * 100)}%</span>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t border-[rgb(var(--border))] bg-[rgb(var(--bg))]/50 font-bold">
              <td className="px-5 py-3">Total</td>
              <td className="px-5 py-3 text-right">{formatRupiah(totalA, true)}</td>
              <td className="px-5 py-3 text-right text-brand-600 dark:text-brand-300">{formatRupiah(totalR, true)}</td>
              <td className="px-5 py-3 text-right">{Math.round((totalR / totalA) * 100)}%</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <a href={`/api/laporan/pdf?periode=${key}`} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700">
        <Download className="h-4 w-4" /> Unduh Laporan (PDF)
      </a>
    </DetailPage>
  );
}
