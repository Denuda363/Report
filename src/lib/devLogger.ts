export type BugSeverity = 'critical' | 'error' | 'warning' | 'suppressed';

export type BugCategory =
  | 'runtime'
  | 'react'
  | 'promise'
  | 'database'
  | 'network'
  | 'resource'
  | 'console'
  | 'scanner';

export type BugStatus = 'open' | 'investigating' | 'resolved';

export interface DevBugContext {
  activeTab: string;
  dbProvider: string;
  online: boolean;
  viewport: string;
  userAgent: string;
  url: string;
  memoryMb?: number;
}

export interface DevBugLogEntry {
  id: string;
  fingerprint: string;
  title: string;
  message: string;
  severity: BugSeverity;
  category: BugCategory;
  source: string;
  stack?: string;
  componentStack?: string;
  details?: Record<string, any>;
  remediation: string;
  status: BugStatus;
  occurrenceCount: number;
  firstSeenAt: number;
  lastSeenAt: number;
  context: DevBugContext;
}

const LOGS_STORAGE_KEY = 'drp_dev_bug_logs_v1';
const MAX_LOGS = 300;

let cachedLogs: DevBugLogEntry[] | null = null;
const logListeners = new Set<(logs: DevBugLogEntry[]) => void>();
let telemetryInstalled = false;

const getActiveTabSafe = (): string => {
  if (typeof window === 'undefined') return 'unknown';
  const hash = window.location.hash.replace(/^#/, '');
  if (hash) return hash;
  try {
    return localStorage.getItem('dailyreportpro_active_tab') || 'dashboard';
  } catch {
    return 'unknown';
  }
};

const getActiveDbProviderSafe = (): string => {
  if (typeof window === 'undefined') return 'unknown';
  try {
    return localStorage.getItem('app_db_provider') || 'supabase';
  } catch {
    return 'unknown';
  }
};

const captureContext = (): DevBugContext => {
  if (typeof window === 'undefined') {
    return {
      activeTab: 'ssr',
      dbProvider: 'unknown',
      online: false,
      viewport: '0x0',
      userAgent: 'server',
      url: ''
    };
  }
  const perfMem = (performance as any)?.memory?.usedJSHeapSize;
  return {
    activeTab: getActiveTabSafe(),
    dbProvider: getActiveDbProviderSafe(),
    online: navigator.onLine,
    viewport: `${window.innerWidth}x${window.innerHeight}`,
    userAgent: navigator.userAgent,
    url: window.location.pathname + window.location.hash,
    memoryMb: typeof perfMem === 'number' ? Math.round((perfMem / (1024 * 1024)) * 10) / 10 : undefined
  };
};

const sanitizeText = (text: string): string => {
  return text
    .replace(/apikey=[^&\s]+/gi, 'apikey=[MASKED]')
    .replace(/Bearer\s+[A-Za-z0-9\-._~+/]+=*/gi, 'Bearer [MASKED]')
    .replace(/sb_publishable_[A-Za-z0-9_-]+/g, 'sb_publishable_[MASKED]')
    .replace(/AIza[0-9A-Za-z\-_]{20,}/g, 'AIza[MASKED]');
};

const inferRemediation = (
  category: BugCategory,
  message: string,
  source: string
): string => {
  const lower = (message + ' ' + source).toLowerCase();

  if (lower.includes('pgrst205') || lower.includes('relation') || lower.includes('belum dibuat')) {
    return 'Tabel database belum tersedia atau schema belum sinkron. Buka Pengaturan -> Database & Cloud -> klik "Buat Semua Tabel Otomatis" atau jalankan script SQL Supabase.';
  }
  if (lower.includes('pgrst204') || lower.includes('column') || lower.includes('kolom')) {
    return 'Terdapat kolom baru yang belum ada di tabel Supabase. Jalankan ulang script SQL migrasi terbaru di Supabase SQL Editor untuk menambah kolom yang kurang.';
  }
  if (lower.includes('quota') || lower.includes('resource-exhausted')) {
    return 'Kuota harian gratis Firebase Firestore terlampaui. Alihkan sementara provider ke Supabase Cloud atau IndexedDB Lokal di Pengaturan -> Database & Cloud.';
  }
  if (lower.includes('auth/network-request-failed') || lower.includes('failed to fetch') || lower.includes('networkerror')) {
    return 'Permintaan jaringan gagal atau terblokir (offline, ekstensi ad-blocker, atau CORS). Periksa koneksi internet, atau aktifkan Mode Lokal Offline agar operasional tetap berjalan.';
  }
  if (lower.includes('quotaexceedederror') || lower.includes('localstorage')) {
    return 'Penyimpanan lokal browser (localStorage) penuh. Unduh Backup JSON, hapus riwayat cache pencarian, atau bersihkan log/data lama yang menumpuk.';
  }
  if (lower.includes('undefined') || lower.includes('cannot read properties') || lower.includes('is not a function')) {
    return 'Kesalahan referensi nilai null/undefined pada runtime. Periksa stack trace untuk menemukan properti objek yang hilang atau data produk/supplier yatim di tab Scan Menyeluruh.';
  }
  if (category === 'resource') {
    return 'Aset gambar/skrip gagal dimuat dari sumbernya. Pastikan file atau URL aset masih valid dan dapat diakses offline/PWA.';
  }
  if (category === 'react') {
    return 'Terjadi crash saat merender komponen React. Periksa componentStack dan data state yang masuk pada tab aktif, lalu jalankan Scan Menyeluruh untuk memeriksa data korup.';
  }
  if (category === 'network') {
    return 'Endpoint mengembalikan status error HTTP >= 400 atau timeout. Periksa URL & Key database, aturan keamanan (RLS/Firestore Rules), atau payload permintaan.';
  }
  return 'Periksa detail Stack Trace, Source, dan Konteks Lingkungan di bawah. Jalankan Scan Menyeluruh untuk memastikan tidak ada data atau skema yang rusak.';
};

const safeLoadLogs = (): DevBugLogEntry[] => {
  if (cachedLogs) return cachedLogs;
  if (typeof window === 'undefined') {
    cachedLogs = [];
    return cachedLogs;
  }
  try {
    const raw = localStorage.getItem(LOGS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        cachedLogs = parsed;
        return cachedLogs;
      }
    }
  } catch {
    // Ignore parse errors
  }
  cachedLogs = [];
  return cachedLogs;
};

const persistLogs = (logs: DevBugLogEntry[]) => {
  cachedLogs = logs;
  try {
    localStorage.setItem(LOGS_STORAGE_KEY, JSON.stringify(logs));
  } catch {
    // If localStorage is full, trim logs aggressively and retry
    try {
      const trimmed = logs.slice(0, 60);
      cachedLogs = trimmed;
      localStorage.setItem(LOGS_STORAGE_KEY, JSON.stringify(trimmed));
    } catch {
      // Ignore if completely full
    }
  }
  logListeners.forEach((cb) => {
    try {
      cb(cachedLogs || []);
    } catch {
      // Ignore listener failure
    }
  });
};

export interface LogDevBugInput {
  title: string;
  message: string;
  severity?: BugSeverity;
  category: BugCategory;
  source?: string;
  stack?: string;
  componentStack?: string;
  details?: Record<string, any>;
  remediation?: string;
}

export const logDevBug = (input: LogDevBugInput): DevBugLogEntry => {
  const now = Date.now();
  const cleanMsg = sanitizeText(input.message || input.title || 'Unknown error');
  const cleanTitle = sanitizeText(input.title || cleanMsg.slice(0, 80));
  const cleanSource = sanitizeText(input.source || 'application');
  const cleanStack = input.stack ? sanitizeText(input.stack) : undefined;
  const severity: BugSeverity = input.severity || 'error';

  const firstStackLine = cleanStack?.split('\n')[1]?.trim() || '';
  const fingerprint = `${input.category}|${cleanSource}|${cleanTitle.slice(0, 100)}|${firstStackLine.slice(0, 80)}`;

  const existingLogs = safeLoadLogs();
  const matchIdx = existingLogs.findIndex(
    (entry) => entry.fingerprint === fingerprint && entry.status !== 'resolved'
  );

  let updatedLogs: DevBugLogEntry[];
  let resultEntry: DevBugLogEntry;

  if (matchIdx >= 0) {
    const existing = existingLogs[matchIdx];
    resultEntry = {
      ...existing,
      message: cleanMsg,
      severity: severity === 'critical' ? 'critical' : existing.severity,
      stack: cleanStack || existing.stack,
      componentStack: input.componentStack || existing.componentStack,
      details: input.details ? { ...existing.details, ...input.details } : existing.details,
      occurrenceCount: existing.occurrenceCount + 1,
      lastSeenAt: now,
      context: captureContext()
    };
    updatedLogs = [
      resultEntry,
      ...existingLogs.slice(0, matchIdx),
      ...existingLogs.slice(matchIdx + 1)
    ];
  } else {
    resultEntry = {
      id: `bug_${now}_${Math.random().toString(36).slice(2, 7)}`,
      fingerprint,
      title: cleanTitle,
      message: cleanMsg,
      severity,
      category: input.category,
      source: cleanSource,
      stack: cleanStack,
      componentStack: input.componentStack,
      details: input.details,
      remediation: input.remediation || inferRemediation(input.category, cleanMsg, cleanSource),
      status: 'open',
      occurrenceCount: 1,
      firstSeenAt: now,
      lastSeenAt: now,
      context: captureContext()
    };
    updatedLogs = [resultEntry, ...existingLogs].slice(0, MAX_LOGS);
  }

  persistLogs(updatedLogs);
  return resultEntry;
};

export const getDevLogs = (): DevBugLogEntry[] => {
  return safeLoadLogs();
};

export const subscribeDevLogs = (cb: (logs: DevBugLogEntry[]) => void): (() => void) => {
  logListeners.add(cb);
  return () => {
    logListeners.delete(cb);
  };
};

export const updateDevLogStatus = (id: string, status: BugStatus): void => {
  const logs = safeLoadLogs();
  const next = logs.map((item) => (item.id === id ? { ...item, status } : item));
  persistLogs(next);
};

export const clearDevLogs = (onlyResolved = false): void => {
  if (!onlyResolved) {
    persistLogs([]);
    return;
  }
  const logs = safeLoadLogs();
  persistLogs(logs.filter((item) => item.status !== 'resolved'));
};

export const formatArgsToMessage = (args: any[]): { message: string; stack?: string } => {
  let stack: string | undefined;
  const parts = args.map((arg) => {
    if (arg instanceof Error) {
      if (!stack && arg.stack) stack = arg.stack;
      return `${arg.name}: ${arg.message}`;
    }
    if (typeof arg === 'string') return arg;
    try {
      return JSON.stringify(arg);
    } catch {
      return String(arg);
    }
  });
  return { message: parts.join(' '), stack };
};

export const isBenignAuthOrQuotaError = (err: any): boolean => {
  if (!err) return false;
  const msg = typeof err === 'string' ? err : err.message || err.reason?.message || String(err || '');
  const code = err.code || err.reason?.code || '';
  return (
    code === 'auth/network-request-failed' ||
    msg.includes('auth/network-request-failed') ||
    msg.includes('network-request-failed') ||
    msg.includes('Quota limit exceeded') ||
    msg.includes('resource-exhausted')
  );
};

export const installGlobalDevTelemetry = () => {
  if (telemetryInstalled || typeof window === 'undefined') return;
  telemetryInstalled = true;

  // 1. Capture uncaught runtime errors AND broken resource loads (<img/script/link>)
  window.addEventListener(
    'error',
    (event: Event) => {
      const errEvent = event as ErrorEvent;
      if (errEvent.error || errEvent.message) {
        const rawErr = errEvent.error || errEvent.message;
        const benign = isBenignAuthOrQuotaError(rawErr);
        const msg = errEvent.error?.message || errEvent.message || 'Uncaught Runtime Error';
        logDevBug({
          title: errEvent.error?.name ? `${errEvent.error.name}: ${msg.slice(0, 70)}` : msg.slice(0, 80),
          message: msg,
          severity: benign ? 'suppressed' : 'critical',
          category: 'runtime',
          source: errEvent.filename
            ? `${errEvent.filename}:${errEvent.lineno || 0}:${errEvent.colno || 0}`
            : 'window.onerror',
          stack: errEvent.error?.stack,
          details: {
            lineno: errEvent.lineno,
            colno: errEvent.colno,
            benignSuppressed: benign
          }
        });
        return;
      }

      // Resource error (<img src=...>, <script src=...>)
      const target = event.target as HTMLElement | null;
      if (target && target.tagName) {
        const src = (target as any).src || (target as any).href || '(tanpa url)';
        logDevBug({
          title: `Gagal Memuat Aset <${target.tagName.toLowerCase()}>`,
          message: `Resource gagal dimuat: ${src}`,
          severity: 'warning',
          category: 'resource',
          source: `DOM <${target.tagName.toLowerCase()}>`,
          details: { tagName: target.tagName, src }
        });
      }
    },
    true
  );

  // 2. Capture unhandled Promise rejections
  window.addEventListener('unhandledrejection', (event: PromiseRejectionEvent) => {
    const reason = event.reason;
    const benign = isBenignAuthOrQuotaError(reason);
    const msg =
      reason instanceof Error
        ? reason.message
        : typeof reason === 'string'
          ? reason
          : (() => {
              try {
                return JSON.stringify(reason);
              } catch {
                return String(reason);
              }
            })();

    logDevBug({
      title: `Unhandled Promise Rejection: ${msg.slice(0, 75)}`,
      message: msg || 'Unhandled Promise Rejection',
      severity: benign ? 'suppressed' : 'error',
      category: 'promise',
      source: reason?.code ? `Promise (${reason.code})` : 'window.unhandledrejection',
      stack: reason?.stack,
      details: {
        code: reason?.code,
        benignSuppressed: benign
      }
    });
  });

  // 3. Hook console.error and console.warn non-destructively (capture everything!)
  try {
    const origConsoleError = console.error.bind(console);
    const origConsoleWarn = console.warn.bind(console);
    let isCapturingConsole = false;

    console.error = (...args: any[]) => {
      const benign = args.some((a) => isBenignAuthOrQuotaError(a));
      if (!isCapturingConsole) {
        isCapturingConsole = true;
        try {
          const { message, stack } = formatArgsToMessage(args);
          const captureStack = stack || new Error().stack;
          logDevBug({
            title: `Console Error: ${message.slice(0, 75)}`,
            message,
            severity: benign ? 'suppressed' : 'error',
            category: 'console',
            source: 'console.error',
            stack: captureStack,
            details: { argCount: args.length, benignSuppressed: benign }
          });
        } finally {
          isCapturingConsole = false;
        }
      }
      if (!benign) {
        origConsoleError(...args);
      }
    };

    console.warn = (...args: any[]) => {
      if (!isCapturingConsole) {
        isCapturingConsole = true;
        try {
          const { message, stack } = formatArgsToMessage(args);
          // Log warnings that represent real failures, retries, fallbacks, or errors
          const lower = message.toLowerCase();
          const isSignificant =
            lower.includes('error') ||
            lower.includes('gagal') ||
            lower.includes('fail') ||
            lower.includes('warning') ||
            lower.includes('fallback') ||
            lower.includes('quota') ||
            lower.includes('missing') ||
            lower.includes('invalid') ||
            lower.includes('rejected');
          if (isSignificant) {
            logDevBug({
              title: `Console Warning: ${message.slice(0, 75)}`,
              message,
              severity: isBenignAuthOrQuotaError(message) ? 'suppressed' : 'warning',
              category: 'console',
              source: 'console.warn',
              stack: stack || new Error().stack
            });
          }
        } finally {
          isCapturingConsole = false;
        }
      }
      origConsoleWarn(...args);
    };
  } catch {
    // Ignore if console methods are locked down by host environment
  }

  // 4. Hook window.fetch for HTTP >= 400 & network failures (zero payload mutation)
  if (typeof window.fetch === 'function') {
    const origFetch = window.fetch.bind(window);
    const wrappedFetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
      const started = performance.now();
      const rawUrl = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      const method = (init?.method || (typeof input === 'object' && 'method' in input ? input.method : 'GET') || 'GET').toUpperCase();
      const cleanUrl = sanitizeText(rawUrl);

      try {
        const response = await origFetch(input, init);
        const durationMs = Math.round(performance.now() - started);

        if (!response.ok) {
          let previewBody = '';
          try {
            const cloned = response.clone();
            const text = await cloned.text();
            previewBody = sanitizeText(text.slice(0, 300));
          } catch {
            // Ignore unreadable response body
          }

          // Expected fallback PGRST checks or auth noise marked appropriately
          const isMissingTableNotice = previewBody.includes('PGRST205') || previewBody.includes('42P01');
          logDevBug({
            title: `HTTP ${response.status} ${method} (${cleanUrl.split('?')[0].slice(-45)})`,
            message: `Permintaan ${method} ke ${cleanUrl} gagal dengan status ${response.status} ${response.statusText}.${previewBody ? ` Detail: ${previewBody}` : ''}`,
            severity: isMissingTableNotice ? 'warning' : response.status >= 500 ? 'critical' : 'error',
            category: 'network',
            source: `${method} ${cleanUrl.split('?')[0]}`,
            details: {
              status: response.status,
              statusText: response.statusText,
              durationMs,
              responseSnippet: previewBody
            }
          });
        } else if (durationMs > 5000) {
          logDevBug({
            title: `Slow Network (${durationMs}ms): ${method}`,
            message: `Respons jaringan lambat (${durationMs} ms) pada ${cleanUrl}`,
            severity: 'warning',
            category: 'network',
            source: `${method} ${cleanUrl.split('?')[0]}`,
            details: { durationMs, status: response.status },
            remediation: 'Latensi jaringan tinggi (> 5 detik). Periksa koneksi internet atau kurangi ukuran payload sinkronisasi.'
          });
        }

        return response;
      } catch (err: any) {
        const durationMs = Math.round(performance.now() - started);
        const msg = err?.message || String(err);
        const benign = isBenignAuthOrQuotaError(msg);
        logDevBug({
          title: `Network Fetch Gagal (${method})`,
          message: `Fetch gagal ke ${cleanUrl}: ${msg}`,
          severity: benign ? 'suppressed' : 'error',
          category: 'network',
          source: `${method} ${cleanUrl.split('?')[0]}`,
          stack: err?.stack,
          details: { durationMs, errorName: err?.name }
        });
        throw err;
      }
    };

    try {
      const desc = Object.getOwnPropertyDescriptor(window, 'fetch');
      if (!desc || desc.configurable) {
        Object.defineProperty(window, 'fetch', {
          configurable: true,
          writable: true,
          enumerable: desc?.enumerable ?? true,
          value: wrappedFetch
        });
      }
    } catch {
      // Fallback: if window.fetch is non-configurable getter-only, skip fetch hooking safely
    }
  }
};
