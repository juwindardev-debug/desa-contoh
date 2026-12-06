import { getWarga } from "@/lib/api";
import { listPesan } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const s = await getWarga();
  if (!s) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  return Response.json({ data: await listPesan(s.sub) });
}
