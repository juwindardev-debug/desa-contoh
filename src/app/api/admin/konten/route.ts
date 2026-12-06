import { NextRequest } from "next/server";
import { getAdmin } from "@/lib/api";
import { listKonten, createKonten } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  const tipe = req.nextUrl.searchParams.get("tipe") || undefined;
  return Response.json({ data: await listKonten(tipe) });
}

export async function POST(req: NextRequest) {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  if (!b?.tipe || !b?.judul) return Response.json({ error: "Tipe & judul wajib" }, { status: 422 });
  await createKonten({ tipe: b.tipe, judul: b.judul, ringkas: b.ringkas, isi: b.isi, kategori: b.kategori, tanggal: b.tanggal || new Date().toISOString().slice(0, 10), gambar: b.gambar, lokasi: b.lokasi, waktu: b.waktu });
  return Response.json({ ok: true }, { status: 201 });
}
