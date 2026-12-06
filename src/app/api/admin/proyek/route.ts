import { NextRequest } from "next/server";
import { getAdmin } from "@/lib/api";
import { listProyek, createProyek, logAudit } from "@/lib/db";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET() {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  return Response.json({ data: await listProyek() });
}
export async function POST(req: NextRequest) {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  if (!b?.nama) return Response.json({ error: "Nama proyek wajib" }, { status: 422 });
  await createProyek({ nama: b.nama, pagu: Number(b.pagu) || 0, progres: Number(b.progres) || 0, status: b.status });
  await logAudit(a.sub, "create", `proyek: ${b.nama}`);
  return Response.json({ ok: true }, { status: 201 });
}
