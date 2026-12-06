import { NextRequest } from "next/server";
import { getAdmin } from "@/lib/api";
import { listAllPesan, createPesan } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  return Response.json({ data: await listAllPesan() });
}

export async function POST(req: NextRequest) {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const nik = String(body?.nik ?? "");
  const judul = String(body?.judul ?? "").trim();
  const isi = String(body?.isi ?? "").trim();
  if (!nik || !judul || !isi) return Response.json({ error: "Lengkapi NIK, judul, isi" }, { status: 422 });
  await createPesan(nik, judul, isi, "Admin Desa");
  return Response.json({ ok: true }, { status: 201 });
}
