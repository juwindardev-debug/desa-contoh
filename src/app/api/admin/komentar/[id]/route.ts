import { NextRequest } from "next/server";
import { getAdmin } from "@/lib/api";
import { setKomentarDisetujui, deleteKomentar } from "@/lib/db";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  await setKomentarDisetujui(Number(params.id), !!b?.disetujui);
  return Response.json({ ok: true });
}
export async function DELETE(_r: Request, { params }: { params: { id: string } }) {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  await deleteKomentar(Number(params.id));
  return Response.json({ ok: true });
}
