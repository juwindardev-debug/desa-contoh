import { listDokumen } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const docs = await listDokumen(params.id);
  return Response.json({ data: docs });
}
