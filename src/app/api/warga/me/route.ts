import { getWarga } from "@/lib/api";
import { getWargaByNik } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const s = await getWarga();
  if (!s) return Response.json({ authenticated: false }, { status: 401 });
  const w = await getWargaByNik(s.sub);
  if (!w) return Response.json({ authenticated: false }, { status: 401 });
  return Response.json({ authenticated: true, warga: w });
}
