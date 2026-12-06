import { getPengajuan } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const data = await getPengajuan(params.id);
  if (!data) return Response.json({ error: "Tiket tidak ditemukan" }, { status: 404 });
  return Response.json({ data });
}
