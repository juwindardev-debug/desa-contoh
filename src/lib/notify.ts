import "server-only";
import type { Pengajuan } from "./types";

// ============================================================
//  Layanan notifikasi — adapter email (SMTP) & WhatsApp (gateway)
//  Aktif otomatis jika variabel lingkungan diisi. Jika tidak,
//  sistem berjalan dalam mode "simulasi" (dicatat ke log).
// ============================================================

export interface NotifyResult {
  email: "sent" | "simulated" | "failed";
  whatsapp: "sent" | "simulated" | "failed";
  detail: string[];
}

export function buildMessage(p: Pengajuan): string {
  const label: Record<string, string> = {
    baru: "diterima dan sedang menunggu verifikasi",
    diproses: "sedang diproses oleh petugas",
    disetujui: "telah DISETUJUI dan siap diambil di kantor desa",
    ditolak: "DITOLAK — silakan periksa catatan petugas",
    selesai: "telah SELESAI"
  };
  return `Halo ${p.nama}, pengajuan "${p.jenis}" Anda dengan nomor tiket ${p.id} ${label[p.status]}.${p.catatan ? ` Catatan: ${p.catatan}.` : ""} — Desa Contoh`;
}

async function sendEmail(p: Pengajuan, message: string, detail: string[]): Promise<NotifyResult["email"]> {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    detail.push("Email: SMTP belum dikonfigurasi — notifikasi disimulasikan.");
    return "simulated";
  }
  try {
    const nodemailer = await import("nodemailer");
    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT || 587),
      secure: Number(SMTP_PORT) === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS }
    });
    await transporter.sendMail({
      from: SMTP_FROM || `"Desa Contoh" <${SMTP_USER}>`,
      to: SMTP_USER, // demo: kirim ke admin; ganti dengan email warga bila tersedia
      subject: `Status Pengajuan ${p.id} — ${p.status.toUpperCase()}`,
      text: message
    });
    detail.push(`Email terkirim ke ${SMTP_USER}.`);
    return "sent";
  } catch (e: any) {
    detail.push(`Email gagal: ${e.message}`);
    return "failed";
  }
}

async function sendWhatsApp(p: Pengajuan, message: string, detail: string[]): Promise<NotifyResult["whatsapp"]> {
  const { WA_API_URL, WA_API_TOKEN } = process.env;
  if (!WA_API_URL || !WA_API_TOKEN) {
    detail.push("WhatsApp: gateway belum dikonfigurasi — notifikasi disimulasikan.");
    return "simulated";
  }
  try {
    const res = await fetch(WA_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${WA_API_TOKEN}` },
      body: JSON.stringify({ target: p.wa, message })
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    detail.push(`WhatsApp terkirim ke ${p.wa}.`);
    return "sent";
  } catch (e: any) {
    detail.push(`WhatsApp gagal: ${e.message}`);
    return "failed";
  }
}

export async function notifyStatus(p: Pengajuan): Promise<NotifyResult> {
  const message = buildMessage(p);
  const detail: string[] = [];
  const [email, whatsapp] = await Promise.all([sendEmail(p, message, detail), sendWhatsApp(p, message, detail)]);
  return { email, whatsapp, detail };
}
