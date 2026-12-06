"use client";

import { useEffect } from "react";
import { AlertTriangle, RotateCcw, Home } from "lucide-react";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // eslint-disable-next-line no-console
    console.error(error);
  }, [error]);

  return (
    <main className="grid min-h-[100svh] place-items-center bg-[rgb(var(--bg))] px-5">
      <div className="max-w-md text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-red-500/10 text-red-500"><AlertTriangle className="h-8 w-8" /></span>
        <h1 className="mt-5 text-2xl font-extrabold">Terjadi kesalahan</h1>
        <p className="mt-2 text-sm text-[rgb(var(--muted))]">Maaf, ada gangguan saat memuat halaman. Silakan coba lagi.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button onClick={reset} className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"><RotateCcw className="h-4 w-4" /> Coba Lagi</button>
          <a href="/" className="inline-flex items-center gap-2 rounded-full border border-[rgb(var(--border))] px-5 py-2.5 text-sm font-semibold transition hover:border-brand-400 hover:text-brand-600"><Home className="h-4 w-4" /> Beranda</a>
        </div>
      </div>
    </main>
  );
}
