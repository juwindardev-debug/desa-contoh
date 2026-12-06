import { NextRequest } from "next/server";
import { updateStatus, getWargaByNik, createPesan } from "@/lib/db";
import { getAdmin } from "@/lib/api";
import { notifyStatus } from "@/lib/notify";
import { STATUS_META, type PengajuanStatus } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const admin = await getAdmin();
  if (!admin) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });

  let body: any;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Body tidak valid" }, { status: 400 });
  }
  const status = String(body?.status ?? "") as PengajuanStatus;
  const catatan = body?.catatan ? String(body.catatan) : undefined;
  if (!Object.keys(STATUS_META).includes(status)) return Response.json({ error: "Status tidak valid" }, { status: 422 });

  const updated = await updateStatus(params.id, status, catatan, admin.name);
  if (!updated) return Response.json({ error: "Pengajuan tidak ditemukan" }, { status: 404 });

  // Kirim pesan ke inbox warga (jika akun warga ada)
  try {
    const w = await getWargaByNik(updated.nik);
    if (w) {
      await createPesan(
        updated.nik,
        `Update Pengajuan ${updated.id}`,
        `Pengajuan "${updated.jenis}" Anda kini berstatus: ${STATUS_META[status].label}.${catatan ? ` Catatan petugas: ${catatan}.` : ""} Cek riwayat di Layanan Mandiri.`,
        "Admin Desa"
      );
    }
  } catch {}

  try {
    await notifyStatus(updated);
  } catch {}

  return Response.json({ data: updated });
}
