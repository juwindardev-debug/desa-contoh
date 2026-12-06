import { NextRequest, NextResponse } from "next/server";
import { registerWarga } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Body tidak valid" }, { status: 400 });
  }
  const nik = String(body?.nik ?? "").trim();
  const nama = String(body?.nama ?? "").trim();
  const alamat = String(body?.alamat ?? "").trim();
  const wa = String(body?.wa ?? "").trim();
  const email = body?.email ? String(body.email).trim() : undefined;
  const pin = String(body?.pin ?? "").trim();

  const errs: string[] = [];
  if (!/^\d{16}$/.test(nik)) errs.push("NIK harus 16 digit");
  if (nama.length < 3) errs.push("Nama minimal 3 karakter");
  if (!alamat) errs.push("Alamat wajib diisi");
  if (!/^0\d{8,13}$/.test(wa)) errs.push("Nomor WhatsApp tidak valid");
  if (!/^\d{4,6}$/.test(pin)) errs.push("PIN harus 4–6 digit");
  if (errs.length) return NextResponse.json({ error: errs.join(", ") }, { status: 422 });

  const res = await registerWarga({ nik, nama, alamat, wa, email, pin });
  if (!res.ok) return NextResponse.json({ error: res.error }, { status: 409 });
  return NextResponse.json({ ok: true, message: "Pendaftaran berhasil. Akun menunggu verifikasi admin." }, { status: 201 });
}
