import { DetailPage } from "@/components/layout/detail-page";
import { getKontenById } from "@/lib/db";
import { CalendarDays, Clock, MapPin, ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AgendaDetail({ params }: { params: { id: string } }) {
  let item: any = null;
  try { item = await getKontenById(Number(params.id)); } catch { item = null; }

  if (!item) {
    return (
      <DetailPage eyebrow="Agenda" title={<>Agenda tidak ditemukan</>} breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Agenda", href: "/agenda" }, { label: "Detail" }]}>
        <div className="card-surface p-10 text-center">
          <p className="text-sm text-[rgb(var(--muted))]">Agenda tidak tersedia.</p>
          <a href="/agenda" className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white"><ArrowLeft className="h-4 w-4" /> Kembali</a>
        </div>
      </DetailPage>
    );
  }

  return (
    <DetailPage
      eyebrow={item.kategori || "Agenda"}
      title={<>{item.judul}</>}
      description={item.ringkas}
      icon={<CalendarDays className="h-7 w-7" />}
      breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Agenda", href: "/agenda" }, { label: item.judul }]}
    >
      <div className="card-surface p-7 sm:p-9">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl bg-brand-500/5 p-4"><p className="flex items-center gap-2 text-[11px] font-semibold text-[rgb(var(--muted))]"><CalendarDays className="h-3.5 w-3.5" /> Tanggal</p><p className="mt-1 text-sm font-bold">{item.tanggal}</p></div>
          <div className="rounded-2xl bg-brand-500/5 p-4"><p className="flex items-center gap-2 text-[11px] font-semibold text-[rgb(var(--muted))]"><Clock className="h-3.5 w-3.5" /> Waktu</p><p className="mt-1 text-sm font-bold">{item.waktu || "-"}</p></div>
          <div className="rounded-2xl bg-brand-500/5 p-4"><p className="flex items-center gap-2 text-[11px] font-semibold text-[rgb(var(--muted))]"><MapPin className="h-3.5 w-3.5" /> Lokasi</p><p className="mt-1 text-sm font-bold">{item.lokasi || "-"}</p></div>
        </div>
        {item.isi && <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-[rgb(var(--fg))]/85">{String(item.isi).split(/\n+/).filter(Boolean).map((p: string, i: number) => <p key={i}>{p}</p>)}</div>}
        <a href="/agenda" className="mt-7 inline-flex items-center gap-2 rounded-full border border-[rgb(var(--border))] px-5 py-2.5 text-sm font-semibold transition hover:border-brand-400 hover:text-brand-600">
          <ArrowLeft className="h-4 w-4" /> Kembali ke Agenda
        </a>
      </div>
    </DetailPage>
  );
}
