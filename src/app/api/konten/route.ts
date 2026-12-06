import { NextRequest } from "next/server";
import { listKonten } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Publik: daftar konten aktif per tipe (berita/pengumuman/agenda/galeri)
export async function GET(req: NextRequest) {
  const tipe = req.nextUrl.searchParams.get("tipe") || undefined;
  const rows = await listKonten(tipe);
  const data = rows
    .filter((r: any) => r.aktif)
    .map((r: any) => ({
      id: r.id,
      tipe: r.tipe,
      judul: r.judul,
      ringkas: r.ringkas,
      kategori: r.kategori,
      tanggal: r.tanggal,
      gambar: r.gambar,
      lokasi: r.lokasi,
      waktu: r.waktu
    }));
  return Response.json({ data });
}
