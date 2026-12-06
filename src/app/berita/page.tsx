import { DetailPage } from "@/components/layout/detail-page";
import { Berita } from "@/components/sections/berita";
import { Newspaper } from "lucide-react";

export const metadata = { title: "Berita Desa" };

export default function Page() {
  return (
    <DetailPage
      eyebrow="Informasi"
      title={<>Berita <span className="text-gradient">Desa</span></>}
      description="Kabar terbaru, program, dan agenda kegiatan Desa Contoh."
      icon={<Newspaper className="h-7 w-7" />}
      breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Informasi" }, { label: "Berita Desa" }]}
    >
      <div className="-mt-8">
        <Berita />
      </div>
    </DetailPage>
  );
}
