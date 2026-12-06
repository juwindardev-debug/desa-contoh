import { NextRequest } from "next/server";
import { getWarga } from "@/lib/api";
import { createSurvei } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const s = await getWarga();
  if (!s) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  let body: any;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Body tidak valid" }, { status: 400 });
  }
  const bintang = Number(body?.bintang);
  const komentar = body?.komentar ? String(body.komentar).slice(0, 500) : undefined;
  if (!(bintang >= 1 && bintang <= 5)) return Response.json({ error: "Rating 1–5" }, { status: 422 });
  await createSurvei(s.sub, bintang, komentar);
  return Response.json({ ok: true }, { status: 201 });
}
