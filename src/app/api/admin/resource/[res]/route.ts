import { NextRequest } from "next/server";
import { getAdmin } from "@/lib/api";
import { listResource, createResource, resourceMeta, logAudit } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_req: NextRequest, { params }: { params: { res: string } }) {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  if (!resourceMeta(params.res)) return Response.json({ error: "Resource tidak dikenal" }, { status: 404 });
  return Response.json({ data: await listResource(params.res) });
}

export async function POST(req: NextRequest, { params }: { params: { res: string } }) {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  if (!resourceMeta(params.res)) return Response.json({ error: "Resource tidak dikenal" }, { status: 404 });
  const b = await req.json().catch(() => ({}));
  try {
    await createResource(params.res, b);
    await logAudit(a.sub, "create", `${params.res}: ${b.nama || b.judul || b.no_persil || b.nama_anak || b.no_kk || "-"}`);
  } catch (e: any) {
    return Response.json({ error: e.message }, { status: 400 });
  }
  return Response.json({ ok: true }, { status: 201 });
}
