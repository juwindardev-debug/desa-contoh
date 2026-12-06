import { NextRequest } from "next/server";
import { listPengajuan, createPengajuan, stats, addDokumen } from "@/lib/db";
import { getAdmin } from "@/lib/api";
import { notifyStatus } from "@/lib/notify";
import { storeUpload } from "@/lib/storage";
import type { NewPengajuanInput, UploadFile } from "@/lib/types";

const MAX_FILE = 1.6 * 1024 * 1024; // 1.6MB per file (batas body serverless)

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET — daftar pengajuan (khusus admin)
export async function GET() {
  const admin = await getAdmin();
  if (!admin) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  const data = await listPengajuan();
  return Response.json({ data, stats: await stats() });
}

// POST — buat pengajuan baru (publik)
export async function POST(req: NextRequest) {
  let body: any;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Body tidak valid" }, { status: 400 });
  }

  const jenis = String(body?.jenis ?? "").trim();
  const nama = String(body?.nama ?? "").trim();
  const nik = String(body?.nik ?? "").trim();
  const alamat = String(body?.alamat ?? "").trim();
  const wa = String(body?.wa ?? "").trim();
  const keperluan = String(body?.keperluan ?? "").trim();
  const dokumen: string[] = Array.isArray(body?.dokumen) ? body.dokumen.map(String) : [];

  const errors: string[] = [];
  if (!jenis) errors.push("Jenis layanan wajib dipilih");
  if (nama.length < 3) errors.push("Nama minimal 3 karakter");
  if (!/^\d{16}$/.test(nik)) errors.push("NIK harus 16 digit");
  if (!alamat) errors.push("Alamat wajib diisi");
  if (!/^0\d{8,13}$/.test(wa)) errors.push("Nomor WhatsApp tidak valid");
  if (!keperluan) errors.push("Keperluan wajib diisi");
  if (dokumen.length === 0) errors.push("Dokumen wajib diunggah");
  if (errors.length) return Response.json({ error: errors.join(", ") }, { status: 422 });

  // File dokumen (opsional, base64) — validasi ukuran
  const rawFiles: UploadFile[] = Array.isArray(body?.files) ? body.files : [];
  const files: UploadFile[] = rawFiles
    .filter((f) => f && typeof f.data === "string" && typeof f.name === "string")
    .map((f) => ({ name: String(f.name), type: String(f.type || "application/octet-stream"), data: String(f.data) }));
  for (const f of files) {
    const bytes = Math.ceil((f.data.length * 3) / 4);
    if (bytes > MAX_FILE) {
      return Response.json({ error: `Ukuran file "${f.name}" melebihi 1.5 MB` }, { status: 413 });
    }
  }

  const input: NewPengajuanInput = { jenis, nama, nik, alamat, wa, keperluan, dokumen };
  const created = await createPengajuan(input);
  if (files.length) {
    const stored = await Promise.all(files.map(async (f) => ({ name: f.name, type: f.type, data: await storeUpload(f.name, f.type, f.data) })));
    await addDokumen(created.id, stored);
  }

  // Notifikasi (non-blocking terhadap respons bila gagal)
  let notify: any = null;
  try {
    notify = await notifyStatus(created);
  } catch {
    notify = null;
  }

  return Response.json({ data: created, notify }, { status: 201 });
}
