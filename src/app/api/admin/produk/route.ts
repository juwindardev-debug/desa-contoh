import { NextRequest } from "next/server";
import { getAdmin } from "@/lib/api";
import { listProduk, createProduk } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  return Response.json({ data: await listProduk() });
}
export async function POST(req: NextRequest) {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  if (!b?.nama) return Response.json({ error: "Nama produk wajib" }, { status: 422 });
  await createProduk({ nama: b.nama, kategori: b.kategori, harga: b.harga ? Number(b.harga) : 0, stok: b.stok ? Number(b.stok) : 0, deskripsi: b.deskripsi, gambar: b.gambar });
  return Response.json({ ok: true }, { status: 201 });
}
