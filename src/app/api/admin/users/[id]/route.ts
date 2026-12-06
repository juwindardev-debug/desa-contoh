import { getAdmin } from "@/lib/api";
import { deleteAdminUser } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  try {
    await deleteAdminUser(Number(params.id));
  } catch (e: any) {
    return Response.json({ error: e.message }, { status: 400 });
  }
  return Response.json({ ok: true });
}
