import { getProdukById } from "@/lib/db";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const p = await getProdukById(Number(params.id));
  if (!p) return Response.json({ error: "Tidak ditemukan" }, { status: 404 });
  return Response.json({ data: p });
}
