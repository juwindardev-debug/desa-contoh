import { NextRequest } from "next/server";
import { getAdmin } from "@/lib/api";
import { listSuratDinas, createSuratDinas } from "@/lib/db";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(req: NextRequest) {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  return Response.json({ data: await listSuratDinas(req.nextUrl.searchParams.get("jenis") || undefined) });
}
export async function POST(req: NextRequest) {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  if (!b?.jenis || !b?.perihal) return Response.json({ error: "Jenis & perihal wajib" }, { status: 422 });
  await createSuratDinas({ jenis: b.jenis, no_surat: b.no_surat, tanggal: b.tanggal, asal_tujuan: b.asal_tujuan, perihal: b.perihal });
  return Response.json({ ok: true }, { status: 201 });
}
