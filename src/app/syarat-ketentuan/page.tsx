import { DetailPage } from "@/components/layout/detail-page";
import { village } from "@/lib/data";
import { ScrollText } from "lucide-react";

export const metadata = { title: "Syarat & Ketentuan" };

export default function Page() {
  return (
    <DetailPage
      eyebrow="Legal"
      title={<>Syarat & <span className="text-gradient">Ketentuan</span></>}
      description="Ketentuan penggunaan portal layanan Desa Contoh."
      icon={<ScrollText className="h-7 w-7" />}
      breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Syarat & Ketentuan" }]}
    >
      <div className="card-surface space-y-6 p-7 sm:p-9 text-[15px] leading-relaxed text-[rgb(var(--muted))]">
        <p className="text-xs text-[rgb(var(--muted))]">Terakhir diperbarui: Desember 2026</p>

        <section>
          <h3 className="text-base font-bold text-[rgb(var(--fg))]">1. Penerimaan Ketentuan</h3>
          <p className="mt-2">Dengan menggunakan portal ini, Anda menyetujui syarat dan ketentuan yang berlaku. Bila tidak setuju, mohon tidak menggunakan layanan.</p>
        </section>

        <section>
          <h3 className="text-base font-bold text-[rgb(var(--fg))]">2. Penggunaan yang Sah</h3>
          <p className="mt-2">Anda wajib memberikan data yang benar dan tidak menggunakan layanan untuk tujuan melanggar hukum, menyebarkan konten terlarang, atau merugikan pihak lain. Pemalsuan data/dokumen dapat dikenai sanksi sesuai hukum.</p>
        </section>

        <section>
          <h3 className="text-base font-bold text-[rgb(var(--fg))]">3. Akun & Keamanan</h3>
          <p className="mt-2">Anda bertanggung jawab menjaga kerahasiaan NIK dan PIN. Segera laporkan bila merasa akun Anda disalahgunakan.</p>
        </section>

        <section>
          <h3 className="text-base font-bold text-[rgb(var(--fg))]">4. Layanan & Ketersediaan</h3>
          <p className="mt-2">Layanan dapat mengalami pemeliharaan/penundaan. Surat resmi yang sah adalah dokumen yang diterbitkan &amp; ditandatangani oleh pejabat berwenang (dapat diverifikasi via QR pada surat).</p>
        </section>

        <section>
          <h3 className="text-base font-bold text-[rgb(var(--fg))]">5. Batasan Tanggung Jawab</h3>
          <p className="mt-2">Pemerintah Desa Contoh tidak bertanggung jawab atas kerugian akibat penyalahgunaan akun oleh pihak yang menguasai kredensial Anda, atau akibat gangguan di luar kendali kami.</p>
        </section>

        <section>
          <h3 className="text-base font-bold text-[rgb(var(--fg))]">6. Perubahan Ketentuan</h3>
          <p className="mt-2">Ketentuan dapat diperbarui sewaktu-waktu dan berlaku sejak dipublikasikan di halaman ini.</p>
        </section>

        <section>
          <h3 className="text-base font-bold text-[rgb(var(--fg))]">7. Kontak</h3>
          <p className="mt-2"><a href={`mailto:${village.email}`} className="font-semibold text-brand-600">{village.email}</a> · {village.phone}</p>
        </section>
      </div>
    </DetailPage>
  );
}
