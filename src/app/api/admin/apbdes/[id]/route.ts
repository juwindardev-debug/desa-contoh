import { NextRequest } from "next/server";
import { getAdmin } from "@/lib/api";
import { updateApbdes, deleteApbdes, logAudit } from "@/lib/db";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  await updateApbdes(Number(params.id), { nama: b.nama, anggaran: b.anggaran !== undefined ? Number(b.anggaran) : undefined, realisasi: b.realisasi !== undefined ? Number(b.realisasi) : undefined });
  await logAudit(a.sub, "update", `apbdes#${params.id}`);
  return Response.json({ ok: true });
}
export async function DELETE(_r: Request, { params }: { params: { id: string } }) {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  await deleteApbdes(Number(params.id));
  await logAudit(a.sub, "delete", `apbdes#${params.id}`);
  return Response.json({ ok: true });
}
