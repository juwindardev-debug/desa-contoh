import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/providers";
import { village } from "@/lib/data";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap"
});

export const metadata: Metadata = {
  metadataBase: new URL("https://contoh.desa.id"),
  title: {
    default: `${village.name} — ${village.tagline}`,
    template: `%s | ${village.name}`
  },
  description:
    "Portal resmi Desa Contoh (data contoh). Layanan warga digital, transparansi APBDes, potensi desa wisata, berita, dan pengaduan dalam satu platform premium.",
  keywords: ["desa digital", "Desa Contoh", "website desa", "layanan desa", "desa wisata"],
  openGraph: {
    title: `${village.name} — ${village.tagline}`,
    description: "Portal resmi desa digital: layanan, transparansi, wisata, dan berita.",
    type: "website",
    locale: "id_ID"
  },
  icons: {
    icon: "/favicon.svg"
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className={`${jakarta.variable} font-sans antialiased`}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} disableTransitionOnChange>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
