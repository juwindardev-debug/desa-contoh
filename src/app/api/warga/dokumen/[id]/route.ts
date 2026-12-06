import { getWarga } from "@/lib/api";
import { getDokumenWarga, deleteDokumenWarga } from "@/lib/db";
import { readStored } from "@/lib/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const s = await getWarga();
  if (!s) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  const id = Number(params.id);
  const doc = await getDokumenWarga(s.sub, id);
  if (!doc) return Response.json({ error: "Tidak ditemukan" }, { status: 404 });
  const buf = await readStored(doc.data);
  return new Response(new Uint8Array(buf), {
    headers: { "Content-Type": doc.tipe || "application/octet-stream", "Content-Disposition": `inline; filename="${encodeURIComponent(doc.nama)}"`, "Cache-Control": "no-store" }
  });
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const s = await getWarga();
  if (!s) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  await deleteDokumenWarga(s.sub, Number(params.id));
  return Response.json({ ok: true });
}
