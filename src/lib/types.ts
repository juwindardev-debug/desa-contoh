// Tipe & konstanta bersama (client & server)

// Alur 6 tahap (mengacu praktik terbaik layanan surat desa, dirancang sendiri)
export type PengajuanStatus =
  | "belum_lengkap"
  | "diperiksa"
  | "menunggu_ttd"
  | "siap_diambil"
  | "sudah_diambil"
  | "dibatalkan";

export interface RiwayatItem {
  status: PengajuanStatus;
  waktu: string;
  oleh: string;
  catatan?: string;
}

export interface Pengajuan {
  id: string;
  noAntrian?: string | null;
  jenis: string;
  nama: string;
  nik: string;
  alamat: string;
  wa: string;
  keperluan: string;
  dokumen: string[];
  status: PengajuanStatus;
  catatan?: string;
  createdAt: string;
  updatedAt: string;
  riwayat: RiwayatItem[];
}

export interface UploadFile {
  name: string;
  type: string;
  data: string; // base64
}

export interface NewPengajuanInput {
  jenis: string;
  nama: string;
  nik: string;
  alamat: string;
  wa: string;
  keperluan: string;
  dokumen: string[];
  files?: UploadFile[];
}

export interface Warga {
  id: number;
  nik: string;
  nama: string;
  alamat: string;
  wa: string;
  email?: string | null;
  verified: boolean;
  createdAt: string;
}

export interface AdminSession {
  user: string;
  name: string;
}

export interface WargaSession {
  nik: string;
  nama: string;
}

export const STATUS_META: Record<
  PengajuanStatus,
  { label: string; short: string; pill: string; dot: string }
> = {
  belum_lengkap: {
    label: "Belum Lengkap",
    short: "Belum Lengkap",
    pill: "bg-ink-500/15 text-ink-700 dark:text-ink-200",
    dot: "bg-ink-500"
  },
  diperiksa: {
    label: "Sedang Diperiksa",
    short: "Diperiksa",
    pill: "bg-blue-500/10 text-blue-600 dark:text-blue-300",
    dot: "bg-blue-500"
  },
  menunggu_ttd: {
    label: "Menunggu Tanda Tangan",
    short: "Menunggu TTD",
    pill: "bg-purple-500/15 text-purple-600 dark:text-purple-300",
    dot: "bg-purple-500"
  },
  siap_diambil: {
    label: "Siap Diambil",
    short: "Siap Diambil",
    pill: "bg-gold-400/20 text-gold-700 dark:text-gold-300",
    dot: "bg-gold-500"
  },
  sudah_diambil: {
    label: "Sudah Diambil",
    short: "Selesai",
    pill: "bg-brand-500/15 text-brand-700 dark:text-brand-300",
    dot: "bg-brand-500"
  },
  dibatalkan: {
    label: "Dibatalkan",
    short: "Dibatalkan",
    pill: "bg-red-500/10 text-red-600 dark:text-red-300",
    dot: "bg-red-500"
  }
};

export const STATUS_FLOW: PengajuanStatus[] = [
  "belum_lengkap",
  "diperiksa",
  "menunggu_ttd",
  "siap_diambil",
  "sudah_diambil"
];
