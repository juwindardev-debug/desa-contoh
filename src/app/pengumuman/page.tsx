"use client";

import { useEffect, useState } from "react";
import { DetailPage } from "@/components/layout/detail-page";
import { pengumuman as staticList } from "@/lib/data";
import { formatDate } from "@/lib/utils";
import { Megaphone, ArrowRight } from "lucide-react";

type Item = { id: number; judul: string; kategori: string; tanggal: string };

export default function Page() {
  const [list, setList] = useState<Item[]>([]);
  useEffect(() => {
    fetch("/api/konten?tipe=pengumuman", { cache: "no-store" }).then((r) => r.json()).then((j) => {
      if (j.data?.length) setList(j.data.map((r: any) => ({ id: r.id, judul: r.judul, kategori: r.kategori, tanggal: r.tanggal })));
      else setList(staticList.map((p, i) => ({ id: -1 - i, judul: p.judul, kategori: p.tag, tanggal: p.tanggal })));
    }).catch(() => setList(staticList.map((p, i) => ({ id: -1 - i, judul: p.judul, kategori: p.tag, tanggal: p.tanggal }))));
  }, []);

  return (
    <DetailPage
      eyebrow="Informasi"
      title={<>Pengumuman <span className="text-gradient">Resmi</span></>}
      description="Pengumuman dan informasi penting dari Pemerintah Desa Contoh."
      icon={<Megaphone className="h-7 w-7" />}
      breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Informasi" }, { label: "Pengumuman" }]}
    >
      <div className="space-y-3">
        {list.map((p) => (
          <a key={p.id} href={p.id > 0 ? `/pengumuman/${p.id}` : "/pengumuman"} className="group card-surface flex items-center justify-between gap-4 p-5 transition hover:border-brand-400 hover:shadow-soft">
            <div className="flex items-start gap-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gold-400/15 text-gold-600"><Megaphone className="h-5 w-5" /></span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-brand-500/10 px-2 py-0.5 text-[10px] font-bold uppercase text-brand-600 dark:text-brand-300">{p.kategori || "Umum"}</span>
                  <span className="text-[11px] text-[rgb(var(--muted))]">{formatDate(p.tanggal)}</span>
                </div>
                <h3 className="mt-1.5 text-base font-bold leading-snug transition group-hover:text-brand-600">{p.judul}</h3>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-[rgb(var(--muted))] transition group-hover:translate-x-1 group-hover:text-brand-600" />
          </a>
        ))}
        {list.length === 0 && <div className="card-surface p-10 text-center text-sm text-[rgb(var(--muted))]">Belum ada pengumuman.</div>}
      </div>
    </DetailPage>
  );
}
