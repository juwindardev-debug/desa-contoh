import { NextRequest } from "next/server";
import { generateProdukHukumPdf } from "@/lib/pdf";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const item = {
    no: sp.get("no") || "00/PERDES/2026",
    nama: sp.get("nama") || "Produk Hukum Desa Contoh",
    jenis: sp.get("jenis") || "Peraturan Desa",
    tahun: sp.get("tahun") || String(new Date().getFullYear())
  };
  const bytes = await generateProdukHukumPdf(item);
  return new Response(Buffer.from(bytes), {
    status: 200,
    headers: { "Content-Type": "application/pdf", "Content-Disposition": `inline; filename="produk-hukum-${item.no.replace(/[^a-zA-Z0-9]/g, "-")}.pdf"`, "Cache-Control": "no-store" }
  });
}
