import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Hero } from "@/components/sections/hero";
import { Highlights, Marquee } from "@/components/sections/highlights";
import { Profil } from "@/components/sections/profil";
import { Pemerintahan } from "@/components/sections/pemerintahan";
import { Statistik } from "@/components/sections/statistik";
import { Transparansi } from "@/components/sections/transparansi";
import { Potensi } from "@/components/sections/potensi";
import { Berita } from "@/components/sections/berita";
import { Dashboard } from "@/components/sections/dashboard";
import { Layanan } from "@/components/sections/layanan";
import { Chatbot } from "@/components/ui/chatbot";

export default function Home() {
  return (
    <main className="relative">
      <Navbar />
      <Hero />
      <Highlights />
      <Marquee />
      <Profil />
      <Pemerintahan />
      <Statistik />
      <Transparansi />
      <Potensi />
      <Berita />
      <Dashboard />
      <Layanan />
      <Footer />
      <Chatbot />
    </main>
  );
}
