"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useWarga, apiWargaLogout } from "@/lib/warga";
import { village } from "@/lib/data";
import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { cn } from "@/lib/utils";
import { LayoutDashboard, FilePlus2, FolderOpen, MessageSquare, HandHeart, User, LogOut, ArrowLeft, MessageCircle } from "lucide-react";

const nav = [
  { href: "/warga", label: "Dashboard", icon: LayoutDashboard },
  { href: "/warga/surat", label: "Ajukan Surat", icon: FilePlus2 },
  { href: "/warga/dokumen", label: "Dokumen", icon: FolderOpen },
  { href: "/warga/pesan", label: "Pesan", icon: MessageSquare },
  { href: "/warga/bantuan", label: "Bantuan", icon: HandHeart },
  { href: "/warga/profil", label: "Profil", icon: User }
];

export function WargaShell({ children }: { children: React.ReactNode }) {
  const { warga, ready } = useWarga();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (ready && !warga) router.replace("/warga/login");
  }, [ready, warga, router]);

  if (!ready || !warga) {
    return (
      <div className="grid min-h-[100svh] place-items-center bg-[rgb(var(--bg))]">
        <div className="flex flex-col items-center gap-3 text-[rgb(var(--muted))]">
          <span className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500/30 border-t-brand-500" />
          <p className="text-sm">Memuat…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100svh] bg-[rgb(var(--bg))]">
      <div className="flex">
        {/* Sidebar */}
        <aside className="sticky top-0 hidden h-[100svh] w-64 shrink-0 flex-col border-r border-[rgb(var(--border))] bg-[rgb(var(--card))] p-5 lg:flex">
          <a href="/" className="flex items-center gap-2.5">
            <Logo size={40} />
            <div>
              <p className="text-sm font-extrabold leading-tight">Layanan Mandiri</p>
              <p className="text-[11px] text-[rgb(var(--muted))]">{village.name}</p>
            </div>
          </a>

          <div className="mt-5 rounded-2xl bg-brand-500/5 p-3">
            <p className="text-[11px] text-[rgb(var(--muted))]">Masuk sebagai</p>
            <p className="truncate text-sm font-bold">{warga.nama}</p>
            <p className="text-[11px] text-[rgb(var(--muted))]">NIK {warga.nik}</p>
          </div>

          <nav className="mt-5 space-y-1">
            {nav.map((m) => {
              const active = pathname === m.href;
              return (
                <a key={m.href} href={m.href} className={cn("flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition", active ? "bg-brand-600 text-white shadow-soft" : "text-[rgb(var(--muted))] hover:bg-brand-500/10 hover:text-brand-600")}>
                  <m.icon className="h-4 w-4" /> {m.label}
                </a>
              );
            })}
            <a href="/pengaduan" className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[rgb(var(--muted))] transition hover:bg-brand-500/10 hover:text-brand-600">
              <MessageCircle className="h-4 w-4" /> Pengaduan
            </a>
          </nav>

          <div className="mt-auto space-y-2">
            <a href="/" className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[rgb(var(--muted))] transition hover:bg-brand-500/10 hover:text-brand-600">
              <ArrowLeft className="h-4 w-4" /> Ke Website
            </a>
            <button onClick={async () => { await apiWargaLogout(); window.location.href = "/warga/login"; }} className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-red-500 transition hover:bg-red-500/10">
              <LogOut className="h-4 w-4" /> Keluar
            </button>
          </div>
        </aside>

        {/* Main */}
        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-[rgb(var(--border))] bg-[rgb(var(--bg))]/80 px-4 backdrop-blur-xl sm:px-6">
            <div className="flex items-center gap-3">
              <span className="lg:hidden"><Logo size={34} /></span>
              <div>
                <p className="text-sm font-bold">Halo, {warga.nama.split(" ")[0]} 👋</p>
                <p className="text-[11px] text-[rgb(var(--muted))]">{village.name} · Layanan Mandiri</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <a href="/pengaduan" className="hidden rounded-full border border-[rgb(var(--border))] px-3 py-1.5 text-xs font-semibold sm:block">Pengaduan</a>
              <ThemeToggle />
            </div>
          </header>

          {/* mobile nav */}
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-b border-[rgb(var(--border))] px-4 py-2.5 lg:hidden">
            {nav.map((m) => (
              <a key={m.href} href={m.href} className={cn("flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold", pathname === m.href ? "bg-brand-600 text-white" : "border border-[rgb(var(--border))] text-[rgb(var(--muted))]")}>
                <m.icon className="h-3.5 w-3.5" /> {m.label}
              </a>
            ))}
          </div>

          <div className="p-4 sm:p-6 lg:p-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
