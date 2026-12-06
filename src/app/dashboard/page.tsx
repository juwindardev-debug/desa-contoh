import { DetailPage } from "@/components/layout/detail-page";
import { Dashboard } from "@/components/sections/dashboard";
import { Cpu } from "lucide-react";

export const metadata = { title: "Dashboard Digital" };

export default function Page() {
  return (
    <DetailPage
      eyebrow="Smart Village"
      title={<>Dashboard <span className="text-gradient">Digital Desa</span></>}
      description="Pemantauan lingkungan & layanan berbasis IoT dalam satu layar."
      icon={<Cpu className="h-7 w-7" />}
      breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Dashboard" }]}
    >
      <div className="-mt-8">
        <Dashboard />
      </div>
    </DetailPage>
  );
}
