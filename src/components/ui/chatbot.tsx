"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, X, Send, Bot, Sparkles } from "lucide-react";
import { village } from "@/lib/data";

type Msg = { from: "bot" | "user"; text: string };

const quickReplies = [
  "Syarat buat SKU?",
  "Jam pelayanan desa?",
  "Cara ajukan surat online?",
  "Lokasi kantor desa?"
];

function reply(input: string): string {
  const q = input.toLowerCase();
  if (q.includes("sku") || q.includes("usaha")) return "Untuk Surat Keterangan Usaha (SKU), siapkan KTP, KK, dan foto tempat usaha. Proses selesai 1 hari kerja dan gratis. Buka menu Layanan → Layanan Mandiri untuk mengajukan online.";
  if (q.includes("jam") || q.includes("buka") || q.includes("pelayanan")) return `Pelayanan kantor desa dibuka ${village.jamKerja}. Untuk layanan online bisa diakses 24 jam melalui portal ini.`;
  if (q.includes("surat") || q.includes("online") || q.includes("mandiri")) return "Pengajuan surat online: buka menu Layanan Mandiri, isi formulir, unggah KTP & KK, lalu pantau status. Surat bisa diambil di kantor atau dikirim via email.";
  if (q.includes("lokasi") || q.includes("alamat") || q.includes("kantor") || q.includes("dimana")) return `Kantor Desa beralamat di ${village.address}. Ada peta lokasi di bagian bawah website.`;
  if (q.includes("wisata") || q.includes("liburan")) return "Desa kami punya Pasar Setaman, Agrowisata Beringin, Museum Saka, Kampung Lontar, dan Sendang Wilis. Cek menu Potensi & Wisata untuk detail paket!";
  if (q.includes("bansos") || q.includes("bantuan")) return "Untuk informasi bansos & BLT Dana Desa, silakan buka menu Layanan atau cek pengumuman terbaru. Anda juga bisa menghubungi kantor desa.";
  if (q.includes("halo") || q.includes("hai") || q.includes("hi")) return "Halo! 👋 Saya asisten digital Desa Contoh. Ada yang bisa saya bantu? Tanyakan soal layanan, jam buka, wisata, atau bansos.";
  return "Terima kasih atas pertanyaannya! Untuk info lebih detail, silakan hubungi kantor desa di " + village.phone + " atau WhatsApp resmi desa. Tim kami siap membantu. 🙂";
}

export function Chatbot() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([
    { from: "bot", text: "Halo! 👋 Saya SUKA, asisten digital Desa Contoh. Ada yang bisa saya bantu?" }
  ]);
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, open]);

  const send = (text: string) => {
    if (!text.trim()) return;
    setMsgs((m) => [...m, { from: "user", text }]);
    setInput("");
    setTimeout(() => {
      setMsgs((m) => [...m, { from: "bot", text: reply(text) }]);
    }, 550);
  };

  return (
    <>
      <motion.button
        aria-label="Buka chatbot"
        onClick={() => setOpen((o) => !o)}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 1, type: "spring", stiffness: 260, damping: 18 }}
        className="fixed bottom-5 right-5 z-40 grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-glow transition hover:scale-105"
      >
        <AnimatePresence mode="wait">
          {open ? <X key="x" className="h-6 w-6" /> : <MessageCircle key="m" className="h-6 w-6" />}
        </AnimatePresence>
        {!open && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold-400 opacity-75" />
            <span className="relative inline-flex h-4 w-4 items-center justify-center rounded-full bg-gold-400 text-[8px] font-bold text-ink-900">1</span>
          </span>
        )}
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 300, damping: 26 }}
            className="fixed bottom-24 right-5 z-40 flex h-[460px] w-[calc(100vw-2.5rem)] max-w-sm flex-col overflow-hidden rounded-3xl border border-[rgb(var(--border))] bg-[rgb(var(--card))] shadow-2xl"
          >
            <div className="flex items-center gap-3 bg-gradient-to-r from-brand-700 to-brand-600 p-4 text-white">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-white/15">
                <Bot className="h-5 w-5" />
              </span>
              <div className="flex-1">
                <p className="text-sm font-bold">SUKA · Asisten Desa</p>
                <p className="flex items-center gap-1 text-[11px] text-white/70">
                  <span className="h-1.5 w-1.5 rounded-full bg-green-300" /> Online sekarang
                </p>
              </div>
              <Sparkles className="h-4 w-4 text-gold-300" />
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto bg-[rgb(var(--bg))] p-4">
              {msgs.map((m, i) => (
                <div key={i} className={`flex ${m.from === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      m.from === "user"
                        ? "rounded-br-sm bg-brand-600 text-white"
                        : "rounded-bl-sm border border-[rgb(var(--border))] bg-[rgb(var(--card))]"
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              ))}
              <div ref={endRef} />
            </div>

            <div className="border-t border-[rgb(var(--border))] bg-[rgb(var(--card))] p-3">
              <div className="mb-2 flex flex-wrap gap-1.5">
                {quickReplies.map((q) => (
                  <button
                    key={q}
                    onClick={() => send(q)}
                    className="rounded-full border border-brand-500/30 bg-brand-500/5 px-2.5 py-1 text-[11px] font-medium text-brand-700 transition hover:bg-brand-500/15 dark:text-brand-300"
                  >
                    {q}
                  </button>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  send(input);
                }}
                className="flex items-center gap-2"
              >
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Tulis pesan..."
                  className="w-full rounded-full border border-[rgb(var(--border))] bg-[rgb(var(--bg))] px-4 py-2.5 text-sm outline-none transition focus:border-brand-400"
                />
                <button className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-600 text-white transition hover:bg-brand-700">
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
