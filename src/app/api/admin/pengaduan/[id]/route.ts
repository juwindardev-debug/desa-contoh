import { NextRequest } from "next/server";
import { getAdmin } from "@/lib/api";
import { updatePengaduan } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const a = await getAdmin();
  if (!a) return Response.json({ error: "Tidak terautentikasi" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  await updatePengaduan(Number(params.id), String(b?.status ?? "diproses"), b?.tanggapan ? String(b.tanggapan) : undefined);
  return Response.json({ ok: true });
}
