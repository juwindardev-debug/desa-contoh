import { MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

// Placeholder peta — tidak memuat lokasi nyata (data contoh)
export function MapEmbed({ className }: { className?: string }) {
  return (
    <div className={cn("relative grid place-items-center overflow-hidden bg-[rgb(var(--bg))]", className)}>
      <div className="absolute inset-0 bg-grid opacity-40" />
      <div className="relative flex flex-col items-center gap-2 p-6 text-center">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-brand-500/10 text-brand-600 dark:text-brand-300">
          <MapPin className="h-6 w-6" />
        </span>
        <p className="text-sm font-semibold">Peta Lokasi (Contoh)</p>
        <p className="max-w-xs text-xs text-[rgb(var(--muted))]">Peta tidak ditampilkan pada data contoh ini.</p>
      </div>
    </div>
  );
}
