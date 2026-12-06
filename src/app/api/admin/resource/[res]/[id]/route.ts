import { NextRequest } from "next/server";
import { getAdmin } from "@/lib/api";
import { updateResource, deleteResource, resourceMeta, logAudit } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(req: NextRequest, { params }: { params: { res: string; id: string } }) {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  if (!resourceMeta(params.res)) return Response.json({ error: "Resource tidak dikenal" }, { status: 404 });
  const b = await req.json().catch(() => ({}));
  await updateResource(params.res, Number(params.id), b);
  await logAudit(a.sub, "update", `${params.res}#${params.id}`);
  return Response.json({ ok: true });
}

export async function DELETE(_req: Request, { params }: { params: { res: string; id: string } }) {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  if (!resourceMeta(params.res)) return Response.json({ error: "Resource tidak dikenal" }, { status: 404 });
  await deleteResource(params.res, Number(params.id));
  await logAudit(a.sub, "delete", `${params.res}#${params.id}`);
  return Response.json({ ok: true });
}
