import { DetailPage } from "@/components/layout/detail-page";
import { Transparansi } from "@/components/sections/transparansi";
import { Wallet } from "lucide-react";

export const metadata = { title: "Transparansi APBDes" };

export default function Page() {
  return (
    <DetailPage
      eyebrow="Transparansi"
      title={<>Transparansi <span className="text-gradient">APBDes</span></>}
      description="Publikasi anggaran pendapatan, belanja, dan realisasi pembangunan desa."
      icon={<Wallet className="h-7 w-7" />}
      breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Pemerintahan" }, { label: "Transparansi APBDes" }]}
    >
      <div className="-mt-8">
        <Transparansi />
      </div>
    </DetailPage>
  );
}
