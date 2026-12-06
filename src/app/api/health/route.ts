import { getDb } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const started = Date.now();
  let dbOk = false;
  let dbError: string | null = null;
  try {
    const db = await getDb();
    await db.query("SELECT 1");
    dbOk = true;
  } catch (e: any) {
    dbError = e?.message ?? "unknown";
  }
  const body = {
    status: dbOk ? "ok" : "degraded",
    service: "desa-contoh",
    time: new Date().toISOString(),
    uptimeSec: Math.round(process.uptime()),
    db: dbOk ? "up" : "down",
    dbError,
    latencyMs: Date.now() - started
  };
  return Response.json(body, { status: dbOk ? 200 : 503 });
}
