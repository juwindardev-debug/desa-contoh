import { getWarga } from "@/lib/api";
import { getWargaByNik, listPengajuanByNik, unreadPesan, listDokumenWarga, listBantuan } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const s = await getWarga();
  if (!s) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  const warga = await getWargaByNik(s.sub);
  if (!warga) return Response.json({ error: "Akun tidak ditemukan" }, { status: 404 });

  const pengajuan = await listPengajuanByNik(s.sub);
  const counts = {
    total: pengajuan.length,
    belum_lengkap: pengajuan.filter((p) => p.status === "belum_lengkap").length,
    diperiksa: pengajuan.filter((p) => p.status === "diperiksa").length,
    menunggu_ttd: pengajuan.filter((p) => p.status === "menunggu_ttd").length,
    siap_diambil: pengajuan.filter((p) => p.status === "siap_diambil").length,
    sudah_diambil: pengajuan.filter((p) => p.status === "sudah_diambil").length,
    dibatalkan: pengajuan.filter((p) => p.status === "dibatalkan").length
  };
  return Response.json({
    warga,
    counts,
    unread: await unreadPesan(s.sub),
    dokumen: (await listDokumenWarga(s.sub)).length,
    bantuan: (await listBantuan(s.sub)).length,
    terbaru: pengajuan.slice(0, 5)
  });
}
