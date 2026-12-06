import { NextRequest } from "next/server";
import { getWarga } from "@/lib/api";
import { listDokumenWarga, addDokumenWarga } from "@/lib/db";
import { storeUpload } from "@/lib/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const MAX_FILE = 1.6 * 1024 * 1024;

export async function GET() {
  const s = await getWarga();
  if (!s) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  return Response.json({ data: await listDokumenWarga(s.sub) });
}

export async function POST(req: NextRequest) {
  const s = await getWarga();
  if (!s) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  let body: any;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Body tidak valid" }, { status: 400 });
  }
  const name = String(body?.name ?? "");
  const type = String(body?.type ?? "application/octet-stream");
  const data = String(body?.data ?? "");
  if (!name || !data) return Response.json({ error: "Berkas tidak valid" }, { status: 422 });
  const bytes = Math.ceil((data.length * 3) / 4);
  if (bytes > MAX_FILE) return Response.json({ error: "Ukuran maksimal 1.5 MB" }, { status: 413 });
  const ref = await storeUpload(name, type, data);
  await addDokumenWarga(s.sub, { name, type, data: ref });
  return Response.json({ ok: true }, { status: 201 });
}
