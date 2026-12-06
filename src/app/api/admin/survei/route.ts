import { getAdmin } from "@/lib/api";
import { listSurvei, surveiStats } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  return Response.json({ data: await listSurvei(), stats: await surveiStats() });
}
