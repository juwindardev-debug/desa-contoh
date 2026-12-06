import "server-only";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import QRCode from "qrcode";
import type { Pengajuan } from "./types";

// URL verifikasi surat (QR) — dapat diatur lewat env NEXT_PUBLIC_SITE_URL
function verifyUrl(id: string): string {
  const base = process.env.NEXT_PUBLIC_SITE_URL || process.env.VERCEL_URL ? (process.env.NEXT_PUBLIC_SITE_URL || `https://${process.env.VERCEL_URL}`) : "http://localhost:3000";
  return `${base}/verifikasi/${encodeURIComponent(id)}`;
}

// Membuat surat keterangan resmi (PDF) dari data pengajuan
export async function generateSuratPdf(p: Pengajuan): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([595.28, 841.89]); // A4
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const { width, height } = page.getSize();
  const ink = rgb(0.13, 0.14, 0.18);
  const muted = rgb(0.4, 0.44, 0.52);
  const green = rgb(0.043, 0.42, 0.29);
  const margin = 56;
  let y = height - 60;

  const center = (text: string, size: number, fontRef = font, color = ink) => {
    const w = fontRef.widthOfTextAtSize(text, size);
    page.drawText(text, { x: (width - w) / 2, y, size, font: fontRef, color });
    y -= size + 6;
  };

  const line = (gap = 10) => {
    page.drawLine({ start: { x: margin, y }, end: { x: width - margin, y }, thickness: 1, color: rgb(0.8, 0.83, 0.87) });
    y -= gap;
  };

  // Kop surat
  center("PEMERINTAH KABUPATEN CONTOH", 13, bold);
  center("KECAMATAN CONTOH", 13, bold);
  center("DESA CONTOH", 18, bold, green);
  center("Jl. Contoh No. 1, Kecamatan Contoh · Telp. 0812-3456-7890", 8, font, muted);
  y -= 2;
  page.drawLine({ start: { x: margin, y }, end: { x: width - margin, y }, thickness: 2.5, color: green });
  y -= 26;

  // Judul
  const jenisUpper = p.jenis.toUpperCase();
  center(jenisUpper, 14, bold);
  page.drawText(`Nomor: ${p.id}/DS-SKM/${new Date(p.createdAt).getFullYear()}`, {
    x: margin,
    y,
    size: 10,
    font,
    color: muted
  });
  y -= 34;

  // Pembuka
  const wrap = (text: string, size: number, maxWidth: number, fontRef = font) => {
    const words = text.split(" ");
    const lines: string[] = [];
    let cur = "";
    for (const w of words) {
      const test = cur ? cur + " " + w : w;
      if (fontRef.widthOfTextAtSize(test, size) > maxWidth) {
        lines.push(cur);
        cur = w;
      } else cur = test;
    }
    if (cur) lines.push(cur);
    return lines;
  };

  const paragraph = (text: string, size = 11, gapAfter = 12) => {
    const lines = wrap(text, size, width - margin * 2);
    for (const ln of lines) {
      page.drawText(ln, { x: margin, y, size, font, color: ink });
      y -= size + 5;
    }
    y -= gapAfter;
  };

  paragraph("Yang bertanda tangan di bawah ini, Kepala Desa Contoh, Kecamatan Contoh, Kabupaten Contoh, dengan ini menerangkan bahwa:");

  // Data pemohon
  const fields: [string, string][] = [
    ["Nama", p.nama],
    ["NIK", p.nik],
    ["Alamat", p.alamat],
    ["Keperluan", p.keperluan]
  ];
  for (const [k, v] of fields) {
    page.drawText(`${k}`, { x: margin + 20, y, size: 11, font: bold, color: ink });
    page.drawText(`: ${v}`, { x: margin + 120, y, size: 11, font, color: ink });
    y -= 19;
  }
  y -= 10;

  paragraph(
    `Adalah benar warga Desa Contoh yang berdomisili di wilayah tersebut. Surat keterangan ini dibuat untuk keperluan ${p.keperluan.toLowerCase()}. Demikian surat keterangan ini dibuat dengan sebenarnya untuk dipergunakan sebagaimana mestinya.`
  );

  y -= 6;

  // Tanda tangan
  const tgl = new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  const sigX = width - margin - 190;
  page.drawText(`Contoh, ${tgl}`, { x: sigX, y, size: 11, font, color: ink });
  y -= 18;
  page.drawText("Kepala Desa Contoh", { x: sigX, y, size: 11, font: bold, color: ink });
  y -= 70;
  page.drawText("H. Suryanto, S.E.", { x: sigX, y, size: 11, font: bold, color: ink });
  page.drawLine({ start: { x: sigX, y: y + 13 }, end: { x: sigX + 170, y: y + 13 }, thickness: 0.8, color: muted });

  // Footer
  page.drawText("Dokumen ini diterbitkan secara elektronik melalui Portal Layanan Desa Contoh.", {
    x: margin,
    y: 48,
    size: 8,
    font,
    color: muted
  });
    page.drawText(`Status: ${p.status.toUpperCase()} · ID: ${p.id}`, { x: margin, y: 36, size: 8, font, color: muted });

  // QR verifikasi keaslian surat
  try {
    const qrDataUrl = await QRCode.toDataURL(verifyUrl(p.id), { margin: 1, width: 240 });
    const png = await doc.embedPng(qrDataUrl);
    const qs = 84;
    page.drawImage(png, { x: width - margin - qs, y: 70, width: qs, height: qs });
    page.drawText("Scan untuk verifikasi", { x: width - margin - qs - 8, y: 58, size: 7, font, color: muted });
  } catch {
    /* QR opsional */
  }

  return await doc.save();
}

// ============================================================
//  PDF: Laporan Realisasi APBDes
// ============================================================
export async function generateLaporanPdf(rows: { name: string; anggaran: number; realisasi: number }[], periodeLabel: string): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([595.28, 841.89]);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const { width, height } = page.getSize();
  const ink = rgb(0.13, 0.14, 0.18);
  const muted = rgb(0.4, 0.44, 0.52);
  const green = rgb(0.043, 0.42, 0.29);
  const margin = 56;
  let y = height - 60;
  const rp = (n: number) => "Rp " + new Intl.NumberFormat("id-ID").format(Math.round(n));

  const center = (t: string, s: number, f = font, c = ink) => {
    const w = f.widthOfTextAtSize(t, s);
    page.drawText(t, { x: (width - w) / 2, y, size: s, font: f, color: c });
    y -= s + 6;
  };

  center("PEMERINTAH KABUPATEN CONTOH", 12, bold);
  center("KECAMATAN CONTOH", 12, bold);
  center("DESA CONTOH", 17, bold, green);
  center("LAPORAN REALISASI PELAKSANAAN APBDes", 12, bold);
  center(periodeLabel, 10, font, muted);
  y -= 6;
  page.drawLine({ start: { x: margin, y }, end: { x: width - margin, y }, thickness: 2, color: green });
  y -= 22;

  const colX = [margin, margin + 230, margin + 350, margin + 470];
  const head = ["Bidang", "Anggaran", "Realisasi", "%"];
  head.forEach((h, i) => page.drawText(h, { x: colX[i], y, size: 10, font: bold, color: ink }));
  y -= 6;
  page.drawLine({ start: { x: margin, y }, end: { x: width - margin, y }, thickness: 0.8, color: muted });
  y -= 16;

  let totalA = 0, totalR = 0;
  for (const row of rows) {
    totalA += row.anggaran; totalR += row.realisasi;
    const pct = row.anggaran ? Math.round((row.realisasi / row.anggaran) * 100) : 0;
    page.drawText(row.name.slice(0, 40), { x: colX[0], y, size: 9, font, color: ink });
    page.drawText(rp(row.anggaran), { x: colX[1], y, size: 9, font, color: ink });
    page.drawText(rp(row.realisasi), { x: colX[2], y, size: 9, font, color: ink });
    page.drawText(pct + "%", { x: colX[3], y, size: 9, font, color: ink });
    y -= 18;
  }
  y -= 4;
  page.drawLine({ start: { x: margin, y }, end: { x: width - margin, y }, thickness: 0.8, color: muted });
  y -= 16;
  page.drawText("TOTAL", { x: colX[0], y, size: 10, font: bold, color: ink });
  page.drawText(rp(totalA), { x: colX[1], y, size: 10, font: bold, color: ink });
  page.drawText(rp(totalR), { x: colX[2], y, size: 10, font: bold, color: ink });
  page.drawText((totalA ? Math.round((totalR / totalA) * 100) : 0) + "%", { x: colX[3], y, size: 10, font: bold, color: green });

  const tgl = new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  page.drawText("Dicetak: " + tgl + " · Portal Desa Contoh", { x: margin, y: 40, size: 8, font, color: muted });
  return await doc.save();
}

// ============================================================
//  PDF: Produk Hukum (halaman sampul dokumen)
// ============================================================
export async function generateProdukHukumPdf(item: { no: string; nama: string; jenis: string; tahun: string }): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([595.28, 841.89]);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const { width, height } = page.getSize();
  const ink = rgb(0.13, 0.14, 0.18);
  const muted = rgb(0.4, 0.44, 0.52);
  const green = rgb(0.043, 0.42, 0.29);
  let y = height - 90;
  const center = (t: string, s: number, f = font, c = ink) => {
    const w = f.widthOfTextAtSize(t, s);
    page.drawText(t, { x: (width - w) / 2, y, size: s, font: f, color: c });
    y -= s + 8;
  };
  center("PEMERINTAH KABUPATEN CONTOH", 12, bold);
  center("KECAMATAN CONTOH — DESA CONTOH", 12, bold);
  y -= 6;
  page.drawLine({ start: { x: 56, y }, end: { x: width - 56, y }, thickness: 2, color: green });
  y -= 60;
  center(item.jenis.toUpperCase(), 20, bold, green);
  center("Nomor: " + item.no, 12, bold);
  y -= 40;
  const words = item.nama.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) { const test = cur ? cur + " " + w : w; if (bold.widthOfTextAtSize(test, 16) > width - 120) { lines.push(cur); cur = w; } else cur = test; }
  if (cur) lines.push(cur);
  for (const ln of lines) center(ln, 16, bold);
  y -= 40;
  center("Tahun " + item.tahun, 12, font, muted);
  center("Dokumen ini merupakan salinan resmi produk hukum Desa Contoh.", 10, font, muted);
  return await doc.save();
}