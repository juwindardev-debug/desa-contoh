import { NextResponse } from "next/server";
import { WARGA_COOKIE } from "@/lib/jwt";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(WARGA_COOKIE, "", { path: "/", maxAge: 0 });
  return res;
}
