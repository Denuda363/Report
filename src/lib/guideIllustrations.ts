export type DiagramPrimitive =
  | {
      type: 'rect';
      x: number;
      y: number;
      w: number;
      h: number;
      rx?: number;
      fill?: string;
      stroke?: string;
      strokeWidth?: number;
      dash?: boolean;
    }
  | {
      type: 'line';
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      stroke?: string;
      strokeWidth?: number;
      dash?: boolean;
    }
  | {
      type: 'arrow';
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      color?: string;
    }
  | {
      type: 'badge';
      x: number;
      y: number;
      w: number;
      h: number;
      text: string;
      bg: string;
      fg: string;
      fontSize?: number;
    }
  | {
      type: 'callout';
      cx: number;
      cy: number;
      num: string;
      bg?: string;
      fg?: string;
    }
  | {
      type: 'text';
      x: number;
      y: number;
      text: string;
      size?: number;
      bold?: boolean;
      color?: string;
      align?: 'left' | 'center' | 'right';
    }
  | {
      type: 'check';
      cx: number;
      cy: number;
      checked?: boolean;
      label?: string;
      labelColor?: string;
    }
  | {
      type: 'dot';
      cx: number;
      cy: number;
      r?: number;
      color: string;
    };

export interface GuideIllustrationSpec {
  figureCode: string;
  caption: string;
  primitives: DiagramPrimitive[];
}

const escapeXml = (str: string) =>
  str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const GUIDE_ILLUSTRATIONS: Record<string, GuideIllustrationSpec> = {
  // =========================================================================
  // BAB 1: PENGENALAN APLIKASI & GAMBARAN UMUM SISTEM
  // =========================================================================
  '1.1': {
    figureCode: 'Gambar 1.1',
    caption: 'Akses resmi aplikasi melalui https://Report-logistik.ai.studio beserta tiga keunggulan utama ReportPro lintas perangkat.',
    primitives: [
      { type: 'rect', x: 8, y: 6, w: 544, h: 20, rx: 6, fill: '#0f172a' },
      { type: 'badge', x: 14, y: 9, w: 86, h: 14, text: 'LINK AKSES', bg: '#10b981', fg: '#0f172a', fontSize: 7.4 },
      { type: 'rect', x: 106, y: 9, w: 320, h: 14, rx: 4, fill: '#1e293b', stroke: '#34d399' },
      { type: 'text', x: 114, y: 18.5, text: 'https://Report-logistik.ai.studio', size: 8.5, bold: true, color: '#6ee7b7' },
      { type: 'badge', x: 432, y: 9, w: 114, h: 14, text: 'Buka di Browser / HP', bg: '#334155', fg: '#e2e8f0', fontSize: 7.4 },

      { type: 'rect', x: 8, y: 32, w: 164, h: 72, rx: 7, fill: '#ffffff', stroke: '#cbd5e1' },
      { type: 'rect', x: 8, y: 32, w: 164, h: 18, rx: 5, fill: '#0f172a' },
      { type: 'callout', cx: 22, cy: 41, num: '1', bg: '#10b981', fg: '#0f172a' },
      { type: 'text', x: 34, y: 44, text: 'KECEPATAN INPUT', size: 8.5, bold: true, color: '#ffffff' },
      { type: 'text', x: 18, y: 62, text: 'Antrean + Ke List', size: 9.5, bold: true, color: '#0f172a' },
      { type: 'text', x: 18, y: 74, text: 'Puluhan item diperiksa dulu', size: 8, color: '#475569' },
      { type: 'badge', x: 18, y: 82, w: 144, h: 16, text: 'Simpan Semua (1 Klik)', bg: '#ecfdf5', fg: '#065f46', fontSize: 8 },

      { type: 'arrow', x1: 176, y1: 68, x2: 194, y2: 68, color: '#10b981' },

      { type: 'rect', x: 198, y: 32, w: 164, h: 72, rx: 7, fill: '#ffffff', stroke: '#cbd5e1' },
      { type: 'rect', x: 198, y: 32, w: 164, h: 18, rx: 5, fill: '#0f172a' },
      { type: 'callout', cx: 212, cy: 41, num: '2', bg: '#10b981', fg: '#0f172a' },
      { type: 'text', x: 224, y: 44, text: 'MINIM SALAH CATAT', size: 8.5, bold: true, color: '#ffffff' },
      { type: 'check', cx: 214, cy: 61, checked: true, label: 'Auto-Sync Barang Datang' },
      { type: 'check', cx: 214, cy: 75, checked: true, label: 'Peringatan Bottom Stock' },
      { type: 'badge', x: 208, y: 83, w: 144, h: 15, text: 'Stok Kritis Terpantau', bg: '#fffbeb', fg: '#92400e', fontSize: 8 },

      { type: 'arrow', x1: 366, y1: 68, x2: 384, y2: 68, color: '#10b981' },

      { type: 'rect', x: 388, y: 32, w: 164, h: 72, rx: 7, fill: '#ffffff', stroke: '#cbd5e1' },
      { type: 'rect', x: 388, y: 32, w: 164, h: 18, rx: 5, fill: '#0f172a' },
      { type: 'callout', cx: 402, cy: 41, num: '3', bg: '#10b981', fg: '#0f172a' },
      { type: 'text', x: 414, y: 44, text: 'LINTAS PERANGKAT', size: 8.5, bold: true, color: '#ffffff' },
      { type: 'badge', x: 398, y: 56, w: 68, h: 17, text: 'PC Kasir', bg: '#f1f5f9', fg: '#0f172a', fontSize: 8 },
      { type: 'badge', x: 474, y: 56, w: 68, h: 17, text: 'HP Gudang', bg: '#f1f5f9', fg: '#0f172a', fontSize: 8 },
      { type: 'badge', x: 398, y: 80, w: 144, h: 17, text: 'Data Cloud Seragam', bg: '#059669', fg: '#ffffff', fontSize: 8 }
    ]
  },

  '1.2': {
    figureCode: 'Gambar 1.2',
    caption: 'Peta susunan menu navigasi ReportPro yang dibagi menjadi tiga kelompok kerja utama dan panel pengaturan.',
    primitives: [
      { type: 'rect', x: 10, y: 8, w: 156, h: 96, rx: 8, fill: '#0f172a', stroke: '#0f172a' },
      { type: 'text', x: 22, y: 22, text: 'MENU REPORTPRO', size: 8.5, bold: true, color: '#6ee7b7' },
      { type: 'badge', x: 18, y: 29, w: 140, h: 15, text: 'Dashboard & Master Data', bg: '#1e293b', fg: '#e2e8f0', fontSize: 8 },
      { type: 'badge', x: 18, y: 47, w: 140, h: 15, text: 'Daily Report • Datang • Keluar', bg: '#10b981', fg: '#0f172a', fontSize: 8 },
      { type: 'badge', x: 18, y: 65, w: 140, h: 15, text: 'Kosong • Menipis • Expire', bg: '#1e293b', fg: '#e2e8f0', fontSize: 8 },
      { type: 'badge', x: 18, y: 83, w: 140, h: 15, text: 'Pengaturan & Buku Panduan', bg: '#334155', fg: '#cbd5e1', fontSize: 8 },

      { type: 'arrow', x1: 168, y1: 36, x2: 195, y2: 24, color: '#64748b' },
      { type: 'arrow', x1: 168, y1: 54, x2: 195, y2: 55, color: '#10b981' },
      { type: 'arrow', x1: 168, y1: 72, x2: 195, y2: 86, color: '#64748b' },

      { type: 'rect', x: 198, y: 8, w: 352, h: 28, rx: 6, fill: '#ffffff', stroke: '#cbd5e1' },
      { type: 'callout', cx: 214, cy: 22, num: '1', bg: '#0f172a', fg: '#ffffff' },
      { type: 'text', x: 227, y: 20, text: 'Persiapan & Katalog Induk', size: 9, bold: true, color: '#0f172a' },
      { type: 'text', x: 227, y: 31, text: 'Ringkasan stok, daftar supplier, satuan unit, dan batas Bottom Stock.', size: 8, color: '#475569' },

      { type: 'rect', x: 198, y: 41, w: 352, h: 28, rx: 6, fill: '#ecfdf5', stroke: '#10b981' },
      { type: 'callout', cx: 214, cy: 55, num: '2', bg: '#059669', fg: '#ffffff' },
      { type: 'text', x: 227, y: 53, text: 'Pusat Transaksi Operasional Harian', size: 9, bold: true, color: '#065f46' },
      { type: 'text', x: 227, y: 64, text: 'Input antrean Daily Report, verifikasi Barang Datang, & mutasi Keluar.', size: 8, color: '#065f46' },

      { type: 'rect', x: 198, y: 74, w: 352, h: 28, rx: 6, fill: '#ffffff', stroke: '#cbd5e1' },
      { type: 'callout', cx: 214, cy: 88, num: '3', bg: '#d97706', fg: '#ffffff' },
      { type: 'text', x: 227, y: 86, text: 'Pemantauan Kritis, Kadaluarsa & Pengaturan', size: 9, bold: true, color: '#0f172a' },
      { type: 'text', x: 227, y: 97, text: 'Daftar Kosong Pabrik, Stok Menipis, FEFO, Cloud DB, PIN & Panduan.', size: 8, color: '#475569' }
    ]
  },

  '1.3': {
    figureCode: 'Gambar 1.3',
    caption: 'Siklus aliran data terpadu dari tahap persiapan katalog induk hingga menjadi laporan siap kirim.',
    primitives: [
      { type: 'rect', x: 10, y: 12, w: 158, h: 88, rx: 8, fill: '#f8fafc', stroke: '#cbd5e1' },
      { type: 'badge', x: 20, y: 20, w: 72, h: 16, text: 'TAHAP 1', bg: '#0f172a', fg: '#6ee7b7', fontSize: 8 },
      { type: 'text', x: 20, y: 50, text: 'Master Data', size: 11, bold: true, color: '#0f172a' },
      { type: 'text', x: 20, y: 65, text: '• Nama Produk & Satuan', size: 8.5, color: '#475569' },
      { type: 'text', x: 20, y: 78, text: '• Supplier & Bottom Stock', size: 8.5, color: '#475569' },
      { type: 'text', x: 20, y: 91, text: '(Kamus Utama Sistem)', size: 8, color: '#059669' },

      { type: 'arrow', x1: 171, y1: 56, x2: 197, y2: 56, color: '#10b981' },

      { type: 'rect', x: 201, y: 12, w: 158, h: 88, rx: 8, fill: '#ecfdf5', stroke: '#10b981' },
      { type: 'badge', x: 211, y: 20, w: 72, h: 16, text: 'TAHAP 2', bg: '#059669', fg: '#ffffff', fontSize: 8 },
      { type: 'text', x: 211, y: 50, text: 'Transaksi Harian', size: 11, bold: true, color: '#065f46' },
      { type: 'text', x: 211, y: 65, text: '• Antrean Daily Report', size: 8.5, color: '#065f46' },
      { type: 'text', x: 211, y: 78, text: '• Barang Datang Auto-Sync', size: 8.5, color: '#065f46' },
      { type: 'text', x: 211, y: 91, text: '• Mutasi Pengeluaran', size: 8, color: '#065f46' },

      { type: 'arrow', x1: 362, y1: 56, x2: 388, y2: 56, color: '#10b981' },

      { type: 'rect', x: 392, y: 12, w: 158, h: 88, rx: 8, fill: '#ffffff', stroke: '#0f172a' },
      { type: 'badge', x: 402, y: 20, w: 72, h: 16, text: 'TAHAP 3', bg: '#d97706', fg: '#ffffff', fontSize: 8 },
      { type: 'text', x: 402, y: 50, text: 'Keluaran Laporan', size: 11, bold: true, color: '#0f172a' },
      { type: 'badge', x: 402, y: 61, w: 44, h: 18, text: 'TXT WA', bg: '#ecfdf5', fg: '#065f46', fontSize: 7.5 },
      { type: 'badge', x: 450, y: 61, w: 44, h: 18, text: 'EXCEL', bg: '#eff6ff', fg: '#1e40af', fontSize: 7.5 },
      { type: 'badge', x: 498, y: 61, w: 42, h: 18, text: 'PDF', bg: '#fef2f2', fg: '#991b1b', fontSize: 7.5 },
      { type: 'text', x: 402, y: 91, text: 'Siap Cetak & Kirim Supplier', size: 8, color: '#475569' }
    ]
  },

  '1.4': {
    figureCode: 'Gambar 1.4',
    caption: 'Pembagian peran pengguna dengan kontrol PIN keamanan serta Supabase Cloud sebagai basis data bawaan.',
    primitives: [
      { type: 'rect', x: 10, y: 10, w: 186, h: 42, rx: 7, fill: '#ffffff', stroke: '#cbd5e1' },
      { type: 'callout', cx: 25, cy: 31, num: 'A', bg: '#059669', fg: '#ffffff' },
      { type: 'text', x: 39, y: 26, text: 'Operator Gudang / Kasir', size: 9.5, bold: true, color: '#0f172a' },
      { type: 'text', x: 39, y: 40, text: 'Input Daily Report, Barang Datang & Keluar', size: 8, color: '#475569' },

      { type: 'rect', x: 10, y: 60, w: 186, h: 42, rx: 7, fill: '#fffbeb', stroke: '#f59e0b' },
      { type: 'callout', cx: 25, cy: 81, num: 'B', bg: '#0f172a', fg: '#ffffff' },
      { type: 'text', x: 39, y: 76, text: 'Supervisor / Admin (PIN)', size: 9.5, bold: true, color: '#0f172a' },
      { type: 'text', x: 39, y: 90, text: 'Kelola Master, Backup JSON & Server DB', size: 8, color: '#92400e' },

      { type: 'arrow', x1: 199, y1: 31, x2: 235, y2: 46, color: '#10b981' },
      { type: 'arrow', x1: 199, y1: 81, x2: 235, y2: 66, color: '#d97706' },

      { type: 'rect', x: 240, y: 10, w: 310, h: 92, rx: 8, fill: '#0f172a', stroke: '#10b981', strokeWidth: 1.5 },
      { type: 'badge', x: 254, y: 20, w: 144, h: 18, text: 'DEFAULT AKTIF SEJAK AWAL', bg: '#10b981', fg: '#0f172a', fontSize: 7.5 },
      { type: 'text', x: 254, y: 54, text: 'Supabase Cloud (PostgreSQL)', size: 11.5, bold: true, color: '#ffffff' },
      { type: 'text', x: 254, y: 68, text: 'Data real-time tersimpan aman untuk tim multi-perangkat', size: 8.2, color: '#cbd5e1' },
      { type: 'badge', x: 254, y: 78, w: 132, h: 16, text: 'Alternatif: Firebase Cloud', bg: '#1e293b', fg: '#94a3b8', fontSize: 7.8 },
      { type: 'badge', x: 394, y: 78, w: 142, h: 16, text: 'Cadangan: Offline Lokal', bg: '#1e293b', fg: '#94a3b8', fontSize: 7.8 }
    ]
  },

  // =========================================================================
  // BAB 2: ALUR KERJA DASAR & ORIENTASI OPERASIONAL
  // =========================================================================
  '2.1': {
    figureCode: 'Gambar 2.1',
    caption: 'Rutinitas pemeriksaan pagi melalui https://Report-logistik.ai.studio: verifikasi koneksi basis data dan daftar barang kritis.',
    primitives: [
      { type: 'rect', x: 10, y: 10, w: 540, h: 26, rx: 7, fill: '#0f172a' },
      { type: 'dot', cx: 26, cy: 23, r: 4.5, color: '#10b981' },
      { type: 'text', x: 38, y: 26, text: 'https://Report-logistik.ai.studio  •  Supabase Cloud (Siap Transaksi)', size: 9, bold: true, color: '#ffffff' },
      { type: 'badge', x: 432, y: 15, w: 108, h: 16, text: 'STATUS NORMAL ✓', bg: '#10b981', fg: '#0f172a', fontSize: 7.8 },

      { type: 'rect', x: 10, y: 44, w: 262, h: 58, rx: 8, fill: '#fffbeb', stroke: '#fcd34d' },
      { type: 'callout', cx: 26, cy: 59, num: '1', bg: '#d97706', fg: '#ffffff' },
      { type: 'text', x: 40, y: 62, text: 'Cek Tab Stok Menipis', size: 9.5, bold: true, color: '#92400e' },
      { type: 'text', x: 20, y: 78, text: '• Aqua 600ml (Sisa 4 < Min 15)', size: 8.2, color: '#78350f' },
      { type: 'text', x: 20, y: 91, text: '• Prioritaskan masuk daftar order hari ini', size: 8, color: '#92400e' },

      { type: 'rect', x: 288, y: 44, w: 262, h: 58, rx: 8, fill: '#fef2f2', stroke: '#fca5a5' },
      { type: 'callout', cx: 304, cy: 59, num: '2', bg: '#dc2626', fg: '#ffffff' },
      { type: 'text', x: 318, y: 62, text: 'Tinjau Tab Kosong Pabrik', size: 9.5, bold: true, color: '#991b1b' },
      { type: 'text', x: 298, y: 78, text: '• Pantau item yang masih kosong produksi', size: 8.2, color: '#7f1d1d' },
      { type: 'text', x: 298, y: 91, text: '• Pastikan seluruh perangkat pakai proyek sama', size: 8, color: '#991b1b' }
    ]
  },

  '2.2': {
    figureCode: 'Gambar 2.2',
    caption: 'Tampilan isian Master Data untuk mendaftarkan supplier, produk baru, satuan unit, dan batas Bottom Stock.',
    primitives: [
      { type: 'rect', x: 10, y: 10, w: 540, h: 92, rx: 8, fill: '#f8fafc', stroke: '#cbd5e1' },
      { type: 'text', x: 22, y: 25, text: 'FORMULIR TAMBAH PRODUK (MASTER DATA)', size: 8.8, bold: true, color: '#059669' },
      { type: 'badge', x: 410, y: 15, w: 128, h: 16, text: 'Atau Import Excel (.xlsx)', bg: '#0f172a', fg: '#6ee7b7', fontSize: 7.8 },

      { type: 'rect', x: 22, y: 36, w: 122, h: 32, rx: 5, fill: '#ffffff', stroke: '#94a3b8' },
      { type: 'text', x: 28, y: 47, text: '1. Supplier Wajib', size: 7.5, bold: true, color: '#059669' },
      { type: 'text', x: 28, y: 60, text: 'PT Distribusi Jaya', size: 8.5, bold: true, color: '#0f172a' },

      { type: 'rect', x: 154, y: 36, w: 152, h: 32, rx: 5, fill: '#ffffff', stroke: '#94a3b8' },
      { type: 'text', x: 160, y: 47, text: '2. Nama Produk', size: 7.5, bold: true, color: '#059669' },
      { type: 'text', x: 160, y: 60, text: 'Minyak Goreng 1L', size: 8.5, bold: true, color: '#0f172a' },

      { type: 'rect', x: 316, y: 36, w: 72, h: 32, rx: 5, fill: '#ffffff', stroke: '#94a3b8' },
      { type: 'text', x: 322, y: 47, text: '3. Satuan', size: 7.5, bold: true, color: '#059669' },
      { type: 'text', x: 322, y: 60, text: 'Dus / Pcs', size: 8.5, bold: true, color: '#0f172a' },

      { type: 'rect', x: 398, y: 36, w: 80, h: 32, rx: 5, fill: '#ecfdf5', stroke: '#10b981' },
      { type: 'text', x: 404, y: 47, text: '4. Bottom Stock', size: 7.5, bold: true, color: '#065f46' },
      { type: 'text', x: 404, y: 60, text: '15 Dus', size: 8.5, bold: true, color: '#065f46' },

      { type: 'badge', x: 486, y: 39, w: 54, h: 26, text: 'Simpan', bg: '#10b981', fg: '#0f172a', fontSize: 8.8 },

      { type: 'text', x: 22, y: 88, text: '✓ Produk otomatis dikelompokkan berdasarkan Supplier saat ekspor TXT, Excel, dan PDF.', size: 8.2, color: '#475569' }
    ]
  },

  '2.3': {
    figureCode: 'Gambar 2.3',
    caption: 'Tahapan memasukkan item ke antrean sementara pada Daily Report sebelum disimpan serentak.',
    primitives: [
      { type: 'rect', x: 8, y: 10, w: 120, h: 90, rx: 7, fill: '#ffffff', stroke: '#cbd5e1' },
      { type: 'callout', cx: 24, cy: 25, num: '1', bg: '#0f172a', fg: '#ffffff' },
      { type: 'text', x: 38, y: 28, text: 'Tanggal Kerja', size: 9, bold: true, color: '#0f172a' },
      { type: 'badge', x: 16, y: 42, w: 104, h: 20, text: '26 Nov 2026', bg: '#f1f5f9', fg: '#0f172a', fontSize: 8.5 },
      { type: 'badge', x: 16, y: 70, w: 104, h: 20, text: 'Salin Kemarin', bg: '#eff6ff', fg: '#1d4ed8', fontSize: 8 },

      { type: 'arrow', x1: 131, y1: 55, x2: 147, y2: 55, color: '#10b981' },

      { type: 'rect', x: 151, y: 10, w: 196, h: 90, rx: 7, fill: '#ffffff', stroke: '#cbd5e1' },
      { type: 'callout', cx: 167, cy: 25, num: '2', bg: '#059669', fg: '#ffffff' },
      { type: 'text', x: 181, y: 28, text: 'Cari Produk & Isi Qty', size: 9, bold: true, color: '#0f172a' },
      { type: 'rect', x: 160, y: 38, w: 122, h: 20, rx: 4, fill: '#f8fafc', stroke: '#94a3b8' },
      { type: 'text', x: 166, y: 51, text: 'Ketik: Teh Pucuk...', size: 8, color: '#475569' },
      { type: 'rect', x: 288, y: 38, w: 48, h: 20, rx: 4, fill: '#f8fafc', stroke: '#94a3b8' },
      { type: 'text', x: 294, y: 51, text: 'Qty: 24', size: 8, bold: true, color: '#0f172a' },
      { type: 'badge', x: 160, y: 68, w: 176, h: 22, text: '+ Ke List (Tekan Enter)', bg: '#10b981', fg: '#0f172a', fontSize: 8.5 },

      { type: 'arrow', x1: 350, y1: 55, x2: 366, y2: 55, color: '#10b981' },

      { type: 'rect', x: 370, y: 10, w: 182, h: 90, rx: 7, fill: '#ecfdf5', stroke: '#10b981' },
      { type: 'callout', cx: 386, cy: 25, num: '3', bg: '#0f172a', fg: '#ffffff' },
      { type: 'text', x: 400, y: 28, text: 'Antrean Sementara', size: 9, bold: true, color: '#065f46' },
      { type: 'text', x: 380, y: 47, text: '• Aqua 600ml (24)  [Edit/Hapus]', size: 7.8, color: '#065f46' },
      { type: 'text', x: 380, y: 59, text: '• Teh Pucuk (24)   [Edit/Hapus]', size: 7.8, color: '#065f46' },
      { type: 'badge', x: 380, y: 69, w: 162, h: 22, text: 'Simpan Semua ke DB', bg: '#0f172a', fg: '#ffffff', fontSize: 8.5 }
    ]
  },

  '2.4': {
    figureCode: 'Gambar 2.4',
    caption: 'Verifikasi penerimaan armada di Barang Datang serta tiga format keluaran laporan di penghujung hari.',
    primitives: [
      { type: 'rect', x: 10, y: 10, w: 230, h: 92, rx: 8, fill: '#f8fafc', stroke: '#cbd5e1' },
      { type: 'callout', cx: 26, cy: 25, num: '1', bg: '#d97706', fg: '#ffffff' },
      { type: 'text', x: 40, y: 28, text: 'Verifikasi Kiriman Tiba', size: 9.5, bold: true, color: '#0f172a' },
      { type: 'check', cx: 24, cy: 48, checked: true, label: 'Catat di Barang Datang' },
      { type: 'check', cx: 24, cy: 65, checked: true, label: 'Daily Report Otomatis Tercentang' },
      { type: 'text', x: 20, y: 88, text: 'Pastikan diverifikasi pada hari yang sama.', size: 8, color: '#64748b' },

      { type: 'arrow', x1: 245, y1: 56, x2: 271, y2: 56, color: '#10b981' },

      { type: 'rect', x: 276, y: 10, w: 274, h: 92, rx: 8, fill: '#0f172a' },
      { type: 'callout', cx: 292, cy: 25, num: '2', bg: '#10b981', fg: '#0f172a' },
      { type: 'text', x: 306, y: 28, text: 'Ekspor Laporan Akhir Hari', size: 9.5, bold: true, color: '#ffffff' },
      { type: 'badge', x: 286, y: 40, w: 80, h: 48, text: 'TXT WA', bg: '#10b981', fg: '#0f172a', fontSize: 9 },
      { type: 'badge', x: 373, y: 40, w: 80, h: 48, text: 'EXCEL', bg: '#1e293b', fg: '#93c5fd', fontSize: 9 },
      { type: 'badge', x: 460, y: 40, w: 80, h: 48, text: 'PDF KOP', bg: '#1e293b', fg: '#fda4af', fontSize: 9 }
    ]
  },

  // =========================================================================
  // BAB 3: PENCATATAN CEPAT, ANTREAN & EKSPOR DAILY REPORT
  // =========================================================================
  '3.1': {
    figureCode: 'Gambar 3.1',
    caption: 'Formulir input cepat Daily Report dengan pencarian produk cerdas, riwayat cepat, dan Bottom Stock langsung.',
    primitives: [
      { type: 'rect', x: 10, y: 8, w: 540, h: 96, rx: 8, fill: '#ffffff', stroke: '#cbd5e1' },
      { type: 'text', x: 22, y: 23, text: 'INPUT ANTREAN DAILY REPORT', size: 8.8, bold: true, color: '#0f172a' },
      { type: 'badge', x: 404, y: 13, w: 134, h: 17, text: 'Riwayat Cepat (Sering Dipakai)', bg: '#f1f5f9', fg: '#334155', fontSize: 7.5 },

      { type: 'rect', x: 22, y: 35, w: 205, h: 32, rx: 5, fill: '#f8fafc', stroke: '#94a3b8' },
      { type: 'callout', cx: 34, cy: 46, num: '1', bg: '#0f172a', fg: '#ffffff' },
      { type: 'text', x: 46, y: 49, text: 'Autocomplete (Panah ↑/↓)', size: 7.8, bold: true, color: '#475569' },
      { type: 'text', x: 28, y: 61, text: 'Aqua Botol 600ml (Pcs)', size: 8.5, bold: true, color: '#0f172a' },

      { type: 'rect', x: 235, y: 35, w: 84, h: 32, rx: 5, fill: '#f8fafc', stroke: '#94a3b8' },
      { type: 'callout', cx: 247, cy: 46, num: '2', bg: '#0f172a', fg: '#ffffff' },
      { type: 'text', x: 259, y: 49, text: 'Qty', size: 7.8, bold: true, color: '#475569' },
      { type: 'text', x: 242, y: 61, text: '24  (Enter)', size: 8.5, bold: true, color: '#0f172a' },

      { type: 'rect', x: 327, y: 35, w: 120, h: 32, rx: 5, fill: '#ecfdf5', stroke: '#10b981' },
      { type: 'callout', cx: 339, cy: 46, num: '3', bg: '#059669', fg: '#ffffff' },
      { type: 'text', x: 351, y: 49, text: 'Bottom Stock', size: 7.8, bold: true, color: '#065f46' },
      { type: 'text', x: 334, y: 61, text: '15 (Auto-Update Master)', size: 7.8, bold: true, color: '#065f46' },

      { type: 'badge', x: 455, y: 37, w: 83, h: 28, text: '+ Ke List', bg: '#10b981', fg: '#0f172a', fontSize: 9.2 },
      { type: 'text', x: 22, y: 88, text: 'Kursor otomatis siap mengetik barang berikutnya segera setelah tombol Enter ditekan.', size: 8.2, color: '#475569' }
    ]
  },

  '3.2': {
    figureCode: 'Gambar 3.2',
    caption: 'Proses pengiriman antrean serentak (Atomic Batch Write) dengan pembaruan layar instan 0 ms dan bilah progres.',
    primitives: [
      { type: 'rect', x: 10, y: 10, w: 236, h: 92, rx: 8, fill: '#ffffff', stroke: '#cbd5e1' },
      { type: 'text', x: 20, y: 25, text: 'DAFTAR ANTREAN LOKAL (3 ITEM)', size: 8.2, bold: true, color: '#0f172a' },
      { type: 'rect', x: 20, y: 33, w: 216, h: 15, rx: 3, fill: '#f8fafc', stroke: '#e2e8f0' },
      { type: 'text', x: 26, y: 43, text: '1. Aqua 600ml         Qty: 24 pcs', size: 8, color: '#334155' },
      { type: 'rect', x: 20, y: 51, w: 216, h: 15, rx: 3, fill: '#f8fafc', stroke: '#e2e8f0' },
      { type: 'text', x: 26, y: 61, text: '2. Teh Pucuk 350ml    Qty: 12 btl', size: 8, color: '#334155' },
      { type: 'badge', x: 20, y: 74, w: 216, h: 20, text: 'Klik Simpan Semua (Batch)', bg: '#0f172a', fg: '#ffffff', fontSize: 8.5 },

      { type: 'arrow', x1: 250, y1: 56, x2: 274, y2: 56, color: '#10b981' },

      { type: 'rect', x: 278, y: 10, w: 272, h: 92, rx: 8, fill: '#0f172a' },
      { type: 'badge', x: 290, y: 19, w: 124, h: 16, text: 'TAMPIL INSTAN (0 MS)', bg: '#10b981', fg: '#0f172a', fontSize: 7.5 },
      { type: 'text', x: 422, y: 30, text: 'Estimasi: Selesai ✓', size: 8.2, bold: true, color: '#6ee7b7' },
      { type: 'text', x: 290, y: 50, text: 'Progres Penulisan Transaksi Aman', size: 9, bold: true, color: '#ffffff' },
      { type: 'rect', x: 290, y: 58, w: 248, h: 12, rx: 6, fill: '#1e293b' },
      { type: 'rect', x: 290, y: 58, w: 248, h: 12, rx: 6, fill: '#10b981' },
      { type: 'text', x: 290, y: 86, text: 'Semua baris tersimpan utuh ke server tanpa putus tengah jalan.', size: 7.9, color: '#cbd5e1' }
    ]
  },

  '3.3': {
    figureCode: 'Gambar 3.3',
    caption: 'Logika Salin Data Kemarin dan penandaan Reorder Ulang untuk barang fast moving yang datang bertahap.',
    primitives: [
      { type: 'rect', x: 10, y: 8, w: 540, h: 96, rx: 8, fill: '#ffffff', stroke: '#cbd5e1' },
      { type: 'rect', x: 10, y: 8, w: 540, h: 22, rx: 6, fill: '#0f172a' },
      { type: 'text', x: 22, y: 22, text: 'PRODUK', size: 8, bold: true, color: '#ffffff' },
      { type: 'text', x: 190, y: 22, text: 'SUDAH DATANG', size: 8, bold: true, color: '#ffffff' },
      { type: 'text', x: 305, y: 22, text: 'REORDER ULANG', size: 8, bold: true, color: '#ffffff' },
      { type: 'text', x: 430, y: 22, text: 'HASIL SALIN / EKSPOR', size: 8, bold: true, color: '#6ee7b7' },

      { type: 'text', x: 22, y: 46, text: 'Beras Premium 5kg', size: 8.5, bold: true, color: '#0f172a' },
      { type: 'check', cx: 198, cy: 43, checked: false, label: 'Belum' },
      { type: 'check', cx: 312, cy: 43, checked: false, label: '-' },
      { type: 'badge', x: 428, y: 35, w: 112, h: 16, text: 'Tersalin Otomatis ✓', bg: '#ecfdf5', fg: '#065f46', fontSize: 7.8 },

      { type: 'line', x1: 18, y1: 56, x2: 542, y2: 56, stroke: '#e2e8f0' },

      { type: 'text', x: 22, y: 71, text: 'Gula Pasir 1kg', size: 8.5, bold: true, color: '#0f172a' },
      { type: 'check', cx: 198, cy: 68, checked: true, label: 'Sudah' },
      { type: 'check', cx: 312, cy: 68, checked: false, label: '-' },
      { type: 'badge', x: 428, y: 60, w: 112, h: 16, text: 'Dilewati (Anti Ganda)', bg: '#f1f5f9', fg: '#64748b', fontSize: 7.8 },

      { type: 'line', x1: 18, y1: 81, x2: 542, y2: 81, stroke: '#e2e8f0' },

      { type: 'text', x: 22, y: 95, text: 'Aqua Gelas Dus', size: 8.5, bold: true, color: '#0f172a' },
      { type: 'check', cx: 198, cy: 92, checked: true, label: 'Sudah' },
      { type: 'check', cx: 312, cy: 92, checked: true, label: '+10 Dus' },
      { type: 'badge', x: 428, y: 84, w: 112, h: 16, text: 'Masuk Order Ulang ✓', bg: '#fffbeb', fg: '#92400e', fontSize: 7.8 }
    ]
  },

  '3.4': {
    figureCode: 'Gambar 3.4',
    caption: 'Struktur keluaran otomatis Ekspor TXT untuk WhatsApp dan PDF berkop resmi dengan pemisahan Kosong Pabrik.',
    primitives: [
      { type: 'rect', x: 10, y: 8, w: 262, h: 96, rx: 8, fill: '#ecfdf5', stroke: '#10b981' },
      { type: 'badge', x: 20, y: 15, w: 118, h: 16, text: 'EKSPOR TXT (WHATSAPP)', bg: '#059669', fg: '#ffffff', fontSize: 7.5 },
      { type: 'text', x: 20, y: 44, text: '*PT SINAR JAYA*', size: 8.5, bold: true, color: '#065f46' },
      { type: 'text', x: 20, y: 56, text: '- Aqua 600ml : 24 pcs', size: 8, color: '#065f46' },
      { type: 'text', x: 20, y: 68, text: '- Teh Pucuk : 12 btl (Reorder)', size: 8, color: '#065f46' },
      { type: 'text', x: 20, y: 82, text: '*KOSONG PABRIK (TERPISAH)*', size: 8.2, bold: true, color: '#be123c' },
      { type: 'text', x: 20, y: 94, text: '- Susu Kaleng X : 0 pcs', size: 8, color: '#be123c' },

      { type: 'rect', x: 288, y: 8, w: 262, h: 96, rx: 8, fill: '#ffffff', stroke: '#cbd5e1' },
      { type: 'badge', x: 298, y: 15, w: 132, h: 16, text: 'EKSPOR PDF & EXCEL RESMI', bg: '#0f172a', fg: '#ffffff', fontSize: 7.5 },
      { type: 'rect', x: 298, y: 36, w: 242, h: 20, rx: 4, fill: '#f1f5f9', stroke: '#cbd5e1' },
      { type: 'text', x: 306, y: 49, text: '[Logo] Kop Nama Usaha, Alamat & Telp', size: 8, bold: true, color: '#0f172a' },
      { type: 'text', x: 298, y: 71, text: '• Tabel rapi terkelompok per Supplier', size: 8, color: '#334155' },
      { type: 'text', x: 298, y: 84, text: '• Hitung Produk Stok Kosong unik per item', size: 8, color: '#334155' },
      { type: 'text', x: 298, y: 96, text: '• Otomatis kecualikan item Sudah Datang', size: 8, color: '#059669' }
    ]
  },

  // =========================================================================
  // BAB 4: MANAJEMEN BARANG DATANG & AUTO-SYNC
  // =========================================================================
  '4.1': {
    figureCode: 'Gambar 4.1',
    caption: 'Alur input kiriman berulang dengan formulir Barang Datang yang tetap terbuka setelah tombol Simpan ditekan.',
    primitives: [
      { type: 'rect', x: 10, y: 10, w: 330, h: 92, rx: 8, fill: '#ffffff', stroke: '#0f172a' },
      { type: 'rect', x: 10, y: 10, w: 330, h: 20, rx: 6, fill: '#0f172a' },
      { type: 'text', x: 22, y: 23, text: 'FORMULIR BARANG DATANG (TETAP TERBUKA)', size: 8, bold: true, color: '#6ee7b7' },
      { type: 'rect', x: 22, y: 38, w: 170, h: 24, rx: 4, fill: '#f8fafc', stroke: '#94a3b8' },
      { type: 'text', x: 28, y: 53, text: 'Produk: Kopi Sachet 1 Renceng', size: 8, color: '#0f172a' },
      { type: 'rect', x: 200, y: 38, w: 62, h: 24, rx: 4, fill: '#f8fafc', stroke: '#94a3b8' },
      { type: 'text', x: 206, y: 53, text: 'Riil: 18', size: 8.2, bold: true, color: '#0f172a' },
      { type: 'badge', x: 268, y: 38, w: 62, h: 24, text: 'Simpan', bg: '#10b981', fg: '#0f172a', fontSize: 8.5 },
      { type: 'text', x: 22, y: 80, text: '✓ Tersimpan! Form tidak menutup — silakan ketik item #2.', size: 8.2, bold: true, color: '#059669' },
      { type: 'text', x: 22, y: 93, text: 'Barang di luar daftar pesanan juga tetap tercatat aman.', size: 7.8, color: '#64748b' },

      { type: 'arrow', x1: 344, y1: 56, x2: 368, y2: 56, color: '#10b981' },

      { type: 'rect', x: 372, y: 10, w: 178, h: 92, rx: 8, fill: '#fffbeb', stroke: '#f59e0b' },
      { type: 'callout', cx: 388, cy: 25, num: '!', bg: '#d97706', fg: '#ffffff' },
      { type: 'text', x: 402, y: 28, text: 'Cek Surat Jalan', size: 9, bold: true, color: '#92400e' },
      { type: 'text', x: 382, y: 48, text: 'Cocokkan hitungan fisik', size: 8.2, color: '#78350f' },
      { type: 'text', x: 382, y: 61, text: 'barang di gudang dengan', size: 8.2, color: '#78350f' },
      { type: 'text', x: 382, y: 74, text: 'nota sebelum klik Simpan.', size: 8.2, color: '#78350f' },
      { type: 'badge', x: 382, y: 82, w: 158, h: 14, text: 'Hemat Waktu Bongkar Muat', bg: '#fef3c7', fg: '#92400e', fontSize: 7.5 }
    ]
  },

  '4.2': {
    figureCode: 'Gambar 4.2',
    caption: 'Mekanisme pencocokan ID produk dan tanggal agar status "Sudah Datang" tercentang otomatis di Daily Report.',
    primitives: [
      { type: 'rect', x: 10, y: 12, w: 196, h: 88, rx: 8, fill: '#fffbeb', stroke: '#f59e0b' },
      { type: 'badge', x: 20, y: 20, w: 112, h: 16, text: 'MENU BARANG DATANG', bg: '#d97706', fg: '#ffffff', fontSize: 7.5 },
      { type: 'text', x: 20, y: 50, text: 'ID Produk: #P-104', size: 9, bold: true, color: '#0f172a' },
      { type: 'text', x: 20, y: 64, text: 'Tanggal  : 26/11/2026', size: 9, bold: true, color: '#0f172a' },
      { type: 'text', x: 20, y: 82, text: 'Jumlah Diterima: 24 pcs', size: 8.5, color: '#78350f' },

      { type: 'arrow', x1: 210, y1: 56, x2: 330, y2: 56, color: '#10b981' },
      { type: 'badge', x: 222, y: 31, w: 96, h: 18, text: 'AUTO-SYNC', bg: '#0f172a', fg: '#6ee7b7', fontSize: 8 },
      { type: 'text', x: 270, y: 74, text: 'ID + Tanggal Cocok', size: 7.8, bold: true, color: '#059669', align: 'center' },

      { type: 'rect', x: 334, y: 12, w: 216, h: 88, rx: 8, fill: '#ecfdf5', stroke: '#10b981' },
      { type: 'badge', x: 344, y: 20, w: 118, h: 16, text: 'TABEL DAILY REPORT', bg: '#059669', fg: '#ffffff', fontSize: 7.5 },
      { type: 'text', x: 344, y: 50, text: 'ID Produk: #P-104', size: 9, bold: true, color: '#0f172a' },
      { type: 'text', x: 344, y: 64, text: 'Tanggal  : 26/11/2026', size: 9, bold: true, color: '#0f172a' },
      { type: 'check', cx: 352, cy: 84, checked: true, label: 'Status: Sudah Datang (Otomatis)' }
    ]
  },

  '4.3': {
    figureCode: 'Gambar 4.3',
    caption: 'Format kolom berkas Excel pada fitur Import Excel Barang Datang beserta konversi tanggal otomatis.',
    primitives: [
      { type: 'rect', x: 10, y: 10, w: 300, h: 92, rx: 8, fill: '#ffffff', stroke: '#cbd5e1' },
      { type: 'text', x: 20, y: 24, text: 'STRUKTUR KOLOM BERKAS EXCEL (.XLSX)', size: 8, bold: true, color: '#059669' },
      { type: 'rect', x: 20, y: 32, w: 280, h: 18, rx: 3, fill: '#0f172a' },
      { type: 'text', x: 28, y: 44, text: 'Tanggal       | Nama Produk        | Qty', size: 8, bold: true, color: '#ffffff' },
      { type: 'rect', x: 20, y: 51, w: 280, h: 16, rx: 2, fill: '#f8fafc', stroke: '#e2e8f0' },
      { type: 'text', x: 28, y: 62, text: '26/11/2026    | Aqua Botol 600ml   | 24', size: 8, color: '#334155' },
      { type: 'rect', x: 20, y: 68, w: 280, h: 16, rx: 2, fill: '#ffffff', stroke: '#e2e8f0' },
      { type: 'text', x: 28, y: 79, text: '46352 (Serial)| Teh Pucuk 350ml    | 12', size: 8, color: '#334155' },
      { type: 'text', x: 20, y: 96, text: '✓ Tanggal serial Excel & DD/MM/YYYY otomatis dikonversi', size: 7.6, color: '#059669' },

      { type: 'arrow', x1: 314, y1: 56, x2: 338, y2: 56, color: '#10b981' },

      { type: 'rect', x: 342, y: 10, w: 208, h: 92, rx: 8, fill: '#f8fafc', stroke: '#cbd5e1' },
      { type: 'callout', cx: 358, cy: 25, num: '✓', bg: '#059669', fg: '#ffffff' },
      { type: 'text', x: 372, y: 28, text: 'Validasi & Progres Impor', size: 9, bold: true, color: '#0f172a' },
      { type: 'rect', x: 354, y: 40, w: 184, h: 10, rx: 5, fill: '#e2e8f0' },
      { type: 'rect', x: 354, y: 40, w: 150, h: 10, rx: 5, fill: '#10b981' },
      { type: 'text', x: 354, y: 66, text: '• Nama belum terdaftar terdeteksi', size: 7.9, color: '#334155' },
      { type: 'text', x: 354, y: 79, text: '• Tambahkan ke Master lalu ulangi', size: 7.9, color: '#334155' },
      { type: 'badge', x: 354, y: 85, w: 184, h: 13, text: 'Ratusan Baris Sekali Unggah', bg: '#ecfdf5', fg: '#065f46', fontSize: 7.3 }
    ]
  },

  '4.4': {
    figureCode: 'Gambar 4.4',
    caption: 'Pemisahan pencatatan antara penerimaan kiriman parsial dan barang keluar non-penjualan (Pengeluaran).',
    primitives: [
      { type: 'rect', x: 10, y: 10, w: 262, h: 92, rx: 8, fill: '#fffbeb', stroke: '#f59e0b' },
      { type: 'badge', x: 20, y: 18, w: 142, h: 16, text: 'SKENARIO KIRIMAN PARSIAL', bg: '#d97706', fg: '#ffffff', fontSize: 7.5 },
      { type: 'text', x: 20, y: 48, text: 'Pesan 20 dus, yang datang 12 dus:', size: 8.5, bold: true, color: '#78350f' },
      { type: 'text', x: 20, y: 63, text: '1. Catat 12 dus di Barang Datang', size: 8.2, color: '#78350f' },
      { type: 'text', x: 20, y: 76, text: '2. Centang Reorder Ulang (+8 dus)', size: 8.2, color: '#78350f' },
      { type: 'text', x: 20, y: 92, text: 'Sisa kekurangan tetap terpantau rapi.', size: 7.8, color: '#92400e' },

      { type: 'rect', x: 288, y: 10, w: 262, h: 92, rx: 8, fill: '#f8fafc', stroke: '#cbd5e1' },
      { type: 'badge', x: 298, y: 18, w: 156, h: 16, text: 'MENU PENGELUARAN (STOCK OUT)', bg: '#0f172a', fg: '#ffffff', fontSize: 7.5 },
      { type: 'badge', x: 298, y: 42, w: 116, h: 18, text: 'Pemakaian Internal', bg: '#ffffff', fg: '#334155', fontSize: 7.8 },
      { type: 'badge', x: 422, y: 42, w: 116, h: 18, text: 'Barang Rusak', bg: '#fef2f2', fg: '#991b1b', fontSize: 7.8 },
      { type: 'badge', x: 298, y: 64, w: 116, h: 18, text: 'Retur ke Pabrik', bg: '#ffffff', fg: '#334155', fontSize: 7.8 },
      { type: 'badge', x: 422, y: 64, w: 116, h: 18, text: 'Sampel / Cabang', bg: '#ffffff', fg: '#334155', fontSize: 7.8 },
      { type: 'text', x: 298, y: 94, text: 'Sertakan keterangan jelas (mis. Retur dus penyok).', size: 7.8, color: '#475569' }
    ]
  },

  // =========================================================================
  // BAB 5: MASTER DATA, BOTTOM STOCK & KOSONG PABRIK
  // =========================================================================
  '5.1': {
    figureCode: 'Gambar 5.1',
    caption: 'Cara menghitung batas minimum aman (Bottom Stock) untuk memicu peringatan otomatis di tab Stok Menipis.',
    primitives: [
      { type: 'rect', x: 10, y: 12, w: 116, h: 88, rx: 7, fill: '#f8fafc', stroke: '#cbd5e1' },
      { type: 'text', x: 68, y: 32, text: 'Rata-rata Keluar', size: 8, bold: true, color: '#64748b', align: 'center' },
      { type: 'text', x: 68, y: 54, text: '5 pcs / hari', size: 11, bold: true, color: '#0f172a', align: 'center' },
      { type: 'text', x: 68, y: 74, text: 'Kebutuhan Harian', size: 7.5, color: '#64748b', align: 'center' },

      { type: 'text', x: 136, y: 58, text: '×', size: 15, bold: true, color: '#059669', align: 'center' },

      { type: 'rect', x: 146, y: 12, w: 116, h: 88, rx: 7, fill: '#f8fafc', stroke: '#cbd5e1' },
      { type: 'text', x: 204, y: 32, text: 'Waktu Kirim (Lead)', size: 8, bold: true, color: '#64748b', align: 'center' },
      { type: 'text', x: 204, y: 54, text: '3 Hari + Buffer', size: 10.5, bold: true, color: '#0f172a', align: 'center' },
      { type: 'text', x: 204, y: 74, text: 'Antisipasi Telat', size: 7.5, color: '#64748b', align: 'center' },

      { type: 'text', x: 274, y: 58, text: '=', size: 15, bold: true, color: '#059669', align: 'center' },

      { type: 'rect', x: 286, y: 12, w: 264, h: 88, rx: 8, fill: '#ecfdf5', stroke: '#10b981' },
      { type: 'badge', x: 298, y: 20, w: 126, h: 17, text: 'BOTTOM STOCK: 15–20', bg: '#059669', fg: '#ffffff', fontSize: 8 },
      { type: 'text', x: 298, y: 53, text: 'Jika Sisa Stok < 15 pcs:', size: 9, bold: true, color: '#065f46' },
      { type: 'text', x: 298, y: 67, text: 'Sistem otomatis memberi tanda kritis dan', size: 8.2, color: '#065f46' },
      { type: 'text', x: 298, y: 80, text: 'memasukkan produk ke tab Stok Menipis.', size: 8.2, color: '#065f46' }
    ]
  },

  '5.2': {
    figureCode: 'Gambar 5.2',
    caption: 'Penyuntingan baris produk secara langsung (Inline Editing) dan fitur pengaturan Bottom Stock massal per supplier.',
    primitives: [
      { type: 'rect', x: 10, y: 8, w: 540, h: 96, rx: 8, fill: '#ffffff', stroke: '#cbd5e1' },
      { type: 'rect', x: 20, y: 16, w: 196, h: 18, rx: 4, fill: '#f8fafc', stroke: '#94a3b8' },
      { type: 'text', x: 26, y: 28, text: 'Filter Supplier: PT Sinar Jaya', size: 8, color: '#334155' },
      { type: 'badge', x: 356, y: 15, w: 182, h: 20, text: 'Atur Bottom Stock Massal', bg: '#0f172a', fg: '#6ee7b7', fontSize: 8 },

      { type: 'rect', x: 20, y: 42, w: 518, h: 32, rx: 5, fill: '#ecfdf5', stroke: '#10b981' },
      { type: 'text', x: 28, y: 54, text: 'Mode Edit Langsung pada Baris:', size: 7.5, bold: true, color: '#065f46' },
      { type: 'text', x: 28, y: 66, text: '[Nama: Teh Kotak 250ml]   [Satuan: Dus]   [Supplier: PT Sinar]   [Min: 20]', size: 8.2, bold: true, color: '#0f172a' },
      { type: 'badge', x: 468, y: 48, w: 62, h: 20, text: 'Simpan ✓', bg: '#059669', fg: '#ffffff', fontSize: 8 },

      { type: 'text', x: 22, y: 91, text: 'Perubahan langsung tersimpan tanpa membuka jendela baru dan langsung aktif di Daily Report.', size: 8, color: '#475569' }
    ]
  },

  '5.3': {
    figureCode: 'Gambar 5.3',
    caption: 'Fungsi penanda Kosong Pabrik untuk memisahkan item bermasalah serta tab Stok Menipis sebagai daftar PO prioritas.',
    primitives: [
      { type: 'rect', x: 10, y: 10, w: 262, h: 92, rx: 8, fill: '#fef2f2', stroke: '#fca5a5' },
      { type: 'badge', x: 20, y: 18, w: 146, h: 17, text: 'STATUS: KOSONG PABRIK [ON]', bg: '#dc2626', fg: '#ffffff', fontSize: 7.5 },
      { type: 'text', x: 20, y: 50, text: 'Produk sedang kosong di pabrik:', size: 8.5, bold: true, color: '#991b1b' },
      { type: 'text', x: 20, y: 64, text: '• Dipisah dari antrean order reguler', size: 8.2, color: '#7f1d1d' },
      { type: 'text', x: 20, y: 77, text: '• Mencegah order berulang sia-sia', size: 8.2, color: '#7f1d1d' },
      { type: 'text', x: 20, y: 91, text: '• Matikan status jika suplai pulih', size: 7.8, color: '#991b1b' },

      { type: 'rect', x: 288, y: 10, w: 262, h: 92, rx: 8, fill: '#ecfdf5', stroke: '#10b981' },
      { type: 'badge', x: 298, y: 18, w: 140, h: 17, text: 'TAB STOK MENIPIS (PRIORITAS)', bg: '#059669', fg: '#ffffff', fontSize: 7.5 },
      { type: 'text', x: 298, y: 50, text: 'Daftar belanja prioritas admin PO:', size: 8.5, bold: true, color: '#065f46' },
      { type: 'text', x: 298, y: 64, text: '• Mengumpulkan item di bawah Bottom Stock', size: 8.2, color: '#065f46' },
      { type: 'text', x: 298, y: 77, text: '• Urutkan produk paling kritis lebih dulu', size: 8.2, color: '#065f46' },
      { type: 'text', x: 298, y: 91, text: '• Siap dijadikan acuan terbit PO', size: 7.8, color: '#065f46' }
    ]
  },

  '5.4': {
    figureCode: 'Gambar 5.4',
    caption: 'Penerapan prinsip FEFO (First Expired, First Out) agar batch mendekati kedaluwarsa dikeluarkan lebih dulu.',
    primitives: [
      { type: 'rect', x: 10, y: 10, w: 242, h: 92, rx: 8, fill: '#fef2f2', stroke: '#f87171' },
      { type: 'callout', cx: 26, cy: 25, num: '1', bg: '#dc2626', fg: '#ffffff' },
      { type: 'text', x: 40, y: 28, text: 'BATCH A (SEGERA KADALUARSA)', size: 8.5, bold: true, color: '#991b1b' },
      { type: 'text', x: 20, y: 48, text: 'Exp: Desember 2026', size: 9.5, bold: true, color: '#0f172a' },
      { type: 'text', x: 20, y: 63, text: '• Letakkan di rak paling depan', size: 8.2, color: '#7f1d1d' },
      { type: 'badge', x: 20, y: 74, w: 222, h: 20, text: 'Keluarkan Lebih Dulu / Promo / Retur', bg: '#dc2626', fg: '#ffffff', fontSize: 7.8 },

      { type: 'arrow', x1: 258, y1: 56, x2: 294, y2: 56, color: '#0f172a' },
      { type: 'text', x: 276, y: 44, text: 'FEFO', size: 8.5, bold: true, color: '#0f172a', align: 'center' },

      { type: 'rect', x: 300, y: 10, w: 250, h: 92, rx: 8, fill: '#ecfdf5', stroke: '#10b981' },
      { type: 'callout', cx: 316, cy: 25, num: '2', bg: '#059669', fg: '#ffffff' },
      { type: 'text', x: 330, y: 28, text: 'BATCH B (MASA BERLAKU PANJANG)', size: 8.5, bold: true, color: '#065f46' },
      { type: 'text', x: 310, y: 48, text: 'Exp: Agustus 2027', size: 9.5, bold: true, color: '#0f172a' },
      { type: 'text', x: 310, y: 63, text: '• Simpan di bagian belakang rak', size: 8.2, color: '#065f46' },
      { type: 'badge', x: 310, y: 74, w: 230, h: 20, text: 'Dipakai Setelah Batch A Habis ✓', bg: '#059669', fg: '#ffffff', fontSize: 7.8 }
    ]
  },

  // =========================================================================
  // BAB 6: MULTI-DATABASE, KEAMANAN PIN & PENCADANGAN
  // =========================================================================
  '6.1': {
    figureCode: 'Gambar 6.1',
    caption: 'Panel konfigurasi Supabase Cloud bawaan dan verifikasi otomatis lima tabel utama database tanpa menulis SQL.',
    primitives: [
      { type: 'rect', x: 10, y: 10, w: 540, h: 92, rx: 8, fill: '#0f172a' },
      { type: 'dot', cx: 24, cy: 24, r: 4, color: '#10b981' },
      { type: 'text', x: 35, y: 27, text: 'SUPABASE CLOUD (STANDAR AKTIF PERTAMA KALI)', size: 8.8, bold: true, color: '#ffffff' },
      { type: 'badge', x: 344, y: 15, w: 194, h: 18, text: 'Cek & Buat Semua Tabel Otomatis', bg: '#10b981', fg: '#0f172a', fontSize: 7.8 },

      { type: 'text', x: 20, y: 48, text: 'Status Verifikasi 5 Tabel Inti PostgreSQL:', size: 8.2, color: '#cbd5e1' },
      { type: 'badge', x: 20, y: 55, w: 98, h: 20, text: 'suppliers ✓', bg: '#1e293b', fg: '#6ee7b7', fontSize: 8 },
      { type: 'badge', x: 124, y: 55, w: 98, h: 20, text: 'products ✓', bg: '#1e293b', fg: '#6ee7b7', fontSize: 8 },
      { type: 'badge', x: 228, y: 55, w: 98, h: 20, text: 'reports ✓', bg: '#1e293b', fg: '#6ee7b7', fontSize: 8 },
      { type: 'badge', x: 332, y: 55, w: 100, h: 20, text: 'stock_outs ✓', bg: '#1e293b', fg: '#6ee7b7', fontSize: 8 },
      { type: 'badge', x: 438, y: 55, w: 100, h: 20, text: 'settings ✓', bg: '#1e293b', fg: '#6ee7b7', fontSize: 8 },

      { type: 'text', x: 20, y: 91, text: 'Tersedia tombol "Reset ke Proyek Default" untuk kembali ke pengaturan awal.', size: 8, color: '#94a3b8' }
    ]
  },

  '6.2': {
    figureCode: 'Gambar 6.2',
    caption: 'Pilihan tiga mesin penyimpanan data serta fitur Uji Koneksi dan Migrasikan Data dalam satu klik.',
    primitives: [
      { type: 'rect', x: 10, y: 10, w: 168, h: 58, rx: 7, fill: '#ecfdf5', stroke: '#10b981', strokeWidth: 1.5 },
      { type: 'badge', x: 20, y: 17, w: 80, h: 14, text: 'UTAMA (DEFAULT)', bg: '#059669', fg: '#ffffff', fontSize: 7 },
      { type: 'text', x: 20, y: 45, text: 'Supabase Cloud', size: 9.8, bold: true, color: '#0f172a' },
      { type: 'text', x: 20, y: 58, text: 'PostgreSQL Multi-Perangkat', size: 7.8, color: '#065f46' },

      { type: 'rect', x: 196, y: 10, w: 168, h: 58, rx: 7, fill: '#f8fafc', stroke: '#cbd5e1' },
      { type: 'badge', x: 206, y: 17, w: 72, h: 14, text: 'ALTERNATIF', bg: '#334155', fg: '#ffffff', fontSize: 7 },
      { type: 'text', x: 206, y: 45, text: 'Firebase Firestore', size: 9.8, bold: true, color: '#0f172a' },
      { type: 'text', x: 206, y: 58, text: 'Google Cloud Real-Time', size: 7.8, color: '#475569' },

      { type: 'rect', x: 382, y: 10, w: 168, h: 58, rx: 7, fill: '#fffbeb', stroke: '#fcd34d' },
      { type: 'badge', x: 392, y: 17, w: 72, h: 14, text: 'DARURAT', bg: '#d97706', fg: '#ffffff', fontSize: 7 },
      { type: 'text', x: 392, y: 45, text: 'Offline Lokal', size: 9.8, bold: true, color: '#0f172a' },
      { type: 'text', x: 392, y: 58, text: 'IndexedDB Tanpa Internet', size: 7.8, color: '#92400e' },

      { type: 'badge', x: 10, y: 77, w: 262, h: 24, text: 'Tombol: Uji Koneksi Server Sebelum Pakai', bg: '#0f172a', fg: '#ffffff', fontSize: 8.3 },
      { type: 'badge', x: 288, y: 77, w: 262, h: 24, text: 'Tombol: Migrasikan Data Lokal/Firebase -> Supabase', bg: '#059669', fg: '#ffffff', fontSize: 8.3 }
    ]
  },

  '6.3': {
    figureCode: 'Gambar 6.3',
    caption: 'Proteksi PIN keamanan 4–8 digit yang melindungi tab Database & Cloud serta tab Data & Sistem dari akses bebas.',
    primitives: [
      { type: 'rect', x: 10, y: 10, w: 246, h: 92, rx: 8, fill: '#0f172a' },
      { type: 'badge', x: 22, y: 19, w: 112, h: 16, text: 'KUNCI KEAMANAN PIN', bg: '#d97706', fg: '#ffffff', fontSize: 7.5 },
      { type: 'text', x: 22, y: 49, text: 'Masukkan PIN Admin (4–8 Digit):', size: 8.5, color: '#cbd5e1' },
      { type: 'rect', x: 22, y: 56, w: 222, h: 24, rx: 5, fill: '#1e293b', stroke: '#475569' },
      { type: 'dot', cx: 52, cy: 68, r: 4, color: '#10b981' },
      { type: 'dot', cx: 82, cy: 68, r: 4, color: '#10b981' },
      { type: 'dot', cx: 112, cy: 68, r: 4, color: '#10b981' },
      { type: 'dot', cx: 142, cy: 68, r: 4, color: '#10b981' },
      { type: 'dot', cx: 172, cy: 68, r: 4, color: '#10b981' },
      { type: 'dot', cx: 202, cy: 68, r: 4, color: '#10b981' },
      { type: 'text', x: 22, y: 94, text: 'Terbuka selama sesi aktif sampai ditutup.', size: 7.8, color: '#94a3b8' },

      { type: 'arrow', x1: 260, y1: 56, x2: 288, y2: 56, color: '#10b981' },

      { type: 'rect', x: 292, y: 10, w: 258, h: 92, rx: 8, fill: '#f8fafc', stroke: '#cbd5e1' },
      { type: 'text', x: 304, y: 26, text: 'TAB YANG DILINDUNGI PIN:', size: 8.5, bold: true, color: '#0f172a' },
      { type: 'check', cx: 312, cy: 44, checked: true, label: 'Tab Database & Cloud (Kredensial & Migrasi)' },
      { type: 'check', cx: 312, cy: 62, checked: true, label: 'Tab Data & Sistem (Backup, Restore, Reset)' },
      { type: 'badge', x: 304, y: 75, w: 234, h: 19, text: 'Menu Ubah PIN Tersedia Khusus Admin', bg: '#ecfdf5', fg: '#065f46', fontSize: 7.8 }
    ]
  },

  '6.4': {
    figureCode: 'Gambar 6.4',
    caption: 'Fitur pencadangan utuh (Download Backup JSON), pemulihan data (Restore), dan aturan pembersihan otomatis.',
    primitives: [
      { type: 'rect', x: 10, y: 10, w: 264, h: 92, rx: 8, fill: '#ecfdf5', stroke: '#10b981' },
      { type: 'text', x: 22, y: 26, text: 'ARSIP CADANGAN PORTABEL (.JSON)', size: 8.5, bold: true, color: '#065f46' },
      { type: 'badge', x: 22, y: 36, w: 112, h: 24, text: 'Download Backup', bg: '#059669', fg: '#ffffff', fontSize: 8.2 },
      { type: 'arrow', x1: 138, y1: 48, x2: 156, y2: 48, color: '#065f46' },
      { type: 'badge', x: 160, y: 36, w: 102, h: 24, text: 'Restore Data', bg: '#0f172a', fg: '#ffffff', fontSize: 8.2 },
      { type: 'text', x: 22, y: 78, text: '• Salinan utuh seluruh supplier, produk & laporan', size: 7.9, color: '#065f46' },
      { type: 'text', x: 22, y: 91, text: '• Simpan rutin ke PC kantor atau Google Drive', size: 7.9, color: '#065f46' },

      { type: 'rect', x: 288, y: 10, w: 262, h: 92, rx: 8, fill: '#f8fafc', stroke: '#cbd5e1' },
      { type: 'text', x: 300, y: 26, text: 'ATURAN PEMBERSIHAN OTOMATIS', size: 8.5, bold: true, color: '#0f172a' },
      { type: 'badge', x: 300, y: 35, w: 238, h: 17, text: '(•) Nonaktif — Simpan Semua Histori (Disarankan)', bg: '#ffffff', fg: '#0f172a', fontSize: 7.6 },
      { type: 'badge', x: 300, y: 56, w: 238, h: 17, text: '( ) Hanya Hari Ini — Bersihkan Tanggal Lama', bg: '#f1f5f9', fg: '#475569', fontSize: 7.6 },
      { type: 'badge', x: 300, y: 77, w: 238, h: 17, text: '( ) Simpan 2 Hari — Pertahankan 2 Hari Terakhir', bg: '#f1f5f9', fg: '#475569', fontSize: 7.6 }
    ]
  },

  // =========================================================================
  // BAB 7: KUSTOMISASI ANTARMUKA, PWA & CETAK BUKU A4
  // =========================================================================
  '7.1': {
    figureCode: 'Gambar 7.1',
    caption: 'Pengisian identitas perusahaan dan logo pada Pengaturan yang otomatis tampil di kop PDF serta sampul buku.',
    primitives: [
      { type: 'rect', x: 10, y: 10, w: 246, h: 92, rx: 8, fill: '#f8fafc', stroke: '#cbd5e1' },
      { type: 'text', x: 22, y: 26, text: 'PENGATURAN PROFIL USAHA', size: 8.5, bold: true, color: '#059669' },
      { type: 'rect', x: 22, y: 34, w: 40, h: 40, rx: 6, fill: '#ffffff', stroke: '#10b981' },
      { type: 'text', x: 42, y: 57, text: 'LOGO', size: 8, bold: true, color: '#059669', align: 'center' },
      { type: 'text', x: 72, y: 44, text: 'Nama: Toko / Gudang Anda', size: 8.2, bold: true, color: '#0f172a' },
      { type: 'text', x: 72, y: 57, text: 'Tagline, Alamat, Telp & Email', size: 8, color: '#475569' },
      { type: 'text', x: 72, y: 70, text: 'Format PNG / JPG Transparan', size: 7.8, color: '#059669' },
      { type: 'text', x: 22, y: 92, text: 'Otomatis aktif tanpa perlu reload halaman.', size: 7.8, color: '#64748b' },

      { type: 'arrow', x1: 260, y1: 56, x2: 288, y2: 56, color: '#10b981' },

      { type: 'rect', x: 292, y: 10, w: 258, h: 92, rx: 8, fill: '#ffffff', stroke: '#0f172a' },
      { type: 'rect', x: 302, y: 18, w: 238, h: 32, rx: 5, fill: '#0f172a' },
      { type: 'text', x: 421, y: 31, text: '[LOGO] SAMPUL BUKU PANDUAN A4', size: 8.2, bold: true, color: '#ffffff', align: 'center' },
      { type: 'text', x: 421, y: 43, text: 'Nama Perusahaan + Tagline Resmi', size: 7.5, color: '#6ee7b7', align: 'center' },
      { type: 'rect', x: 302, y: 58, w: 238, h: 34, rx: 5, fill: '#f8fafc', stroke: '#cbd5e1' },
      { type: 'text', x: 421, y: 72, text: 'KOP DOKUMEN EKSPOR PDF HARIAN', size: 8, bold: true, color: '#0f172a', align: 'center' },
      { type: 'text', x: 421, y: 84, text: 'Logo + Nama Usaha + Alamat + Kontak Lengkap', size: 7.5, color: '#475569', align: 'center' }
    ]
  },

  '7.2': {
    figureCode: 'Gambar 7.2',
    caption: 'Tiga opsi penempatan bilah menu navigasi (Kiri, Kanan, Bawah) dan mode Sidebar Diperkecil untuk ruang tabel.',
    primitives: [
      { type: 'rect', x: 10, y: 10, w: 120, h: 92, rx: 7, fill: '#ffffff', stroke: '#cbd5e1' },
      { type: 'rect', x: 16, y: 16, w: 26, h: 62, rx: 4, fill: '#0f172a' },
      { type: 'rect', x: 46, y: 16, w: 78, h: 62, rx: 4, fill: '#f1f5f9' },
      { type: 'text', x: 70, y: 94, text: 'Menu Kiri', size: 8.2, bold: true, color: '#0f172a', align: 'center' },

      { type: 'rect', x: 140, y: 10, w: 120, h: 92, rx: 7, fill: '#ffffff', stroke: '#cbd5e1' },
      { type: 'rect', x: 146, y: 16, w: 78, h: 62, rx: 4, fill: '#f1f5f9' },
      { type: 'rect', x: 228, y: 16, w: 26, h: 62, rx: 4, fill: '#0f172a' },
      { type: 'text', x: 200, y: 94, text: 'Menu Kanan', size: 8.2, bold: true, color: '#0f172a', align: 'center' },

      { type: 'rect', x: 270, y: 10, w: 120, h: 92, rx: 7, fill: '#ffffff', stroke: '#10b981' },
      { type: 'rect', x: 276, y: 16, w: 108, h: 46, rx: 4, fill: '#ecfdf5' },
      { type: 'rect', x: 276, y: 65, w: 108, h: 13, rx: 4, fill: '#0f172a' },
      { type: 'text', x: 330, y: 94, text: 'Menu Bawah (HP)', size: 8.2, bold: true, color: '#059669', align: 'center' },

      { type: 'rect', x: 400, y: 10, w: 150, h: 92, rx: 7, fill: '#0f172a' },
      { type: 'badge', x: 410, y: 18, w: 130, h: 17, text: 'SIDEBAR DIPERKECIL', bg: '#10b981', fg: '#0f172a', fontSize: 7.5 },
      { type: 'text', x: 410, y: 51, text: '• Ikon tetap jelas', size: 8.2, color: '#ffffff' },
      { type: 'text', x: 410, y: 65, text: '• Kolom angka tabel', size: 8.2, color: '#ffffff' },
      { type: 'text', x: 410, y: 78, text: '  tampil utuh di laptop', size: 8.2, color: '#6ee7b7' }
    ]
  },

  '7.3': {
    figureCode: 'Gambar 7.3',
    caption: 'Langkah pemasangan aplikasi PWA ke layar utama ponsel atau desktop untuk tampilan layar penuh.',
    primitives: [
      { type: 'rect', x: 10, y: 10, w: 248, h: 92, rx: 8, fill: '#f8fafc', stroke: '#cbd5e1' },
      { type: 'callout', cx: 26, cy: 25, num: '1', bg: '#0f172a', fg: '#ffffff' },
      { type: 'text', x: 40, y: 28, text: 'Menu Browser (Chrome/Edge/Safari)', size: 8.6, bold: true, color: '#0f172a' },
      { type: 'badge', x: 22, y: 40, w: 224, h: 22, text: 'Klik "Install App" / "Add to Home Screen"', bg: '#10b981', fg: '#0f172a', fontSize: 8 },
      { type: 'text', x: 22, y: 79, text: 'Ikon aplikasi langsung terpasang di', size: 8, color: '#475569' },
      { type: 'text', x: 22, y: 91, text: 'Home Screen HP atau Desktop Windows/Mac.', size: 8, color: '#475569' },

      { type: 'arrow', x1: 262, y1: 56, x2: 290, y2: 56, color: '#10b981' },

      { type: 'rect', x: 294, y: 10, w: 256, h: 92, rx: 8, fill: '#0f172a', stroke: '#10b981' },
      { type: 'callout', cx: 310, cy: 25, num: '2', bg: '#10b981', fg: '#0f172a' },
      { type: 'text', x: 324, y: 28, text: 'Mode Layar Penuh (Native PWA)', size: 8.6, bold: true, color: '#ffffff' },
      { type: 'rect', x: 306, y: 39, w: 232, h: 52, rx: 5, fill: '#1e293b', stroke: '#334155' },
      { type: 'text', x: 422, y: 58, text: 'Tanpa Bilah Alamat Browser', size: 9, bold: true, color: '#6ee7b7', align: 'center' },
      { type: 'text', x: 422, y: 74, text: 'Akses 1-klik, lebih cepat & fokus kerja', size: 8, color: '#cbd5e1', align: 'center' }
    ]
  },

  '7.4': {
    figureCode: 'Gambar 7.4',
    caption: 'Spesifikasi cetak Buku Panduan ukuran A4: mode Jilid Kiri 1 sisi serta mode Buku Cermin untuk cetak timbal-balik.',
    primitives: [
      { type: 'rect', x: 10, y: 10, w: 170, h: 92, rx: 6, fill: '#ffffff', stroke: '#0f172a' },
      { type: 'rect', x: 10, y: 10, w: 26, h: 92, rx: 3, fill: '#0f172a' },
      { type: 'text', x: 23, y: 58, text: '24mm', size: 7.5, bold: true, color: '#6ee7b7', align: 'center' },
      { type: 'text', x: 106, y: 34, text: 'JILID KIRI (1 SISI)', size: 8.5, bold: true, color: '#0f172a', align: 'center' },
      { type: 'text', x: 106, y: 50, text: 'Kiri: 24 mm | Kanan: 16 mm', size: 7.8, color: '#475569', align: 'center' },
      { type: 'text', x: 106, y: 66, text: 'Kertas A4 • Skala 100%', size: 7.8, bold: true, color: '#059669', align: 'center' },
      { type: 'text', x: 106, y: 84, text: 'Aman Spiral / Lakban', size: 7.5, color: '#64748b', align: 'center' },

      { type: 'rect', x: 194, y: 10, w: 170, h: 92, rx: 6, fill: '#ffffff', stroke: '#10b981' },
      { type: 'rect', x: 338, y: 10, w: 26, h: 92, rx: 3, fill: '#059669' },
      { type: 'text', x: 351, y: 58, text: '24mm', size: 7.5, bold: true, color: '#ffffff', align: 'center' },
      { type: 'text', x: 268, y: 34, text: 'TIMBAL-BALIK CERMIN', size: 8.3, bold: true, color: '#065f46', align: 'center' },
      { type: 'text', x: 268, y: 50, text: 'Halaman Genap Dibalik', size: 7.8, color: '#475569', align: 'center' },
      { type: 'text', x: 268, y: 66, text: 'Kanan: 24 mm | Kiri: 16 mm', size: 7.8, bold: true, color: '#059669', align: 'center' },
      { type: 'text', x: 268, y: 84, text: 'Otomatis Cetak 2 Sisi', size: 7.5, color: '#64748b', align: 'center' },

      { type: 'rect', x: 378, y: 10, w: 172, h: 92, rx: 6, fill: '#f8fafc', stroke: '#cbd5e1' },
      { type: 'badge', x: 388, y: 18, w: 152, h: 17, text: 'PENOMORAN RESMI BUKU', bg: '#0f172a', fg: '#ffffff', fontSize: 7.5 },
      { type: 'text', x: 388, y: 50, text: '• Sampul: Tanpa nomor hal.', size: 8, color: '#334155' },
      { type: 'text', x: 388, y: 64, text: '• Hal. 1: Kata Pengantar', size: 8, bold: true, color: '#059669' },
      { type: 'text', x: 388, y: 78, text: '• Hal. 2–3: Daftar Isi rinci', size: 8, color: '#334155' },
      { type: 'text', x: 388, y: 92, text: '• Tombol: PDF Buku A4', size: 8, bold: true, color: '#0f172a' }
    ]
  },

  // =========================================================================
  // BAB 8: PENANGANAN MASALAH (TROUBLESHOOTING)
  // =========================================================================
  '8.1': {
    figureCode: 'Gambar 8.1',
    caption: 'Urutan tiga langkah diagnosa untuk memperbaiki kegagalan koneksi Supabase, tabel belum siap, atau data kosong.',
    primitives: [
      { type: 'rect', x: 8, y: 12, w: 164, h: 88, rx: 7, fill: '#ffffff', stroke: '#ef4444' },
      { type: 'callout', cx: 24, cy: 27, num: '1', bg: '#dc2626', fg: '#ffffff' },
      { type: 'text', x: 38, y: 30, text: 'Cek Kredensial / Reset', size: 8.8, bold: true, color: '#0f172a' },
      { type: 'text', x: 18, y: 49, text: 'Pengaturan -> Database', size: 8, color: '#475569' },
      { type: 'text', x: 18, y: 62, text: 'Pastikan URL & Key benar', size: 8, color: '#475569' },
      { type: 'badge', x: 18, y: 72, w: 144, h: 18, text: 'Reset ke Proyek Default', bg: '#fef2f2', fg: '#991b1b', fontSize: 7.8 },

      { type: 'arrow', x1: 175, y1: 56, x2: 193, y2: 56, color: '#10b981' },

      { type: 'rect', x: 197, y: 12, w: 164, h: 88, rx: 7, fill: '#ecfdf5', stroke: '#10b981' },
      { type: 'callout', cx: 213, cy: 27, num: '2', bg: '#059669', fg: '#ffffff' },
      { type: 'text', x: 227, y: 30, text: 'Buat Tabel Otomatis', size: 8.8, bold: true, color: '#065f46' },
      { type: 'text', x: 207, y: 49, text: 'Bangun 5 tabel sistem', size: 8, color: '#065f46' },
      { type: 'text', x: 207, y: 62, text: 'tanpa menulis SQL manual', size: 8, color: '#065f46' },
      { type: 'badge', x: 207, y: 72, w: 144, h: 18, text: 'Cek & Buat Semua Tabel', bg: '#059669', fg: '#ffffff', fontSize: 7.8 },

      { type: 'arrow', x1: 364, y1: 56, x2: 382, y2: 56, color: '#10b981' },

      { type: 'rect', x: 386, y: 12, w: 164, h: 88, rx: 7, fill: '#ffffff', stroke: '#cbd5e1' },
      { type: 'callout', cx: 402, cy: 27, num: '3', bg: '#0f172a', fg: '#ffffff' },
      { type: 'text', x: 416, y: 30, text: 'Migrasi Data Lokal', size: 8.8, bold: true, color: '#0f172a' },
      { type: 'text', x: 396, y: 49, text: 'Jika data sebelumnya ada', size: 8, color: '#475569' },
      { type: 'text', x: 396, y: 62, text: 'di Mode Offline perangkat', size: 8, color: '#475569' },
      { type: 'badge', x: 396, y: 72, w: 144, h: 18, text: 'Klik Migrasikan Data ✓', bg: '#0f172a', fg: '#6ee7b7', fontSize: 7.8 }
    ]
  },

  '8.2': {
    figureCode: 'Gambar 8.2',
    caption: 'Prosedur peralihan cepat saat kuota Firebase Firestore penuh atau sinkronisasi cloud melambat.',
    primitives: [
      { type: 'rect', x: 8, y: 12, w: 148, h: 88, rx: 7, fill: '#fef2f2', stroke: '#fca5a5' },
      { type: 'badge', x: 18, y: 20, w: 128, h: 16, text: 'GEJALA KENDALA', bg: '#dc2626', fg: '#ffffff', fontSize: 7.5 },
      { type: 'text', x: 18, y: 52, text: 'Kuota Firebase penuh', size: 8.8, bold: true, color: '#991b1b' },
      { type: 'text', x: 18, y: 66, text: 'atau sinkronisasi antar', size: 8.2, color: '#7f1d1d' },
      { type: 'text', x: 18, y: 79, text: 'perangkat melambat.', size: 8.2, color: '#7f1d1d' },

      { type: 'arrow', x1: 160, y1: 56, x2: 180, y2: 56, color: '#059669' },

      { type: 'rect', x: 184, y: 12, w: 184, h: 88, rx: 7, fill: '#ecfdf5', stroke: '#10b981' },
      { type: 'callout', cx: 200, cy: 27, num: '1', bg: '#059669', fg: '#ffffff' },
      { type: 'text', x: 214, y: 30, text: 'Pindah ke Supabase', size: 8.8, bold: true, color: '#065f46' },
      { type: 'text', x: 194, y: 50, text: 'Aktifkan Supabase Cloud', size: 8.2, color: '#065f46' },
      { type: 'text', x: 194, y: 63, text: 'untuk kapasitas lebih lega.', size: 8.2, color: '#065f46' },
      { type: 'badge', x: 194, y: 74, w: 164, h: 17, text: 'Database Utama Tim ✓', bg: '#059669', fg: '#ffffff', fontSize: 7.6 },

      { type: 'arrow', x1: 372, y1: 56, x2: 392, y2: 56, color: '#d97706' },

      { type: 'rect', x: 396, y: 12, w: 154, h: 88, rx: 7, fill: '#fffbeb', stroke: '#fcd34d' },
      { type: 'callout', cx: 412, cy: 27, num: '2', bg: '#d97706', fg: '#ffffff' },
      { type: 'text', x: 426, y: 30, text: 'Darurat & Backup', size: 8.8, bold: true, color: '#92400e' },
      { type: 'text', x: 406, y: 50, text: 'Putus internet? Gunakan', size: 8, color: '#78350f' },
      { type: 'text', x: 406, y: 63, text: 'Mode Offline Lokal lalu', size: 8, color: '#78350f' },
      { type: 'badge', x: 406, y: 74, w: 134, h: 17, text: 'Backup JSON + Sync', bg: '#d97706', fg: '#ffffff', fontSize: 7.6 }
    ]
  },

  '8.3': {
    figureCode: 'Gambar 8.3',
    caption: 'Daftar periksa tiga langkah untuk menyelesaikan selisih stok, status datang belum tercentang, dan gagal impor Excel.',
    primitives: [
      { type: 'rect', x: 10, y: 8, w: 540, h: 96, rx: 8, fill: '#ffffff', stroke: '#cbd5e1' },

      { type: 'rect', x: 20, y: 16, w: 520, h: 24, rx: 5, fill: '#f8fafc', stroke: '#e2e8f0' },
      { type: 'callout', cx: 35, cy: 28, num: '1', bg: '#059669', fg: '#ffffff' },
      { type: 'text', x: 50, y: 31, text: 'Status Belum Tercentang:', size: 8.4, bold: true, color: '#0f172a' },
      { type: 'text', x: 185, y: 31, text: 'Samakan tanggal di Barang Datang dengan tanggal Daily Report.', size: 8.2, color: '#334155' },

      { type: 'rect', x: 20, y: 44, w: 520, h: 24, rx: 5, fill: '#f8fafc', stroke: '#e2e8f0' },
      { type: 'callout', cx: 35, cy: 56, num: '2', bg: '#059669', fg: '#ffffff' },
      { type: 'text', x: 50, y: 59, text: 'Selisih Jumlah Stok Rak:', size: 8.4, bold: true, color: '#0f172a' },
      { type: 'text', x: 185, y: 59, text: 'Pastikan barang rusak, sampel, & retur dicatat di Menu Pengeluaran.', size: 8.2, color: '#334155' },

      { type: 'rect', x: 20, y: 72, w: 520, h: 24, rx: 5, fill: '#f8fafc', stroke: '#e2e8f0' },
      { type: 'callout', cx: 35, cy: 84, num: '3', bg: '#059669', fg: '#ffffff' },
      { type: 'text', x: 50, y: 87, text: 'File Excel Gagal Impor:', size: 8.4, bold: true, color: '#0f172a' },
      { type: 'text', x: 185, y: 87, text: 'Gunakan format tanggal DD/MM/YYYY & rapikan nama produk kembar.', size: 8.2, color: '#334155' }
    ]
  },

  '8.4': {
    figureCode: 'Gambar 8.4',
    caption: 'Tiga kartu solusi praktis untuk kendala lupa PIN pengaturan, cache antarmuka usang, dan hasil cetak A4 terpotong.',
    primitives: [
      { type: 'rect', x: 8, y: 10, w: 172, h: 92, rx: 8, fill: '#fffbeb', stroke: '#fcd34d' },
      { type: 'badge', x: 18, y: 18, w: 152, h: 17, text: 'SOLUSI LUPA PIN', bg: '#d97706', fg: '#ffffff', fontSize: 7.8 },
      { type: 'text', x: 18, y: 50, text: 'Hubungi Supervisor atau', size: 8.3, bold: true, color: '#78350f' },
      { type: 'text', x: 18, y: 63, text: 'Developer (Denuda) untuk', size: 8.3, color: '#78350f' },
      { type: 'text', x: 18, y: 76, text: 'membuka akses & reset', size: 8.3, color: '#78350f' },
      { type: 'text', x: 18, y: 89, text: 'PIN keamanan sistem.', size: 8.3, color: '#78350f' },

      { type: 'rect', x: 194, y: 10, w: 172, h: 92, rx: 8, fill: '#f8fafc', stroke: '#cbd5e1' },
      { type: 'badge', x: 204, y: 18, w: 152, h: 17, text: 'SOLUSI CACHE USANG', bg: '#0f172a', fg: '#6ee7b7', fontSize: 7.8 },
      { type: 'text', x: 204, y: 50, text: 'Buka menu Pengaturan', size: 8.3, bold: true, color: '#0f172a' },
      { type: 'text', x: 204, y: 63, text: 'lalu klik Hapus Cache', size: 8.3, color: '#334155' },
      { type: 'text', x: 204, y: 76, text: 'untuk menyegarkan UI', size: 8.3, color: '#334155' },
      { type: 'text', x: 204, y: 89, text: 'tanpa menghapus data.', size: 8.3, color: '#059669' },

      { type: 'rect', x: 380, y: 10, w: 170, h: 92, rx: 8, fill: '#ecfdf5', stroke: '#10b981' },
      { type: 'badge', x: 390, y: 18, w: 150, h: 17, text: 'SOLUSI CETAK A4', bg: '#059669', fg: '#ffffff', fontSize: 7.8 },
      { type: 'text', x: 390, y: 50, text: '• Paper: A4 | Scale: 100%', size: 8.1, bold: true, color: '#065f46' },
      { type: 'text', x: 390, y: 63, text: '• Aktif Background Graphics', size: 8.1, color: '#065f46' },
      { type: 'text', x: 390, y: 76, text: '• Paling presisi: gunakan', size: 8.1, color: '#065f46' },
      { type: 'text', x: 390, y: 89, text: '  tombol PDF Buku A4 ✓', size: 8.1, bold: true, color: '#065f46' }
    ]
  }
};

export const getStepIllustration = (
  chapterNum: number,
  stepNum: number
): GuideIllustrationSpec | null => {
  return GUIDE_ILLUSTRATIONS[`${chapterNum}.${stepNum}`] || null;
};

export const renderStepIllustrationSvgHtml = (
  chapterNum: number,
  stepNum: number
): string => {
  const spec = getStepIllustration(chapterNum, stepNum);
  if (!spec) return '';

  const body = spec.primitives
    .map((p) => {
      switch (p.type) {
        case 'rect':
          return `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="${p.rx ?? 0}" fill="${p.fill ?? 'none'}" stroke="${p.stroke ?? 'none'}" stroke-width="${p.strokeWidth ?? 1}"${p.dash ? ' stroke-dasharray="4 3"' : ''} />`;
        case 'line':
          return `<line x1="${p.x1}" y1="${p.y1}" x2="${p.x2}" y2="${p.y2}" stroke="${p.stroke ?? '#cbd5e1'}" stroke-width="${p.strokeWidth ?? 1}"${p.dash ? ' stroke-dasharray="4 3"' : ''} />`;
        case 'arrow': {
          const color = p.color ?? '#10b981';
          const angle = Math.atan2(p.y2 - p.y1, p.x2 - p.x1);
          const headLen = 6;
          const ax1 = (p.x2 - headLen * Math.cos(angle - Math.PI / 6)).toFixed(1);
          const ay1 = (p.y2 - headLen * Math.sin(angle - Math.PI / 6)).toFixed(1);
          const ax2 = (p.x2 - headLen * Math.cos(angle + Math.PI / 6)).toFixed(1);
          const ay2 = (p.y2 - headLen * Math.sin(angle + Math.PI / 6)).toFixed(1);
          return `<line x1="${p.x1}" y1="${p.y1}" x2="${p.x2}" y2="${p.y2}" stroke="${color}" stroke-width="1.8" stroke-linecap="round" /><polygon points="${p.x2},${p.y2} ${ax1},${ay1} ${ax2},${ay2}" fill="${color}" />`;
        }
        case 'badge': {
          const fs = p.fontSize ?? 8;
          return `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="4" fill="${p.bg}" /><text x="${p.x + p.w / 2}" y="${p.y + p.h / 2 + fs * 0.34}" font-family="system-ui, -apple-system, sans-serif" font-size="${fs}" font-weight="700" fill="${p.fg}" text-anchor="middle">${escapeXml(p.text)}</text>`;
        }
        case 'callout': {
          const bg = p.bg ?? '#059669';
          const fg = p.fg ?? '#ffffff';
          return `<circle cx="${p.cx}" cy="${p.cy}" r="8" fill="${bg}" /><text x="${p.cx}" y="${p.cy + 3.2}" font-family="system-ui, -apple-system, sans-serif" font-size="8.8" font-weight="800" fill="${fg}" text-anchor="middle">${escapeXml(p.num)}</text>`;
        }
        case 'text': {
          const anchor = p.align === 'center' ? 'middle' : p.align === 'right' ? 'end' : 'start';
          return `<text x="${p.x}" y="${p.y}" font-family="system-ui, -apple-system, sans-serif" font-size="${p.size ?? 8.5}" font-weight="${p.bold ? '700' : '500'}" fill="${p.color ?? '#0f172a'}" text-anchor="${anchor}">${escapeXml(p.text)}</text>`;
        }
        case 'check': {
          const box = p.checked
            ? `<rect x="${p.cx - 5.5}" y="${p.cy - 5.5}" width="11" height="11" rx="2.5" fill="#10b981" /><path d="M${p.cx - 3} ${p.cy} L${p.cx - 0.8} ${p.cy + 2.4} L${p.cx + 3.2} ${p.cy - 2.4}" stroke="#ffffff" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round" />`
            : `<rect x="${p.cx - 5.5}" y="${p.cy - 5.5}" width="11" height="11" rx="2.5" fill="#ffffff" stroke="#94a3b8" stroke-width="1.2" />`;
          const label = p.label
            ? `<text x="${p.cx + 10}" y="${p.cy + 3}" font-family="system-ui, -apple-system, sans-serif" font-size="8" font-weight="600" fill="${p.labelColor ?? '#1e293b'}">${escapeXml(p.label)}</text>`
            : '';
          return box + label;
        }
        case 'dot':
          return `<circle cx="${p.cx}" cy="${p.cy}" r="${p.r ?? 3.5}" fill="${p.color}" />`;
      }
    })
    .join('');

  return `<figure class="step-figure">
    <div class="step-figure-canvas">
      <svg viewBox="0 0 560 112" width="100%" style="display:block;height:auto;" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeXml(spec.figureCode)}">
        <rect x="0" y="0" width="560" height="112" rx="8" fill="#f8fafc" />
        ${body}
      </svg>
    </div>
    <figcaption class="step-figure-caption"><strong>${escapeXml(spec.figureCode)}:</strong> ${escapeXml(spec.caption)}</figcaption>
  </figure>`;
};
