import { NextRequest } from "next/server";
import { getWarga } from "@/lib/api";
import { verifyWargaPin, setWargaPin } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const s = await getWarga();
  if (!s) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const lama = String(body?.lama ?? "");
  const baru = String(body?.baru ?? "");
  if (!/^\d{4,6}$/.test(baru)) return Response.json({ error: "PIN baru 4–6 digit" }, { status: 422 });
  const check = await verifyWargaPin(s.sub, lama);
  if (!check.ok) return Response.json({ error: "PIN lama salah" }, { status: 401 });
  await setWargaPin(s.sub, baru);
  return Response.json({ ok: true });
}
