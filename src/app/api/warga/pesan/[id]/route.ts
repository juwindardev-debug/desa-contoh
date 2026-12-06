import { getWarga } from "@/lib/api";
import { markPesanRead } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(_req: Request, { params }: { params: { id: string } }) {
  const s = await getWarga();
  if (!s) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  await markPesanRead(s.sub, Number(params.id));
  return Response.json({ ok: true });
}
