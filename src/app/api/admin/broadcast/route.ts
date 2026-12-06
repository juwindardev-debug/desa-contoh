import { NextRequest } from "next/server";
import { getAdmin } from "@/lib/api";
import { listBroadcast, createBroadcast, logAudit } from "@/lib/db";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET() {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  return Response.json({ data: await listBroadcast() });
}
export async function POST(req: NextRequest) {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  if (!b?.judul || !b?.pesan) return Response.json({ error: "Judul & pesan wajib" }, { status: 422 });
  const terkirim = await createBroadcast({ judul: b.judul, pesan: b.pesan, channel: b.channel ?? "inbox", target: b.target ?? "semua" });
  await logAudit(a.sub, "broadcast", `${b.judul} → ${terkirim} warga`);
  return Response.json({ ok: true, terkirim }, { status: 201 });
}
