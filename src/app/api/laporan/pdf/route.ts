import { NextRequest } from "next/server";
import { generateLaporanPdf } from "@/lib/pdf";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PERIODE: Record<string, { label: string; factor: number }> = {
  "1": { label: "Semester I (Januari–Juni)", factor: 0.48 },
  "2": { label: "Semester II (Juli–Desember)", factor: 0.82 },
  akhir: { label: "Akhir Tahun (Januari–Desember)", factor: 1 }
};

const BELANJA = [
  { name: "Penyelenggaraan Pemerintahan Desa", anggaran: 980_000_000, realisasi: 812_000_000 },
  { name: "Pelaksanaan Pembangunan Desa", anggaran: 760_000_000, realisasi: 540_000_000 },
  { name: "Pembinaan Kemasyarakatan", anggaran: 340_000_000, realisasi: 296_000_000 },
  { name: "Pemberdayaan Masyarakat", anggaran: 410_000_000, realisasi: 322_000_000 },
  { name: "Penanggulangan Bencana & Darurat", anggaran: 270_000_000, realisasi: 172_000_000 }
];

export async function GET(req: NextRequest) {
  const key = req.nextUrl.searchParams.get("periode") || "akhir";
  const p = PERIODE[key] ?? PERIODE.akhir;
  const rows = BELANJA.map((b) => ({ name: b.name, anggaran: b.anggaran, realisasi: Math.round(b.realisasi * p.factor) }));
  const bytes = await generateLaporanPdf(rows, p.label + " — Tahun Anggaran 2026");
  return new Response(Buffer.from(bytes), {
    status: 200,
    headers: { "Content-Type": "application/pdf", "Content-Disposition": `inline; filename="laporan-apbdes-${key}.pdf"`, "Cache-Control": "no-store" }
  });
}
