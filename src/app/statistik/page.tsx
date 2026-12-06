import { DetailPage } from "@/components/layout/detail-page";
import { Statistik } from "@/components/sections/statistik";
import { BarChart3 } from "lucide-react";

export const metadata = { title: "Statistik Penduduk" };

export default function Page() {
  return (
    <DetailPage
      eyebrow="Data Desa"
      title={<>Statistik <span className="text-gradient">Penduduk</span></>}
      description="Data demografi Desa Contoh (data contoh/simulasi untuk demonstrasi)."
      icon={<BarChart3 className="h-7 w-7" />}
      breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Data" }, { label: "Statistik Penduduk" }]}
    >
      <div className="-mt-8">
        <Statistik />
      </div>
    </DetailPage>
  );
}
