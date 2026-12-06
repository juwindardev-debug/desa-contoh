import { NextRequest } from "next/server";
import { getAdmin } from "@/lib/api";
import { exportBackup, importBackup } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  const data = await exportBackup();
  return new Response(JSON.stringify(data, null, 2), {
    headers: { "Content-Type": "application/json", "Content-Disposition": `attachment; filename="backup-desa-${new Date().toISOString().slice(0, 10)}.json"` }
  });
}

export async function POST(req: NextRequest) {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  const body = await req.json().catch(() => null);
  if (!body?.data) return Response.json({ error: "Format backup tidak valid" }, { status: 422 });
  await importBackup(body.data);
  return Response.json({ ok: true });
}
