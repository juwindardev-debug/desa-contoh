import { NextRequest, NextResponse } from "next/server";
import { verifyAdminPassword } from "@/lib/db";
import { signSession, SESSION_COOKIE } from "@/lib/jwt";
import { rateLimit, clientIp } from "@/lib/ratelimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  // Rate limit: maks 8 percobaan / 5 menit per IP (anti brute-force)
  const rl = rateLimit(`login-admin:${clientIp(req)}`, 8, 5 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json({ error: `Terlalu banyak percobaan. Coba lagi dalam ${rl.retryAfter} detik.` }, { status: 429, headers: { "Retry-After": String(rl.retryAfter) } });
  }
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Body tidak valid" }, { status: 400 });
  }
  const username = String(body?.username ?? "").trim();
  const password = String(body?.password ?? "");
  if (!username || !password) {
    return NextResponse.json({ error: "Username dan password wajib diisi" }, { status: 400 });
  }
  const result = await verifyAdminPassword(username, password);
  if (!result.ok) {
    return NextResponse.json({ error: "Username atau password salah" }, { status: 401 });
  }
  const token = await signSession({ sub: username, name: result.name ?? "Administrator", role: "admin" });
  const res = NextResponse.json({ ok: true, user: username, name: result.name });
  // Secure hanya jika request memang HTTPS (mis. di Vercel). Di localhost http tetap jalan.
  const proto = req.headers.get("x-forwarded-proto") ?? new URL(req.url).protocol.replace(":", "");
  const isHttps = proto === "https";
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: 60 * 60 * 24 * 7
  });
  return res;
}
