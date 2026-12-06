import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";

export function PageHeader({
  eyebrow,
  title,
  description,
  breadcrumb,
  icon
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: string;
  breadcrumb: { label: string; href?: string }[];
  icon?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden border-b border-[rgb(var(--border))] bg-ink-50/60 pb-12 pt-32 dark:bg-ink-950/40 lg:pt-36">
      <div className="blob left-[-6%] top-0 h-64 w-64 bg-brand-500/15" />
      <div className="blob right-[-4%] top-10 h-64 w-64 bg-gold-500/10" />
      <div className="container-px relative">
        <nav className="flex flex-wrap items-center gap-1.5 text-xs text-[rgb(var(--muted))]">
          {breadcrumb.map((b, i) => (
            <span key={i} className="flex items-center gap-1.5">
              {b.href ? (
                <Link href={b.href} className="transition hover:text-brand-600">
                  {b.label}
                </Link>
              ) : (
                <span className="font-semibold text-[rgb(var(--fg))]">{b.label}</span>
              )}
              {i < breadcrumb.length - 1 && <ChevronRight className="h-3 w-3" />}
            </span>
          ))}
        </nav>

        <div className="mt-5 flex items-start gap-4">
          {icon && (
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-soft">
              {icon}
            </span>
          )}
          <div>
            {eyebrow && <span className="eyebrow">{eyebrow}</span>}
            <h1 className="mt-2 text-balance text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">{title}</h1>
            {description && <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[rgb(var(--muted))] sm:text-base">{description}</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
