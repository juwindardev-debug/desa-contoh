import { NextRequest } from "next/server";
import { createTamu } from "@/lib/db";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(req: NextRequest) {
  const b = await req.json().catch(() => ({}));
  const nama = String(b?.nama ?? "").trim();
  if (nama.length < 2) return Response.json({ error: "Nama wajib diisi" }, { status: 422 });
  await createTamu({ nama, instansi: b?.instansi, keperluan: b?.keperluan, wa: b?.wa });
  return Response.json({ ok: true }, { status: 201 });
}
