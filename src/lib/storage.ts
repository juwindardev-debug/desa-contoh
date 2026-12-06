import "server-only";

// ============================================================
//  Object storage adapter
//  - Produksi: Vercel Blob (set BLOB_READ_WRITE_TOKEN)
//  - Dev/fallback: simpan base64 di DB (perilaku lama)
//  Fungsi mengembalikan "reference" yang disimpan di kolom `data`.
//  Reference berupa URL (http...) bila Blob aktif, atau base64 bila tidak.
// ============================================================

export function blobEnabled(): boolean {
  return !!process.env.BLOB_READ_WRITE_TOKEN;
}

export async function storeUpload(name: string, type: string, base64: string): Promise<string> {
  if (!blobEnabled()) return base64; // fallback: simpan base64 apa adanya
  try {
    const { put } = await import("@vercel/blob");
    const buf = Buffer.from(base64, "base64");
    const safe = (name || "file").replace(/[^a-zA-Z0-9._-]/g, "_");
    const blob = await put(`uploads/${Date.now()}-${safe}`, buf, {
      access: "public",
      contentType: type || "application/octet-stream",
      token: process.env.BLOB_READ_WRITE_TOKEN
    });
    return blob.url;
  } catch {
    // Jika upload gagal, jangan kehilangan data — simpan base64.
    return base64;
  }
}

export function isUrlRef(data: string): boolean {
  return typeof data === "string" && /^https?:\/\//i.test(data);
}

export async function readStored(data: string): Promise<Buffer> {
  if (isUrlRef(data)) {
    const res = await fetch(data, { cache: "no-store" });
    if (!res.ok) throw new Error("Gagal mengambil berkas dari storage");
    return Buffer.from(await res.arrayBuffer());
  }
  return Buffer.from(data, "base64");
}
