import { NextRequest } from "next/server";
import { getAdmin } from "@/lib/api";
import { listAllBantuan, createBantuan } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  return Response.json({ data: await listAllBantuan() });
}

export async function POST(req: NextRequest) {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const nik = String(body?.nik ?? "");
  const namaProgram = String(body?.namaProgram ?? "").trim();
  const tahun = String(body?.tahun ?? "").trim();
  const status = String(body?.status ?? "Diterima");
  const keterangan = body?.keterangan ? String(body.keterangan) : undefined;
  if (!nik || !namaProgram || !tahun) return Response.json({ error: "Lengkapi NIK, program, tahun" }, { status: 422 });
  await createBantuan(nik, namaProgram, tahun, status, keterangan);
  return Response.json({ ok: true }, { status: 201 });
}
