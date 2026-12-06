import { getDb } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Diagnostik koneksi TANPA membocorkan password: hanya host & status format.
function dbDiagnostics() {
  const raw = process.env.DATABASE_URL;
  if (!raw) return { present: false, host: null, scheme: null, hint: "DATABASE_URL kosong" };
  const scheme = raw.slice(0, raw.indexOf("://") >= 0 ? raw.indexOf("://") : 0);
  let host: string | null = null;
  try {
    // Ganti kredensial agar aman diurai, ambil hostname saja
    const u = new URL(raw.replace(/^postgres(ql)?:\/\//, "http://"));
    host = u.hostname;
  } catch {
    host = "(tidak dapat diurai)";
  }
  const looksNeon = typeof host === "string" && /\.neon\.tech$/i.test(host);
  const looksPooled = typeof host === "string" && /-pooler\./i.test(host);
  return {
    present: true,
    scheme,
    host,
    looksNeon,
    looksPooled,
    hint: !looksNeon ? "Host bukan *.neon.tech — periksa apakah yang ter-paste string 'Connection string' Neon (bukan psql/berisi kutip/spasi)" : null
  };
}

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
    dbDiag: dbDiagnostics(),
    latencyMs: Date.now() - started
  };
  return Response.json(body, { status: dbOk ? 200 : 503 });
}
