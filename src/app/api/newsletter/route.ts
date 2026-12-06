import { NextRequest } from "next/server";
import { subscribeEmail } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const b = await req.json().catch(() => ({}));
  const email = String(b?.email ?? "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return Response.json({ error: "Email tidak valid" }, { status: 422 });
  try {
    await subscribeEmail(email);
  } catch {
    return Response.json({ error: "Gagal mendaftar" }, { status: 500 });
  }
  return Response.json({ ok: true }, { status: 201 });
}
