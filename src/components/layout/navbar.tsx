"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { navTree, village, type NavItem } from "@/lib/data";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Logo } from "@/components/ui/logo";
import { cn } from "@/lib/utils";
import { Menu, X, Phone, ChevronRight, ChevronDown } from "lucide-react";
import { motion, AnimatePresence, useScroll, useSpring } from "framer-motion";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const pathname = usePathname();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 });

  const onDark = !scrolled;
  const isHome = pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Halaman selain beranda tidak punya hero gelap -> navbar selalu solid (teks gelap).
  const solid = scrolled || !isHome;

  useEffect(() => {
    setOpenMenu(null);
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50">
        <div className="hidden bg-ink-950 text-white/80 lg:block">
          <div className="container-px flex h-9 items-center justify-between text-xs">
            <span className="flex items-center gap-2">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-brand-400" />
              {village.kecamatan}, {village.kabupaten} — {village.provinsi}
            </span>
            <div className="flex items-center gap-5">
              <a href={`tel:${village.phone}`} className="flex items-center gap-1.5 transition hover:text-white">
                <Phone className="h-3.5 w-3.5" /> {village.phone}
                <span className="rounded bg-gold-400/20 px-1.5 py-0.5 text-[10px] font-semibold text-gold-200">contoh</span>
              </a>
              <span className="text-white/30">|</span>
              <span>{village.jamKerja}</span>
            </div>
          </div>
        </div>

        <div className={cn("transition-all duration-300", solid ? "glass shadow-soft" : "bg-transparent")}>
          <nav className="container-px flex h-16 items-center justify-between gap-3 lg:h-[72px]">
            <a href="/" className="group flex shrink-0 items-center gap-2.5">
              <Logo size={44} priority className="transition-transform duration-300 group-hover:scale-105" />
              <span className="leading-tight">
                <span className={cn("block whitespace-nowrap text-base font-extrabold tracking-tight", onDark && !solid && "text-white")}>{village.name}</span>
                <span className={cn("block whitespace-nowrap text-[11px] font-medium", onDark && !solid ? "text-white/70" : "text-[rgb(var(--muted))]")}>{village.tagline}</span>
              </span>
            </a>

            {/* Desktop nav */}
            <ul className="hidden items-center gap-0.5 xl:flex">
              {navTree.map((item) => (
                <li
                  key={item.label}
                  className="relative"
                  onMouseEnter={() => item.children && setOpenMenu(item.label)}
                  onMouseLeave={() => item.children && setOpenMenu(null)}
                >
                  {item.children ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setOpenMenu(openMenu === item.label ? null : item.label)}
                        className={cn(
                          "flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-2 text-[13px] font-medium transition 2xl:px-3 2xl:text-sm",
                          onDark && !solid
                            ? "text-white/85 hover:bg-white/10 hover:text-white"
                            : "text-[rgb(var(--fg))]/80 hover:bg-brand-500/10 hover:text-brand-600 dark:hover:text-brand-300"
                        )}
                      >
                        {item.label}
                        <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", openMenu === item.label && "rotate-180")} />
                      </button>
                      <AnimatePresence>
                        {openMenu === item.label && (
                          <motion.div
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 8 }}
                            transition={{ duration: 0.16 }}
                            className="absolute left-0 top-full z-50 pt-2"
                          >
                            <DesktopMenu items={item.children} onNavigate={() => setOpenMenu(null)} />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </>
                  ) : (
                    <a
                      href={item.href}
                      className={cn(
                        "whitespace-nowrap rounded-full px-2.5 py-2 text-[13px] font-medium transition 2xl:px-3 2xl:text-sm",
                        onDark && !solid
                          ? "text-white/85 hover:bg-white/10 hover:text-white"
                          : "text-[rgb(var(--fg))]/80 hover:bg-brand-500/10 hover:text-brand-600 dark:hover:text-brand-300"
                      )}
                    >
                      {item.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>

            <div className="flex shrink-0 items-center gap-2">
              <ThemeToggle />
              <a
                href="/admin"
                className={cn(
                  "hidden items-center whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold transition lg:flex",
                  onDark && !solid ? "border-white/30 text-white hover:bg-white/10" : "border-[rgb(var(--border))] hover:border-brand-400 hover:text-brand-600"
                )}
              >
                Admin
              </a>
              <a
                href="/layanan"
                className="hidden items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-r from-brand-600 to-brand-500 px-4 py-2 text-sm font-semibold text-white shadow-soft transition hover:shadow-glow sm:flex"
              >
                Layanan Mandiri
                <ChevronRight className="h-4 w-4" />
              </a>
              <button
                type="button"
                aria-label="Buka menu"
                onClick={() => setOpen(true)}
                className={cn("grid h-10 w-10 place-items-center rounded-full border transition xl:hidden", onDark && !solid ? "border-white/30 text-white" : "border-[rgb(var(--border))] bg-[rgb(var(--card))]")}
              >
                <Menu className="h-5 w-5" />
              </button>
            </div>
          </nav>
        </div>

        <motion.div className="h-0.5 origin-left bg-gradient-to-r from-brand-500 via-brand-400 to-gold-400" style={{ scaleX: progress }} />
      </header>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-[60] xl:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-ink-950/50 backdrop-blur-sm" onClick={() => setOpen(false)} />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 34 }}
              className="absolute right-0 top-0 flex h-full w-[88%] max-w-sm flex-col bg-[rgb(var(--bg))] p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2.5">
                  <Logo size={38} />
                  <span className="text-lg font-extrabold">{village.name}</span>
                </span>
                <button aria-label="Tutup menu" onClick={() => setOpen(false)} className="grid h-10 w-10 place-items-center rounded-full border border-[rgb(var(--border))]">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-6 flex-1 overflow-y-auto no-scrollbar">
                <ul className="flex flex-col gap-0.5">
                  {navTree.map((item) => (
                    <MobileNode key={item.label} item={item} onNavigate={() => setOpen(false)} depth={0} />
                  ))}
                </ul>
              </div>

              <div className="pt-4">
                <a href="/layanan" onClick={() => setOpen(false)} className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-brand-600 to-brand-500 px-5 py-4 text-sm font-semibold text-white shadow-soft">
                  Layanan Mandiri
                </a>
                <a href="/admin" onClick={() => setOpen(false)} className="mt-2 flex items-center justify-center gap-2 rounded-2xl border border-[rgb(var(--border))] px-5 py-3.5 text-sm font-semibold">
                  Dashboard Admin
                </a>
                <p className="mt-4 text-center text-xs text-[rgb(var(--muted))]">{village.phone} · {village.jamKerja}</p>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/* ---------- Desktop dropdown (rekursif, mendukung 3 level) ---------- */
function DesktopMenu({ items, onNavigate }: { items: NavItem[]; onNavigate: () => void }) {
  return (
    <ul className="min-w-[240px] rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--card))] p-1.5 shadow-soft">
      {items.map((it) => (
        <li key={it.label} className="group/sub relative">
          {it.children ? (
            <>
              <button className="flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[rgb(var(--fg))]/85 transition hover:bg-brand-500/10 hover:text-brand-600 dark:hover:text-brand-300">
                {it.label}
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
              <div className="invisible absolute left-full top-0 z-50 pl-1.5 opacity-0 transition-all duration-150 group-hover/sub:visible group-hover/sub:opacity-100">
                <DesktopMenu items={it.children} onNavigate={onNavigate} />
              </div>
            </>
          ) : (
            <a
              href={it.href}
              onClick={onNavigate}
              className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-[rgb(var(--fg))]/85 transition hover:bg-brand-500/10 hover:text-brand-600 dark:hover:text-brand-300"
            >
              {it.label}
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}

/* ---------- Mobile menu node (rekursif) ---------- */
function MobileNode({ item, onNavigate, depth }: { item: NavItem; onNavigate: () => void; depth: number }) {
  const [openSub, setOpenSub] = useState(false);
  const pad = depth === 0 ? "px-4 py-3.5 text-base" : "px-4 py-2.5 text-sm";

  if (item.children) {
    return (
      <li>
        <button
          onClick={() => setOpenSub((v) => !v)}
          className={cn("flex w-full items-center justify-between rounded-2xl font-medium transition hover:bg-brand-500/10", pad)}
        >
          {item.label}
          <ChevronDown className={cn("h-4 w-4 text-[rgb(var(--muted))] transition", openSub && "rotate-180")} />
        </button>
        <AnimatePresence initial={false}>
          {openSub && (
            <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-l border-[rgb(var(--border))] pl-2 ml-3">
              {item.children.map((c) => (
                <MobileNode key={c.label} item={c} onNavigate={onNavigate} depth={depth + 1} />
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
      </li>
    );
  }
  return (
    <li>
      <a href={item.href} onClick={onNavigate} className={cn("flex items-center justify-between rounded-2xl font-medium text-[rgb(var(--muted))] transition hover:bg-brand-500/10 hover:text-brand-600", pad)}>
        {item.label}
        <ChevronRight className="h-3.5 w-3.5" />
      </a>
    </li>
  );
}
