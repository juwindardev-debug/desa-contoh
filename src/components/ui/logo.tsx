import Image from "next/image";

// Logo desa (contoh)
export function Logo({
  size = 44,
  className = "",
  priority = false
}: {
  size?: number;
  className?: string;
  priority?: boolean;
}) {
  return (
    <span
      className={`relative grid shrink-0 place-items-center overflow-hidden rounded-2xl bg-white p-1 shadow-soft ring-1 ring-black/5 dark:ring-white/10 ${className}`}
      style={{ width: size, height: size }}
    >
      <Image
        src="/lambang-contoh.svg"
        alt="Lambang Desa Contoh"
        width={size}
        height={size}
        className="h-full w-full object-contain"
        unoptimized
        priority={priority}
      />
    </span>
  );
}
