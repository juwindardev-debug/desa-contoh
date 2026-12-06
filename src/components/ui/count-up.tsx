"use client";

// Menampilkan angka final secara statis (SSR-safe).
// Animasi count-up dari 0 dihapus karena berisiko menampilkan "0" sesaat
// (masalah kredibilitas). Nilai selalu akurat sejak render pertama.
export function CountUp({
  end,
  suffix = "",
  className
}: {
  end: number;
  duration?: number;
  suffix?: string;
  className?: string;
}) {
  return (
    <span className={className}>
      {new Intl.NumberFormat("id-ID").format(end)}
      {suffix}
    </span>
  );
}
