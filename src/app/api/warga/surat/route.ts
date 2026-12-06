import { NextRequest } from "next/server";
import { getWarga } from "@/lib/api";
import { getWargaByNik, listPengajuanByNik, createPengajuan, addDokumen } from "@/lib/db";
import { notifyStatus } from "@/lib/notify";
import { storeUpload } from "@/lib/storage";
import type { UploadFile } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const MAX_FILE = 1.6 * 1024 * 1024;

export async function GET() {
  const s = await getWarga();
  if (!s) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  return Response.json({ data: await listPengajuanByNik(s.sub) });
}

export async function POST(req: NextRequest) {
  const s = await getWarga();
  if (!s) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  const warga = await getWargaByNik(s.sub);
  if (!warga) return Response.json({ error: "Akun tidak ditemukan" }, { status: 404 });

  let body: any;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Body tidak valid" }, { status: 400 });
  }
  const jenis = String(body?.jenis ?? "").trim();
  const keperluan = String(body?.keperluan ?? "").trim();
  if (!jenis || !keperluan) return Response.json({ error: "Jenis & keperluan wajib diisi" }, { status: 422 });

  const rawFiles: UploadFile[] = Array.isArray(body?.files) ? body.files : [];
  const files = rawFiles.filter((f) => f && typeof f.data === "string" && typeof f.name === "string");
  for (const f of files) {
    const bytes = Math.ceil((f.data.length * 3) / 4);
    if (bytes > MAX_FILE) return Response.json({ error: `File "${f.name}" melebihi 1.5 MB` }, { status: 413 });
  }

  const created = await createPengajuan({
    jenis,
    nama: warga.nama,
    nik: warga.nik,
    alamat: warga.alamat,
    wa: warga.wa,
    keperluan,
    dokumen: files.map((f) => f.name)
  });
  if (files.length) {
    const stored = await Promise.all(files.map(async (f) => ({ name: f.name, type: f.type, data: await storeUpload(f.name, f.type, f.data) })));
    await addDokumen(created.id, stored);
  }

  try {
    await notifyStatus(created);
  } catch {}
  return Response.json({ data: created }, { status: 201 });
}
