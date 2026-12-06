"use client";

import { useEffect, useState } from "react";
import { DetailPage } from "@/components/layout/detail-page";
import { agenda as staticList } from "@/lib/data";
import { CalendarDays, Clock, MapPin, ArrowRight } from "lucide-react";

type Item = { id: number; judul: string; tanggal: string; lokasi: string; waktu: string };

export default function Page() {
  const [list, setList] = useState<Item[]>([]);
  useEffect(() => {
    fetch("/api/konten?tipe=agenda", { cache: "no-store" }).then((r) => r.json()).then((j) => {
      if (j.data?.length) setList(j.data.map((r: any) => ({ id: r.id, judul: r.judul, tanggal: r.tanggal, lokasi: r.lokasi, waktu: r.waktu })));
      else setList(staticList.map((a, i) => ({ id: -1 - i, judul: a.judul, tanggal: a.tanggal, lokasi: a.lokasi, waktu: a.waktu })));
    }).catch(() => setList(staticList.map((a, i) => ({ id: -1 - i, judul: a.judul, tanggal: a.tanggal, lokasi: a.lokasi, waktu: a.waktu }))));
  }, []);

  return (
    <DetailPage
      eyebrow="Informasi"
      title={<>Agenda <span className="text-gradient">Kegiatan</span></>}
      description="Jadwal kegiatan dan acara desa yang akan datang."
      icon={<CalendarDays className="h-7 w-7" />}
      breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Informasi" }, { label: "Agenda Kegiatan" }]}
    >
      <div className="space-y-3">
        {list.map((a) => {
          const parts = String(a.tanggal).split(" ");
          return (
            <a key={a.id} href={a.id > 0 ? `/agenda/${a.id}` : "/agenda"} className="group card-surface flex items-center justify-between gap-4 p-5 transition hover:border-brand-400 hover:shadow-soft">
              <div className="flex items-center gap-4">
                <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-brand-500/10 text-center leading-none">
                  <span className="text-xl font-extrabold text-brand-600 dark:text-brand-300">{parts[0]}</span>
                  <span className="mt-1 text-[10px] font-semibold text-[rgb(var(--muted))]">{parts[1] || ""} {parts[2] || ""}</span>
                </div>
                <div>
                  <h3 className="text-base font-bold transition group-hover:text-brand-600">{a.judul}</h3>
                  <div className="mt-1.5 flex flex-wrap items-center gap-4 text-xs text-[rgb(var(--muted))]">
                    <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {a.waktu || "-"}</span>
                    <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {a.lokasi || "-"}</span>
                  </div>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-[rgb(var(--muted))] transition group-hover:translate-x-1 group-hover:text-brand-600" />
            </a>
          );
        })}
        {list.length === 0 && <div className="card-surface p-10 text-center text-sm text-[rgb(var(--muted))]">Belum ada agenda.</div>}
      </div>
    </DetailPage>
  );
}
