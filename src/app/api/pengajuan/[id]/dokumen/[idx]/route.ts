import { getDokumen } from "@/lib/db";
import { readStored } from "@/lib/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: { id: string; idx: string } }) {
  const idx = Number(params.idx);
  if (Number.isNaN(idx)) return Response.json({ error: "Indeks tidak valid" }, { status: 400 });
  const doc = await getDokumen(params.id, idx);
  if (!doc) return Response.json({ error: "Dokumen tidak ditemukan" }, { status: 404 });
  const buf = await readStored(doc.data);
  return new Response(new Uint8Array(buf), {
    status: 200,
    headers: {
      "Content-Type": doc.tipe || "application/octet-stream",
      "Content-Disposition": `inline; filename="${encodeURIComponent(doc.nama)}"`,
      "Cache-Control": "no-store"
    }
  });
}
