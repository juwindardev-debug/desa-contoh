import { NextRequest } from "next/server";
import { getAdmin } from "@/lib/api";
import { listProgram, createProgram } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  return Response.json({ data: await listProgram() });
}
export async function POST(req: NextRequest) {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  if (!b?.nama) return Response.json({ error: "Nama program wajib" }, { status: 422 });
  await createProgram({ nama: b.nama, tahun: b.tahun, sumber: b.sumber, kuota: b.kuota ? Number(b.kuota) : 0, deskripsi: b.deskripsi });
  return Response.json({ ok: true }, { status: 201 });
}
