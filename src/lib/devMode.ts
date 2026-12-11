import { useCallback, useEffect, useRef, useState } from 'react';

export type FeatureScope = 'Modul Besar' | 'Fitur Utama' | 'Sub-Fitur' | 'Mikro';

export type FeatureFlagKey =
  // 1. Navigasi & Antarmuka Global (Core Shell)
  | 'ui_header_clock'
  | 'ui_header_alert_shortcut'
  | 'ui_pwa_install_button'
  | 'ui_chatbox'
  | 'ui_sidebar_collapse_toggle'
  | 'ui_floating_tooltips'
  | 'ui_mobile_menu_search'
  | 'ui_db_status_card'
  // 2. Modul Dashboard
  | 'tab_dashboard'
  | 'dash_expired_alert_banner'
  | 'dash_kpi_cards'
  | 'dash_movement_chart'
  | 'dash_top_suppliers_chart'
  // 3. Modul Daily Report
  | 'tab_report'
  | 'report_stats_cards'
  | 'report_quick_form'
  | 'report_queue_batch'
  | 'report_autocomplete'
  | 'report_bottom_stock_inline_form'
  | 'report_copy_yesterday'
  | 'report_search_history'
  | 'report_date_presets'
  | 'report_supplier_bottom_filter'
  | 'report_inline_edit'
  | 'report_bulk_selection'
  | 'report_export_txt'
  | 'report_export_excel'
  | 'report_export_pdf'
  | 'report_import_excel'
  // 4. Modul Barang Datang
  | 'tab_arrived'
  | 'arrived_checklist_toggle'
  | 'arrived_quick_add_modal'
  | 'arrived_search_history'
  | 'arrived_export_txt'
  | 'arrived_export_excel'
  | 'arrived_import_excel'
  // 5. Modul Pengeluaran Barang
  | 'tab_stockout'
  | 'stockout_batch_queue'
  | 'stockout_quick_report_sync'
  | 'stockout_search_history'
  // 6. Modul Pemantauan (Expired, Stok Menipis, Kosong Pabrik)
  | 'tab_expired'
  | 'expired_import_excel'
  | 'expired_status_actions'
  | 'tab_lowstock'
  | 'lowstock_export_excel'
  | 'tab_kosong'
  | 'kosong_toggle_restore'
  // 7. Modul Master Data
  | 'tab_master'
  | 'master_add_supplier'
  | 'master_delete_supplier'
  | 'master_add_product'
  | 'master_inline_edit_product'
  | 'master_bulk_bottom_stock'
  | 'master_reset_stocks'
  | 'master_export_txt'
  | 'master_export_excel'
  | 'master_import_export_excel'
  // 8. Modul Pengaturan & Buku Panduan
  | 'tab_settings'
  | 'settings_subtab_profile'
  | 'settings_subtab_appearance'
  | 'settings_subtab_database'
  | 'settings_subtab_data'
  | 'settings_subtab_guide'
  | 'settings_subtab_about'
  | 'settings_pin_protection'
  | 'guide_print_book'
  | 'guide_export_pdf'
  | 'guide_interactive_demo';

export interface FeatureFlagDefinition {
  key: FeatureFlagKey;
  moduleId: string;
  moduleName: string;
  label: string;
  description: string;
  scope: FeatureScope;
  parentTab?: FeatureFlagKey;
  defaultValue: boolean;
}

export const FEATURE_MODULES: { id: string; name: string; description: string }[] = [
  {
    id: 'shell',
    name: 'Navigasi & Antarmuka Global',
    description: 'Elemen header, jam digital, chat antar perangkat, sidebar, dan bilah status.'
  },
  {
    id: 'dashboard',
    name: 'Dashboard & Analitik',
    description: 'Ringkasan KPI stok, banner peringatan kadaluarsa, dan grafik pergerakan.'
  },
  {
    id: 'report',
    name: 'Daily Report',
    description: 'Pencatatan laporan harian, antrean, salin kemarin, edit langsung, dan ekspor.'
  },
  {
    id: 'arrived',
    name: 'Barang Datang',
    description: 'Checklist penerimaan surat jalan, tambah manual, dan impor/ekspor rekap.'
  },
  {
    id: 'stockout',
    name: 'Pengeluaran Barang',
    description: 'Antrean barang keluar gudang dan sinkronisasi ke Daily Report.'
  },
  {
    id: 'monitoring',
    name: 'Pemantauan Kritis, Kosong & Expired',
    description: 'Halaman Expired Dekat, Stok Menipis, dan Kosong Pabrik.'
  },
  {
    id: 'master',
    name: 'Master Data Katalog',
    description: 'Manajemen supplier, produk, bottom stock massal, reset stok, dan Excel/TXT.'
  },
  {
    id: 'settings',
    name: 'Pengaturan, Keamanan & Panduan',
    description: 'Sub-tab pengaturan, kunci PIN, cetak buku panduan A4, PDF, dan demo interaktif.'
  }
];

export const FEATURE_CATALOG: FeatureFlagDefinition[] = [
  // 1. Shell & Global UI
  {
    key: 'ui_header_clock',
    moduleId: 'shell',
    moduleName: 'Navigasi & Antarmuka Global',
    label: 'Jam Digital Header',
    description: 'Menampilkan widget jam real-time di pojok kanan atas header.',
    scope: 'Mikro',
    defaultValue: true
  },
  {
    key: 'ui_header_alert_shortcut',
    moduleId: 'shell',
    moduleName: 'Navigasi & Antarmuka Global',
    label: 'Tombol Peringatan Header',
    description: 'Tombol pintasan jumlah item Expired & Stok Menipis di header atas.',
    scope: 'Mikro',
    defaultValue: true
  },
  {
    key: 'ui_pwa_install_button',
    moduleId: 'shell',
    moduleName: 'Navigasi & Antarmuka Global',
    label: 'Tombol Install App (PWA)',
    description: 'Tombol pemasangan aplikasi ke desktop/layar utama di header.',
    scope: 'Sub-Fitur',
    defaultValue: true
  },
  {
    key: 'ui_chatbox',
    moduleId: 'shell',
    moduleName: 'Navigasi & Antarmuka Global',
    label: 'Live Chat Antar Perangkat',
    description: 'Widget chat mengambang (saat menggunakan Firebase Firestore).',
    scope: 'Fitur Utama',
    defaultValue: true
  },
  {
    key: 'ui_sidebar_collapse_toggle',
    moduleId: 'shell',
    moduleName: 'Navigasi & Antarmuka Global',
    label: 'Tombol Perkecil Sidebar Desktop',
    description: 'Kontrol untuk melipat dan melebarkan bilah sisi pada mode kiri/kanan.',
    scope: 'Mikro',
    defaultValue: true
  },
  {
    key: 'ui_floating_tooltips',
    moduleId: 'shell',
    moduleName: 'Navigasi & Antarmuka Global',
    label: 'Popover Tooltip Sidebar Terlipat',
    description: 'Kartu keterangan melayang saat kursor mengarah ke ikon sidebar terlipat.',
    scope: 'Mikro',
    defaultValue: true
  },
  {
    key: 'ui_mobile_menu_search',
    moduleId: 'shell',
    moduleName: 'Navigasi & Antarmuka Global',
    label: 'Pencarian Cepat Drawer Mobile',
    description: 'Kotak cari menu pada laci navigasi bawah ponsel.',
    scope: 'Mikro',
    defaultValue: true
  },
  {
    key: 'ui_db_status_card',
    moduleId: 'shell',
    moduleName: 'Navigasi & Antarmuka Global',
    label: 'Kartu Status Database Sidebar',
    description: 'Panel indikator provider aktif (Supabase/Firebase/Lokal) di sidebar.',
    scope: 'Mikro',
    defaultValue: true
  },

  // 2. Dashboard
  {
    key: 'tab_dashboard',
    moduleId: 'dashboard',
    moduleName: 'Dashboard & Analitik',
    label: 'Halaman Dashboard Utama',
    description: 'Mengaktifkan atau menyembunyikan seluruh menu dan halaman Dashboard.',
    scope: 'Modul Besar',
    defaultValue: true
  },
  {
    key: 'dash_expired_alert_banner',
    moduleId: 'dashboard',
    moduleName: 'Dashboard & Analitik',
    label: 'Banner Peringatan Expired Kritis',
    description: 'Peringatan merah di bagian atas Dashboard jika ada item < 30 hari expired.',
    scope: 'Sub-Fitur',
    parentTab: 'tab_dashboard',
    defaultValue: true
  },
  {
    key: 'dash_kpi_cards',
    moduleId: 'dashboard',
    moduleName: 'Dashboard & Analitik',
    label: 'Kartu Statistik KPI',
    description: '5 kartu metrik ringkasan (Total Volume, Records, Products, Active SKUs, Suppliers).',
    scope: 'Fitur Utama',
    parentTab: 'tab_dashboard',
    defaultValue: true
  },
  {
    key: 'dash_movement_chart',
    moduleId: 'dashboard',
    moduleName: 'Dashboard & Analitik',
    label: 'Grafik Tren Pergerakan 7 Hari',
    description: 'Line chart volume pergerakan barang 7 hari terakhir.',
    scope: 'Fitur Utama',
    parentTab: 'tab_dashboard',
    defaultValue: true
  },
  {
    key: 'dash_top_suppliers_chart',
    moduleId: 'dashboard',
    moduleName: 'Dashboard & Analitik',
    label: 'Grafik 5 Supplier Teratas',
    description: 'Bar chart horizontal ranking supplier berdasarkan total volume.',
    scope: 'Fitur Utama',
    parentTab: 'tab_dashboard',
    defaultValue: true
  },

  // 3. Daily Report
  {
    key: 'tab_report',
    moduleId: 'report',
    moduleName: 'Daily Report',
    label: 'Halaman Daily Report',
    description: 'Mengaktifkan atau menyembunyikan seluruh menu dan halaman Daily Report.',
    scope: 'Modul Besar',
    defaultValue: true
  },
  {
    key: 'report_stats_cards',
    moduleId: 'report',
    moduleName: 'Daily Report',
    label: 'Kartu Statistik Daily Report',
    description: 'Ringkasan angka total item, qty, datang, dan warning stok di atas daftar.',
    scope: 'Sub-Fitur',
    parentTab: 'tab_report',
    defaultValue: true
  },
  {
    key: 'report_quick_form',
    moduleId: 'report',
    moduleName: 'Daily Report',
    label: 'Formulir Input Daily Report',
    description: 'Panel input item baru & edit entri pada Daily Report.',
    scope: 'Fitur Utama',
    parentTab: 'tab_report',
    defaultValue: true
  },
  {
    key: 'report_queue_batch',
    moduleId: 'report',
    moduleName: 'Daily Report',
    label: 'Antrean Multi-Item (+ Ke List & Simpan Semua)',
    description: 'Mode menumpuk banyak item sementara sebelum disimpan serentak.',
    scope: 'Sub-Fitur',
    parentTab: 'tab_report',
    defaultValue: true
  },
  {
    key: 'report_autocomplete',
    moduleId: 'report',
    moduleName: 'Daily Report',
    label: 'Dropdown Pencarian Produk Cerdas',
    description: 'Autocomplete nama produk + navigasi panah atas/bawah di form input.',
    scope: 'Mikro',
    parentTab: 'tab_report',
    defaultValue: true
  },
  {
    key: 'report_bottom_stock_inline_form',
    moduleId: 'report',
    moduleName: 'Daily Report',
    label: 'Input Bottom Stock Langsung di Form',
    description: 'Kolom pengaturan batas minimum stok langsung saat menginput laporan.',
    scope: 'Mikro',
    parentTab: 'tab_report',
    defaultValue: true
  },
  {
    key: 'report_copy_yesterday',
    moduleId: 'report',
    moduleName: 'Daily Report',
    label: 'Fitur Salin Catatan Kemarin',
    description: 'Tombol & modal untuk menyalin laporan hari sebelumnya secara otomatis.',
    scope: 'Fitur Utama',
    parentTab: 'tab_report',
    defaultValue: true
  },
  {
    key: 'report_search_history',
    moduleId: 'report',
    moduleName: 'Daily Report',
    label: 'Riwayat & Chip Pencarian Sebelumnya',
    description: 'Menyimpan dan menampilkan chip riwayat pencarian produk/supplier.',
    scope: 'Mikro',
    parentTab: 'tab_report',
    defaultValue: true
  },
  {
    key: 'report_date_presets',
    moduleId: 'report',
    moduleName: 'Daily Report',
    label: 'Preset Filter Tanggal Cepat',
    description: 'Tombol Semua / Hari Ini / Kemarin pada toolbar Daily Report.',
    scope: 'Mikro',
    parentTab: 'tab_report',
    defaultValue: true
  },
  {
    key: 'report_supplier_bottom_filter',
    moduleId: 'report',
    moduleName: 'Daily Report',
    label: 'Filter Supplier & Status Bottom Stock',
    description: 'Dropdown filter supplier, status datang, order, dan warning stok.',
    scope: 'Sub-Fitur',
    parentTab: 'tab_report',
    defaultValue: true
  },
  {
    key: 'report_inline_edit',
    moduleId: 'report',
    moduleName: 'Daily Report',
    label: 'Edit Inline Tabel & Kartu',
    description: 'Ubah Bottom Stock, Qty Reorder, Alasan Reorder, dan status langsung di baris.',
    scope: 'Sub-Fitur',
    parentTab: 'tab_report',
    defaultValue: true
  },
  {
    key: 'report_bulk_selection',
    moduleId: 'report',
    moduleName: 'Daily Report',
    label: 'Hapus Massal Rentang Tanggal & Duplikat',
    description: 'Kontrol hapus laporan massal per rentang tanggal dan pembersihan data ganda.',
    scope: 'Sub-Fitur',
    parentTab: 'tab_report',
    defaultValue: true
  },
  {
    key: 'report_export_txt',
    moduleId: 'report',
    moduleName: 'Daily Report',
    label: 'Ekspor TXT (WhatsApp)',
    description: 'Tombol unduh laporan terstruktur format .txt per supplier.',
    scope: 'Mikro',
    parentTab: 'tab_report',
    defaultValue: true
  },
  {
    key: 'report_export_excel',
    moduleId: 'report',
    moduleName: 'Daily Report',
    label: 'Ekspor Excel (.xlsx)',
    description: 'Tombol unduh rekap Daily Report dalam format lembar kerja Excel.',
    scope: 'Mikro',
    parentTab: 'tab_report',
    defaultValue: true
  },
  {
    key: 'report_export_pdf',
    moduleId: 'report',
    moduleName: 'Daily Report',
    label: 'Ekspor PDF Berkop Resmi',
    description: 'Tombol cetak/unduh laporan Daily Report format PDF beridentitas perusahaan.',
    scope: 'Mikro',
    parentTab: 'tab_report',
    defaultValue: true
  },
  {
    key: 'report_import_excel',
    moduleId: 'report',
    moduleName: 'Daily Report',
    label: 'Import Excel & Unduh Template',
    description: 'Impor massal laporan harian dari file Excel beserta tombol template.',
    scope: 'Sub-Fitur',
    parentTab: 'tab_report',
    defaultValue: true
  },

  // 4. Barang Datang
  {
    key: 'tab_arrived',
    moduleId: 'arrived',
    moduleName: 'Barang Datang',
    label: 'Halaman Barang Datang',
    description: 'Mengaktifkan atau menyembunyikan seluruh menu dan halaman Barang Datang.',
    scope: 'Modul Besar',
    defaultValue: true
  },
  {
    key: 'arrived_checklist_toggle',
    moduleId: 'arrived',
    moduleName: 'Barang Datang',
    label: 'Checklist Terima & Auto-Sync Stok',
    description: 'Centang penerimaan barang datang dan pembaruan status otomatis.',
    scope: 'Fitur Utama',
    parentTab: 'tab_arrived',
    defaultValue: true
  },
  {
    key: 'arrived_quick_add_modal',
    moduleId: 'arrived',
    moduleName: 'Barang Datang',
    label: 'Tambah Barang Datang Manual (Surat Jalan)',
    description: 'Formulir mengambang untuk mencatat penerimaan di luar daftar order.',
    scope: 'Sub-Fitur',
    parentTab: 'tab_arrived',
    defaultValue: true
  },
  {
    key: 'arrived_search_history',
    moduleId: 'arrived',
    moduleName: 'Barang Datang',
    label: 'Riwayat Pencarian Barang Datang',
    description: 'Menampilkan hasil pencarian sebelumnya pada dropdown Barang Datang.',
    scope: 'Mikro',
    parentTab: 'tab_arrived',
    defaultValue: true
  },
  {
    key: 'arrived_export_txt',
    moduleId: 'arrived',
    moduleName: 'Barang Datang',
    label: 'Ekspor TXT Barang Datang',
    description: 'Unduh rekap barang datang dalam format teks.',
    scope: 'Mikro',
    parentTab: 'tab_arrived',
    defaultValue: true
  },
  {
    key: 'arrived_export_excel',
    moduleId: 'arrived',
    moduleName: 'Barang Datang',
    label: 'Ekspor Excel Barang Datang',
    description: 'Unduh rekap barang datang dalam format Excel.',
    scope: 'Mikro',
    parentTab: 'tab_arrived',
    defaultValue: true
  },
  {
    key: 'arrived_import_excel',
    moduleId: 'arrived',
    moduleName: 'Barang Datang',
    label: 'Import Excel Barang Datang',
    description: 'Unggah file Excel surat jalan beserta template impor.',
    scope: 'Sub-Fitur',
    parentTab: 'tab_arrived',
    defaultValue: true
  },

  // 5. Pengeluaran
  {
    key: 'tab_stockout',
    moduleId: 'stockout',
    moduleName: 'Pengeluaran Barang',
    label: 'Halaman Pengeluaran Barang',
    description: 'Mengaktifkan atau menyembunyikan seluruh menu Pengeluaran.',
    scope: 'Modul Besar',
    defaultValue: true
  },
  {
    key: 'stockout_batch_queue',
    moduleId: 'stockout',
    moduleName: 'Pengeluaran Barang',
    label: 'Antrean Multi-Item Pengeluaran',
    description: 'Daftar sementara sebelum memotong stok produk secara batch.',
    scope: 'Fitur Utama',
    parentTab: 'tab_stockout',
    defaultValue: true
  },
  {
    key: 'stockout_quick_report_sync',
    moduleId: 'stockout',
    moduleName: 'Pengeluaran Barang',
    label: 'Opsi Sinkronisasi Otomatis ke Daily Report',
    description: 'Opsi membuat entri Daily Report otomatis saat barang keluar disimpan.',
    scope: 'Sub-Fitur',
    parentTab: 'tab_stockout',
    defaultValue: true
  },
  {
    key: 'stockout_search_history',
    moduleId: 'stockout',
    moduleName: 'Pengeluaran Barang',
    label: 'Riwayat Pencarian Pengeluaran',
    description: 'Menampilkan riwayat pencarian produk di form pengeluaran.',
    scope: 'Mikro',
    parentTab: 'tab_stockout',
    defaultValue: true
  },

  // 6. Monitoring (Expired, LowStock, Kosong Pabrik)
  {
    key: 'tab_expired',
    moduleId: 'monitoring',
    moduleName: 'Pemantauan Kritis, Kosong & Expired',
    label: 'Halaman Expired Dekat',
    description: 'Mengaktifkan atau menyembunyikan seluruh modul pemantauan kedaluwarsa.',
    scope: 'Modul Besar',
    defaultValue: true
  },
  {
    key: 'expired_import_excel',
    moduleId: 'monitoring',
    moduleName: 'Pemantauan Kritis, Kosong & Expired',
    label: 'Import Excel Daftar Kadaluarsa',
    description: 'Tombol impor massal batch kadaluarsa dari file Excel & template.',
    scope: 'Sub-Fitur',
    parentTab: 'tab_expired',
    defaultValue: true
  },
  {
    key: 'expired_status_actions',
    moduleId: 'monitoring',
    moduleName: 'Pemantauan Kritis, Kosong & Expired',
    label: 'Tindak Lanjut Status Kadaluarsa',
    description: 'Tombol ubah status Retur / Musnahkan / Selesai pada entri kadaluarsa.',
    scope: 'Mikro',
    parentTab: 'tab_expired',
    defaultValue: true
  },
  {
    key: 'tab_lowstock',
    moduleId: 'monitoring',
    moduleName: 'Pemantauan Kritis, Kosong & Expired',
    label: 'Halaman Stok Menipis',
    description: 'Mengaktifkan atau menyembunyikan menu & halaman Stok Menipis.',
    scope: 'Modul Besar',
    defaultValue: true
  },
  {
    key: 'lowstock_export_excel',
    moduleId: 'monitoring',
    moduleName: 'Pemantauan Kritis, Kosong & Expired',
    label: 'Ekspor Excel Stok Menipis',
    description: 'Tombol unduh daftar stok kritis ke format Excel.',
    scope: 'Mikro',
    parentTab: 'tab_lowstock',
    defaultValue: true
  },
  {
    key: 'tab_kosong',
    moduleId: 'monitoring',
    moduleName: 'Pemantauan Kritis, Kosong & Expired',
    label: 'Halaman Kosong Pabrik',
    description: 'Mengaktifkan atau menyembunyikan menu & halaman Kosong Pabrik.',
    scope: 'Modul Besar',
    defaultValue: true
  },
  {
    key: 'kosong_toggle_restore',
    moduleId: 'monitoring',
    moduleName: 'Pemantauan Kritis, Kosong & Expired',
    label: 'Pulihkan Status Kosong Pabrik',
    description: 'Tombol menandai item kembali tersedia di distributor.',
    scope: 'Mikro',
    parentTab: 'tab_kosong',
    defaultValue: true
  },

  // 7. Master Data
  {
    key: 'tab_master',
    moduleId: 'master',
    moduleName: 'Master Data Katalog',
    label: 'Halaman Master Data',
    description: 'Mengaktifkan atau menyembunyikan seluruh modul Master Data.',
    scope: 'Modul Besar',
    defaultValue: true
  },
  {
    key: 'master_add_supplier',
    moduleId: 'master',
    moduleName: 'Master Data Katalog',
    label: 'Tambah & Edit Supplier',
    description: 'Formulir pendaftaran & pengubahan data pemasok.',
    scope: 'Sub-Fitur',
    parentTab: 'tab_master',
    defaultValue: true
  },
  {
    key: 'master_delete_supplier',
    moduleId: 'master',
    moduleName: 'Master Data Katalog',
    label: 'Hapus Supplier',
    description: 'Tombol hapus supplier dari daftar master.',
    scope: 'Mikro',
    parentTab: 'tab_master',
    defaultValue: true
  },
  {
    key: 'master_add_product',
    moduleId: 'master',
    moduleName: 'Master Data Katalog',
    label: 'Tambah & Edit Modal Produk',
    description: 'Tombol tambah produk baru serta modal penyuntingan detail.',
    scope: 'Fitur Utama',
    parentTab: 'tab_master',
    defaultValue: true
  },
  {
    key: 'master_inline_edit_product',
    moduleId: 'master',
    moduleName: 'Master Data Katalog',
    label: 'Edit Baris Produk Langsung (Inline)',
    description: 'Ubah nama, satuan, stok, dan bottom stock langsung di tabel/kartu.',
    scope: 'Sub-Fitur',
    parentTab: 'tab_master',
    defaultValue: true
  },
  {
    key: 'master_bulk_bottom_stock',
    moduleId: 'master',
    moduleName: 'Master Data Katalog',
    label: 'Set Bottom Stock Massal',
    description: 'Tombol "Set Butom Stok" untuk mengubah batas stok banyak produk sekaligus.',
    scope: 'Sub-Fitur',
    parentTab: 'tab_master',
    defaultValue: true
  },
  {
    key: 'master_reset_stocks',
    moduleId: 'master',
    moduleName: 'Master Data Katalog',
    label: 'Tombol Reset Semua Stok ke 0',
    description: 'Tombol bahaya untuk mengosongkan angka stok seluruh produk.',
    scope: 'Mikro',
    parentTab: 'tab_master',
    defaultValue: true
  },
  {
    key: 'master_export_txt',
    moduleId: 'master',
    moduleName: 'Master Data Katalog',
    label: 'Ekspor Daftar Produk TXT',
    description: 'Tombol unduh seluruh katalog produk terfilter ke file teks.',
    scope: 'Mikro',
    parentTab: 'tab_master',
    defaultValue: true
  },
  {
    key: 'master_export_excel',
    moduleId: 'master',
    moduleName: 'Master Data Katalog',
    label: 'Ekspor Excel Template Order Produk',
    description: 'Tombol unduh daftar produk format Excel (No, Nama Barang, Stok, Qty Pengajuan Order, QTY Order).',
    scope: 'Mikro',
    parentTab: 'tab_master',
    defaultValue: true
  },
  {
    key: 'master_import_export_excel',
    moduleId: 'master',
    moduleName: 'Master Data Katalog',
    label: 'Import Excel & Template Master Data',
    description: 'Impor massal produk & supplier dari file Excel.',
    scope: 'Sub-Fitur',
    parentTab: 'tab_master',
    defaultValue: true
  },

  // 8. Pengaturan & Panduan
  {
    key: 'tab_settings',
    moduleId: 'settings',
    moduleName: 'Pengaturan, Keamanan & Panduan',
    label: 'Halaman Settings / Pengaturan',
    description: 'Kontrol visibilitas menu Settings (akses Mode Developer tetap aman lewat versi sidebar).',
    scope: 'Modul Besar',
    defaultValue: true
  },
  {
    key: 'settings_subtab_profile',
    moduleId: 'settings',
    moduleName: 'Pengaturan, Keamanan & Panduan',
    label: 'Sub-Tab Profil Perusahaan',
    description: 'Pengaturan nama usaha, logo, tagline, alamat, telepon & email.',
    scope: 'Sub-Fitur',
    parentTab: 'tab_settings',
    defaultValue: true
  },
  {
    key: 'settings_subtab_appearance',
    moduleId: 'settings',
    moduleName: 'Pengaturan, Keamanan & Panduan',
    label: 'Sub-Tab Tampilan, Tema & Gaya Jam',
    description: 'Pemilihan 10 tema 3D, posisi/gaya navbar, dan 10 gaya jam digital.',
    scope: 'Sub-Fitur',
    parentTab: 'tab_settings',
    defaultValue: true
  },
  {
    key: 'settings_subtab_database',
    moduleId: 'settings',
    moduleName: 'Pengaturan, Keamanan & Panduan',
    label: 'Sub-Tab Database & Cloud',
    description: 'Konfigurasi Supabase Cloud, Firebase Firestore, dan Mode Offline.',
    scope: 'Fitur Utama',
    parentTab: 'tab_settings',
    defaultValue: true
  },
  {
    key: 'settings_subtab_data',
    moduleId: 'settings',
    moduleName: 'Pengaturan, Keamanan & Panduan',
    label: 'Sub-Tab Data, Backup JSON & Reset',
    description: 'Retensi auto-delete laporan, Download Backup JSON, Restore & Reset Data.',
    scope: 'Fitur Utama',
    parentTab: 'tab_settings',
    defaultValue: true
  },
  {
    key: 'settings_subtab_guide',
    moduleId: 'settings',
    moduleName: 'Pengaturan, Keamanan & Panduan',
    label: 'Sub-Tab Panduan Lengkap',
    description: 'Buku Panduan Interaktif & dokumen pedoman operasional.',
    scope: 'Sub-Fitur',
    parentTab: 'tab_settings',
    defaultValue: true
  },
  {
    key: 'settings_subtab_about',
    moduleId: 'settings',
    moduleName: 'Pengaturan, Keamanan & Panduan',
    label: 'Sub-Tab Tentang Aplikasi',
    description: 'Informasi developer Denuda, versi aplikasi, dan sertifikat hak cipta.',
    scope: 'Sub-Fitur',
    parentTab: 'tab_settings',
    defaultValue: true
  },
  {
    key: 'settings_pin_protection',
    moduleId: 'settings',
    moduleName: 'Pengaturan, Keamanan & Panduan',
    label: 'Proteksi PIN Tab Database & Sistem',
    description: 'Memerlukan verifikasi PIN sebelum membuka tab sensitif di Pengaturan.',
    scope: 'Fitur Utama',
    parentTab: 'tab_settings',
    defaultValue: true
  },
  {
    key: 'guide_print_book',
    moduleId: 'settings',
    moduleName: 'Pengaturan, Keamanan & Panduan',
    label: 'Pratinjau & Cetak Buku A4',
    description: 'Tombol dan modal "Cetak / Bukukan A4" di halaman Buku Panduan.',
    scope: 'Sub-Fitur',
    parentTab: 'tab_settings',
    defaultValue: true
  },
  {
    key: 'guide_export_pdf',
    moduleId: 'settings',
    moduleName: 'Pengaturan, Keamanan & Panduan',
    label: 'Ekspor PDF Buku Panduan A4',
    description: 'Tombol unduh langsung dokumen Buku Panduan A4 dalam format PDF.',
    scope: 'Sub-Fitur',
    parentTab: 'tab_settings',
    defaultValue: true
  },
  {
    key: 'guide_interactive_demo',
    moduleId: 'settings',
    moduleName: 'Pengaturan, Keamanan & Panduan',
    label: 'Demo Simulasi Animasi Panduan',
    description: 'Kotak simulasi interaktif 4 skenario di halaman Buku Panduan.',
    scope: 'Mikro',
    parentTab: 'tab_settings',
    defaultValue: true
  }
];

export type FeatureFlagsMap = Record<FeatureFlagKey, boolean>;

const FEATURE_FLAGS_STORAGE_KEY = 'drp_dev_feature_flags_v1';
const DEV_MODE_STATE_KEY = 'drp_dev_mode_session_v1';

export interface DevSessionPrefs {
  showFloatingTrigger: boolean;
  keepSessionOnClose: boolean;
}

const DEFAULT_SESSION_PREFS: DevSessionPrefs = {
  showFloatingTrigger: false,
  keepSessionOnClose: false
};

export const getDefaultFeatureFlags = (): FeatureFlagsMap => {
  const flags = {} as FeatureFlagsMap;
  for (const item of FEATURE_CATALOG) {
    flags[item.key] = item.defaultValue;
  }
  return flags;
};

let cachedFlags: FeatureFlagsMap | null = null;
const flagListeners = new Set<(flags: FeatureFlagsMap) => void>();

export const loadFeatureFlags = (): FeatureFlagsMap => {
  if (cachedFlags) return cachedFlags;
  const defaults = getDefaultFeatureFlags();
  if (typeof window === 'undefined') {
    cachedFlags = defaults;
    return defaults;
  }
  try {
    const raw = localStorage.getItem(FEATURE_FLAGS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        const merged = { ...defaults };
        for (const key of Object.keys(defaults) as FeatureFlagKey[]) {
          if (typeof parsed[key] === 'boolean') {
            merged[key] = parsed[key];
          }
        }
        cachedFlags = merged;
        return merged;
      }
    }
  } catch {
    // Ignore storage corruption; fall back to defaults
  }
  cachedFlags = defaults;
  return defaults;
};

const emitFlags = (next: FeatureFlagsMap) => {
  cachedFlags = next;
  flagListeners.forEach((cb) => {
    try {
      cb(next);
    } catch {
      // Ignore subscriber errors
    }
  });
};

export const saveFeatureFlags = (next: FeatureFlagsMap): void => {
  emitFlags(next);
  try {
    localStorage.setItem(FEATURE_FLAGS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage write errors
  }
};

export const setFeatureFlag = (key: FeatureFlagKey, enabled: boolean): FeatureFlagsMap => {
  const current = loadFeatureFlags();
  const next = { ...current, [key]: enabled };
  saveFeatureFlags(next);
  return next;
};

export const setModuleFlagsEnabled = (moduleId: string, enabled: boolean): FeatureFlagsMap => {
  const current = loadFeatureFlags();
  const next = { ...current };
  for (const item of FEATURE_CATALOG) {
    if (item.moduleId === moduleId) {
      next[item.key] = enabled;
    }
  }
  saveFeatureFlags(next);
  return next;
};

export const setAllFeatureFlags = (enabled: boolean): FeatureFlagsMap => {
  const current = loadFeatureFlags();
  const next = { ...current };
  for (const item of FEATURE_CATALOG) {
    next[item.key] = enabled;
  }
  saveFeatureFlags(next);
  return next;
};

export const resetFeatureFlagsToDefault = (): FeatureFlagsMap => {
  const defaults = getDefaultFeatureFlags();
  saveFeatureFlags(defaults);
  return defaults;
};

export const isFeatureEnabled = (key: FeatureFlagKey): boolean => {
  const flags = loadFeatureFlags();
  return flags[key] !== false;
};

export const subscribeFeatureFlags = (cb: (flags: FeatureFlagsMap) => void): () => void => {
  flagListeners.add(cb);
  return () => {
    flagListeners.delete(cb);
  };
};

export const useFeatureFlag = (key: FeatureFlagKey): boolean => {
  const [enabled, setEnabled] = useState<boolean>(() => isFeatureEnabled(key));

  useEffect(() => {
    setEnabled(isFeatureEnabled(key));
    return subscribeFeatureFlags((flags) => {
      setEnabled(flags[key] !== false);
    });
  }, [key]);

  return enabled;
};

export const useAllFeatureFlags = (): FeatureFlagsMap => {
  const [flags, setFlags] = useState<FeatureFlagsMap>(() => loadFeatureFlags());

  useEffect(() => {
    setFlags(loadFeatureFlags());
    return subscribeFeatureFlags((next) => {
      setFlags({ ...next });
    });
  }, []);

  return flags;
};

export const loadDevSessionPrefs = (): DevSessionPrefs => {
  if (typeof window === 'undefined') return DEFAULT_SESSION_PREFS;
  try {
    const raw = localStorage.getItem(DEV_MODE_STATE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        showFloatingTrigger: Boolean(parsed?.showFloatingTrigger),
        keepSessionOnClose: Boolean(parsed?.keepSessionOnClose)
      };
    }
  } catch {
    // Ignore
  }
  return DEFAULT_SESSION_PREFS;
};

export const saveDevSessionPrefs = (prefs: DevSessionPrefs): void => {
  try {
    localStorage.setItem(DEV_MODE_STATE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore
  }
};

// Secret global event dispatcher so tapping 5x on ANY version element anywhere in the app
// opens the hidden Developer Mode modal seamlessly without leaving clues in normal UI.
const DEV_MODAL_OPEN_EVENT = 'drp-secret-dev-mode-open';
const DEV_MODAL_CLOSE_EVENT = 'drp-secret-dev-mode-close';

export const openSecretDeveloperMode = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(DEV_MODAL_OPEN_EVENT));
  }
};

export const closeSecretDeveloperMode = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(DEV_MODAL_CLOSE_EVENT));
  }
};

export const subscribeDeveloperModeModalEvents = (
  onOpen: () => void,
  onClose?: () => void
): (() => void) => {
  if (typeof window === 'undefined') return () => {};
  const handleOpen = () => onOpen();
  const handleClose = () => onClose?.();
  window.addEventListener(DEV_MODAL_OPEN_EVENT, handleOpen);
  window.addEventListener(DEV_MODAL_CLOSE_EVENT, handleClose);
  return () => {
    window.removeEventListener(DEV_MODAL_OPEN_EVENT, handleOpen);
    window.removeEventListener(DEV_MODAL_CLOSE_EVENT, handleClose);
  };
};

/**
 * Silent 5-tap version trigger hook.
 * Produces ZERO hints, ZERO tooltips, and ZERO feedback for taps 1–4.
 * Only triggers openSecretDeveloperMode() on the 5th consecutive tap within 1.8s per step.
 */
export const useSecretVersionTap = (onTriggered?: () => void) => {
  const tapCountRef = useRef(0);
  const resetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  return useCallback(() => {
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
    }

    const nextCount = tapCountRef.current + 1;
    if (nextCount >= 5) {
      tapCountRef.current = 0;
      resetTimerRef.current = null;
      openSecretDeveloperMode();
      onTriggered?.();
      return true;
    }

    tapCountRef.current = nextCount;
    resetTimerRef.current = window.setTimeout(() => {
      tapCountRef.current = 0;
      resetTimerRef.current = null;
    }, 1800);
    return false;
  }, [onTriggered]);
};
