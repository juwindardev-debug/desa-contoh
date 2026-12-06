"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, Inbox, Users, MessageSquare, HandHeart, Star, LogOut, ArrowLeft, Search, CheckCircle2, XCircle,
  Clock, FileText, X, ChevronRight, Layers, Download, Loader2, ShieldCheck, KeyRound, Send, Plus, Play, Flag, Mail,
  Newspaper, Megaphone, CalendarDays, Images, MessageSquareWarning, Building2, UserSquare2,
  Package, Boxes, Gift, DatabaseBackup, BookUser, Users2, Activity, MessageCircle,
  Wallet, History, Home, MapPinned, Vote, Cpu, Archive, ClipboardList,
  ShoppingCart, Radio, BarChart3, Network, Tags, ListChecks
} from "lucide-react";
import { PendudukView, KontenView, PengaduanView, IdentitasView, AsetView, ProdukView, ProgramView, UsersView, BackupView, TamuView, SuratDinasView, KelompokView, StatusDesaView, KomentarView, ApbdesView, AuditView, ResourceView, PesananView, BroadcastView, PengunjungView } from "@/components/admin/views";
import { usePengajuan, useStats, apiUpdateStatus } from "@/lib/store";
import { STATUS_META, STATUS_FLOW, type Pengajuan, type PengajuanStatus, type AdminSession, type Warga } from "@/lib/types";
import { StatusBadge } from "@/components/ui/status-badge";
import { Logo } from "@/components/ui/logo";
import { apiLogout } from "@/lib/auth";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { cn } from "@/lib/utils";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid, Cell } from "recharts";

type View =
  | "ringkasan" | "pengajuan" | "warga" | "pesan" | "bantuan" | "survei"
  | "berita" | "pengumuman" | "agenda" | "galeri" | "penduduk" | "pengaduan" | "identitas"
  | "aset" | "produk" | "program" | "users" | "backup"
  | "tamu" | "suratdinas" | "kelompok" | "statusdesa" | "komentar"
  | "apbdes" | "audit" | "keluarga" | "peristiwa" | "pertanahan" | "stunting" | "dtks" | "pemilihan" | "kehadiran" | "gawai" | "arsip" | "analisis"
  | "pesanan" | "broadcast" | "pengunjung" | "wilayah" | "jabatan" | "pengurus" | "dpt" | "suplemen" | "klasifikasi";

const STATUS_COLORS: Record<PengajuanStatus, string> = {
  belum_lengkap: "#62718d",
  diperiksa: "#3b82f6",
  menunggu_ttd: "#a855f7",
  siap_diambil: "#d4a24a",
  sudah_diambil: "#1bb57c",
  dibatalkan: "#ef4444"
};

const NEXT_ACTION: Partial<Record<PengajuanStatus, { to: PengajuanStatus; label: string; icon: typeof Play }>> = {
  belum_lengkap: { to: "diperiksa", label: "Proses (Diperiksa)", icon: Play },
  diperiksa: { to: "menunggu_ttd", label: "Menunggu TTD", icon: Clock },
  menunggu_ttd: { to: "siap_diambil", label: "Siap Diambil", icon: CheckCircle2 },
  siap_diambil: { to: "sudah_diambil", label: "Tandai Sudah Diambil", icon: Flag }
};

async function api(url: string, opts?: RequestInit) {
  const res = await fetch(url, { cache: "no-store", ...opts });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(j.error || "Gagal");
  return j;
}

export function AdminDashboard({ session, onLogout }: { session: AdminSession; onLogout: () => void }) {
  const { data, ready, refresh } = usePengajuan();
  const stats = useStats(data);
  const [view, setView] = useState<View>("ringkasan");
  const [active, setActive] = useState<Pengajuan | null>(null);

  const navGroups: { group: string; items: { id: View; label: string; icon: typeof LayoutDashboard }[] }[] = [
    { group: "Utama", items: [{ id: "ringkasan", label: "Ringkasan", icon: LayoutDashboard }] },
    {
      group: "Layanan",
      items: [
        { id: "pengajuan", label: "Pengajuan Surat", icon: Inbox },
        { id: "suratdinas", label: "Surat Masuk/Keluar", icon: Mail },
        { id: "warga", label: "Akun Warga", icon: Users },
        { id: "pesan", label: "Pesan", icon: MessageSquare },
        { id: "bantuan", label: "Bantuan", icon: HandHeart },
        { id: "survei", label: "Survei Kepuasan", icon: Star },
        { id: "pengaduan", label: "Pengaduan Warga", icon: MessageSquareWarning },
        { id: "tamu", label: "Buku Tamu", icon: BookUser },
        { id: "broadcast", label: "Broadcast SMS/WA", icon: Radio }
      ]
    },
    {
      group: "Konten Web",
      items: [
        { id: "berita", label: "Berita", icon: Newspaper },
        { id: "pengumuman", label: "Pengumuman", icon: Megaphone },
        { id: "agenda", label: "Agenda", icon: CalendarDays },
        { id: "galeri", label: "Galeri", icon: Images },
        { id: "komentar", label: "Moderasi Komentar", icon: MessageCircle },
        { id: "arsip", label: "Arsip Dokumen", icon: Archive },
        { id: "analisis", label: "Analisis/Survei", icon: ClipboardList },
        { id: "pengunjung", label: "Statistik Pengunjung", icon: BarChart3 }
      ]
    },
    {
      group: "Data & Aset",
      items: [
        { id: "penduduk", label: "Data Penduduk", icon: UserSquare2 },
        { id: "keluarga", label: "Kartu Keluarga", icon: Home },
        { id: "peristiwa", label: "Peristiwa Kependudukan", icon: Activity },
        { id: "dpt", label: "DPT (Pemilih)", icon: ListChecks },
        { id: "kelompok", label: "Kelompok Masyarakat", icon: Users2 },
        { id: "suplemen", label: "Data Suplemen", icon: Layers },
        { id: "klasifikasi", label: "Klasifikasi Data", icon: Tags },
        { id: "aset", label: "Inventaris Aset", icon: Package },
        { id: "pertanahan", label: "Pertanahan", icon: MapPinned },
        { id: "wilayah", label: "Wilayah (Dusun/RT/RW)", icon: Network },
        { id: "statusdesa", label: "Status Desa (IDM/SDGs)", icon: Activity }
      ]
    },
    {
      group: "Kesehatan & Sosial",
      items: [
        { id: "stunting", label: "Stunting & Posyandu", icon: Activity },
        { id: "dtks", label: "DTKS", icon: HandHeart }
      ]
    },
    {
      group: "Keuangan",
      items: [{ id: "apbdes", label: "APBDes & Proyek", icon: Wallet }]
    },
    {
      group: "Ekonomi",
      items: [
        { id: "produk", label: "BUMDes & Produk", icon: Boxes },
        { id: "pesanan", label: "Pesanan Lapak", icon: ShoppingCart },
        { id: "program", label: "Program Bantuan", icon: Gift }
      ]
    },
    {
      group: "Pemerintahan",
      items: [
        { id: "pengurus", label: "Jabatan & Pengurus", icon: Users2 },
        { id: "kehadiran", label: "Kehadiran Perangkat", icon: CheckCircle2 },
        { id: "gawai", label: "Anjungan & Gawai", icon: Cpu },
        { id: "pemilihan", label: "Pemilihan Desa", icon: Vote }
      ]
    },
    {
      group: "Pengaturan",
      items: [
        { id: "identitas", label: "Identitas Desa", icon: Building2 },
        { id: "users", label: "Pengguna & Peran", icon: ShieldCheck },
        { id: "audit", label: "Audit Log", icon: History },
        { id: "backup", label: "Backup & Restore", icon: DatabaseBackup }
      ]
    }
  ];
  const navItems = navGroups.flatMap((g) => g.items);

  const activeLive = active ? data.find((p) => p.id === active.id) ?? active : null;

  return (
    <div className="min-h-[100svh] bg-[rgb(var(--bg))]">
      <div className="flex">
        <aside className="sticky top-0 hidden h-[100svh] w-64 shrink-0 flex-col border-r border-[rgb(var(--border))] bg-[rgb(var(--card))] p-5 lg:flex">
          <a href="/" className="flex items-center gap-2.5">
            <Logo size={40} />
            <div><p className="text-sm font-extrabold leading-tight">Admin Panel</p><p className="text-[11px] text-[rgb(var(--muted))]">Desa Contoh</p></div>
          </a>
          <nav className="mt-6 flex-1 space-y-4 overflow-y-auto no-scrollbar">
            {navGroups.map((g) => (
              <div key={g.group}>
                <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-widest text-[rgb(var(--muted))]/70">{g.group}</p>
                <div className="space-y-0.5">
                  {g.items.map((m) => (
                    <button key={m.id} onClick={() => setView(m.id)} className={cn("flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition", view === m.id ? "bg-brand-600 text-white shadow-soft" : "text-[rgb(var(--muted))] hover:bg-brand-500/10 hover:text-brand-600")}>
                      <m.icon className="h-4 w-4" /> {m.label}
                      {m.id === "pengajuan" && stats.belum_lengkap > 0 && <span className="ml-auto rounded-full bg-gold-400 px-2 py-0.5 text-[10px] font-bold text-ink-900">{stats.belum_lengkap}</span>}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </nav>
          <div className="mt-auto space-y-2">
            <a href="/" className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[rgb(var(--muted))] transition hover:bg-brand-500/10 hover:text-brand-600"><ArrowLeft className="h-4 w-4" /> Lihat Website</a>
            <button onClick={async () => { await apiLogout(); onLogout(); }} className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-red-500 transition hover:bg-red-500/10"><LogOut className="h-4 w-4" /> Keluar</button>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-[rgb(var(--border))] bg-[rgb(var(--bg))]/80 px-4 backdrop-blur-xl sm:px-6">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-500/15 text-sm font-bold text-brand-600 dark:text-brand-300 lg:hidden">A</span>
              <div><p className="text-sm font-bold">Halo, {session.name}</p><p className="text-[11px] text-[rgb(var(--muted))]">{new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p></div>
            </div>
            <div className="flex items-center gap-2">
              <span className="hidden items-center gap-2 rounded-full border border-[rgb(var(--border))] px-3 py-1.5 text-xs font-semibold text-[rgb(var(--muted))] sm:flex"><span className="h-1.5 w-1.5 rounded-full bg-brand-500" /> Sistem aktif</span>
              <ThemeToggle />
            </div>
          </header>

          <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-b border-[rgb(var(--border))] px-4 py-2.5 lg:hidden">
            {navItems.map((m) => (
              <button key={m.id} onClick={() => setView(m.id)} className={cn("flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold", view === m.id ? "bg-brand-600 text-white" : "border border-[rgb(var(--border))] text-[rgb(var(--muted))]")}><m.icon className="h-3.5 w-3.5" /> {m.label}</button>
            ))}
          </div>

          <div className="p-4 sm:p-6 lg:p-8">
            {view === "ringkasan" && <Ringkasan stats={stats} data={data} ready={ready} onOpen={(p) => { setActive(p); setView("pengajuan"); }} />}
            {view === "pengajuan" && <PengajuanView data={data} ready={ready} refresh={refresh} onOpen={setActive} />}
            {view === "warga" && <WargaView />}
            {view === "pesan" && <PesanView />}
            {view === "bantuan" && <BantuanView />}
            {view === "survei" && <SurveiView />}
            {view === "berita" && <KontenView tipe="berita" />}
            {view === "pengumuman" && <KontenView tipe="pengumuman" />}
            {view === "agenda" && <KontenView tipe="agenda" />}
            {view === "galeri" && <KontenView tipe="galeri" />}
            {view === "penduduk" && <PendudukView />}
            {view === "pengaduan" && <PengaduanView />}
            {view === "identitas" && <IdentitasView />}
            {view === "aset" && <AsetView />}
            {view === "produk" && <ProdukView />}
            {view === "program" && <ProgramView />}
            {view === "users" && <UsersView />}
            {view === "backup" && <BackupView />}
            {view === "tamu" && <TamuView />}
            {view === "suratdinas" && <SuratDinasView />}
            {view === "kelompok" && <KelompokView />}
            {view === "statusdesa" && <StatusDesaView />}
            {view === "komentar" && <KomentarView />}
            {view === "apbdes" && <ApbdesView />}
            {view === "audit" && <AuditView />}
            {view === "keluarga" && <ResourceView res="keluarga" title="Kartu Keluarga" desc="Data kartu keluarga desa." fields={[{ key: "no_kk", label: "No. KK" }, { key: "kepala", label: "Kepala Keluarga" }, { key: "alamat", label: "Alamat" }, { key: "jumlah_anggota", label: "Jumlah Anggota", type: "number" }]} columns={[{ key: "no_kk", label: "No. KK" }, { key: "kepala", label: "Kepala" }, { key: "jumlah_anggota", label: "Anggota" }]} />}
            {view === "peristiwa" && <ResourceView res="peristiwa" title="Peristiwa Kependudukan" desc="Kelahiran, kematian, pindah." fields={[{ key: "nik", label: "NIK" }, { key: "nama", label: "Nama" }, { key: "jenis", label: "Jenis", type: "select", options: ["Kelahiran", "Kematian", "Pindah Masuk", "Pindah Keluar"] }, { key: "tanggal", label: "Tanggal", type: "date" }, { key: "keterangan", label: "Keterangan" }]} columns={[{ key: "nama", label: "Nama" }, { key: "jenis", label: "Jenis" }, { key: "tanggal", label: "Tanggal" }]} />}
            {view === "pertanahan" && <ResourceView res="pertanahan" title="Pertanahan" desc="Data bidang tanah & pemilik." fields={[{ key: "no_persil", label: "No. Persil" }, { key: "pemilik", label: "Pemilik" }, { key: "luas", label: "Luas" }, { key: "lokasi", label: "Lokasi" }, { key: "jenis", label: "Jenis", type: "select", options: ["Sawah", "Pekarangan", "Bangunan", "Lainnya"] }, { key: "tahun", label: "Tahun" }]} columns={[{ key: "no_persil", label: "No." }, { key: "pemilik", label: "Pemilik" }, { key: "luas", label: "Luas" }, { key: "lokasi", label: "Lokasi" }]} />}
            {view === "stunting" && <ResourceView res="stunting" title="Stunting & Posyandu" desc="Pemantauan tumbuh kembang anak." fields={[{ key: "nama_anak", label: "Nama Anak" }, { key: "nik", label: "NIK" }, { key: "usia", label: "Usia" }, { key: "tinggi", label: "Tinggi" }, { key: "berat", label: "Berat" }, { key: "status_gizi", label: "Status Gizi", type: "select", options: ["Normal", "Risiko Stunting", "Stunting"] }, { key: "tanggal", label: "Tanggal", type: "date" }]} columns={[{ key: "nama_anak", label: "Nama" }, { key: "usia", label: "Usia" }, { key: "status_gizi", label: "Status" }]} />}
            {view === "dtks" && <ResourceView res="dtks" title="DTKS" desc="Data Terpadu Kesejahteraan Sosial." fields={[{ key: "nik", label: "NIK" }, { key: "nama", label: "Nama" }, { key: "alamat", label: "Alamat" }, { key: "kategori", label: "Kategori", type: "select", options: ["Fakir Miskin", "Rentan Miskin", "Fakir", "Lainnya"] }, { key: "status", label: "Status", type: "select", options: ["Terdaftar", "Verifikasi", "Ditolak"] }]} columns={[{ key: "nama", label: "Nama" }, { key: "kategori", label: "Kategori" }, { key: "status", label: "Status" }]} />}
            {view === "pemilihan" && <ResourceView res="pemilihan" title="Pemilihan Desa" desc="Data calon & perolehan suara Pilkades." fields={[{ key: "nama", label: "Nama Calon" }, { key: "no_urut", label: "No. Urut", type: "number" }, { key: "visi", label: "Visi" }, { key: "misi", label: "Misi" }, { key: "suara", label: "Suara", type: "number" }, { key: "tahun", label: "Tahun" }]} columns={[{ key: "nama", label: "Calon" }, { key: "no_urut", label: "No." }, { key: "suara", label: "Suara" }]} />}
            {view === "kehadiran" && <ResourceView res="kehadiran" title="Kehadiran Perangkat" desc="Absensi aparatur desa." fields={[{ key: "nama", label: "Nama" }, { key: "tanggal", label: "Tanggal", type: "date" }, { key: "status", label: "Status", type: "select", options: ["Hadir", "Izin", "Sakit", "Alpa"] }, { key: "keterangan", label: "Keterangan" }]} columns={[{ key: "nama", label: "Nama" }, { key: "tanggal", label: "Tanggal" }, { key: "status", label: "Status" }]} />}
            {view === "gawai" && <ResourceView res="gawai" title="Anjungan & Gawai" desc="Perangkat layanan & kiosk desa." fields={[{ key: "nama", label: "Nama Perangkat" }, { key: "jenis", label: "Jenis", type: "select", options: ["Printer", "Kiosk", "Scanner", "Tablet", "Lainnya"] }, { key: "nomor", label: "Nomor/Seri" }, { key: "status", label: "Status", type: "select", options: ["Aktif", "Rusak"] }]} columns={[{ key: "nama", label: "Nama" }, { key: "jenis", label: "Jenis" }, { key: "status", label: "Status" }]} />}
            {view === "arsip" && <ResourceView res="arsip" title="Arsip Dokumen Desa" desc="Dokumen publik (Perdes, laporan, SK)." fields={[{ key: "judul", label: "Judul" }, { key: "kategori", label: "Kategori", type: "select", options: ["Perdes", "Laporan", "SK", "Lainnya"] }, { key: "tahun", label: "Tahun" }, { key: "url", label: "URL Dokumen" }]} columns={[{ key: "judul", label: "Judul" }, { key: "kategori", label: "Kategori" }, { key: "tahun", label: "Tahun" }]} />}
            {view === "analisis" && <ResourceView res="analisis" title="Analisis / Survei Desa" desc="Kuesioner & survei perencanaan desa." fields={[{ key: "judul", label: "Judul" }, { key: "deskripsi", label: "Deskripsi" }, { key: "tanggal", label: "Tanggal", type: "date" }, { key: "status", label: "Status", type: "select", options: ["Aktif", "Selesai", "Draft"] }]} columns={[{ key: "judul", label: "Judul" }, { key: "tanggal", label: "Tanggal" }, { key: "status", label: "Status" }]} />}
            {view === "pesanan" && <PesananView />}
            {view === "broadcast" && <BroadcastView />}
            {view === "pengunjung" && <PengunjungView />}
            {view === "wilayah" && <ResourceView res="wilayah" title="Wilayah (Dusun/RT/RW)" desc="Struktur wilayah administratif desa." fields={[{ key: "nama", label: "Nama Wilayah" }, { key: "tipe", label: "Tipe", type: "select", options: ["Dusun", "RW", "RT"] }, { key: "ketua", label: "Ketua/Kadus" }, { key: "jumlah_kk", label: "Jumlah KK", type: "number" }]} columns={[{ key: "nama", label: "Nama" }, { key: "tipe", label: "Tipe" }, { key: "ketua", label: "Ketua" }, { key: "jumlah_kk", label: "KK" }]} />}
            {view === "jabatan" && <ResourceView res="jabatan" title="Jabatan" desc="Master jabatan perangkat desa." fields={[{ key: "nama", label: "Nama Jabatan" }, { key: "level", label: "Level" }]} columns={[{ key: "nama", label: "Jabatan" }, { key: "level", label: "Level" }]} />}
            {view === "pengurus" && <ResourceView res="pengurus" title="Jabatan & Pengurus" desc="Struktur pengurus/aparat desa." fields={[{ key: "nama", label: "Nama" }, { key: "jabatan", label: "Jabatan" }, { key: "nip", label: "NIP" }, { key: "periode", label: "Periode" }]} columns={[{ key: "nama", label: "Nama" }, { key: "jabatan", label: "Jabatan" }, { key: "periode", label: "Periode" }]} />}
            {view === "dpt" && <ResourceView res="dpt" title="DPT (Daftar Pemilih Tetap)" desc="Daftar pemilih untuk pemilihan desa." fields={[{ key: "nik", label: "NIK" }, { key: "nama", label: "Nama" }, { key: "tps", label: "TPS" }, { key: "status", label: "Status", type: "select", options: ["Tetap", "Tambahan", "Pindah"] }]} columns={[{ key: "nama", label: "Nama" }, { key: "tps", label: "TPS" }, { key: "status", label: "Status" }]} />}
            {view === "suplemen" && <ResourceView res="suplemen" title="Data Suplemen" desc="Data tambahan (mis. penerima PKH, disabilitas)." fields={[{ key: "nama", label: "Nama Data" }, { key: "deskripsi", label: "Deskripsi" }]} columns={[{ key: "nama", label: "Nama" }, { key: "deskripsi", label: "Deskripsi" }]} />}
            {view === "klasifikasi" && <ResourceView res="klasifikasi" title="Klasifikasi Data" desc="Kategori/klasifikasi data desa." fields={[{ key: "nama", label: "Nama" }, { key: "kode", label: "Kode" }, { key: "deskripsi", label: "Deskripsi" }]} columns={[{ key: "nama", label: "Nama" }, { key: "kode", label: "Kode" }]} />}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {activeLive && <DetailDrawer item={activeLive} onClose={() => setActive(null)} onDone={() => { refresh(); setActive(null); }} />}
      </AnimatePresence>
    </div>
  );
}

/* ---------------- Ringkasan ---------------- */
function Ringkasan({ stats, data, ready, onOpen }: { stats: any; data: Pengajuan[]; ready: boolean; onOpen: (p: Pengajuan) => void }) {
  const chartData = (STATUS_FLOW.concat(["dibatalkan"] as PengajuanStatus[])).map((s) => ({ name: STATUS_META[s].short, jumlah: data.filter((p) => p.status === s).length, status: s }));
  const kpis = [
    { label: "Total Pengajuan", value: stats.total, icon: Layers, tone: "bg-brand-500/10 text-brand-600 dark:text-brand-300" },
    { label: "Belum Lengkap", value: stats.belum_lengkap, icon: Clock, tone: "bg-ink-500/15 text-ink-600" },
    { label: "Sedang Diperiksa", value: stats.diperiksa, icon: Play, tone: "bg-blue-500/10 text-blue-600" },
    { label: "Siap Diambil", value: stats.siap_diambil, icon: CheckCircle2, tone: "bg-gold-400/15 text-gold-600" }
  ];
  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-extrabold">Ringkasan</h1><p className="text-sm text-[rgb(var(--muted))]">Pantau layanan warga secara sekilas.</p></div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map((k) => (<div key={k.label} className="card-surface p-5"><span className={cn("grid h-10 w-10 place-items-center rounded-xl", k.tone)}><k.icon className="h-5 w-5" /></span><p className="mt-3 text-3xl font-extrabold">{ready ? k.value : "—"}</p><p className="text-xs text-[rgb(var(--muted))]">{k.label}</p></div>))}
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="card-surface p-6">
          <h3 className="text-base font-bold">Distribusi Status</h3><p className="text-xs text-[rgb(var(--muted))]">Jumlah pengajuan per status</p>
          <div className="mt-4"><ResponsiveContainer width="100%" height={260}>
            <BarChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid rgba(148,163,184,0.25)", background: "rgba(15,23,32,0.92)", color: "#e5e9f0", fontSize: 12 }} cursor={{ fill: "rgba(27,181,124,0.06)" }} />
              <Bar dataKey="jumlah" radius={[6, 6, 0, 0]} barSize={32}>{chartData.map((d, i) => (<Cell key={i} fill={STATUS_COLORS[d.status]} />))}</Bar>
            </BarChart>
          </ResponsiveContainer></div>
        </div>
        <div className="card-surface p-6">
          <h3 className="text-base font-bold">Pengajuan Terbaru</h3>
          <ul className="mt-4 space-y-2.5">
            {data.slice(0, 6).map((p) => (
              <li key={p.id}><button onClick={() => onOpen(p)} className="flex w-full items-center gap-3 rounded-xl border border-[rgb(var(--border))] p-3 text-left transition hover:border-brand-400">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand-500/10 text-brand-600 dark:text-brand-300"><FileText className="h-4 w-4" /></span>
                <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{p.jenis}</p><p className="truncate text-[11px] text-[rgb(var(--muted))]">{p.nama} · {p.id}</p></div>
                <StatusBadge status={p.status} />
              </button></li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Pengajuan ---------------- */
function PengajuanView({ data, ready, refresh, onOpen }: { data: Pengajuan[]; ready: boolean; refresh: () => void; onOpen: (p: Pengajuan) => void }) {
  const [filter, setFilter] = useState<PengajuanStatus | "semua">("semua");
  const [q, setQ] = useState("");
  const filtered = useMemo(() => data.filter((p) => (filter === "semua" || p.status === filter) && (!q || p.nama.toLowerCase().includes(q.toLowerCase()) || p.id.toLowerCase().includes(q.toLowerCase()) || p.jenis.toLowerCase().includes(q.toLowerCase()))), [data, filter, q]);
  const exportCsv = () => {
    const head = ["id", "no_antrian", "jenis", "nama", "nik", "status", "createdAt"];
    const rows = data.map((p) => [p.id, p.noAntrian ?? "", p.jenis, p.nama, p.nik, p.status, p.createdAt]);
    const esc = (v: string) => `"${String(v).replace(/"/g, '""')}"`;
    const csv = [head, ...rows].map((r) => r.map(esc).join(",")).join("\n");
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `pengajuan-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
  };
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="text-2xl font-extrabold">Pengajuan Surat</h1><p className="text-sm text-[rgb(var(--muted))]">Kelola & tindak lanjuti pengajuan.</p></div>
        <div className="flex gap-2">
          <button onClick={exportCsv} className="inline-flex items-center gap-2 rounded-full border border-[rgb(var(--border))] px-4 py-2 text-xs font-semibold hover:border-brand-400 hover:text-brand-600"><Download className="h-3.5 w-3.5" /> Ekspor CSV</button>
          <button onClick={refresh} className="inline-flex items-center gap-2 rounded-full border border-[rgb(var(--border))] px-4 py-2 text-xs font-semibold hover:border-brand-400 hover:text-brand-600"><Loader2 className="h-3.5 w-3.5" /> Segarkan</button>
        </div>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
          {(["semua", ...STATUS_FLOW, "dibatalkan"] as (PengajuanStatus | "semua")[]).map((s) => (
            <button key={s} onClick={() => setFilter(s)} className={cn("whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition", filter === s ? "bg-brand-600 text-white" : "border border-[rgb(var(--border))] text-[rgb(var(--muted))] hover:border-brand-400")}>{s === "semua" ? "Semua" : STATUS_META[s].label}</button>
          ))}
        </div>
        <div className="relative sm:w-64"><Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[rgb(var(--muted))]" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama / tiket / layanan" className="w-full rounded-full border border-[rgb(var(--border))] bg-[rgb(var(--card))] py-2.5 pl-10 pr-4 text-sm outline-none focus:border-brand-400" /></div>
      </div>
      <div className="card-surface overflow-hidden">
        <div className="hidden grid-cols-[1.3fr_1fr_1fr_1.2fr_auto] gap-3 border-b border-[rgb(var(--border))] bg-[rgb(var(--bg))]/40 px-5 py-3 text-[11px] font-bold uppercase tracking-wide text-[rgb(var(--muted))] md:grid"><span>Pemohon</span><span>Layanan</span><span>Antrian</span><span>Status</span><span className="text-right">Aksi</span></div>
        <ul className="divide-y divide-[rgb(var(--border))]">
          {filtered.map((p) => (
            <li key={p.id}><button onClick={() => onOpen(p)} className="grid w-full grid-cols-1 items-center gap-3 px-5 py-3.5 text-left transition hover:bg-brand-500/[0.04] md:grid-cols-[1.3fr_1fr_1fr_1.2fr_auto]">
              <div className="flex items-center gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-500/10 text-xs font-bold text-brand-600 dark:text-brand-300">{p.nama.slice(0, 1)}</span><div className="min-w-0"><p className="truncate text-sm font-semibold">{p.nama}</p><p className="truncate text-[11px] text-[rgb(var(--muted))]">{p.id}</p></div></div>
              <p className="truncate text-sm text-[rgb(var(--muted))]">{p.jenis}</p>
              <p className="text-xs text-[rgb(var(--muted))]">{p.noAntrian ?? "—"}</p>
              <div><StatusBadge status={p.status} /></div>
              <ChevronRight className="hidden h-4 w-4 text-[rgb(var(--muted))] md:block" />
            </button></li>
          ))}
        </ul>
        {ready && filtered.length === 0 && <div className="p-12 text-center text-sm text-[rgb(var(--muted))]">Tidak ada pengajuan.</div>}
      </div>
    </div>
  );
}

/* ---------------- Warga ---------------- */
function WargaView() {
  const [list, setList] = useState<Warga[]>([]);
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState("");
  const load = useCallback(() => api("/api/admin/warga").then((j) => setList(j.data)).catch(() => {}), []);
  useEffect(() => { load(); }, [load]);

  const verify = async (nik: string) => { setBusy(nik); try { await api("/api/admin/warga/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nik }) }); setMsg("Warga diverifikasi & pesan dikirim."); load(); } catch (e: any) { setMsg(e.message); } finally { setBusy(""); } };
  const resetPin = async (nik: string) => { setBusy(nik); try { const j = await api("/api/admin/warga/pin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nik, pin: "123456" }) }); setMsg(`PIN direset ke ${j.pin}.`); } catch (e: any) { setMsg(e.message); } finally { setBusy(""); } };
  const kirimPesan = async (nik: string) => { const judul = prompt("Judul pesan:"); if (!judul) return; const isi = prompt("Isi pesan:"); if (!isi) return; try { await api("/api/admin/pesan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nik, judul, isi }) }); setMsg("Pesan terkirim."); } catch (e: any) { setMsg(e.message); } };

  return (
    <div className="space-y-5">
      <div><h1 className="text-2xl font-extrabold">Akun Warga (Layanan Mandiri)</h1><p className="text-sm text-[rgb(var(--muted))]">Verifikasi pendaftaran, reset PIN, dan kirim pesan.</p></div>
      {msg && <p className="rounded-xl bg-brand-500/10 px-3.5 py-2.5 text-xs font-medium text-brand-700 dark:text-brand-300">{msg}</p>}
      <div className="card-surface overflow-hidden">
        <div className="hidden grid-cols-[1.4fr_1.2fr_1fr_auto] gap-3 border-b border-[rgb(var(--border))] bg-[rgb(var(--bg))]/40 px-5 py-3 text-[11px] font-bold uppercase tracking-wide text-[rgb(var(--muted))] md:grid"><span>Warga</span><span>Kontak</span><span>Status</span><span className="text-right">Aksi</span></div>
        <ul className="divide-y divide-[rgb(var(--border))]">
          {list.map((w) => (
            <li key={w.nik} className="grid grid-cols-1 items-center gap-3 px-5 py-3.5 md:grid-cols-[1.4fr_1.2fr_1fr_auto]">
              <div><p className="text-sm font-semibold">{w.nama}</p><p className="text-[11px] text-[rgb(var(--muted))]">NIK {w.nik}</p></div>
              <div className="text-xs text-[rgb(var(--muted))]"><p>{w.wa}</p><p className="truncate">{w.alamat}</p></div>
              <div>{w.verified ? <span className="inline-flex items-center gap-1 rounded-full bg-brand-500/15 px-2.5 py-1 text-[11px] font-bold text-brand-600 dark:text-brand-300"><ShieldCheck className="h-3.5 w-3.5" /> Terverifikasi</span> : <span className="inline-flex items-center gap-1 rounded-full bg-gold-400/20 px-2.5 py-1 text-[11px] font-bold text-gold-700 dark:text-gold-300"><Clock className="h-3.5 w-3.5" /> Menunggu</span>}</div>
              <div className="flex flex-wrap justify-end gap-1.5">
                {!w.verified && <button onClick={() => verify(w.nik)} disabled={busy === w.nik} className="inline-flex items-center gap-1 rounded-full bg-brand-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-brand-700 disabled:opacity-50"><CheckCircle2 className="h-3.5 w-3.5" /> Verifikasi</button>}
                <button onClick={() => resetPin(w.nik)} className="inline-flex items-center gap-1 rounded-full border border-[rgb(var(--border))] px-3 py-1.5 text-[11px] font-semibold hover:border-brand-400"><KeyRound className="h-3.5 w-3.5" /> Reset PIN</button>
                <button onClick={() => kirimPesan(w.nik)} className="inline-flex items-center gap-1 rounded-full border border-[rgb(var(--border))] px-3 py-1.5 text-[11px] font-semibold hover:border-brand-400"><Send className="h-3.5 w-3.5" /> Pesan</button>
              </div>
            </li>
          ))}
        </ul>
        {list.length === 0 && <div className="p-12 text-center text-sm text-[rgb(var(--muted))]">Belum ada akun warga.</div>}
      </div>
    </div>
  );
}

/* ---------------- Pesan ---------------- */
function PesanView() {
  const [list, setList] = useState<any[]>([]);
  const [form, setForm] = useState({ nik: "", judul: "", isi: "" });
  const [msg, setMsg] = useState("");
  const load = useCallback(() => api("/api/admin/pesan").then((j) => setList(j.data)).catch(() => {}), []);
  useEffect(() => { load(); }, [load]);
  const send = async (e: React.FormEvent) => { e.preventDefault(); try { await api("/api/admin/pesan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) }); setForm({ nik: "", judul: "", isi: "" }); setMsg("Pesan terkirim."); load(); } catch (e: any) { setMsg(e.message); } };
  return (
    <div className="space-y-5">
      <div><h1 className="text-2xl font-extrabold">Pesan</h1><p className="text-sm text-[rgb(var(--muted))]">Kirim & pantau pesan ke warga.</p></div>
      {msg && <p className="rounded-xl bg-brand-500/10 px-3.5 py-2.5 text-xs text-brand-700 dark:text-brand-300">{msg}</p>}
      <div className="grid gap-5 lg:grid-cols-[1fr_1.3fr]">
        <form onSubmit={send} className="card-surface space-y-3 p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold"><Mail className="h-4 w-4 text-brand-500" /> Kirim Pesan</h3>
          <input required value={form.nik} onChange={(e) => setForm({ ...form, nik: e.target.value.replace(/\D/g, "").slice(0, 16) })} placeholder="NIK warga" className="w-full rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--bg))] px-4 py-2.5 text-sm outline-none focus:border-brand-400" />
          <input required value={form.judul} onChange={(e) => setForm({ ...form, judul: e.target.value })} placeholder="Judul" className="w-full rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--bg))] px-4 py-2.5 text-sm outline-none focus:border-brand-400" />
          <textarea required rows={4} value={form.isi} onChange={(e) => setForm({ ...form, isi: e.target.value })} placeholder="Isi pesan..." className="w-full resize-none rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--bg))] px-4 py-2.5 text-sm outline-none focus:border-brand-400" />
          <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"><Send className="h-4 w-4" /> Kirim</button>
        </form>
        <div className="card-surface overflow-hidden">
          <ul className="divide-y divide-[rgb(var(--border))]">
            {list.map((p) => (
              <li key={p.id} className="p-4">
                <div className="flex items-center justify-between gap-2"><p className="text-sm font-semibold">{p.judul}</p><span className="text-[11px] text-[rgb(var(--muted))]">{new Date(p.createdAt).toLocaleDateString("id-ID")}</span></div>
                <p className="text-[11px] text-[rgb(var(--muted))]">Kepada: {p.nama ?? p.nik} · {p.dibaca ? "dibaca" : "belum dibaca"}</p>
                <p className="mt-1 line-clamp-2 text-xs text-[rgb(var(--muted))]">{p.isi}</p>
              </li>
            ))}
            {list.length === 0 && <li className="p-10 text-center text-sm text-[rgb(var(--muted))]">Belum ada pesan.</li>}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Bantuan ---------------- */
function BantuanView() {
  const [list, setList] = useState<any[]>([]);
  const [form, setForm] = useState({ nik: "", namaProgram: "", tahun: "2026", status: "Diterima", keterangan: "" });
  const [msg, setMsg] = useState("");
  const load = useCallback(() => api("/api/admin/bantuan").then((j) => setList(j.data)).catch(() => {}), []);
  useEffect(() => { load(); }, [load]);
  const add = async (e: React.FormEvent) => { e.preventDefault(); try { await api("/api/admin/bantuan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) }); setForm({ nik: "", namaProgram: "", tahun: "2026", status: "Diterima", keterangan: "" }); setMsg("Data bantuan ditambahkan."); load(); } catch (e: any) { setMsg(e.message); } };
  return (
    <div className="space-y-5">
      <div><h1 className="text-2xl font-extrabold">Bantuan Penduduk</h1><p className="text-sm text-[rgb(var(--muted))]">Kelola program bantuan warga.</p></div>
      {msg && <p className="rounded-xl bg-brand-500/10 px-3.5 py-2.5 text-xs text-brand-700 dark:text-brand-300">{msg}</p>}
      <div className="grid gap-5 lg:grid-cols-[1fr_1.3fr]">
        <form onSubmit={add} className="card-surface space-y-3 p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold"><Plus className="h-4 w-4 text-brand-500" /> Tambah Bantuan</h3>
          <input required value={form.nik} onChange={(e) => setForm({ ...form, nik: e.target.value.replace(/\D/g, "").slice(0, 16) })} placeholder="NIK warga" className="w-full rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--bg))] px-4 py-2.5 text-sm outline-none focus:border-brand-400" />
          <input required value={form.namaProgram} onChange={(e) => setForm({ ...form, namaProgram: e.target.value })} placeholder="Nama program (mis. BLT Dana Desa)" className="w-full rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--bg))] px-4 py-2.5 text-sm outline-none focus:border-brand-400" />
          <div className="grid grid-cols-2 gap-3">
            <input value={form.tahun} onChange={(e) => setForm({ ...form, tahun: e.target.value })} placeholder="Tahun" className="w-full rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--bg))] px-4 py-2.5 text-sm outline-none focus:border-brand-400" />
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--bg))] px-4 py-2.5 text-sm outline-none focus:border-brand-400"><option>Diterima</option><option>Diproses</option><option>Ditolak</option></select>
          </div>
          <input value={form.keterangan} onChange={(e) => setForm({ ...form, keterangan: e.target.value })} placeholder="Keterangan (opsional)" className="w-full rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--bg))] px-4 py-2.5 text-sm outline-none focus:border-brand-400" />
          <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"><Plus className="h-4 w-4" /> Simpan</button>
        </form>
        <div className="card-surface overflow-hidden">
          <ul className="divide-y divide-[rgb(var(--border))]">
            {list.map((b) => (
              <li key={b.id} className="flex items-center justify-between gap-3 p-4">
                <div><p className="text-sm font-semibold">{b.namaProgram} <span className="text-[11px] font-normal text-[rgb(var(--muted))]">· {b.tahun}</span></p><p className="text-[11px] text-[rgb(var(--muted))]">{b.nama ?? b.nik}</p></div>
                <span className="rounded-full bg-brand-500/15 px-2.5 py-1 text-[11px] font-bold text-brand-600 dark:text-brand-300">{b.status}</span>
              </li>
            ))}
            {list.length === 0 && <li className="p-10 text-center text-sm text-[rgb(var(--muted))]">Belum ada data.</li>}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Survei ---------------- */
function SurveiView() {
  const [list, setList] = useState<any[]>([]);
  const [stats, setStats] = useState({ total: 0, rata: 0 });
  useEffect(() => { api("/api/admin/survei").then((j) => { setList(j.data); setStats(j.stats); }).catch(() => {}); }, []);
  return (
    <div className="space-y-5">
      <div><h1 className="text-2xl font-extrabold">Survei Kepuasan</h1><p className="text-sm text-[rgb(var(--muted))]">Penilaian layanan dari warga.</p></div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <div className="card-surface p-5"><p className="text-3xl font-extrabold">{stats.total}</p><p className="text-xs text-[rgb(var(--muted))]">Total respons</p></div>
        <div className="card-surface p-5"><p className="text-3xl font-extrabold text-gold-600">{stats.rata.toFixed(1)} <span className="text-base">★</span></p><p className="text-xs text-[rgb(var(--muted))]">Rata-rata rating</p></div>
      </div>
      <div className="card-surface overflow-hidden">
        <ul className="divide-y divide-[rgb(var(--border))]">
          {list.map((s) => (
            <li key={s.id} className="p-4">
              <div className="flex items-center justify-between gap-2"><p className="text-sm font-semibold">{s.nama ?? s.nik ?? "Anonim"}</p><span className="text-gold-500">{"★".repeat(s.bintang)}<span className="text-[rgb(var(--border))]">{"★".repeat(5 - s.bintang)}</span></span></div>
              {s.komentar && <p className="mt-1 text-xs text-[rgb(var(--muted))]">{s.komentar}</p>}
              <p className="mt-0.5 text-[10px] text-[rgb(var(--muted))]">{new Date(s.createdAt).toLocaleString("id-ID")}</p>
            </li>
          ))}
          {list.length === 0 && <li className="p-10 text-center text-sm text-[rgb(var(--muted))]">Belum ada penilaian.</li>}
        </ul>
      </div>
    </div>
  );
}

/* ---------------- Detail Drawer ---------------- */
function DetailDrawer({ item, onClose, onDone }: { item: Pengajuan; onClose: () => void; onDone: () => void }) {
  const [note, setNote] = useState("");
  const [showReject, setShowReject] = useState(false);
  const [busy, setBusy] = useState(false);
  const act = async (status: PengajuanStatus, catatan?: string) => {
    setBusy(true);
    try { await apiUpdateStatus(item.id, status, catatan); onDone(); } catch (e: any) { alert(e.message); } finally { setBusy(false); }
  };
  const next = NEXT_ACTION[item.status];
  const final = item.status === "sudah_diambil" || item.status === "dibatalkan";
  return (
    <>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 z-40 bg-ink-950/50 backdrop-blur-sm" />
      <motion.aside initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", stiffness: 300, damping: 32 }} className="fixed right-0 top-0 z-50 flex h-[100svh] w-full max-w-md flex-col overflow-y-auto bg-[rgb(var(--bg))] shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[rgb(var(--border))] bg-[rgb(var(--bg))]/90 px-5 py-4 backdrop-blur">
          <div><p className="text-[11px] text-[rgb(var(--muted))]">Detail Pengajuan</p><p className="text-base font-extrabold tracking-wide text-brand-700 dark:text-brand-300">{item.id}</p>{item.noAntrian && <p className="text-[11px] text-[rgb(var(--muted))]">Antrian {item.noAntrian}</p>}</div>
          <button onClick={onClose} className="grid h-9 w-9 place-items-center rounded-full border border-[rgb(var(--border))] hover:border-brand-400"><X className="h-4 w-4" /></button>
        </div>
        <div className="flex-1 space-y-5 p-5">
          <div className="flex items-center justify-between"><StatusBadge status={item.status} className="text-sm" /><span className="text-[11px] text-[rgb(var(--muted))]">{new Date(item.createdAt).toLocaleString("id-ID")}</span></div>
          <div className="card-surface space-y-3 p-4">
            <DR icon={FileText} label="Jenis layanan" value={item.jenis} />
            <DR icon={Users} label="Pemohon" value={item.nama} />
            <DR icon={Layers} label="NIK" value={item.nik} />
            <DR icon={Clock} label="WhatsApp" value={item.wa} />
            <div><p className="text-[11px] font-medium text-[rgb(var(--muted))]">Keperluan</p><p className="mt-0.5 text-sm">{item.keperluan}</p></div>
          </div>
          <div className="card-surface p-4">
            <div className="flex items-center justify-between"><p className="text-xs font-bold">Dokumen & Surat</p><a href={`/api/pengajuan/${item.id}/pdf`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-brand-700"><Download className="h-3.5 w-3.5" /> PDF</a></div>
            <div className="mt-2 flex flex-wrap gap-2">{item.dokumen.map((d, i) => (<a key={i} href={`/api/pengajuan/${item.id}/dokumen/${i}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg bg-brand-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-brand-700 hover:bg-brand-500/20 dark:text-brand-300"><FileText className="h-3.5 w-3.5" /> {d}</a>))}</div>
          </div>
          <div className="card-surface p-4">
            <p className="text-xs font-bold">Riwayat</p>
            <ol className="mt-3 space-y-3 border-l border-dashed border-[rgb(var(--border))] pl-4">
              {item.riwayat.map((r, i) => (<li key={i} className="relative"><span className={cn("absolute -left-[22px] mt-1 h-2.5 w-2.5 rounded-full", STATUS_META[r.status].dot)} /><p className="text-xs font-semibold">{STATUS_META[r.status].label}</p><p className="text-[11px] text-[rgb(var(--muted))]">{new Date(r.waktu).toLocaleString("id-ID")}{r.catatan ? ` · ${r.catatan}` : ""}</p></li>))}
            </ol>
          </div>
          {showReject && <div className="card-surface p-4"><label className="text-xs font-bold text-red-500">Alasan pembatalan</label><textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Contoh: Dokumen KTP tidak terbaca" className="mt-2 w-full resize-none rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--bg))] px-3 py-2 text-sm outline-none focus:border-red-400" /></div>}
        </div>
        <div className="sticky bottom-0 border-t border-[rgb(var(--border))] bg-[rgb(var(--bg))]/95 p-4 backdrop-blur">
          {final ? (
            <p className="py-2 text-center text-xs text-[rgb(var(--muted))]">Pengajuan sudah final.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {next && <ActionBtn tone="brand" icon={next.icon} disabled={busy} onClick={() => act(next.to, `Status: ${STATUS_META[next.to].label}`)}>{next.label}</ActionBtn>}
              <ActionBtn tone="red" icon={XCircle} disabled={busy} onClick={() => (showReject ? act("dibatalkan", note || "Dibatalkan oleh petugas") : setShowReject(true))}>Batalkan</ActionBtn>
            </div>
          )}
        </div>
      </motion.aside>
    </>
  );
}

function ActionBtn({ children, onClick, icon: Icon, tone, disabled }: { children: React.ReactNode; onClick: () => void; icon: typeof Play; tone: "brand" | "red" | "ink"; disabled?: boolean }) {
  const tones = { brand: "bg-brand-600 text-white hover:bg-brand-700", red: "bg-red-500/10 text-red-600 hover:bg-red-500/20 dark:text-red-300", ink: "bg-ink-700 text-white hover:bg-ink-800" };
  return <button onClick={onClick} disabled={disabled} className={cn("inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:opacity-50", tones[tone])}>{disabled ? <Loader2 className="h-4 w-4 animate-spin" /> : <Icon className="h-4 w-4" />} {children}</button>;
}
function DR({ icon: Icon, label, value }: { icon: typeof Users; label: string; value: string }) {
  return <div className="flex items-start gap-2.5"><Icon className="mt-0.5 h-4 w-4 shrink-0 text-[rgb(var(--muted))]" /><div><p className="text-[11px] font-medium text-[rgb(var(--muted))]">{label}</p><p className="text-sm font-semibold">{value}</p></div></div>;
}
