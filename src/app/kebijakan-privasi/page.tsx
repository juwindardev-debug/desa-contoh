import { DetailPage } from "@/components/layout/detail-page";
import { village } from "@/lib/data";
import { ShieldCheck } from "lucide-react";

export const metadata = { title: "Kebijakan Privasi" };

export default function Page() {
  return (
    <DetailPage
      eyebrow="Legal"
      title={<>Kebijakan <span className="text-gradient">Privasi</span></>}
      description="Bagaimana Pemerintah Desa Contoh mengumpulkan, menggunakan, dan melindungi data Anda."
      icon={<ShieldCheck className="h-7 w-7" />}
      breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Kebijakan Privasi" }]}
    >
      <div className="card-surface space-y-6 p-7 sm:p-9 text-[15px] leading-relaxed text-[rgb(var(--muted))]">
        <p className="text-xs text-[rgb(var(--muted))]">Terakhir diperbarui: Desember 2026</p>

        <section>
          <h3 className="text-base font-bold text-[rgb(var(--fg))]">1. Data yang Kami Kumpulkan</h3>
          <p className="mt-2">Kami mengumpulkan data yang Anda berikan secara sukarela untuk keperluan layanan desa, meliputi: NIK, nama, alamat, nomor WhatsApp, email (opsional), serta dokumen yang Anda unggah (KTP, KK, dokumen pendukung). Untuk layanan tertentu kami menyimpan permohonan surat, pesan, dan data bantuan.</p>
        </section>

        <section>
          <h3 className="text-base font-bold text-[rgb(var(--fg))]">2. Dasar & Tujuan Pemrosesan</h3>
          <p className="mt-2">Data diproses berdasarkan persetujuan Anda dan kewajiban pelayanan publik desa. Tujuannya: memproses permohonan surat/administrasi, menyampaikan informasi & pengumuman, menyalurkan bantuan, serta meningkatkan kualitas layanan.</p>
        </section>

        <section>
          <h3 className="text-base font-bold text-[rgb(var(--fg))]">3. Penyimpanan & Keamanan</h3>
          <p className="mt-2">Data disimpan pada server yang dikelola dengan kontrol akses berbasis peran. PIN/password disimpan dalam bentuk ter-hash. Dokumen disimpan pada penyimpanan objek terpisah. Akses dibatasi hanya kepada aparat desa yang berwenang.</p>
        </section>

        <section>
          <h3 className="text-base font-bold text-[rgb(var(--fg))]">4. Berbagi Data</h3>
          <p className="mt-2">Kami tidak menjual data Anda. Data hanya dibagikan kepada pihak yang berwenang (mis. kecamatan/kementerian) sebatas keperluan pelayanan dan sesuai ketentuan hukum.</p>
        </section>

        <section>
          <h3 className="text-base font-bold text-[rgb(var(--fg))]">5. Hak Anda</h3>
          <p className="mt-2">Anda berhak mengakses, memperbaiki, dan meminta penghapusan data pribadi Anda sesuai UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP). Ajukan permintaan melalui kantor desa atau kontak resmi di bawah.</p>
        </section>

        <section>
          <h3 className="text-base font-bold text-[rgb(var(--fg))]">6. Retensi Data</h3>
          <p className="mt-2">Data disimpan selama diperlukan untuk pelayanan dan kewajiban arsip desa, kemudian dihapus/dianonimkan sesuai kebijakan retensi.</p>
        </section>

        <section>
          <h3 className="text-base font-bold text-[rgb(var(--fg))]">7. Kontak</h3>
          <p className="mt-2">Pertanyaan privasi: <a href={`mailto:${village.email}`} className="font-semibold text-brand-600">{village.email}</a> · {village.phone} · {village.address}</p>
        </section>
      </div>
    </DetailPage>
  );
}
