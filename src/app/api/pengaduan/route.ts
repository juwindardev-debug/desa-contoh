import { NextRequest } from "next/server";
import { createPengaduanWarga } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const b = await req.json().catch(() => ({}));
  const nama = String(b?.nama ?? "").trim();
  const wa = String(b?.wa ?? "").trim();
  const topik = String(b?.topik ?? "").trim();
  const pesan = String(b?.pesan ?? "").trim();
  if (nama.length < 2 || !/^0\d{8,13}$/.test(wa) || !topik || pesan.length < 5) {
    return Response.json({ error: "Lengkapi nama, WhatsApp valid, kategori, dan isi pengaduan." }, { status: 422 });
  }
  await createPengaduanWarga({ nama, wa, topik, pesan });
  return Response.json({ ok: true }, { status: 201 });
}
