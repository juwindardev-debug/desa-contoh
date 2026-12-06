import { NextRequest } from "next/server";
import { createPesanan } from "@/lib/db";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(req: NextRequest) {
  const b = await req.json().catch(() => ({}));
  const produkId = Number(b?.produk_id);
  const pemesan = String(b?.pemesan ?? "").trim();
  const wa = String(b?.wa ?? "").trim();
  const jumlah = Math.max(1, Number(b?.jumlah) || 1);
  if (!produkId || pemesan.length < 2 || !/^0\d{8,13}$/.test(wa)) return Response.json({ error: "Lengkapi produk, nama, & WhatsApp valid" }, { status: 422 });
  try {
    const kode = await createPesanan({ produk_id: produkId, pemesan, wa, jumlah });
    return Response.json({ ok: true, kode }, { status: 201 });
  } catch (e: any) {
    return Response.json({ error: e.message }, { status: 400 });
  }
}
