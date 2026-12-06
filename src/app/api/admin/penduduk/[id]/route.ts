import { getAdmin } from "@/lib/api";
import { deletePenduduk } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  await deletePenduduk(Number(params.id));
  return Response.json({ ok: true });
}
