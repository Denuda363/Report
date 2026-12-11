import {
  DbProvider,
  NearExpiredEntry,
  Product,
  ReportEntry,
  StockOutEntry,
  Supplier,
  UserSettings
} from '../types';
import { AllTablesStatusResult } from './dbAdapter';
import { FEATURE_CATALOG, FeatureFlagsMap } from './devMode';
import { DevBugLogEntry, logDevBug } from './devLogger';
import { getSupabaseConfig } from './supabase';
import { isFirebaseQuotaExceeded } from './firebase';

export type ScanSeverity = 'critical' | 'high' | 'medium' | 'low' | 'ok';

export type ScanCategory =
  | 'data-integrity'
  | 'database-health'
  | 'security-config'
  | 'storage-cache'
  | 'dom-ui'
  | 'runtime-logs';

export interface AppScanAffectedItem {
  id: string;
  label: string;
  detail: string;
}

export interface AppScanFinding {
  id: string;
  category: ScanCategory;
  categoryLabel: string;
  severity: ScanSeverity;
  title: string;
  description: string;
  rootCause: string;
  recommendation: string;
  count: number;
  affectedItems?: AppScanAffectedItem[];
  autoFixId?: 'normalize_empty_units' | 'sync_kosong_flags' | 'clean_corrupt_storage' | 'resolve_suppressed_logs';
  autoFixLabel?: string;
}

export interface AppScanReport {
  scanId: string;
  startedAt: number;
  finishedAt: number;
  durationMs: number;
  checksRun: number;
  findings: AppScanFinding[];
  summary: {
    critical: number;
    high: number;
    medium: number;
    low: number;
    passedChecks: number;
    storageUsedKb: number;
    dbLatencyMs?: number;
  };
}

export interface AppScanInput {
  suppliers: Supplier[];
  products: Product[];
  reports: ReportEntry[];
  stockOuts: StockOutEntry[];
  nearExpiredList: NearExpiredEntry[];
  settings: UserSettings;
  dbProvider: DbProvider;
  featureFlags: FeatureFlagsMap;
  devLogs: DevBugLogEntry[];
  getTablesStatus: (provider?: DbProvider) => Promise<AllTablesStatusResult>;
  onProgress?: (info: { phase: string; percent: number }) => void;
}

const isValidIsoDate = (dateStr?: string): boolean => {
  if (!dateStr || typeof dateStr !== 'string') return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const d = new Date(`${dateStr}T00:00:00Z`);
  return !Number.isNaN(d.getTime());
};

const yieldToFrame = () => new Promise<void>((resolve) => setTimeout(resolve, 25));

export const runFullApplicationScan = async (input: AppScanInput): Promise<AppScanReport> => {
  const startedAt = Date.now();
  const findings: AppScanFinding[] = [];
  let checksRun = 0;
  let passedChecks = 0;

  const {
    suppliers,
    products,
    reports,
    stockOuts,
    nearExpiredList,
    settings,
    dbProvider,
    featureFlags,
    devLogs,
    getTablesStatus,
    onProgress
  } = input;

  // =========================================================================
  // PHASE 1: INTEGRITAS DATA & RELASI MASTER (Data Integrity Audit)
  // =========================================================================
  onProgress?.({ phase: 'Memindai integritas Master Data, relasi Supplier & Produk...', percent: 15 });
  await yieldToFrame();

  const supplierIds = new Set(suppliers.map((s) => s.id));
  const productMap = new Map(products.map((p) => [p.id, p]));
  const todayStr = new Date().toISOString().slice(0, 10);

  // Check 1.1: Orphan Products (missing or non-existent supplierId)
  checksRun++;
  const orphanProducts = products.filter((p) => !p.supplierId || !supplierIds.has(p.supplierId));
  if (orphanProducts.length > 0) {
    findings.push({
      id: 'scan_orphan_products',
      category: 'data-integrity',
      categoryLabel: 'Integritas Data',
      severity: 'high',
      title: `${orphanProducts.length} Produk Tidak Memiliki Supplier Valid (Orphan)`,
      description:
        'Terdapat produk yang ID supplier-nya kosong atau merujuk ke supplier yang sudah terhapus. Hal ini dapat menyebabkan pengelompokan laporan TXT/PDF/Excel masuk ke kategori "Tanpa Supplier / Unknown".',
      rootCause: 'Supplier induk terhapus setelah produk dibuat atau hasil impor Excel memiliki nama supplier yang belum terikat.',
      recommendation: 'Buka Master Data -> filter "Tanpa Supplier" lalu lengkapi kolom supplier setiap produk yang terdampak.',
      count: orphanProducts.length,
      affectedItems: orphanProducts.slice(0, 25).map((p) => ({
        id: p.id,
        label: p.name || '(Tanpa Nama)',
        detail: `supplierId=${p.supplierId || 'kosong'}`
      }))
    });
  } else {
    passedChecks++;
  }

  // Check 1.2: Duplicate Product Names
  checksRun++;
  const prodNameGroups = new Map<string, Product[]>();
  products.forEach((p) => {
    const key = (p.name || '').trim().toLowerCase();
    if (!key) return;
    const list = prodNameGroups.get(key) || [];
    list.push(p);
    prodNameGroups.set(key, list);
  });
  const duplicateProducts = Array.from(prodNameGroups.values()).filter((g) => g.length > 1);
  if (duplicateProducts.length > 0) {
    findings.push({
      id: 'scan_duplicate_products',
      category: 'data-integrity',
      categoryLabel: 'Integritas Data',
      severity: 'medium',
      title: `${duplicateProducts.length} Kelompok Nama Produk Duplikat di Master Data`,
      description:
        'Ditemukan nama produk identik (case-insensitive) yang tercatat lebih dari satu ID di Master Data. Hal ini memecah histori transaksi dan membingungkan autocomplete.',
      rootCause: 'Input produk manual atau impor Excel membuat entri baru alih-alih memperbarui produk yang sudah ada.',
      recommendation: 'Gabungkan atau hapus entri produk ganda di Master Data agar setiap SKU hanya memiliki satu ID induk.',
      count: duplicateProducts.length,
      affectedItems: duplicateProducts.slice(0, 20).map((g) => ({
        id: g[0].id,
        label: g[0].name,
        detail: `Tercatat ${g.length} kali (${g.map((x) => x.unit || '-').join(', ')})`
      }))
    });
  } else {
    passedChecks++;
  }

  // Check 1.3: Missing Product Units or Invalid Stock Numbers
  checksRun++;
  const emptyUnitProducts = products.filter((p) => !p.unit || !p.unit.trim());
  const negativeStockProducts = products.filter(
    (p) =>
      (p.stock !== undefined && (Number.isNaN(Number(p.stock)) || Number(p.stock) < 0)) ||
      (p.bottomStock !== undefined && (Number.isNaN(Number(p.bottomStock)) || Number(p.bottomStock) < 0))
  );
  if (emptyUnitProducts.length > 0) {
    findings.push({
      id: 'scan_empty_product_units',
      category: 'data-integrity',
      categoryLabel: 'Integritas Data',
      severity: 'low',
      title: `${emptyUnitProducts.length} Produk Tidak Memiliki Satuan Unit`,
      description: 'Beberapa produk memiliki kolom satuan kosong sehingga ekspor TXT/Excel dapat tampil kurang rapi.',
      rootCause: 'Data hasil impor lama atau input cepat tidak menyertakan unit (misal pcs/dus).',
      recommendation: 'Gunakan Perbaikan Otomatis untuk menormalkan satuan kosong menjadi "pcs", atau edit di Master Data.',
      count: emptyUnitProducts.length,
      affectedItems: emptyUnitProducts.slice(0, 20).map((p) => ({
        id: p.id,
        label: p.name,
        detail: 'unit kosong'
      })),
      autoFixId: 'normalize_empty_units',
      autoFixLabel: 'Perbaiki Otomatis (Isi "pcs")'
    });
  } else {
    passedChecks++;
  }

  checksRun++;
  if (negativeStockProducts.length > 0) {
    findings.push({
      id: 'scan_negative_product_stocks',
      category: 'data-integrity',
      categoryLabel: 'Integritas Data',
      severity: 'high',
      title: `${negativeStockProducts.length} Produk Memiliki Nilai Stok / Bottom Stock Negatif atau NaN`,
      description: 'Terdapat produk dengan angka stok < 0 atau tidak valid (NaN) yang dapat mengacaukan perhitungan Stok Menipis dan Dashboard.',
      rootCause: 'Pengeluaran melebihi sisa stok fisik atau pengisian angka tidak valid.',
      recommendation: 'Periksa kembali nilai stok aktual di Master Data untuk produk terkait.',
      count: negativeStockProducts.length,
      affectedItems: negativeStockProducts.slice(0, 20).map((p) => ({
        id: p.id,
        label: p.name,
        detail: `stock=${p.stock ?? '-'}, bottomStock=${p.bottomStock ?? '-'}`
      }))
    });
  } else {
    passedChecks++;
  }

  // =========================================================================
  // PHASE 2: INTEGRITAS TRANSAKSI (Reports, StockOuts, Expired)
  // =========================================================================
  onProgress?.({ phase: 'Memeriksa anomali Daily Report, Pengeluaran & Expired...', percent: 35 });
  await yieldToFrame();

  // Check 2.1: Orphan Reports (productId missing)
  checksRun++;
  const orphanReports = reports.filter((r) => !r.productId || !productMap.has(r.productId));
  if (orphanReports.length > 0) {
    findings.push({
      id: 'scan_orphan_reports',
      category: 'data-integrity',
      categoryLabel: 'Integritas Data',
      severity: 'high',
      title: `${orphanReports.length} Entri Daily Report Merujuk ke Produk Hilang`,
      description:
        'Catatan laporan harian merujuk productId yang sudah tidak ada di Master Data sehingga di UI muncul sebagai "Unknown Product".',
      rootCause: 'Produk induk di Master Data terhapus saat masih ada riwayat laporan yang terhubung.',
      recommendation: 'Hapus entri laporan yatim atau pulihkan produk terkait melalui Master Data / Restore Backup.',
      count: orphanReports.length,
      affectedItems: orphanReports.slice(0, 25).map((r) => ({
        id: r.id,
        label: `Report ${r.date}`,
        detail: `productId=${r.productId || 'kosong'}, qty=${r.quantity}`
      }))
    });
  } else {
    passedChecks++;
  }

  // Check 2.2: Duplicate Reports on Same Date & Product
  checksRun++;
  const reportSlotMap = new Map<string, ReportEntry[]>();
  reports.forEach((r) => {
    const key = `${r.date}__${r.productId}`;
    const list = reportSlotMap.get(key) || [];
    list.push(r);
    reportSlotMap.set(key, list);
  });
  const duplicateReportSlots = Array.from(reportSlotMap.values()).filter((g) => g.length > 1);
  if (duplicateReportSlots.length > 0) {
    findings.push({
      id: 'scan_duplicate_reports',
      category: 'data-integrity',
      categoryLabel: 'Integritas Data',
      severity: 'medium',
      title: `${duplicateReportSlots.length} Pasang Entri Daily Report Ganda (Tanggal & Produk Sama)`,
      description:
        'Terdapat produk yang diinput berulang pada tanggal yang sama. Hal ini bisa menggandakan total order atau menyulitkan verifikasi Barang Datang.',
      rootCause: 'Operator menginput atau menyalin item yang sama lebih dari satu kali pada satu tanggal.',
      recommendation: 'Buka Daily Report -> aktifkan filter "Tampilkan Duplikat Saja" -> gunakan tombol Hapus Data Ganda.',
      count: duplicateReportSlots.length,
      affectedItems: duplicateReportSlots.slice(0, 20).map((g) => ({
        id: g[0].id,
        label: productMap.get(g[0].productId)?.name || g[0].productId,
        detail: `${g[0].date} (${g.length} baris ganda)`
      }))
    });
  } else {
    passedChecks++;
  }

  // Check 2.3: Invalid Report Dates or Non-Positive Qty (unless arrivedOnly)
  checksRun++;
  const invalidReports = reports.filter(
    (r) =>
      !isValidIsoDate(r.date) ||
      Number.isNaN(Number(r.quantity)) ||
      Number(r.quantity) < 0 ||
      (!r.isArrivedOnly && !r.isArrived && Number(r.quantity) <= 0)
  );
  if (invalidReports.length > 0) {
    findings.push({
      id: 'scan_invalid_reports',
      category: 'data-integrity',
      categoryLabel: 'Integritas Data',
      severity: 'medium',
      title: `${invalidReports.length} Entri Daily Report Memiliki Tanggal atau Kuantitas Anomali`,
      description: 'Terdapat entri laporan dengan format tanggal tidak valid atau nilai Qty <= 0 padahal belum berstatus datang.',
      rootCause: 'Kesalahan format saat impor Excel atau pengeditan manual.',
      recommendation: 'Periksa daftar laporan anomali di Daily Report lalu perbaiki Qty atau hapus baris yang tidak diperlukan.',
      count: invalidReports.length,
      affectedItems: invalidReports.slice(0, 20).map((r) => ({
        id: r.id,
        label: productMap.get(r.productId)?.name || r.productId,
        detail: `date="${r.date}", qty=${r.quantity}`
      }))
    });
  } else {
    passedChecks++;
  }

  // Check 2.4: Kosong Pabrik Sync Drift between products and today's reports
  checksRun++;
  const kosongMismatch = reports.filter((r) => {
    const prod = productMap.get(r.productId);
    if (!prod) return false;
    return r.date >= todayStr && Boolean(r.isKosongPabrik) !== Boolean(prod.isKosongPabrik);
  });
  if (kosongMismatch.length > 0) {
    findings.push({
      id: 'scan_kosong_mismatch',
      category: 'data-integrity',
      categoryLabel: 'Integritas Data',
      severity: 'low',
      title: `${kosongMismatch.length} Ketidaksinkronan Flag Kosong Pabrik antara Master & Report`,
      description: 'Status Kosong Pabrik pada Daily Report hari ini berbeda dengan status pada katalog Master Data produk.',
      rootCause: 'Perubahan status kosong dilakukan saat salah satu pembaruan gagal tersimpan atau tertimpa.',
      recommendation: 'Jalankan Perbaikan Otomatis untuk menyelaraskan status Kosong Pabrik di Daily Report mengikuti Master Data.',
      count: kosongMismatch.length,
      affectedItems: kosongMismatch.slice(0, 20).map((r) => {
        const prod = productMap.get(r.productId);
        return {
          id: r.id,
          label: prod?.name || r.productId,
          detail: `Report=${Boolean(r.isKosongPabrik)} vs Master=${Boolean(prod?.isKosongPabrik)}`
        };
      }),
      autoFixId: 'sync_kosong_flags',
      autoFixLabel: 'Sinkronkan Status Kosong Pabrik'
    });
  } else {
    passedChecks++;
  }

  // Check 2.5: Orphan StockOuts & Overdue Pending NearExpired
  checksRun++;
  const orphanStockOuts = stockOuts.filter((so) => !so.productId || !productMap.has(so.productId));
  if (orphanStockOuts.length > 0) {
    findings.push({
      id: 'scan_orphan_stockouts',
      category: 'data-integrity',
      categoryLabel: 'Integritas Data',
      severity: 'medium',
      title: `${orphanStockOuts.length} Catatan Pengeluaran Merujuk Produk Tidak Ditemukan`,
      description: 'Riwayat pengeluaran barang merujuk ID produk yang sudah tidak ada di Master Data.',
      rootCause: 'Produk dihapus setelah transaksi pengeluaran tercatat.',
      recommendation: 'Tinjau menu Pengeluaran untuk membersihkan riwayat yatim.',
      count: orphanStockOuts.length,
      affectedItems: orphanStockOuts.slice(0, 15).map((so) => ({
        id: so.id,
        label: `Keluar ${so.date}`,
        detail: `productId=${so.productId}, qty=${so.quantity}`
      }))
    });
  } else {
    passedChecks++;
  }

  checksRun++;
  const overdueExpiredPending = nearExpiredList.filter(
    (item) => (!item.status || item.status === 'pending') && isValidIsoDate(item.expiredDate) && item.expiredDate < todayStr
  );
  if (overdueExpiredPending.length > 0) {
    findings.push({
      id: 'scan_overdue_expired',
      category: 'data-integrity',
      categoryLabel: 'Integritas Data',
      severity: 'high',
      title: `${overdueExpiredPending.length} Item Expired Dekat Sudah Melewati Tanggal Kadaluarsa (Masih Pending)`,
      description: 'Terdapat batch barang dengan tanggal kedaluwarsa sebelum hari ini namun status penanganannya belum diselesaikan.',
      rootCause: 'Item belum ditandai Retur, Dimusnahkan, atau Selesai pada halaman Expired Dekat.',
      recommendation: 'Buka menu Expired Dekat dan segera tindak lanjuti item yang sudah lewat tanggal expired.',
      count: overdueExpiredPending.length,
      affectedItems: overdueExpiredPending.slice(0, 20).map((it) => ({
        id: it.id,
        label: `${it.productName} (${it.batch})`,
        detail: `Expired: ${it.expiredDate}`
      }))
    });
  } else {
    passedChecks++;
  }

  // =========================================================================
  // PHASE 3: LIVE DATABASE & SCHEMA HEALTH PROBE
  // =========================================================================
  onProgress?.({ phase: `Memeriksa kesehatan koneksi & skema ${dbProvider.toUpperCase()}...`, percent: 55 });
  await yieldToFrame();

  checksRun++;
  let dbLatencyMs: number | undefined;
  try {
    const probeStart = performance.now();
    const dbStatus = await getTablesStatus(dbProvider);
    dbLatencyMs = Math.round(performance.now() - probeStart);

    if (!dbStatus.allReady) {
      const missingTables = (dbStatus.tables || []).filter((t) => !t.exists && !t.tableExists);
      const missingColTables = (dbStatus.tables || []).filter((t) => (t.missingColumns?.length || 0) > 0);
      const missingColsCount = missingColTables.reduce((acc, t) => acc + (t.missingColumns?.length || 0), 0);

      if (missingTables.length === 0 && missingColTables.length === 0) {
        findings.push({
          id: 'scan_db_disconnected',
          category: 'database-health',
          categoryLabel: 'Koneksi & Skema Database',
          severity: 'critical',
          title: `Koneksi ke Database Aktif (${dbProvider.toUpperCase()}) Gagal`,
          description: dbStatus.message || 'Aplikasi tidak dapat menjangkau server database aktif.',
          rootCause: 'Koneksi internet terputus, URL/API Key salah, atau proyek database tidak merespons.',
          recommendation: 'Periksa jaringan dan kredensial di Settings -> Database & Cloud, atau aktifkan Mode Offline Lokal sementara.',
          count: 1
        });
      } else {
        findings.push({
          id: 'scan_db_schema_incomplete',
          category: 'database-health',
          categoryLabel: 'Koneksi & Skema Database',
          severity: 'critical',
          title: `Skema Database Tidak Lengkap (${missingTables.length} Tabel Hilang, ${missingColsCount} Kolom Kurang)`,
          description:
            dbStatus.message ||
            'Beberapa tabel atau kolom wajib belum tersedia di database sehingga operasi simpan/sinkronisasi bisa gagal sebagian atau terkena error.',
          rootCause: 'Migrasi SQL atau inisialisasi koleksi belum dijalankan sepenuhnya setelah pembaruan fitur.',
          recommendation: 'Buka Pengaturan -> Database & Cloud -> klik "Buat Semua Tabel Otomatis" atau jalankan script SQL Supabase terbaru.',
          count: missingTables.length + missingColsCount,
          affectedItems: [
            ...missingTables.map((t) => ({ id: t.name, label: `Tabel: ${t.label || t.name}`, detail: t.statusText || 'Belum dibuat' })),
            ...missingColTables.map((t) => ({
              id: `col_${t.name}`,
              label: `Kolom Kurang di ${t.label || t.name}`,
              detail: (t.missingColumns || []).join(', ')
            }))
          ]
        });
      }
    } else {
      passedChecks++;
    }
  } catch (err: any) {
    findings.push({
      id: 'scan_db_probe_error',
      category: 'database-health',
      categoryLabel: 'Koneksi & Skema Database',
      severity: 'critical',
      title: 'Pemeriksaan Skema Database Gagal Dieksekusi',
      description: err?.message || 'Terjadi pengecualian tak terduga saat memeriksa status database.',
      rootCause: 'Provider mengalami gangguan atau konfigurasi klien belum lengkap.',
      recommendation: 'Periksa tab Log Error & Bug untuk melihat stack trace kegagalan.',
      count: 1
    });
  }

  // Check Firebase quota flag if relevant
  checksRun++;
  if (dbProvider === 'firebase' && isFirebaseQuotaExceeded()) {
    findings.push({
      id: 'scan_firebase_quota',
      category: 'database-health',
      categoryLabel: 'Koneksi & Skema Database',
      severity: 'critical',
      title: 'Kuota Tulis Harian Firebase Firestore Terlampaui',
      description: 'Pengoperasian Firebase sedang terhambat oleh batas gratis 20.000 operasi tulis/hari.',
      rootCause: 'Volume sinkronisasi harian melewati kuota Spark Free Tier.',
      recommendation: 'Beralih ke Supabase Cloud atau Mode Offline Lokal sementara.',
      count: 1
    });
  } else {
    passedChecks++;
  }

  // =========================================================================
  // PHASE 4: KEAMANAN, KONFIGURASI & FEATURE FLAGS AUDIT
  // =========================================================================
  onProgress?.({ phase: 'Mengaudit keamanan PIN, konfigurasi cloud & Feature Flags...', percent: 70 });
  await yieldToFrame();

  // Check 4.1: Database PIN Protection
  checksRun++;
  if (!settings.dbPinHash && !featureFlags.settings_pin_protection) {
    findings.push({
      id: 'scan_security_pin_disabled',
      category: 'security-config',
      categoryLabel: 'Keamanan & Konfigurasi',
      severity: 'medium',
      title: 'Proteksi PIN Keamanan Dinonaktifkan di Mode Developer',
      description: 'Tab Database & Data Sistem dapat dibuka oleh siapa saja tanpa memasukkan PIN keamanan.',
      rootCause: 'Flag "settings_pin_protection" dimatikan dari kontrol Mode Developer.',
      recommendation: 'Aktifkan kembali proteksi PIN apabila perangkat dipakai bersama oleh banyak operator.',
      count: 1
    });
  } else {
    passedChecks++;
  }

  // Check 4.2: Supabase Config Format
  checksRun++;
  const sbConfig = getSupabaseConfig();
  if (!sbConfig.url.startsWith('https://') || !sbConfig.key || sbConfig.key.length < 20) {
    findings.push({
      id: 'scan_supabase_invalid_config',
      category: 'security-config',
      categoryLabel: 'Keamanan & Konfigurasi',
      severity: 'high',
      title: 'Konfigurasi URL atau API Key Supabase Tidak Valid',
      description: 'URL Supabase harus diawali https:// dan memiliki publishable/anon key yang valid.',
      rootCause: 'Konfigurasi kustom di Pengaturan tersimpan tidak lengkap atau salah tempel.',
      recommendation: 'Buka Pengaturan -> Database & Cloud lalu klik "Reset ke Default" atau perbarui kredensial Supabase.',
      count: 1
    });
  } else {
    passedChecks++;
  }

  // Check 4.3: Oversized Company Icon Payload
  checksRun++;
  const iconLen = (settings.companyIcon || '').length;
  if (iconLen > 250 * 1024) {
    findings.push({
      id: 'scan_heavy_company_icon',
      category: 'security-config',
      categoryLabel: 'Keamanan & Konfigurasi',
      severity: 'low',
      title: `Ukuran Logo Perusahaan Terlalu Besar (${Math.round(iconLen / 1024)} KB)`,
      description: 'Logo perusahaan berformat base64 berukuran besar memperlambat sinkronisasi pengaturan ke cloud dan ekspor PDF.',
      rootCause: 'Gambar beresolusi tinggi tersimpan penuh dalam objek settings.',
      recommendation: 'Unggah ulang gambar logo berukuran lebih ringkas (misal < 150 KB PNG/WebP) melalui Profil Perusahaan.',
      count: 1
    });
  } else {
    passedChecks++;
  }

  // Check 4.4: Feature Flag Orphans / Disabled Core Modules
  checksRun++;
  const disabledModules = FEATURE_CATALOG.filter((f) => !featureFlags[f.key]);
  if (disabledModules.length > 0) {
    findings.push({
      id: 'scan_disabled_feature_flags',
      category: 'security-config',
      categoryLabel: 'Keamanan & Konfigurasi',
      severity: 'low',
      title: `${disabledModules.length} Fitur Saat Ini Dinonaktifkan via Mode Developer`,
      description: 'Terdapat fitur atau tombol yang sengaja dimatikan di pengaturan Mode Developer.',
      rootCause: 'Konfigurasi aktif di Kontrol Fitur Mode Developer.',
      recommendation: 'Pastikan hanya fitur yang memang ingin dibatasi yang tetap berada dalam kondisi nonaktif.',
      count: disabledModules.length,
      affectedItems: disabledModules.slice(0, 25).map((f) => ({
        id: f.key,
        label: f.label,
        detail: `${f.scope} (${f.moduleName})`
      }))
    });
  } else {
    passedChecks++;
  }

  // =========================================================================
  // PHASE 5: PENYIMPANAN LOKAL, CACHE PWA & KORUPSI JSON
  // =========================================================================
  onProgress?.({ phase: 'Memeriksa ukuran localStorage, korup JSON & Cache PWA...', percent: 85 });
  await yieldToFrame();

  let totalStorageBytes = 0;
  const corruptKeys: string[] = [];
  const heavyKeys: { key: string; kb: number }[] = [];

  if (typeof window !== 'undefined') {
    const jsonKeysToVerify = [
      'appSettings',
      'daily_report_pending_items',
      'stock_out_pending_items',
      'drp_crosscheck_registry_v1',
      'drp_dev_feature_flags_v1',
      'drp_dev_bug_logs_v1'
    ];

    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k) continue;
      const val = localStorage.getItem(k) || '';
      const bytes = (k.length + val.length) * 2;
      totalStorageBytes += bytes;
      if (bytes > 200 * 1024) {
        heavyKeys.push({ key: k, kb: Math.round(bytes / 1024) });
      }
      if (jsonKeysToVerify.includes(k) && val) {
        try {
          JSON.parse(val);
        } catch {
          corruptKeys.push(k);
        }
      }
    }
  }

  const storageUsedKb = Math.round((totalStorageBytes / 1024) * 10) / 10;

  checksRun++;
  if (corruptKeys.length > 0) {
    findings.push({
      id: 'scan_corrupt_localstorage',
      category: 'storage-cache',
      categoryLabel: 'Penyimpanan & Cache',
      severity: 'high',
      title: `${corruptKeys.length} Kunci Penyimpanan Lokal Korup / Gagal Parse JSON`,
      description: 'Terdapat data JSON lokal yang rusak sehingga konfigurasi atau antrean sementara tidak dapat dimuat.',
      rootCause: 'Penulisan terhenti di tengah proses saat tab ditutup paksa atau memori penuh.',
      recommendation: 'Bersihkan kunci penyimpanan yang korup menggunakan Perbaikan Otomatis.',
      count: corruptKeys.length,
      affectedItems: corruptKeys.map((k) => ({ id: k, label: k, detail: 'JSON tidak valid' })),
      autoFixId: 'clean_corrupt_storage',
      autoFixLabel: 'Bersihkan Kunci Korup'
    });
  } else {
    passedChecks++;
  }

  checksRun++;
  if (totalStorageBytes > 3.5 * 1024 * 1024 || heavyKeys.length > 0) {
    findings.push({
      id: 'scan_heavy_localstorage',
      category: 'storage-cache',
      categoryLabel: 'Penyimpanan & Cache',
      severity: totalStorageBytes > 4.2 * 1024 * 1024 ? 'high' : 'medium',
      title: `Penggunaan localStorage Cukup Besar (${storageUsedKb} KB)`,
      description: 'Batas umum localStorage browser sekitar 5.000 KB. Mendekati batas dapat memicu error QuotaExceededError saat menyimpan pengaturan atau antrean.',
      rootCause: heavyKeys.map((h) => `${h.key}: ${h.kb} KB`).join(', ') || 'Akumulasi data cache lokal.',
      recommendation: 'Kurangi ukuran logo perusahaan atau bersihkan log lama yang sudah terselesaikan.',
      count: Math.max(1, heavyKeys.length),
      affectedItems: heavyKeys.map((h) => ({ id: h.key, label: h.key, detail: `${h.kb} KB` }))
    });
  } else {
    passedChecks++;
  }

  // =========================================================================
  // PHASE 6: DOM / UI INTEGRITY & RUNTIME LOG CORRELATION
  // =========================================================================
  onProgress?.({ phase: 'Memindai DOM aktif, aset gagal muat & korelasi Log Error...', percent: 96 });
  await yieldToFrame();

  // Check 6.1: DOM broken images & horizontal overflow
  checksRun++;
  const brokenImages: AppScanAffectedItem[] = [];
  if (typeof document !== 'undefined') {
    document.querySelectorAll('img').forEach((img, idx) => {
      if (img.complete && img.naturalWidth === 0) {
        brokenImages.push({
          id: `broken_img_${idx}`,
          label: img.alt || `Gambar #${idx + 1}`,
          detail: (img.src || '').slice(0, 70)
        });
      }
    });
  }
  if (brokenImages.length > 0) {
    findings.push({
      id: 'scan_broken_images',
      category: 'dom-ui',
      categoryLabel: 'DOM & Antarmuka',
      severity: 'medium',
      title: `${brokenImages.length} Elemen Gambar (<img>) Gagal Dimuat di Layar`,
      description: 'Terdapat gambar di DOM saat ini dengan naturalWidth = 0 (rusak atau gagal dimuat).',
      rootCause: 'Data URL logo rusak atau file aset tidak dapat dijangkau.',
      recommendation: 'Periksa kembali aset gambar terkait atau unggah ulang logo di Profil Perusahaan.',
      count: brokenImages.length,
      affectedItems: brokenImages
    });
  } else {
    passedChecks++;
  }

  // Check 6.2: Active unresolved error telemetry correlation
  checksRun++;
  const openCriticalOrError = devLogs.filter(
    (l) => l.status !== 'resolved' && (l.severity === 'critical' || l.severity === 'error')
  );
  const openSuppressed = devLogs.filter((l) => l.status !== 'resolved' && l.severity === 'suppressed');
  if (openCriticalOrError.length > 0) {
    findings.push({
      id: 'scan_open_runtime_errors',
      category: 'runtime-logs',
      categoryLabel: 'Telemetri Runtime',
      severity: 'high',
      title: `${openCriticalOrError.length} Error/Bug Runtime Belum Terselesaikan di Log`,
      description: 'Terdapat error JavaScript, jaringan, Promise, atau database yang tertangkap oleh telemetri aktif dan belum ditandai selesai.',
      rootCause: openCriticalOrError.slice(0, 3).map((e) => e.title).join(' | '),
      recommendation: 'Buka tab "Log Error & Bug" untuk melihat stack trace, endpoint, serta panduan perbaikan tiap entri.',
      count: openCriticalOrError.length,
      affectedItems: openCriticalOrError.slice(0, 15).map((e) => ({
        id: e.id,
        label: e.title,
        detail: `${e.category} • ${e.occurrenceCount}x • ${e.source}`
      }))
    });
  } else {
    passedChecks++;
  }

  if (openSuppressed.length > 0) {
    findings.push({
      id: 'scan_suppressed_notices',
      category: 'runtime-logs',
      categoryLabel: 'Telemetri Runtime',
      severity: 'low',
      title: `${openSuppressed.length} Catatan Jaringan Auth/Kuota Tertangkap Diam-Diam`,
      description: 'Error minor autentikasi jaringan atau ad-blocker yang dicegah memblokir UI tetap tercatat di log agar transparan bagi developer.',
      rootCause: 'Pembatasan third-party cookie iframe atau jaringan sementara saat init Firebase Auth.',
      recommendation: 'Tinjau di Log Error & Bug atau tandai selesai jika aplikasi berjalan normal pada provider Supabase.',
      count: openSuppressed.length,
      autoFixId: 'resolve_suppressed_logs',
      autoFixLabel: 'Tandai Semua Suppressed Selesai'
    });
  }

  // Record scan anomalies of severity critical/high automatically into devLogger for traceability
  findings
    .filter((f) => f.severity === 'critical' || f.severity === 'high')
    .forEach((f) => {
      logDevBug({
        title: `[Scan] ${f.title}`,
        message: `${f.description} (${f.count} temuan)`,
        severity: f.severity === 'critical' ? 'critical' : 'error',
        category: 'scanner',
        source: `AppScanner:${f.category}`,
        details: {
          scanFindingId: f.id,
          count: f.count,
          sample: f.affectedItems?.slice(0, 5)
        },
        remediation: f.recommendation
      });
    });

  const finishedAt = Date.now();
  onProgress?.({ phase: 'Pemindaian menyeluruh selesai!', percent: 100 });

  return {
    scanId: `scan_${finishedAt}`,
    startedAt,
    finishedAt,
    durationMs: Math.max(1, finishedAt - startedAt),
    checksRun,
    findings,
    summary: {
      critical: findings.filter((f) => f.severity === 'critical').length,
      high: findings.filter((f) => f.severity === 'high').length,
      medium: findings.filter((f) => f.severity === 'medium').length,
      low: findings.filter((f) => f.severity === 'low').length,
      passedChecks,
      storageUsedKb,
      dbLatencyMs
    }
  };
};
