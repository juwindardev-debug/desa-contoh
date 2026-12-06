import { DetailPage } from "@/components/layout/detail-page";
import { getPengajuan } from "@/lib/db";
import { STATUS_META } from "@/lib/types";
import { BadgeCheck, ShieldX, FileCheck2, Calendar, User } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function VerifikasiPage({ params }: { params: { id: string } }) {
  let p = null;
  try {
    p = await getPengajuan(params.id);
  } catch {
    p = null;
  }
  const valid = !!p;

  return (
    <DetailPage
      eyebrow="Verifikasi Dokumen"
      title={<>Verifikasi Keaslian <span className="text-gradient">Surat</span></>}
      description="Pindai QR pada surat untuk memeriksa keaslian dokumen yang diterbitkan Desa Contoh."
      breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Verifikasi Surat" }]}
    >
      <div className="card-surface p-7 sm:p-9">
        {valid && p ? (
          <div>
            <div className="flex items-center gap-3 rounded-2xl bg-brand-500/10 p-4">
              <BadgeCheck className="h-10 w-10 text-brand-600 dark:text-brand-300" />
              <div>
                <p className="text-lg font-extrabold text-brand-700 dark:text-brand-300">Dokumen ASLI & Terverifikasi</p>
                <p className="text-xs text-[rgb(var(--muted))]">Surat ini terdaftar pada sistem Desa Contoh.</p>
              </div>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <Info icon={FileCheck2} label="Nomor Surat" value={p.id} />
              <Info icon={Calendar} label="Tanggal Terbit" value={new Date(p.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })} />
              <Info icon={User} label="Nama Pemohon" value={p.nama} />
              <Info icon={FileCheck2} label="Jenis Surat" value={p.jenis} />
              <div className="sm:col-span-2">
                <p className="text-[11px] font-medium text-[rgb(var(--muted))]">Status</p>
                <span className={`mt-1 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${STATUS_META[p.status].pill}`}>{STATUS_META[p.status].label}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center py-10 text-center">
            <ShieldX className="h-14 w-14 text-red-500" />
            <p className="mt-3 text-lg font-extrabold text-red-600 dark:text-red-300">Dokumen Tidak Ditemukan</p>
            <p className="mt-1 max-w-md text-sm text-[rgb(var(--muted))]">Nomor surat <b>{params.id}</b> tidak terdaftar. Dokumen mungkin palsu atau nomor salah. Hubungi kantor desa untuk konfirmasi.</p>
          </div>
        )}
      </div>
    </DetailPage>
  );
}

function Info({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-[rgb(var(--border))] p-3">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
      <div>
        <p className="text-[11px] font-medium text-[rgb(var(--muted))]">{label}</p>
        <p className="text-sm font-semibold">{value}</p>
      </div>
    </div>
  );
}
