import { NextRequest } from "next/server";
import { getAdmin } from "@/lib/api";
import { listApbdes, createApbdes, logAudit } from "@/lib/db";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET() {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  return Response.json({ data: await listApbdes() });
}
export async function POST(req: NextRequest) {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  if (!b?.jenis || !b?.nama) return Response.json({ error: "Jenis & nama wajib" }, { status: 422 });
  await createApbdes({ jenis: b.jenis, nama: b.nama, anggaran: Number(b.anggaran) || 0, realisasi: Number(b.realisasi) || 0 });
  await logAudit(a.sub, "create", `apbdes: ${b.nama}`);
  return Response.json({ ok: true }, { status: 201 });
}
