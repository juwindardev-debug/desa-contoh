import { NextRequest } from "next/server";
import { getAdmin } from "@/lib/api";
import { updateProyek, deleteProyek, logAudit } from "@/lib/db";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  await updateProyek(Number(params.id), { nama: b.nama, pagu: b.pagu !== undefined ? Number(b.pagu) : undefined, progres: b.progres !== undefined ? Number(b.progres) : undefined, status: b.status });
  await logAudit(a.sub, "update", `proyek#${params.id}`);
  return Response.json({ ok: true });
}
export async function DELETE(_r: Request, { params }: { params: { id: string } }) {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  await deleteProyek(Number(params.id));
  await logAudit(a.sub, "delete", `proyek#${params.id}`);
  return Response.json({ ok: true });
}
