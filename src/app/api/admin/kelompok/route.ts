import { NextRequest } from "next/server";
import { getAdmin } from "@/lib/api";
import { listKelompok, createKelompok } from "@/lib/db";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET() {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  return Response.json({ data: await listKelompok() });
}
export async function POST(req: NextRequest) {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  if (!b?.nama) return Response.json({ error: "Nama kelompok wajib" }, { status: 422 });
  await createKelompok({ nama: b.nama, jenis: b.jenis, ketua: b.ketua, jumlah_anggota: b.jumlah_anggota ? Number(b.jumlah_anggota) : 0, deskripsi: b.deskripsi });
  return Response.json({ ok: true }, { status: 201 });
}
