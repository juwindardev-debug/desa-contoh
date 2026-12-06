// ============================================================
//  Data Desa Contoh (data contoh/dummy)
//  Konten orisinal (sintesis riset), dipakai untuk template premium
// ============================================================

export const village = {
  name: "Desa Contoh",
  shortName: "Contoh",
  tagline: "Desa Digital, Guyub & Berdaya",
  motto: "Cahaya Desa, Hangat & Terpercaya",
  kecamatan: "Kecamatan Contoh",
  kabupaten: "Kabupaten Contoh",
  provinsi: "Provinsi Contoh",
  address: "Jl. Contoh No. 1, Kecamatan Contoh, Kabupaten Contoh 00000",
  phone: "0812-3456-7890",
  whatsapp: "6281234567890",
  email: "pemdes@contoh.desa.id",
  jamKerja: "Senin–Jumat, 08.00–16.00 WIB",
  mapsUrl: "#",
  social: {
    facebook: "https://facebook.com",
    instagram: "https://instagram.com",
    youtube: "https://youtube.com",
    tiktok: "https://tiktok.com"
  }
};

export type NavItem = { label: string; href?: string; children?: NavItem[]; desc?: string };

// Menu bertingkat — dirancang orisinal & lengkap (mendukung multi-level)
export const navTree: NavItem[] = [
  { label: "Beranda", href: "/" },
  {
    label: "Profil",
    children: [
      { label: "Sekilas Desa", href: "/profil" },
      { label: "Sejarah & Budaya", href: "/profil/sejarah" },
      { label: "Visi, Misi & Nilai", href: "/profil/visi-misi" },
      { label: "Geografi & Wilayah", href: "/profil/wilayah" },
      { label: "Demografi & Statistik", href: "/statistik" }
    ]
  },
  {
    label: "Pemerintahan",
    children: [
      { label: "Aparatur & Perangkat", href: "/pemerintahan/aparatur" },
      { label: "Lembaga Kemasyarakatan", href: "/pemerintahan/lembaga" },
      { label: "BPD", href: "/pemerintahan/bpd" },
      { label: "Tata Kelola & SOP", href: "/pemerintahan/tata-kelola" }
    ]
  },
  {
    label: "Informasi",
    children: [
      { label: "Berita Desa", href: "/berita" },
      { label: "Pengumuman", href: "/pengumuman" },
      { label: "Agenda Kegiatan", href: "/agenda" },
      { label: "Galeri", href: "/galeri" },
      { label: "Produk Hukum", href: "/informasi/produk-hukum" },
      { label: "PPID / Keterbukaan Informasi", href: "/informasi/ppid" }
    ]
  },
  {
    label: "Keuangan",
    children: [
      { label: "Transparansi APBDes", href: "/transparansi" },
      { label: "Proyek Pembangunan", href: "/pembangunan" },
      {
        label: "Laporan Realisasi",
        children: [
          { label: "Semester I", href: "/keuangan/laporan?periode=1" },
          { label: "Semester II", href: "/keuangan/laporan?periode=2" },
          { label: "Akhir Tahun", href: "/keuangan/laporan?periode=akhir" }
        ]
      }
    ]
  },
  {
    label: "Potensi",
    children: [
      { label: "Destinasi Wisata", href: "/potensi/wisata" },
      { label: "UMKM & Produk", href: "/potensi/umkm" },
      { label: "BUMDes", href: "/potensi/bumdes" },
      { label: "Investasi & Kemitraan", href: "/potensi/investasi" }
    ]
  },
  {
    label: "Pelayanan",
    children: [
      { label: "Layanan Mandiri", href: "/layanan" },
      { label: "Lacak Status", href: "/layanan?tab=lacak" },
      { label: "Info & Syarat", href: "/layanan?tab=info" },
      { label: "Pengaduan & Aspirasi", href: "/pengaduan" },
      { label: "Kontak & Jam Layanan", href: "/kontak" }
    ]
  },
  { label: "Dashboard", href: "/dashboard" }
];

// Flatten rekursif untuk footer / menu cepat
export function flattenNav(items: NavItem[] = navTree): { label: string; href: string }[] {
  const out: { label: string; href: string }[] = [];
  const walk = (list: NavItem[]) => {
    for (const it of list) {
      if (it.href) out.push({ label: it.label, href: it.href });
      if (it.children) walk(it.children);
    }
  };
  walk(items);
  return out;
}
export const allNavLinks = flattenNav();

// Angka ringkasan terpusat — dipakai di beranda, profil, dan halaman terkait agar konsisten.
// Catatan: nilai ini adalah data contoh/simulasi (bukan data desa nyata).
export const ringkasan = {
  penduduk: 12480,
  kk: 3860,
  umkmAktif: 214,
  prestasiTotal: 5 // disejajarkan dengan jumlah penghargaan yang benar-benar tercatat di `prestasi`
};

export const heroStats = [
  { label: "Jiwa penduduk", value: ringkasan.penduduk, suffix: "+", icon: "users" },
  { label: "Kepala keluarga", value: ringkasan.kk, suffix: "", icon: "home" },
  { label: "UMKM aktif", value: ringkasan.umkmAktif, suffix: "", icon: "store" },
  { label: "Prestasi desa", value: ringkasan.prestasiTotal, suffix: "", icon: "award" }
];

export const highlights = [
  {
    icon: "wifi",
    title: "Desa Digital Percontohan",
    desc: "Layanan surat online, lapak UMKM digital, dan jaringan fiber optik milik desa menjangkau seluruh dusun.",
    href: "/layanan"
  },
  {
    icon: "leaf",
    title: "Wisata & Ekonomi Hijau",
    desc: "Kampung wisata budaya, agrowisata, dan pengelolaan sampah mandiri yang berkelanjutan.",
    href: "/potensi/wisata"
  },
  {
    icon: "shield",
    title: "Transparan & Akuntabel",
    desc: "APBDes, realisasi anggaran, dan proyek pembangunan dipublikasikan terbuka setiap triwulan.",
    href: "/transparansi"
  },
  {
    icon: "heart",
    title: "Layanan Warga Cepat",
    desc: "Pengajuan administrasi kependudukan tanpa antre, plus kanal pengaduan warga 24 jam.",
    href: "/layanan"
  }
];

export const profil = {
  sejarah: [
    "Nama Contoh digunakan sebagai desa percontohan (dummy) untuk keperluan demonstrasi. Berdasarkan catatan sesepuh, wilayah ini mulai dibuka pada awal abad ke-20 oleh para petani dari lereng perbukitan yang mencari tanah subur di tepi sungai.",
    "Sejak era kemerdekaan, Contoh berkembang menjadi sentra pertanian padi dan hortikultura. Memasuki era digital, desa mulai mentransformasi layanan publiknya melalui Sistem Informasi Desa, hingga kini dikenal sebagai salah satu desa digital percontohan di Kabupaten Contoh.",
    "Hari ini, Contoh memadukan kearifan lokal dengan inovasi: dari Pasar Setaman yang menghidupkan ekonomi warga, hingga program agrowisata dan pengelolaan sampah berbasis masyarakat."
  ],
  visi: "Terwujudnya Desa Contoh yang Maju, Mandiri, Digital, dan Berkelanjutan berlandaskan gotong royong serta kearifan lokal.",
  misi: [
    "Meningkatkan tata kelola pemerintahan desa yang transparan, akuntabel, dan berbasis digital.",
    "Mengembangkan ekonomi kerakyatan melalui UMKM, BUMDes, dan desa wisata.",
    "Meningkatkan kualitas SDM melalui pendidikan, pelatihan digital, dan kesehatan masyarakat.",
    "Melestarikan budaya dan lingkungan hidup untuk pembangunan yang berkelanjutan.",
    "Memperkuat infrastruktur dasar dan konektivitas antar-dusun."
  ],
  potensi: [
    { label: "Pertanian padi & hortikultura", value: "612 Ha" },
    { label: "Kampung wisata budaya", value: "3 dusun" },
    { label: "UMKM & industri rumahan", value: "214 unit" },
    { label: "BUMDes aktif", value: "2 unit" }
  ]
};

export type Perangkat = {
  nama: string;
  jabatan: string;
  foto?: string;
};

export const perangkat: Perangkat[] = [
  { nama: "H. Suryanto, S.E.", jabatan: "Kepala Desa", foto: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&q=80" },
  { nama: "Dwi Prasetyo, S.Sos.", jabatan: "Sekretaris Desa", foto: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&q=80" },
  { nama: "Rina Wulandari, A.Md.", jabatan: "Kaur Keuangan", foto: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=400&q=80" },
  { nama: "Agus Setiawan", jabatan: "Kaur Tata Usaha & Umum", foto: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80" },
  { nama: "Sri Mulyani, S.Pd.", jabatan: "Kasi Kesejahteraan", foto: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&q=80" },
  { nama: "Bambang Hermawan", jabatan: "Kasi Pelayanan", foto: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&q=80" },
  { nama: "Fitri Handayani", jabatan: "Kaur Perencanaan", foto: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&q=80" },
  { nama: "Joko Susilo", jabatan: "Kader Digital", foto: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&q=80" }
];

export const lembaga = [
  { nama: "BPD", ketua: "Sutrisno", anggota: 9 },
  { nama: "LPMD", ketua: "Hadi Purnomo", anggota: 11 },
  { nama: "TP-PKK", ketua: "Hj. Siti Aminah", anggota: 24 },
  { nama: "Karang Taruna", ketua: "Rizky Ramadhan", anggota: 38 },
  { nama: "BUMDes Maju Bersama", ketua: "Eko Wijaya", anggota: 7 }
];

// ============ STATISTIK ============
export const statistik = {
  penduduk: {
    total: 12480,
    lakiLaki: 6210,
    perempuan: 6270,
    kk: 3860
  },
  usia: [
    { group: "0–14 th", laki: 1420, perempuan: 1380 },
    { group: "15–29 th", laki: 1560, perempuan: 1605 },
    { group: "30–44 th", laki: 1490, perempuan: 1510 },
    { group: "45–59 th", laki: 1120, perempuan: 1180 },
    { group: "60+ th", laki: 620, perempuan: 595 }
  ],
  pendidikan: [
    { name: "SD/Sederajat", value: 3420 },
    { name: "SMP/Sederajat", value: 2980 },
    { name: "SMA/SMK", value: 3860 },
    { name: "Diploma/S1", value: 1180 },
    { name: "S2+", value: 180 },
    { name: "Belum/Tidak sekolah", value: 860 }
  ],
  pekerjaan: [
    { name: "Petani", value: 3120 },
    { name: "Karyawan swasta", value: 1840 },
    { name: "Wiraswasta/UMKM", value: 1560 },
    { name: "Buruh", value: 1280 },
    { name: "PNS/TNI/Polri", value: 420 },
    { name: "Jasa & lainnya", value: 820 }
  ],
  agama: [
    { name: "Islam", value: 11640 },
    { name: "Kristen", value: 540 },
    { name: "Katolik", value: 240 },
    { name: "Hindu", value: 40 },
    { name: "Buddha", value: 20 }
  ]
};

// ============ TRANSPARANSI APBDES ============
export const apbdes = {
  tahun: 2026,
  totalPendapatan: 2_845_000_000,
  totalBelanja: 2_760_000_000,
  realisasiPendapatan: 2_610_000_000,
  realisasiBelanja: 2_142_000_000,
  pendapatan: [
    { name: "Dana Desa", anggaran: 1_050_000_000, realisasi: 1_050_000_000 },
    { name: "Alokasi Dana Desa", anggaran: 620_000_000, realisasi: 588_000_000 },
    { name: "Bagi Hasil Pajak", anggaran: 180_000_000, realisasi: 142_000_000 },
    { name: "Pendapatan Asli Desa", anggaran: 340_000_000, realisasi: 268_000_000 },
    { name: "Bantuan Keuangan", anggaran: 520_000_000, realisasi: 432_000_000 },
    { name: "Lain-lain", anggaran: 135_000_000, realisasi: 130_000_000 }
  ],
  belanja: [
    { name: "Penyelenggaraan Pemerintahan", anggaran: 980_000_000, realisasi: 812_000_000 },
    { name: "Pembangunan Desa", anggaran: 760_000_000, realisasi: 540_000_000 },
    { name: "Pembinaan Kemasyarakatan", anggaran: 340_000_000, realisasi: 296_000_000 },
    { name: "Pemberdayaan Masyarakat", anggaran: 410_000_000, realisasi: 322_000_000 },
    { name: "Penanggulangan Bencana", anggaran: 270_000_000, realisasi: 172_000_000 }
  ],
  proyek: [
    { nama: "Paving jalan dusun Krajan", pagu: 320_000_000, progres: 100, status: "Selesai" },
    { nama: "Renovasi Posyandu Melati", pagu: 145_000_000, progres: 100, status: "Selesai" },
    { nama: "Pembangunan embung air bersih", pagu: 260_000_000, progres: 68, status: "Berjalan" },
    { nama: "Digitalisasi & CCTV desa", pagu: 95_000_000, progres: 85, status: "Berjalan" },
    { nama: "Rehabilitasi Pasar Setaman", pagu: 180_000_000, progres: 42, status: "Berjalan" }
  ]
};

// ============ POTENSI & WISATA ============
export type Wisata = {
  slug: string;
  nama: string;
  kategori: string;
  desc: string;
  image: string;
  rating: number;
  harga: string;
};

export const wisata: Wisata[] = [
  {
    slug: "pasar-setaman",
    nama: "Pasar Setaman",
    kategori: "Kuliner & Budaya",
    desc: "Pasar tematik tradisional dengan jajanan Jawa autentik, pertunjukan seni, dan suasana kampung yang hangat.",
    image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&q=80",
    rating: 4.9,
    harga: "Gratis"
  },
  {
    slug: "agrowisata-beringin",
    nama: "Agrowisata Beringin",
    kategori: "Edukasi Alam",
    desc: "Belajar bercocok tanam, memetik buah, dan mengenal irigasi tenaga surya di hamparan sawah hijau.",
    image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1200&q=80",
    rating: 4.8,
    harga: "Rp 15.000"
  },
  {
    slug: "museum-saka",
    nama: "Museum Saka",
    kategori: "Sejarah",
    desc: "Koleksi fosil dan artefak purbakala yang menceritakan jejak kehidupan leluhur di sekitar desa.",
    image: "https://images.unsplash.com/photo-1566127444979-b3d2b654e3d7?w=1200&q=80",
    rating: 4.7,
    harga: "Rp 10.000"
  },
  {
    slug: "kampung-lontar",
    nama: "Kampung Lontar",
    kategori: "Edukasi Budaya",
    desc: "Workshop menulis aksara Jawa di atas daun lontar, diwariskan turun-temurun oleh maestro desa.",
    image: "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=1200&q=80",
    rating: 4.9,
    harga: "Rp 25.000"
  },
  {
    slug: "sendang-wilis",
    nama: "Sendang Wilis",
    kategori: "Wisata Alam",
    desc: "Mata air jernih di kaki perbukitan, cocok untuk relaksasi dan susur sungai bersama keluarga.",
    image: "https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?w=1200&q=80",
    rating: 4.6,
    harga: "Rp 8.000"
  },
  {
    slug: "homestay-karya-muda",
    nama: "Homestay Karya Muda",
    kategori: "Penginapan",
    desc: "Menginap nyaman di rumah warga, merasakan kehidupan desa, dan kuliner masakan rumahan.",
    image: "https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=1200&q=80",
    rating: 4.8,
    harga: "Rp 150.000/malam"
  }
];

export const umkm = [
  { nama: "Kopi Robusta Contoh", kategori: "Kuliner", harga: "Rp 35.000", image: "https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=600&q=80" },
  { nama: "Batik Tulis Wilis", kategori: "Kriya", harga: "Rp 250.000", image: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&q=80" },
  { nama: "Madu Hutan Asli", kategori: "Pertanian", harga: "Rp 85.000", image: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=600&q=80" },
  { nama: "Keripik Pisang Renyah", kategori: "Snack", harga: "Rp 18.000", image: "https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=600&q=80" },
  { nama: "Anyaman Bambu", kategori: "Kriya", harga: "Rp 45.000", image: "https://images.unsplash.com/photo-1595425970377-c9703cf48b6d?w=600&q=80" },
  { nama: "Beras Organik Premium", kategori: "Pertanian", harga: "Rp 70.000", image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&q=80" }
];

// ============ BERITA & PENGUMUMAN ============
export type Berita = {
  slug: string;
  judul: string;
  kategori: string;
  tanggal: string;
  ringkas: string;
  image: string;
  penulis: string;
  isi: string[];
};

export const berita: Berita[] = [
  {
    slug: "peluncuran-lapak-digital",
    judul: "Desa Contoh Resmi Luncurkan Lapak Digital untuk UMKM Warga",
    kategori: "Ekonomi",
    tanggal: "2026-12-04",
    ringkas: "Platform lapak desa memudahkan 214 pelaku UMKM memasarkan produk secara online, lengkap dengan pembayaran digital dan antar-jemput ojek desa.",
    image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200&q=80",
    penulis: "Tim Redaksi Desa",
    isi: [
      "Pemerintah Desa Contoh resmi meluncurkan Lapak Digital Desa pada Kamis (4/12). Platform ini dirancang untuk membantu para pelaku UMKM menjangkau pasar yang lebih luas tanpa harus meninggalkan desa.",
      "Melalui lapak digital, warga dapat memasarkan produk seperti kopi, batik, madu, hingga anyaman bambu. Sistem pembayaran digital dan layanan antar-jemput berbasis ojek desa turut diintegrasikan agar transaksi berjalan mudah.",
      "Kepala Desa menyampaikan bahwa inisiatif ini merupakan bagian dari transformasi digital desa yang berfokus pada peningkatan ekonomi kerakyatan dan kesejahteraan warga."
    ]
  },
  {
    slug: "Contoh-juara-desa-digital",
    judul: "Contoh Raih Penghargaan Desa Digital Unggulan Tingkat Provinsi",
    kategori: "Prestasi",
    tanggal: "2026-11-22",
    ringkas: "Berkat ekosistem layanan digital yang terintegrasi, Contoh dinobatkan sebagai Desa Digital Unggulan dan menjadi rujukan studi tiru desa lain.",
    image: "https://images.unsplash.com/photo-1531482615713-2afd69097998?w=1200&q=80",
    penulis: "Humas Desa",
    isi: [
      "Desa Contoh kembali menorehkan prestasi dengan meraih penghargaan Desa Digital Unggulan tingkat provinsi. Penilaian mencakup tata kelola layanan publik, transparansi anggaran, dan pemberdayaan ekonomi berbasis teknologi.",
      "Juri menilai integrasi antara Sistem Informasi Desa, lapak UMKM, chatbot layanan warga, dan pemantauan lingkungan sebagai praktik baik yang layak direplikasi.",
      "Penghargaan ini menjadi motivasi bagi pemerintah desa untuk terus berinovasi dan memperluas manfaat digitalisasi bagi seluruh warga."
    ]
  },
  {
    slug: "musyawarah-desa-2027",
    judul: "Musyawarah Desa Tetapkan Prioritas Pembangunan Tahun 2027",
    kategori: "Pemerintahan",
    tanggal: "2026-11-15",
    ringkas: "Warga dan tokoh masyarakat bersepakat memprioritaskan infrastruktur air bersih, digitalisasi layanan, dan penguatan desa wisata.",
    image: "https://images.unsplash.com/photo-1573164713988-8665fc963095?w=1200&q=80",
    penulis: "Sekretariat Desa",
    isi: [
      "Musyawarah Desa (Musdes) yang digelar di Balai Desa Contoh menetapkan prioritas pembangunan untuk tahun anggaran 2027. Forum dihadiri perwakilan dusun, BPD, LPMD, dan tokoh masyarakat.",
      "Tiga prioritas utama yang disepakati adalah penyediaan air bersih, perluasan layanan digital, serta pengembangan desa wisata berbasis budaya.",
      "Hasil musyawarah akan dituangkan dalam RKPDes dan menjadi dasar penyusunan APBDes tahun berikutnya."
    ]
  },
  {
    slug: "pelatihan-digital-marketing",
    judul: "Pelatihan Digital Marketing untuk Pemuda dan Pelaku UMKM",
    kategori: "Pemberdayaan",
    tanggal: "2026-11-02",
    ringkas: "Sebanyak 60 pemuda desa mengikuti pelatihan konten kreatif dan pemasaran online bersama kampus mitra.",
    image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&q=80",
    penulis: "Kader Digital",
    isi: [
      "Dalam upaya meningkatkan literasi digital, pemerintah desa menggelar pelatihan digital marketing bagi pemuda dan pelaku UMKM selama dua hari.",
      "Materi meliputi pembuatan konten kreatif, fotografi produk, hingga strategi pemasaran media sosial. Kegiatan ini merupakan hasil kolaborasi dengan program KKN kampus mitra.",
      "Peserta diharapkan mampu mengelola kanal pemasaran digital secara mandiri dan meningkatkan penjualan produk desa."
    ]
  },
  {
    slug: "kerja-bakti-sungai",
    judul: "Gotong Royong Bersihkan Sungai, Wujud Kepedulian Lingkungan",
    kategori: "Lingkungan",
    tanggal: "2026-10-18",
    ringkas: "Ratusan warga bersama karang taruna membersihkan aliran sungai dan menanam pohon di bantaran.",
    image: "https://images.unsplash.com/photo-1618477388954-7852f32655ec?w=1200&q=80",
    penulis: "Tim Redaksi Desa",
    isi: [
      "Semangat gotong royong kembali ditunjukkan warga Contoh dalam aksi bersih-bersih sungai yang melibatkan ratusan relawan.",
      "Selain membersihkan sampah, kegiatan ini juga diisi dengan penanaman pohon di sepanjang bantaran sungai untuk mencegah erosi dan menjaga ekosistem.",
      "Program ini merupakan bagian dari komitmen desa menuju pengelolaan lingkungan yang berkelanjutan."
    ]
  },
  {
    slug: "posyandu-layanan-kesehatan",
    judul: "Posyandu Melati Hadirkan Layanan Kesehatan Terpadu Gratis",
    kategori: "Kesehatan",
    tanggal: "2026-10-05",
    ringkas: "Layanan posyandu kini dilengkapi pemeriksaan kesehatan lansia dan konsultasi gizi bagi ibu dan anak.",
    image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1200&q=80",
    penulis: "Kasi Kesejahteraan",
    isi: [
      "Posyandu Melati Desa Contoh menghadirkan layanan kesehatan terpadu gratis bagi warga setiap bulan.",
      "Layanan mencakup pemeriksaan ibu hamil, tumbuh kembang anak, imunisasi, hingga skrining kesehatan lansia dan konsultasi gizi.",
      "Program ini didukung tenaga kesehatan puskesmas pembantu dan kader posyandu yang berdedikasi."
    ]
  }
];

export const pengumuman = [
  { judul: "Pencairan BLT Dana Desa Tahap IV", tanggal: "2026-12-08", tag: "Bantuan" },
  { judul: "Jadwal Pelayanan Administrasi Libur Natal & Tahun Baru", tanggal: "2026-12-06", tag: "Layanan" },
  { judul: "Pendaftaran Program Pelatihan Menjahit Gratis", tanggal: "2026-12-02", tag: "Pemberdayaan" },
  { judul: "Pemeliharaan Jaringan Air Bersih Dusun Krajan", tanggal: "2026-11-28", tag: "Infrastruktur" }
];

export const agenda = [
  { tanggal: "12 Des 2026", judul: "Posyandu Balita & Lansia", lokasi: "Balai Desa", waktu: "08.00 WIB" },
  { tanggal: "18 Des 2026", judul: "Pasar Setaman Spesial Akhir Tahun", lokasi: "Lapangan Contoh", waktu: "15.00 WIB" },
  { tanggal: "22 Des 2026", judul: "Musyawarah RKPDes 2027", lokasi: "Aula Desa", waktu: "09.00 WIB" },
  { tanggal: "28 Des 2026", judul: "Festival Budaya Lontar", lokasi: "Kampung Lontar", waktu: "10.00 WIB" }
];

// ============ LAYANAN WARGA ============
export const layanan = [
  { nama: "Surat Keterangan Domisili", durasi: "1 hari", syarat: ["KTP & KK", "Pengantar RT/RW"], icon: "fileText" },
  { nama: "Surat Keterangan Usaha (SKU)", durasi: "1 hari", syarat: ["KTP & KK", "Foto tempat usaha"], icon: "store" },
  { nama: "Surat Keterangan Tidak Mampu", durasi: "1 hari", syarat: ["KTP & KK", "Pengantar RT/RW"], icon: "fileText" },
  { nama: "Surat Pengantar Nikah", durasi: "2 hari", syarat: ["KTP & KK", "Akta lahir", "Pas foto"], icon: "heart" },
  { nama: "Izin Keramaian", durasi: "2 hari", syarat: ["KTP", "Proposal kegiatan"], icon: "shield" },
  { nama: "Legalisasi Dokumen", durasi: "Sama hari", syarat: ["Dokumen asli", "KTP"], icon: "fileText" }
];

export const faq = [
  {
    q: "Bagaimana cara mengajukan surat secara online?",
    a: "Warga dapat mengakses menu Layanan Mandiri di portal desa, mengisi formulir, mengunggah dokumen (KTP & KK), lalu memantau status permohonan. Surat dapat diambil di kantor desa atau dikirim melalui email."
  },
  {
    q: "Apakah layanan administrasi desa dikenakan biaya?",
    a: "Seluruh layanan administrasi dasar di Desa Contoh GRATIS, sesuai amanat undang-undang. Tidak ada pungutan liar dalam bentuk apa pun."
  },
  {
    q: "Berapa lama proses pembuatan surat?",
    a: "Sebagian besar surat selesai dalam 1 hari kerja. Untuk surat tertentu seperti pengantar nikah, proses maksimal 2 hari kerja."
  },
  {
    q: "Bagaimana cara menyampaikan pengaduan atau aspirasi?",
    a: "Warga dapat menggunakan formulir pengaduan pada bagian Layanan & Pengaduan di website ini, atau menghubungi nomor WhatsApp resmi desa pada jam kerja."
  },
  {
    q: "Apakah data APBDes bisa diakses publik?",
    a: "Ya. Transparansi anggaran merupakan komitmen desa. Ringkasan APBDes dan realisasinya dipublikasikan pada menu Transparansi dan diperbarui setiap triwulan."
  }
];

// ============ PRESTASI ============
export const prestasi = [
  { tahun: "2026", judul: "Desa Digital Unggulan Tingkat Provinsi" },
  { tahun: "2025", judul: "Juara I Desa Wisata Kategori Digital — Kabupaten" },
  { tahun: "2025", judul: "Desa Mandiri (IDM) — Kategori Maju" },
  { tahun: "2024", judul: "Penghargaan Kampung Iklim (ProKlim) Pratama" },
  { tahun: "2024", judul: "Juara II Lomba Inovasi Pelayanan Desa" }
];

// ============ DASHBOARD DIGITAL (IoT) ============
export const dashboard = {
  cuaca: { suhu: 29, kondisi: "Cerah Berawan", kelembapan: 74, angin: "8 km/j" },
  banjir: { status: "Normal", tinggiAir: 62, siaga: 150, unit: "cm" },
  udara: { aqi: 42, label: "Baik" },
  sampah: { terkelola: 82, unit: "%" }
};

export const quickLinks = [
  { label: "Layanan Mandiri", desc: "Ajukan surat online", icon: "fileText", href: "/layanan" },
  { label: "Info & Syarat", desc: "Persyaratan layanan", icon: "shield", href: "/layanan?tab=info" },
  { label: "Lapak UMKM", desc: "Belanja produk desa", icon: "store", href: "/lapak" },
  { label: "Pengaduan", desc: "Sampaikan aspirasi", icon: "message", href: "/pengaduan" }
];
