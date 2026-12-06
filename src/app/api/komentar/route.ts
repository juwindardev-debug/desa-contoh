import { NextRequest } from "next/server";
import { createKomentar } from "@/lib/db";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(req: NextRequest) {
  const b = await req.json().catch(() => ({}));
  const nama = String(b?.nama ?? "").trim();
  const isi = String(b?.isi ?? "").trim();
  if (nama.length < 2 || isi.length < 3) return Response.json({ error: "Nama & komentar wajib diisi" }, { status: 422 });
  await createKomentar({ nama, isi, artikel: b?.artikel });
  return Response.json({ ok: true, message: "Komentar dikirim, menunggu moderasi." }, { status: 201 });
}
