import { getKontenById } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const row = await getKontenById(Number(params.id));
  if (!row || !row.aktif) return Response.json({ error: "Tidak ditemukan" }, { status: 404 });
  return Response.json({ data: row });
}
