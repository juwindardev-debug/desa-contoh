import { NextRequest } from "next/server";
import { getAdmin } from "@/lib/api";
import { listAset, createAset } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  return Response.json({ data: await listAset() });
}
export async function POST(req: NextRequest) {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  if (!b?.nama) return Response.json({ error: "Nama aset wajib" }, { status: 422 });
  await createAset({ nama: b.nama, kategori: b.kategori, jumlah: b.jumlah ? Number(b.jumlah) : 1, kondisi: b.kondisi, lokasi: b.lokasi, tahun: b.tahun });
  return Response.json({ ok: true }, { status: 201 });
}
