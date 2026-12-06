import { NextRequest } from "next/server";
import { getAdmin } from "@/lib/api";
import { listAdminUsers, createAdminUser } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  return Response.json({ data: await listAdminUsers() });
}
export async function POST(req: NextRequest) {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const username = String(b?.username ?? "").trim();
  const password = String(b?.password ?? "");
  const name = String(b?.name ?? "").trim();
  const role = String(b?.role ?? "operator");
  if (username.length < 3 || password.length < 6 || name.length < 3) return Response.json({ error: "Username ≥3, password ≥6, nama ≥3" }, { status: 422 });
  try {
    await createAdminUser(username, password, name, role);
  } catch (e: any) {
    return Response.json({ error: e.message }, { status: 409 });
  }
  return Response.json({ ok: true }, { status: 201 });
}
