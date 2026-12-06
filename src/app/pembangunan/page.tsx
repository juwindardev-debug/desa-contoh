import { DetailPage } from "@/components/layout/detail-page";
import { getApbdesPublic } from "@/lib/db";
import { apbdes as staticApbdes } from "@/lib/data";
import { formatRupiah } from "@/lib/utils";
import { HardHat, CheckCircle2, Clock } from "lucide-react";

export const metadata = { title: "Proyek Pembangunan" };
export const dynamic = "force-dynamic";

type Proyek = { nama: string; pagu: number; progres: number; status: string };

export default async function Page() {
  let proyek: Proyek[] = [];
  try {
    const data = await getApbdesPublic();
    proyek = (data.proyek || []).map((p: any) => ({ nama: p.nama, pagu: Number(p.pagu), progres: Number(p.progres), status: p.status }));
  } catch {
    proyek = [];
  }
  if (proyek.length === 0) proyek = staticApbdes.proyek;

  const total = proyek.reduce((s, p) => s + p.pagu, 0);
  const selesai = proyek.filter((p) => p.status === "Selesai").length;
  const berjalan = proyek.length - selesai;

  return (
    <DetailPage
      eyebrow="Keuangan"
      title={<>Proyek <span className="text-gradient">Pembangunan</span></>}
      description="Realisasi fisik kegiatan pembangunan yang dibiayai APBDes."
      icon={<HardHat className="h-7 w-7" />}
      breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Keuangan" }, { label: "Proyek Pembangunan" }]}
    >
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="card-surface p-5"><p className="text-2xl font-extrabold">{proyek.length}</p><p className="text-xs text-[rgb(var(--muted))]">Total proyek</p></div>
        <div className="card-surface p-5"><p className="text-2xl font-extrabold text-brand-600 dark:text-brand-300">{selesai}</p><p className="text-xs text-[rgb(var(--muted))]">Selesai</p></div>
        <div className="card-surface p-5"><p className="text-2xl font-extrabold text-gold-600">{berjalan}</p><p className="text-xs text-[rgb(var(--muted))]">Berjalan</p></div>
        <div className="card-surface p-5"><p className="text-2xl font-extrabold">{formatRupiah(total, true)}</p><p className="text-xs text-[rgb(var(--muted))]">Total pagu</p></div>
      </div>

      <div className="mt-6 space-y-3">
        {proyek.map((p) => (
          <div key={p.nama} className="card-surface p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-bold">{p.nama}</p>
                <p className="mt-0.5 text-[11px] text-[rgb(var(--muted))]">Pagu: {formatRupiah(p.pagu)}</p>
              </div>
              <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${p.status === "Selesai" ? "bg-brand-500/15 text-brand-600 dark:text-brand-300" : "bg-gold-400/20 text-gold-700 dark:text-gold-300"}`}>
                {p.status === "Selesai" ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Clock className="h-3.5 w-3.5" />} {p.status}
              </span>
            </div>
            <div className="mt-3 flex items-center gap-3">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-[rgb(var(--border))]">
                <div className={`h-full rounded-full ${p.progres === 100 ? "bg-brand-500" : "bg-gradient-to-r from-gold-400 to-gold-500"}`} style={{ width: `${p.progres}%` }} />
              </div>
              <span className="w-9 text-right text-xs font-bold">{p.progres}%</span>
            </div>
          </div>
        ))}
        {proyek.length === 0 && <div className="card-surface p-10 text-center text-sm text-[rgb(var(--muted))]">Belum ada proyek pembangunan.</div>}
      </div>
    </DetailPage>
  );
}
