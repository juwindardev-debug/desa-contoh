import { NextRequest } from "next/server";
import { getAdmin } from "@/lib/api";
import { getStatusDesa, updateStatusDesa } from "@/lib/db";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET() {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  return Response.json({ data: await getStatusDesa() });
}
export async function POST(req: NextRequest) {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const clean: Record<string, string> = {};
  for (const [k, v] of Object.entries(b ?? {})) clean[k] = String(v);
  await updateStatusDesa(clean);
  return Response.json({ ok: true });
}
