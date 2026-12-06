import "server-only";

// Rate limiter in-memory sederhana (per proses). Cukup untuk mencegah brute-force
// pada deployment single-instance. Untuk multi-instance/serverless skala besar,
// ganti dengan Upstash Redis / Vercel KV (adapter sama).
type Bucket = { count: number; reset: number };
const store = new Map<string, Bucket>();

export function clientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "local";
}

/**
 * Kembalikan true bila permintaan DIIZINKAN, false bila melebihi limit.
 * @param key  kunci unik (mis. `login-admin:${ip}`)
 * @param max  jumlah maksimum percobaan dalam jendela
 * @param windowMs durasi jendela (ms)
 */
export function rateLimit(key: string, max: number, windowMs: number): { allowed: boolean; retryAfter: number } {
  // Bypass untuk pengujian/CI (JANGAN diaktifkan di produksi)
  if (process.env.RATE_LIMIT_DISABLED === "1") return { allowed: true, retryAfter: 0 };
  const now = Date.now();
  const b = store.get(key);
  if (!b || now > b.reset) {
    store.set(key, { count: 1, reset: now + windowMs });
    return { allowed: true, retryAfter: 0 };
  }
  b.count += 1;
  if (b.count > max) {
    return { allowed: false, retryAfter: Math.ceil((b.reset - now) / 1000) };
  }
  return { allowed: true, retryAfter: 0 };
}

// Bersihkan entri lama secara berkala agar tidak bocor memori.
if (typeof setInterval !== "undefined") {
  setInterval(() => {
    const now = Date.now();
    for (const [k, v] of store) if (now > v.reset) store.delete(k);
  }, 60_000).unref?.();
}
