import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://desa-contoh-rose.vercel.app";
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/admin", "/warga", "/api/"] }
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base
  };
}
