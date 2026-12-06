import { NextRequest } from "next/server";
import { getAdmin } from "@/lib/api";
import { verifyWarga, getWargaByNik, createPesan } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const nik = String(body?.nik ?? "");
  const w = await getWargaByNik(nik);
  if (!w) return Response.json({ error: "Warga tidak ditemukan" }, { status: 404 });
  await verifyWarga(nik);
  await createPesan(nik, "Akun Layanan Mandiri Diverifikasi", "Selamat! Akun Layanan Mandiri Anda telah diverifikasi. Anda kini dapat mengajukan surat dan menggunakan seluruh layanan.", "Admin Desa");
  return Response.json({ ok: true });
}
