import type { ReactNode } from "react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { PageHeader } from "@/components/ui/page-header";
import { flattenNav, village } from "@/lib/data";
import { Phone, Mail, Clock, MapPin, ChevronRight, MessageCircle } from "lucide-react";

export function DetailPage({
  eyebrow,
  title,
  description,
  icon,
  breadcrumb,
  children,
  aside
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: string;
  icon?: ReactNode;
  breadcrumb: { label: string; href?: string }[];
  children: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <main className="relative">
      <Navbar />
      <PageHeader eyebrow={eyebrow} title={title} description={description} icon={icon} breadcrumb={breadcrumb} />

      <section className="py-12 lg:py-16">
        <div className="container-px grid gap-10 lg:grid-cols-[1fr_320px]">
          <div className="min-w-0">{children}</div>

          <aside className="space-y-5">
            {aside}

            {/* Kontak */}
            <div className="card-surface p-5">
              <h4 className="flex items-center gap-2 text-sm font-bold">
                <Phone className="h-4 w-4 text-brand-500" /> Hubungi Kami
              </h4>
              <ul className="mt-3 space-y-2.5 text-xs">
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
                  <span className="text-[rgb(var(--muted))]">{village.address}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-brand-500" />
                  <a href={`tel:${village.phone}`} className="text-[rgb(var(--muted))] hover:text-brand-600">{village.phone}</a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-brand-500" />
                  <a href={`mailto:${village.email}`} className="text-[rgb(var(--muted))] hover:text-brand-600">{village.email}</a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Clock className="h-4 w-4 shrink-0 text-brand-500" />
                  <span className="text-[rgb(var(--muted))]">{village.jamKerja}</span>
                </li>
              </ul>
              <p className="mt-2 text-[10px] italic text-[rgb(var(--muted))]">Kontak contoh (data simulasi).</p>
              <a
                href="/pengaduan"
                className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-brand-600 py-2.5 text-xs font-semibold text-white transition hover:bg-brand-700"
              >
                <MessageCircle className="h-4 w-4" /> Kirim Pengaduan
              </a>
            </div>

            {/* Menu cepat */}
            <div className="card-surface p-5">
              <h4 className="text-sm font-bold">Menu Cepat</h4>
              <ul className="mt-3 space-y-1">
                {flattenNav()
                  .filter((l) => l.href.startsWith("/") && l.href !== "/")
                  .slice(0, 12)
                  .map((l) => (
                    <li key={l.label + l.href}>
                      <a href={l.href} className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs text-[rgb(var(--muted))] transition hover:bg-brand-500/10 hover:text-brand-600">
                        {l.label}
                        <ChevronRight className="h-3 w-3" />
                      </a>
                    </li>
                  ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>

      <Footer />
    </main>
  );
}
