import { NextRequest } from "next/server";
import { getAdmin } from "@/lib/api";
import { setWargaPin } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const nik = String(body?.nik ?? "");
  const pin = String(body?.pin ?? "123456");
  if (!/^\d{4,6}$/.test(pin)) return Response.json({ error: "PIN 4–6 digit" }, { status: 422 });
  await setWargaPin(nik, pin);
  return Response.json({ ok: true, pin });
}
