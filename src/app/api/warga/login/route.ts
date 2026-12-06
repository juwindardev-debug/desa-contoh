import { NextRequest, NextResponse } from "next/server";
import { verifyWargaPin } from "@/lib/db";
import { signSession, WARGA_COOKIE } from "@/lib/jwt";
import { rateLimit, clientIp } from "@/lib/ratelimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  // Rate limit: maks 10 percobaan / 5 menit per IP (anti brute-force PIN)
  const rl = rateLimit(`login-warga:${clientIp(req)}`, 10, 5 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json({ error: `Terlalu banyak percobaan. Coba lagi dalam ${rl.retryAfter} detik.` }, { status: 429, headers: { "Retry-After": String(rl.retryAfter) } });
  }
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Body tidak valid" }, { status: 400 });
  }
  const nik = String(body?.nik ?? "").trim();
  const pin = String(body?.pin ?? "").trim();
  if (!/^\d{16}$/.test(nik) || !/^\d{4,6}$/.test(pin)) {
    return NextResponse.json({ error: "NIK 16 digit & PIN 4–6 digit." }, { status: 422 });
  }
  const result = await verifyWargaPin(nik, pin);
  if (!result.ok) {
    return NextResponse.json({ error: result.error || "Gagal masuk", needVerify: result.verified === false }, { status: 401 });
  }
  const token = await signSession({ sub: nik, name: result.nama ?? "Warga", role: "warga" });
  const res = NextResponse.json({ ok: true, nama: result.nama });
  const proto = req.headers.get("x-forwarded-proto") ?? new URL(req.url).protocol.replace(":", "");
  res.cookies.set(WARGA_COOKIE, token, { httpOnly: true, sameSite: "lax", secure: proto === "https", path: "/", maxAge: 60 * 60 * 24 * 7 });
  return res;
}
