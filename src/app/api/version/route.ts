export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Menunjukkan versi kode yang BENAR-BENAR berjalan di deployment ini.
// VERCEL_GIT_COMMIT_SHA tersedia otomatis di Vercel.
export async function GET() {
  return Response.json({
    service: "desa-contoh",
    commit: process.env.VERCEL_GIT_COMMIT_SHA || process.env.NEXT_PUBLIC_GIT_SHA || "local-dev",
    commitShort: (process.env.VERCEL_GIT_COMMIT_SHA || "").slice(0, 7) || "local",
    env: process.env.VERCEL_ENV || process.env.NODE_ENV,
    deploymentUrl: process.env.VERCEL_URL || null,
    region: process.env.VERCEL_REGION || null,
    buildTime: process.env.BUILD_TIME || null,
    time: new Date().toISOString()
  });
}
