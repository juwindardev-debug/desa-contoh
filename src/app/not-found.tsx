import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Home, Search } from "lucide-react";

export default function NotFound() {
  return (
    <main className="min-h-[100svh] bg-[rgb(var(--bg))]">
      <Navbar />
      <section className="container-px flex min-h-[70svh] flex-col items-center justify-center py-32 text-center">
        <p className="text-7xl font-black text-gradient">404</p>
        <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">Halaman tidak ditemukan</h1>
        <p className="mt-2 max-w-md text-sm text-[rgb(var(--muted))]">Halaman yang Anda cari mungkin sudah dipindah atau tidak tersedia. Silakan kembali ke beranda atau telusuri menu.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a href="/" className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"><Home className="h-4 w-4" /> Ke Beranda</a>
          <a href="/berita" className="inline-flex items-center gap-2 rounded-full border border-[rgb(var(--border))] px-5 py-2.5 text-sm font-semibold transition hover:border-brand-400 hover:text-brand-600"><Search className="h-4 w-4" /> Berita Desa</a>
        </div>
      </section>
      <Footer />
    </main>
  );
}
