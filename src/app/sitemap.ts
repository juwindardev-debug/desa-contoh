import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://desa-contoh-rose.vercel.app";
  const routes = [
    "",
    "/profil",
    "/profil/sejarah",
    "/profil/visi-misi",
    "/profil/potensi",
    "/profil/wilayah",
    "/statistik",
    "/pemerintahan/aparatur",
    "/pemerintahan/lembaga",
    "/pemerintahan/bpd",
    "/pemerintahan/tata-kelola",
    "/berita",
    "/pengumuman",
    "/agenda",
    "/galeri",
    "/informasi/produk-hukum",
    "/informasi/ppid",
    "/transparansi",
    "/pembangunan",
    "/keuangan/laporan",
    "/potensi/wisata",
    "/potensi/umkm",
    "/potensi/bumdes",
    "/potensi/investasi",
    "/layanan",
    "/pengaduan",
    "/kontak",
    "/lapak",
    "/kebijakan-privasi",
    "/syarat-ketentuan",
    "/dashboard"
  ];
  const now = new Date();
  return routes.map((r) => ({ url: `${base}${r}`, lastModified: now, changeFrequency: r === "" ? "daily" : "weekly", priority: r === "" ? 1 : 0.7 }));
}
