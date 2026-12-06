import { NextRequest } from "next/server";
import { getAdmin } from "@/lib/api";
import { listPenduduk, createPenduduk } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  return Response.json({ data: await listPenduduk() });
}

export async function POST(req: NextRequest) {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const nik = String(b?.nik ?? "");
  const nama = String(b?.nama ?? "").trim();
  const jk = String(b?.jk ?? "L");
  const alamat = String(b?.alamat ?? "").trim();
  if (!/^\d{16}$/.test(nik) || nama.length < 3 || !alamat) return Response.json({ error: "NIK 16 digit, nama, alamat wajib" }, { status: 422 });
  try {
    await createPenduduk({ nik, nama, jk, alamat, usia: b?.usia ? Number(b.usia) : undefined, pekerjaan: b?.pekerjaan });
  } catch (e: any) {
    return Response.json({ error: e.message }, { status: 409 });
  }
  return Response.json({ ok: true }, { status: 201 });
}
