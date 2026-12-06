import { getPengajuan } from "@/lib/db";
import { generateSuratPdf } from "@/lib/pdf";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const data = await getPengajuan(params.id);
  if (!data) return Response.json({ error: "Tiket tidak ditemukan" }, { status: 404 });

  const bytes = await generateSuratPdf(data);
  return new Response(Buffer.from(bytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="surat-${data.id}.pdf"`,
      "Cache-Control": "no-store"
    }
  });
}
