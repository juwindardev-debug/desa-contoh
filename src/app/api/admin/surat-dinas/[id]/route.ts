import { getAdmin } from "@/lib/api";
import { deleteSuratDinas } from "@/lib/db";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function DELETE(_r: Request, { params }: { params: { id: string } }) {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  await deleteSuratDinas(Number(params.id));
  return Response.json({ ok: true });
}
