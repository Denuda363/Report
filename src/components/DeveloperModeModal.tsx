import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  Bug,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Copy,
  Database,
  Download,
  Eye,
  EyeOff,
  FileCode2,
  Filter,
  HardDrive,
  Info,
  KeyRound,
  Layers,
  Lock,
  LogOut,
  Play,
  RefreshCw,
  RotateCcw,
  ScanSearch,
  Search,
  ShieldAlert,
  Sliders,
  Sparkles,
  Terminal,
  Trash2,
  User,
  Wrench,
  X
} from 'lucide-react';
import { useAppContext } from '../store/AppContext';
import { Product } from '../types';
import {
  FEATURE_CATALOG,
  FEATURE_MODULES,
  FeatureFlagKey,
  FeatureScope,
  loadDevSessionPrefs,
  resetFeatureFlagsToDefault,
  saveDevSessionPrefs,
  setAllFeatureFlags,
  setFeatureFlag,
  setModuleFlagsEnabled,
  subscribeDeveloperModeModalEvents,
  useAllFeatureFlags
} from '../lib/devMode';
import {
  BugCategory,
  BugSeverity,
  BugStatus,
  DevBugLogEntry,
  clearDevLogs,
  getDevLogs,
  logDevBug,
  subscribeDevLogs,
  updateDevLogStatus
} from '../lib/devLogger';
import {
  AppScanFinding,
  AppScanReport,
  ScanCategory,
  ScanSeverity,
  runFullApplicationScan
} from '../lib/appScanner';
import {
  loadStoredDevCredentials,
  resetDevCredentialsToDefault,
  saveCustomDevCredentials,
  verifyDevCredentials
} from '../lib/devAuth';

type DevTab = 'features' | 'logs' | 'scanner' | 'inspector';

const SCOPE_BADGE_STYLES: Record<FeatureScope, string> = {
  'Modul Besar': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  'Fitur Utama': 'bg-sky-50 text-sky-700 border-sky-200',
  'Sub-Fitur': 'bg-amber-50 text-amber-700 border-amber-200',
  Mikro: 'bg-slate-100 text-slate-700 border-slate-200'
};

const SEVERITY_STYLES: Record<BugSeverity, string> = {
  critical: 'bg-rose-50 text-rose-700 border-rose-200',
  error: 'bg-orange-50 text-orange-700 border-orange-200',
  warning: 'bg-amber-50 text-amber-700 border-amber-200',
  suppressed: 'bg-slate-100 text-slate-600 border-slate-200'
};

const SCAN_SEVERITY_STYLES: Record<ScanSeverity, string> = {
  critical: 'bg-rose-50 text-rose-700 border-rose-200',
  high: 'bg-orange-50 text-orange-700 border-orange-200',
  medium: 'bg-amber-50 text-amber-700 border-amber-200',
  low: 'bg-sky-50 text-sky-700 border-sky-200',
  ok: 'bg-emerald-50 text-emerald-700 border-emerald-200'
};

const BUG_STATUS_STYLES: Record<BugStatus, string> = {
  open: 'bg-rose-50 text-rose-700 border-rose-200',
  investigating: 'bg-amber-50 text-amber-700 border-amber-200',
  resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200'
};

const formatTimestamp = (ts: number) => {
  try {
    return new Date(ts).toLocaleString('id-ID', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  } catch {
    return String(ts);
  }
};

const downloadTextFile = (filename: string, content: string, mime = 'application/json') => {
  const blob = new Blob([content], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export const DeveloperModeModal: React.FC = () => {
  const {
    suppliers,
    products,
    reports,
    stockOuts,
    nearExpiredList,
    settings,
    dbProvider,
    getTablesStatus,
    updateProductsBatch,
    updateReportsBatch
  } = useAppContext();

  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<DevTab>('features');
  const [sessionPrefs, setSessionPrefs] = useState(() => loadDevSessionPrefs());
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Feature Flag State
  const featureFlags = useAllFeatureFlags();
  const [featureSearch, setFeatureSearch] = useState('');
  const [featureScopeFilter, setFeatureScopeFilter] = useState<'Semua' | FeatureScope>('Semua');
  const [collapsedModules, setCollapsedModules] = useState<Record<string, boolean>>({});

  // Error & Bug Log State
  const [devLogs, setDevLogs] = useState<DevBugLogEntry[]>(() => getDevLogs());
  const [logSearch, setLogSearch] = useState('');
  const [logSeverityFilter, setLogSeverityFilter] = useState<'all' | BugSeverity>('all');
  const [logStatusFilter, setLogStatusFilter] = useState<'all' | BugStatus>('all');
  const [logCategoryFilter, setLogCategoryFilter] = useState<'all' | BugCategory>('all');
  const [expandedLogIds, setExpandedLogIds] = useState<Record<string, boolean>>({});

  // Scanner State
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState<{ phase: string; percent: number }>({
    phase: 'Siap memindai',
    percent: 0
  });
  const [scanReport, setScanReport] = useState<AppScanReport | null>(null);
  const [scanCategoryFilter, setScanCategoryFilter] = useState<'all' | ScanCategory>('all');
  const [scanSeverityFilter, setScanSeverityFilter] = useState<'all' | ScanSeverity>('all');
  const [expandedFindings, setExpandedFindings] = useState<Record<string, boolean>>({});
  const [fixingId, setFixingId] = useState<string | null>(null);

  // Authentication Gate & Developer Account States
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [failedLoginAttempts, setFailedLoginAttempts] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState<number>(0);

  // Account Credential Customization States
  const [credsMeta, setCredsMeta] = useState(() => loadStoredDevCredentials());
  const [currentPasswordInput, setCurrentPasswordInput] = useState('');
  const [newUsernameInput, setNewUsernameInput] = useState(() => loadStoredDevCredentials().usernameLabel || '');
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [confirmNewPasswordInput, setConfirmNewPasswordInput] = useState('');
  const [showAccountPasswords, setShowAccountPasswords] = useState(false);
  const [accountFeedback, setAccountFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Storage Inspector State
  const [storageRefreshTick, setStorageRefreshTick] = useState(0);

  const showToast = (msg: string) => {
    setToastMsg(msg);
  };

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 2600);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  useEffect(() => {
    const unsubModal = subscribeDeveloperModeModalEvents(
      () => setIsOpen(true),
      () => setIsOpen(false)
    );
    const unsubLogs = subscribeDevLogs((nextLogs) => {
      setDevLogs([...nextLogs]);
    });
    return () => {
      unsubModal();
      unsubLogs();
    };
  }, []);

  const handleCloseModal = () => {
    setIsOpen(false);
    setLoginPassword('');
    setLoginError(null);
    if (!sessionPrefs.keepSessionOnClose) {
      setIsAuthenticated(false);
      setLoginUsername('');
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleCloseModal();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, sessionPrefs.keepSessionOnClose]);

  // Derived Feature stats
  const enabledFeatureCount = useMemo(
    () => FEATURE_CATALOG.filter((f) => featureFlags[f.key] !== false).length,
    [featureFlags]
  );

  const filteredModules = useMemo(() => {
    const q = featureSearch.trim().toLowerCase();
    return FEATURE_MODULES.map((mod) => {
      const items = FEATURE_CATALOG.filter((f) => {
        if (f.moduleId !== mod.id) return false;
        if (featureScopeFilter !== 'Semua' && f.scope !== featureScopeFilter) return false;
        if (!q) return true;
        return (
          f.label.toLowerCase().includes(q) ||
          f.key.toLowerCase().includes(q) ||
          f.description.toLowerCase().includes(q) ||
          mod.name.toLowerCase().includes(q)
        );
      });
      const totalInModule = FEATURE_CATALOG.filter((f) => f.moduleId === mod.id);
      const enabledInModule = totalInModule.filter((f) => featureFlags[f.key] !== false).length;
      return {
        ...mod,
        items,
        totalCount: totalInModule.length,
        enabledCount: enabledInModule
      };
    }).filter((mod) => mod.items.length > 0);
  }, [featureSearch, featureScopeFilter, featureFlags]);

  // Derived Log stats & filtering
  const logStats = useMemo(() => {
    return {
      total: devLogs.length,
      open: devLogs.filter((l) => l.status === 'open').length,
      resolved: devLogs.filter((l) => l.status === 'resolved').length,
      critical: devLogs.filter((l) => l.severity === 'critical' && l.status !== 'resolved').length,
      error: devLogs.filter((l) => l.severity === 'error' && l.status !== 'resolved').length,
      warning: devLogs.filter((l) => l.severity === 'warning' && l.status !== 'resolved').length,
      suppressed: devLogs.filter((l) => l.severity === 'suppressed').length
    };
  }, [devLogs]);

  const filteredLogs = useMemo(() => {
    const q = logSearch.trim().toLowerCase();
    return devLogs.filter((entry) => {
      if (logSeverityFilter !== 'all' && entry.severity !== logSeverityFilter) return false;
      if (logStatusFilter !== 'all' && entry.status !== logStatusFilter) return false;
      if (logCategoryFilter !== 'all' && entry.category !== logCategoryFilter) return false;
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.message.toLowerCase().includes(q) ||
        entry.source.toLowerCase().includes(q) ||
        (entry.stack || '').toLowerCase().includes(q) ||
        entry.remediation.toLowerCase().includes(q)
      );
    });
  }, [devLogs, logSearch, logSeverityFilter, logStatusFilter, logCategoryFilter]);

  // Derived Scan filtering
  const filteredFindings = useMemo(() => {
    if (!scanReport) return [];
    return scanReport.findings.filter((f) => {
      if (scanCategoryFilter !== 'all' && f.category !== scanCategoryFilter) return false;
      if (scanSeverityFilter !== 'all' && f.severity !== scanSeverityFilter) return false;
      return true;
    });
  }, [scanReport, scanCategoryFilter, scanSeverityFilter]);

  // Derived localStorage items for Inspector
  const localStorageEntries = useMemo(() => {
    if (!isOpen || typeof window === 'undefined') return [];
    void storageRefreshTick;
    const PROTECTED_KEYS = new Set([
      'appSettings',
      'app_db_provider',
      'useLocalDb',
      'app_supabase_config_v1',
      'drp_dev_feature_flags_v1',
      'drp_dev_mode_session_v1',
      'drp_dev_bug_logs_v1',
      'drp_dev_auth_creds_v1'
    ]);
    const list: { key: string; bytes: number; validJson: boolean; preview: string; isProtected: boolean }[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key) continue;
      const val = localStorage.getItem(key) || '';
      const bytes = new Blob([key + val]).size;
      let validJson = true;
      if (val.startsWith('{') || val.startsWith('[')) {
        try {
          JSON.parse(val);
        } catch {
          validJson = false;
        }
      }
      list.push({
        key,
        bytes,
        validJson,
        preview: val.slice(0, 120),
        isProtected: PROTECTED_KEYS.has(key)
      });
    }
    return list.sort((a, b) => b.bytes - a.bytes);
  }, [isOpen, storageRefreshTick, devLogs.length, featureFlags]);

  const handleToggleFloatingTrigger = (nextVal: boolean) => {
    const nextPrefs = { ...sessionPrefs, showFloatingTrigger: nextVal };
    setSessionPrefs(nextPrefs);
    saveDevSessionPrefs(nextPrefs);
    showToast(
      nextVal
        ? 'Tombol cepat DEV diaktifkan untuk sesi ini.'
        : 'Tombol cepat DEV disembunyikan kembali.'
    );
  };

  const handleToggleKeepSessionOnClose = (nextVal: boolean) => {
    const nextPrefs = { ...sessionPrefs, keepSessionOnClose: nextVal };
    setSessionPrefs(nextPrefs);
    saveDevSessionPrefs(nextPrefs);
    showToast(
      nextVal
        ? 'Sesi login tetap aktif sementara saat konsol ditutup.'
        : 'Sesi otomatis terkunci setiap kali konsol ditutup.'
    );
  };

  const handleLockAndHide = () => {
    const nextPrefs = { ...sessionPrefs, showFloatingTrigger: false };
    setSessionPrefs(nextPrefs);
    saveDevSessionPrefs(nextPrefs);
    setIsAuthenticated(false);
    setLoginUsername('');
    setLoginPassword('');
    setLoginError(null);
    setIsOpen(false);
  };

  const handleDevLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const now = Date.now();
    if (lockoutUntil > now) {
      const waitSec = Math.ceil((lockoutUntil - now) / 1000);
      setLoginError(`Terlalu banyak percobaan gagal. Coba lagi dalam ${waitSec} detik.`);
      return;
    }

    if (!loginUsername.trim() || !loginPassword) {
      setLoginError('Masukkan username dan password developer.');
      return;
    }

    if (verifyDevCredentials(loginUsername, loginPassword)) {
      setIsAuthenticated(true);
      setFailedLoginAttempts(0);
      setLockoutUntil(0);
      setLoginError(null);
      setLoginPassword('');
      setCredsMeta(loadStoredDevCredentials());
      setAccountFeedback(null);
      showToast('Akses Mode Developer dibuka.');
    } else {
      const nextFails = failedLoginAttempts + 1;
      setFailedLoginAttempts(nextFails);
      if (nextFails >= 5) {
        setLockoutUntil(Date.now() + 15000);
        setFailedLoginAttempts(0);
        setLoginError('Username atau password salah 5x. Akses ditunda 15 detik.');
      } else {
        setLoginError(`Username atau password salah (${nextFails}/5).`);
      }
    }
  };

  const handleSaveDevAccount = (e: React.FormEvent) => {
    e.preventDefault();
    setAccountFeedback(null);

    if (!currentPasswordInput) {
      setAccountFeedback({ type: 'error', text: 'Masukkan password saat ini untuk verifikasi perubahan.' });
      return;
    }

    const activeUsernameCheck = credsMeta.usernameLabel || loginUsername.trim();
    if (!activeUsernameCheck || !verifyDevCredentials(activeUsernameCheck, currentPasswordInput)) {
      // Also allow verifying against current password paired with whatever username is currently stored if user changed username
      const fallbackUser = loginUsername.trim();
      if (!fallbackUser || !verifyDevCredentials(fallbackUser, currentPasswordInput)) {
        setAccountFeedback({ type: 'error', text: 'Password saat ini tidak sesuai.' });
        return;
      }
    }

    const cleanNewUser = newUsernameInput.trim();
    if (cleanNewUser.length < 3) {
      setAccountFeedback({ type: 'error', text: 'Username baru minimal 3 karakter.' });
      return;
    }
    if (newPasswordInput.length < 4) {
      setAccountFeedback({ type: 'error', text: 'Password baru minimal 4 karakter.' });
      return;
    }
    if (newPasswordInput !== confirmNewPasswordInput) {
      setAccountFeedback({ type: 'error', text: 'Konfirmasi password baru tidak cocok.' });
      return;
    }

    try {
      const saved = saveCustomDevCredentials({
        newUsername: cleanNewUser,
        newPassword: newPasswordInput
      });
      setCredsMeta(saved);
      setLoginUsername(cleanNewUser);
      setCurrentPasswordInput('');
      setNewPasswordInput('');
      setConfirmNewPasswordInput('');
      setAccountFeedback({
        type: 'success',
        text: `Kredensial login developer diperbarui. Username aktif: "${cleanNewUser}".`
      });
      showToast('Username & password developer berhasil diperbarui.');
    } catch (err: any) {
      setAccountFeedback({ type: 'error', text: err?.message || 'Gagal memperbarui akun developer.' });
    }
  };

  const handleResetDevAccount = () => {
    setAccountFeedback(null);
    if (!currentPasswordInput) {
      setAccountFeedback({ type: 'error', text: 'Masukkan password saat ini terlebih dahulu untuk reset akun.' });
      return;
    }
    const activeUser = credsMeta.usernameLabel || loginUsername.trim();
    if (!activeUser || !verifyDevCredentials(activeUser, currentPasswordInput)) {
      setAccountFeedback({ type: 'error', text: 'Password saat ini tidak sesuai.' });
      return;
    }
    const reset = resetDevCredentialsToDefault();
    setCredsMeta(reset);
    setCurrentPasswordInput('');
    setNewUsernameInput('');
    setNewPasswordInput('');
    setConfirmNewPasswordInput('');
    setAccountFeedback({
      type: 'success',
      text: 'Akun login developer dikembalikan ke pengaturan bawaan.'
    });
    showToast('Akun login developer di-reset ke bawaan.');
  };

  const handleRunFullScan = async () => {
    if (isScanning) return;
    setIsScanning(true);
    setScanProgress({ phase: 'Memulai pemindaian menyeluruh...', percent: 5 });
    try {
      const report = await runFullApplicationScan({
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
        onProgress: (info) => setScanProgress(info)
      });
      setScanReport(report);
      showToast(
        `Scan selesai dalam ${report.durationMs}ms — ${report.findings.length} temuan (${report.summary.passedChecks}/${report.checksRun} lolos).`
      );
    } catch (err: any) {
      logDevBug({
        title: 'Full App Scanner Gagal Dijalankan',
        message: err?.message || String(err),
        severity: 'error',
        category: 'scanner',
        source: 'DeveloperModeModal.handleRunFullScan',
        stack: err?.stack
      });
      showToast('Gagal menyelesaikan scan: detail tercatat di Log Error & Bug.');
    } finally {
      setIsScanning(false);
    }
  };

  const handleAutoFix = async (finding: AppScanFinding) => {
    if (!finding.autoFixId || fixingId) return;
    setFixingId(finding.id);
    try {
      if (finding.autoFixId === 'normalize_empty_units') {
        const targets = products
          .filter((p) => !p.unit || !p.unit.trim())
          .map((p) => ({ ...p, unit: 'Pcs' }));
        if (targets.length > 0) {
          await updateProductsBatch(targets);
          showToast(`${targets.length} produk tanpa satuan dinormalisasi ke "Pcs".`);
        }
      } else if (finding.autoFixId === 'sync_kosong_flags') {
        const productMap = new Map<string, Product>(
          products.map((p): [string, Product] => [p.id, p])
        );
        const todayStr = new Date().toISOString().slice(0, 10);
        const targets = reports
          .filter((r) => {
            if (r.date < todayStr) return false;
            const prod = productMap.get(r.productId);
            if (!prod) return false;
            return Boolean(r.isKosongPabrik) !== Boolean(prod.isKosongPabrik);
          })
          .map((r) => {
            const prod = productMap.get(r.productId);
            return { ...r, isKosongPabrik: Boolean(prod?.isKosongPabrik) };
          });
        if (targets.length > 0) {
          await updateReportsBatch(targets);
          showToast(`${targets.length} laporan disinkronkan flag Kosong Pabrik-nya.`);
        }
      } else if (finding.autoFixId === 'clean_corrupt_storage') {
        let removed = 0;
        const keysToRemove: string[] = [];
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (!key) continue;
          const val = localStorage.getItem(key);
          if (val && (val.startsWith('{') || val.startsWith('['))) {
            try {
              JSON.parse(val);
            } catch {
              keysToRemove.push(key);
            }
          }
        }
        keysToRemove.forEach((k) => {
          localStorage.removeItem(k);
          removed++;
        });
        setStorageRefreshTick((t) => t + 1);
        showToast(`${removed} entri localStorage korup berhasil dibersihkan.`);
      } else if (finding.autoFixId === 'resolve_suppressed_logs') {
        const targets = devLogs.filter((l) => l.severity === 'suppressed' && l.status === 'open');
        targets.forEach((t) => updateDevLogStatus(t.id, 'resolved'));
        showToast(`${targets.length} log suppressed ditandai selesai.`);
      }
      // Refresh scan results automatically after applying fix
      await handleRunFullScan();
    } catch (err: any) {
      logDevBug({
        title: `Auto-Fix Gagal (${finding.autoFixId})`,
        message: err?.message || String(err),
        severity: 'error',
        category: 'scanner',
        source: 'DeveloperModeModal.handleAutoFix',
        stack: err?.stack
      });
      showToast(`Auto-Fix gagal: ${err?.message || 'Cek Log Error'}`);
    } finally {
      setFixingId(null);
    }
  };

  const handleCopyBugMarkdown = async (entries: DevBugLogEntry[]) => {
    const md = entries
      .map(
        (e, i) =>
          `### ${i + 1}. [${e.severity.toUpperCase()}] ${e.title}\n` +
          `- **ID**: \`${e.id}\`\n` +
          `- **Kategori**: ${e.category} | **Status**: ${e.status} | **Kejadian**: ${e.occurrenceCount}x\n` +
          `- **Source**: \`${e.source}\`\n` +
          `- **Terakhir**: ${formatTimestamp(e.lastSeenAt)}\n` +
          `- **Konteks**: Tab=\`${e.context.activeTab}\`, DB=\`${e.context.dbProvider}\`, Online=${e.context.online}, Viewport=${e.context.viewport}\n` +
          `- **Pesan**: ${e.message}\n` +
          `- **Penanganan**: ${e.remediation}\n` +
          (e.stack ? `\n\`\`\`\n${e.stack}\n\`\`\`\n` : '') +
          (e.componentStack ? `\nComponent Stack:\n\`\`\`\n${e.componentStack}\n\`\`\`\n` : '')
      )
      .join('\n---\n\n');

    try {
      await navigator.clipboard.writeText(md);
      showToast(`${entries.length} entri bug disalin sebagai Markdown.`);
    } catch {
      downloadTextFile(`bug-report-${Date.now()}.md`, md, 'text/markdown');
      showToast('Clipboard diblokir; laporan diunduh sebagai file Markdown.');
    }
  };

  const handleExportLogsJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      dbProvider,
      appVersion: 'v3.2.0 Pro',
      totalLogs: devLogs.length,
      logs: devLogs
    };
    downloadTextFile(`dev-bug-logs-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(payload, null, 2));
    showToast('Seluruh log bug berhasil diekspor ke JSON.');
  };

  const handleExportScanJson = () => {
    if (!scanReport) return;
    downloadTextFile(
      `app-scan-report-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(scanReport, null, 2)
    );
    showToast('Hasil scan menyeluruh diekspor ke JSON.');
  };

  // Render nothing at all when closed and floating trigger is OFF (100% secret!)
  if (!isOpen && !sessionPrefs.showFloatingTrigger) {
    return null;
  }

  return (
    <>
      {!isOpen && sessionPrefs.showFloatingTrigger && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="fixed bottom-4 left-4 z-[9990] px-2.5 py-1.5 rounded-lg bg-slate-900 text-emerald-400 border border-slate-700 shadow-lg text-[11px] font-mono font-bold tracking-wide flex items-center gap-1.5 hover:bg-slate-800 transition-colors"
          title="Buka Konsol Developer"
        >
          <Terminal className="w-3.5 h-3.5" />
          <span>DEV</span>
          {logStats.critical + logStats.error > 0 && (
            <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[10px] font-mono tabular-nums">
              {logStats.critical + logStats.error}
            </span>
          )}
        </button>
      )}

      {isOpen && !isAuthenticated && (
        <div className="fixed inset-0 z-[9999] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-white">Autentikasi Mode Developer</h2>
                  <p className="text-[11px] text-slate-400 font-mono">Verifikasi username & password diperlukan</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCloseModal}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                aria-label="Tutup Login Developer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleDevLoginSubmit} className="p-5 space-y-4">
              {loginError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{loginError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Username Developer
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    autoFocus
                    autoComplete="username"
                    value={loginUsername}
                    onChange={(e) => {
                      setLoginUsername(e.target.value);
                      if (loginError) setLoginError(null);
                    }}
                    placeholder="Masukkan username..."
                    className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showLoginPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={loginPassword}
                    onChange={(e) => {
                      setLoginPassword(e.target.value);
                      if (loginError) setLoginError(null);
                    }}
                    placeholder="Masukkan password..."
                    className="w-full pl-9 pr-10 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword(!showLoginPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                    tabIndex={-1}
                  >
                    {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none pt-0.5">
                <input
                  type="checkbox"
                  checked={sessionPrefs.keepSessionOnClose}
                  onChange={(e) => handleToggleKeepSessionOnClose(e.target.checked)}
                  className="rounded border-slate-300 text-slate-900 focus:ring-slate-900"
                />
                <span>Pertahankan login sementara saat konsol ditutup</span>
              </label>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs font-semibold transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors shadow-sm"
                >
                  <Lock className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Masuk Konsol</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isOpen && isAuthenticated && (
        <div className="fixed inset-0 z-[9999] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
          <div className="w-full max-w-6xl h-[92vh] bg-slate-50 border border-slate-200 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
            {/* Top Studio Header */}
            <div className="bg-slate-900 text-white px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <Terminal className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm sm:text-base font-bold tracking-tight text-white">
                      Konsol Mode Developer Rahasia
                    </h2>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] font-mono uppercase tracking-wider">
                      Root Access
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 font-mono">
                    Kontrol Fitur Granular ({enabledFeatureCount}/{FEATURE_CATALOG.length}) • Telemetri Bug ({logStats.open} Open) • Diagnostik Menyeluruh
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('inspector');
                    setStorageRefreshTick((t) => t + 1);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                  title="Atur Username & Password Login Developer"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">Atur Akun</span>
                </button>
                <button
                  type="button"
                  onClick={handleLockAndHide}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden sm:inline">Logout & Kunci</span>
                </button>
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                  aria-label="Tutup Konsol Developer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Segmented Tab Strip */}
            <div className="bg-white border-b border-slate-200 px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 shrink-0">
              <div className="inline-flex bg-slate-100 p-1 rounded-xl border border-slate-200 gap-1 overflow-x-auto max-w-full">
                <button
                  type="button"
                  onClick={() => setActiveTab('features')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                    activeTab === 'features'
                      ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Sliders className="w-3.5 h-3.5" />
                  <span>Kontrol Fitur</span>
                  <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 tabular-nums">
                    {enabledFeatureCount}/{FEATURE_CATALOG.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('logs')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                    activeTab === 'logs'
                      ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Bug className="w-3.5 h-3.5" />
                  <span>Log Error & Bug</span>
                  <span
                    className={`font-mono text-[10px] px-1.5 py-0.5 rounded tabular-nums ${
                      logStats.critical + logStats.error > 0
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {logStats.open}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('scanner')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                    activeTab === 'scanner'
                      ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <ScanSearch className="w-3.5 h-3.5" />
                  <span>Scan Menyeluruh</span>
                  {scanReport && (
                    <span
                      className={`font-mono text-[10px] px-1.5 py-0.5 rounded tabular-nums ${
                        scanReport.findings.length > 0
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      {scanReport.findings.length}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('inspector');
                    setStorageRefreshTick((t) => t + 1);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                    activeTab === 'inspector'
                      ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <HardDrive className="w-3.5 h-3.5" />
                  <span>Inspektor State</span>
                </button>
              </div>

              {toastMsg && (
                <div className="px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{toastMsg}</span>
                </div>
              )}
            </div>

            {/* Body Container */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
              {/* =============================================================== */}
              {/* TAB 1: KONTROL FITUR GRANULAR                                   */}
              {/* =============================================================== */}
              {activeTab === 'features' && (
                <div className="space-y-4">
                  {/* Toolbar */}
                  <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5 flex-1">
                      <div className="relative flex-1 min-w-[220px]">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={featureSearch}
                          onChange={(e) => setFeatureSearch(e.target.value)}
                          placeholder="Cari fitur, tombol, atau key (mis. report_inline_edit)..."
                          className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-400"
                        />
                      </div>

                      <div className="inline-flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200 overflow-x-auto">
                        {(['Semua', 'Modul Besar', 'Fitur Utama', 'Sub-Fitur', 'Mikro'] as const).map(
                          (scope) => (
                            <button
                              key={scope}
                              type="button"
                              onClick={() => setFeatureScopeFilter(scope)}
                              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap transition-colors ${
                                featureScopeFilter === scope
                                  ? 'bg-white text-slate-900 shadow-sm'
                                  : 'text-slate-600 hover:text-slate-900'
                              }`}
                            >
                              {scope}
                            </button>
                          )
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setAllFeatureFlags(true);
                          showToast('Seluruh 66 fitur diaktifkan.');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Aktifkan Semua</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAllFeatureFlags(false);
                          showToast('Semua fitur dimatikan. Ketuk versi 5x kapan saja untuk membuka konsol ini.');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                      >
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Matikan Semua</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          resetFeatureFlagsToDefault();
                          showToast('Konfigurasi fitur dikembalikan ke default.');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reset Default</span>
                      </button>
                    </div>
                  </div>

                  {/* Modules List */}
                  {filteredModules.length === 0 ? (
                    <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-500 text-xs">
                      Tidak ada fitur yang cocok dengan pencarian "{featureSearch}".
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredModules.map((mod) => {
                        const isCollapsed = Boolean(collapsedModules[mod.id]);
                        return (
                          <div
                            key={mod.id}
                            className="bg-white border border-slate-200 rounded-xl overflow-hidden"
                          >
                            {/* Module Header */}
                            <div className="px-4 py-3 bg-slate-50/70 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  setCollapsedModules((prev) => ({ ...prev, [mod.id]: !prev[mod.id] }))
                                }
                                className="flex items-center gap-2.5 text-left"
                              >
                                {isCollapsed ? (
                                  <ChevronRight className="w-4 h-4 text-slate-500" />
                                ) : (
                                  <ChevronDown className="w-4 h-4 text-slate-500" />
                                )}
                                <div>
                                  <div className="flex items-center gap-2">
                                    <span className="text-sm font-bold text-slate-900">{mod.name}</span>
                                    <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[11px] font-mono tabular-nums text-slate-700">
                                      {mod.enabledCount}/{mod.totalCount} Aktif
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-slate-500">{mod.description}</p>
                                </div>
                              </button>

                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setModuleFlagsEnabled(mod.id, true);
                                    showToast(`Semua fitur di modul "${mod.name}" diaktifkan.`);
                                  }}
                                  className="px-2.5 py-1 rounded-md bg-white hover:bg-emerald-50 text-emerald-700 border border-slate-200 text-[11px] font-semibold transition-colors"
                                >
                                  On Semua
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setModuleFlagsEnabled(mod.id, false);
                                    showToast(`Semua fitur di modul "${mod.name}" dinonaktifkan.`);
                                  }}
                                  className="px-2.5 py-1 rounded-md bg-white hover:bg-rose-50 text-rose-700 border border-slate-200 text-[11px] font-semibold transition-colors"
                                >
                                  Off Semua
                                </button>
                              </div>
                            </div>

                            {/* Flag Rows */}
                            {!isCollapsed && (
                              <div className="divide-y divide-slate-100">
                                {mod.items.map((flag) => {
                                  const isOn = featureFlags[flag.key] !== false;
                                  const parentOff =
                                    flag.parentTab !== undefined &&
                                    featureFlags[flag.parentTab] === false;

                                  return (
                                    <div
                                      key={flag.key}
                                      className={`px-4 py-3 flex items-center justify-between gap-4 transition-colors ${
                                        isOn ? 'bg-white' : 'bg-slate-50/70'
                                      }`}
                                    >
                                      <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                          <span
                                            className={`text-xs font-bold ${
                                              isOn ? 'text-slate-900' : 'text-slate-500 line-through'
                                            }`}
                                          >
                                            {flag.label}
                                          </span>
                                          <span
                                            className={`px-2 py-0.5 rounded border text-[10px] font-semibold ${
                                              SCOPE_BADGE_STYLES[flag.scope]
                                            }`}
                                          >
                                            {flag.scope}
                                          </span>
                                          <code className="text-[10px] font-mono text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                                            {flag.key}
                                          </code>
                                          {parentOff && isOn && (
                                            <span className="px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-700 text-[10px] font-medium">
                                              Induk ({flag.parentTab}) sedang nonaktif
                                            </span>
                                          )}
                                        </div>
                                        <p className="text-[11px] text-slate-600 mt-0.5">
                                          {flag.description}
                                        </p>
                                      </div>

                                      <button
                                        type="button"
                                        role="switch"
                                        aria-checked={isOn}
                                        onClick={() => {
                                          setFeatureFlag(flag.key as FeatureFlagKey, !isOn);
                                        }}
                                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
                                          isOn ? 'bg-emerald-600' : 'bg-slate-300'
                                        }`}
                                      >
                                        <span
                                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ${
                                            isOn ? 'translate-x-5' : 'translate-x-0'
                                          }`}
                                        />
                                      </button>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* =============================================================== */}
              {/* TAB 2: LOG ERROR & BUG                                          */}
              {/* =============================================================== */}
              {activeTab === 'logs' && (
                <div className="space-y-4">
                  {/* KPI Strip */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                    {[
                      { label: 'Total Tersimpan', value: logStats.total, cls: 'text-slate-900' },
                      { label: 'Critical Aktif', value: logStats.critical, cls: 'text-rose-600' },
                      { label: 'Error Aktif', value: logStats.error, cls: 'text-orange-600' },
                      { label: 'Warning Aktif', value: logStats.warning, cls: 'text-amber-600' },
                      { label: 'Suppressed', value: logStats.suppressed, cls: 'text-slate-600' },
                      { label: 'Selesai', value: logStats.resolved, cls: 'text-emerald-600' }
                    ].map((stat) => (
                      <div
                        key={stat.label}
                        className="bg-white border border-slate-200 rounded-xl px-3.5 py-2.5"
                      >
                        <div className="text-[11px] font-medium text-slate-500">{stat.label}</div>
                        <div className={`text-lg font-bold font-mono tabular-nums mt-0.5 ${stat.cls}`}>
                          {stat.value}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Filter & Export Controls */}
                  <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
                    <div className="flex flex-col lg:flex-row lg:items-center gap-2.5">
                      <div className="relative flex-1">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={logSearch}
                          onChange={(e) => setLogSearch(e.target.value)}
                          placeholder="Cari judul error, stack trace, source, atau saran perbaikan..."
                          className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-900/15"
                        />
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          value={logSeverityFilter}
                          onChange={(e) => setLogSeverityFilter(e.target.value as any)}
                          className="px-2.5 py-2 text-xs bg-white border border-slate-200 rounded-lg font-medium text-slate-700"
                        >
                          <option value="all">Semua Severity</option>
                          <option value="critical">Critical</option>
                          <option value="error">Error</option>
                          <option value="warning">Warning</option>
                          <option value="suppressed">Suppressed</option>
                        </select>

                        <select
                          value={logStatusFilter}
                          onChange={(e) => setLogStatusFilter(e.target.value as any)}
                          className="px-2.5 py-2 text-xs bg-white border border-slate-200 rounded-lg font-medium text-slate-700"
                        >
                          <option value="all">Semua Status</option>
                          <option value="open">Open</option>
                          <option value="investigating">Investigating</option>
                          <option value="resolved">Resolved</option>
                        </select>

                        <select
                          value={logCategoryFilter}
                          onChange={(e) => setLogCategoryFilter(e.target.value as any)}
                          className="px-2.5 py-2 text-xs bg-white border border-slate-200 rounded-lg font-medium text-slate-700"
                        >
                          <option value="all">Semua Kategori</option>
                          <option value="runtime">Runtime JS</option>
                          <option value="react">React Crash</option>
                          <option value="promise">Unhandled Promise</option>
                          <option value="database">Database</option>
                          <option value="network">Network / HTTP</option>
                          <option value="resource">Resource Aset</option>
                          <option value="console">Console Error/Warn</option>
                          <option value="scanner">Hasil Scanner</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                      <div className="text-[11px] text-slate-500">
                        Menampilkan <strong className="text-slate-800">{filteredLogs.length}</strong> dari{' '}
                        <strong className="text-slate-800">{devLogs.length}</strong> catatan bug (ring buffer maks 300).
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopyBugMarkdown(filteredLogs)}
                          disabled={filteredLogs.length === 0}
                          className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-50 disabled:opacity-40 text-slate-700 border border-slate-200 text-xs font-semibold inline-flex items-center gap-1.5"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>Salin Markdown</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleExportLogsJson}
                          disabled={devLogs.length === 0}
                          className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-50 disabled:opacity-40 text-slate-700 border border-slate-200 text-xs font-semibold inline-flex items-center gap-1.5"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Ekspor JSON</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            clearDevLogs(true);
                            showToast('Log berstatus Selesai telah dibersihkan.');
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold inline-flex items-center gap-1.5"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Hapus Selesai</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            clearDevLogs(false);
                            showToast('Seluruh log bug dikosongkan.');
                          }}
                          disabled={devLogs.length === 0}
                          className="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 disabled:opacity-40 text-rose-700 border border-rose-200 text-xs font-semibold inline-flex items-center gap-1.5"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Kosongkan Log</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Logs List */}
                  {filteredLogs.length === 0 ? (
                    <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
                      <CheckCircle2 className="w-9 h-9 text-emerald-500 mx-auto mb-2" />
                      <div className="text-sm font-bold text-slate-900">
                        Tidak Ada Log Bug yang Cocok
                      </div>
                      <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                        Semua error runtime, unhandled rejection, error jaringan HTTP, React crash, dan kegagalan database otomatis direkam di sini dengan stack trace lengkap.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {filteredLogs.map((entry) => {
                        const isExpanded = Boolean(expandedLogIds[entry.id]);
                        return (
                          <div
                            key={entry.id}
                            className="bg-white border border-slate-200 rounded-xl overflow-hidden"
                          >
                            <div className="p-4">
                              <div className="flex flex-wrap items-start justify-between gap-3">
                                <div className="min-w-0 flex-1 space-y-1.5">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span
                                      className={`px-2 py-0.5 rounded border text-[10px] font-bold uppercase ${
                                        SEVERITY_STYLES[entry.severity]
                                      }`}
                                    >
                                      {entry.severity}
                                    </span>
                                    <span className="px-2 py-0.5 rounded border border-slate-200 bg-slate-50 text-slate-700 text-[10px] font-mono">
                                      {entry.category}
                                    </span>
                                    <span
                                      className={`px-2 py-0.5 rounded border text-[10px] font-semibold uppercase ${
                                        BUG_STATUS_STYLES[entry.status]
                                      }`}
                                    >
                                      {entry.status}
                                    </span>
                                    {entry.occurrenceCount > 1 && (
                                      <span className="px-2 py-0.5 rounded bg-slate-900 text-white text-[10px] font-mono tabular-nums">
                                        {entry.occurrenceCount}x terjadi
                                      </span>
                                    )}
                                    <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                                      {formatTimestamp(entry.lastSeenAt)}
                                    </span>
                                  </div>

                                  <h4 className="text-sm font-bold text-slate-900 break-words">
                                    {entry.title}
                                  </h4>
                                  <p className="text-xs text-slate-700 break-words leading-relaxed">
                                    {entry.message}
                                  </p>
                                  <div className="text-[11px] font-mono text-slate-500 break-all">
                                    Source: {entry.source}
                                  </div>
                                </div>

                                <div className="flex items-center gap-1.5 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setExpandedLogIds((prev) => ({
                                        ...prev,
                                        [entry.id]: !prev[entry.id]
                                      }))
                                    }
                                    className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold inline-flex items-center gap-1"
                                  >
                                    <FileCode2 className="w-3.5 h-3.5" />
                                    <span>{isExpanded ? 'Tutup Detail' : 'Inspeksi Detail'}</span>
                                  </button>
                                </div>
                              </div>

                              {/* Remediation Box */}
                              <div className="mt-3 px-3 py-2 rounded-lg bg-emerald-50/70 border border-emerald-200/80 text-xs text-emerald-950 flex items-start gap-2">
                                <Wrench className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                                <div>
                                  <span className="font-bold">Langkah Penanganan: </span>
                                  <span>{entry.remediation}</span>
                                </div>
                              </div>

                              {/* Workflow Actions */}
                              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-slate-100">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  {entry.status !== 'investigating' && (
                                    <button
                                      type="button"
                                      onClick={() => updateDevLogStatus(entry.id, 'investigating')}
                                      className="px-2.5 py-1 rounded-md bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-[11px] font-semibold"
                                    >
                                      Tandai Investigasi
                                    </button>
                                  )}
                                  {entry.status !== 'resolved' && (
                                    <button
                                      type="button"
                                      onClick={() => updateDevLogStatus(entry.id, 'resolved')}
                                      className="px-2.5 py-1 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-[11px] font-semibold"
                                    >
                                      Tandai Selesai
                                    </button>
                                  )}
                                  {entry.status === 'resolved' && (
                                    <button
                                      type="button"
                                      onClick={() => updateDevLogStatus(entry.id, 'open')}
                                      className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-[11px] font-semibold"
                                    >
                                      Buka Kembali
                                    </button>
                                  )}
                                </div>

                                <button
                                  type="button"
                                  onClick={() => handleCopyBugMarkdown([entry])}
                                  className="px-2.5 py-1 rounded-md bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-[11px] font-semibold inline-flex items-center gap-1"
                                >
                                  <Copy className="w-3 h-3" />
                                  <span>Salin Entri Ini</span>
                                </button>
                              </div>
                            </div>

                            {/* Deep Inspection Drawer */}
                            {isExpanded && (
                              <div className="bg-slate-900 text-slate-100 p-4 border-t border-slate-800 space-y-3 text-xs font-mono">
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-[11px]">
                                  <div className="bg-slate-800/80 px-2.5 py-1.5 rounded">
                                    <span className="text-slate-400">Tab Aktif: </span>
                                    <span className="text-emerald-300">{entry.context.activeTab}</span>
                                  </div>
                                  <div className="bg-slate-800/80 px-2.5 py-1.5 rounded">
                                    <span className="text-slate-400">DB Provider: </span>
                                    <span className="text-sky-300">{entry.context.dbProvider}</span>
                                  </div>
                                  <div className="bg-slate-800/80 px-2.5 py-1.5 rounded">
                                    <span className="text-slate-400">Jaringan / Layar: </span>
                                    <span>
                                      {entry.context.online ? 'Online' : 'Offline'} • {entry.context.viewport}
                                    </span>
                                  </div>
                                  <div className="bg-slate-800/80 px-2.5 py-1.5 rounded">
                                    <span className="text-slate-400">JS Heap: </span>
                                    <span>
                                      {entry.context.memoryMb !== undefined
                                        ? `${entry.context.memoryMb} MB`
                                        : 'N/A'}
                                    </span>
                                  </div>
                                </div>

                                {entry.stack && (
                                  <div>
                                    <div className="text-[11px] font-bold text-slate-400 mb-1 uppercase">
                                      Stack Trace
                                    </div>
                                    <pre className="bg-slate-950 border border-slate-800 rounded-lg p-3 overflow-x-auto text-[11px] leading-relaxed text-rose-200 whitespace-pre-wrap break-all">
                                      {entry.stack}
                                    </pre>
                                  </div>
                                )}

                                {entry.componentStack && (
                                  <div>
                                    <div className="text-[11px] font-bold text-slate-400 mb-1 uppercase">
                                      React Component Stack
                                    </div>
                                    <pre className="bg-slate-950 border border-slate-800 rounded-lg p-3 overflow-x-auto text-[11px] leading-relaxed text-amber-200 whitespace-pre-wrap break-all">
                                      {entry.componentStack}
                                    </pre>
                                  </div>
                                )}

                                {entry.details && Object.keys(entry.details).length > 0 && (
                                  <div>
                                    <div className="text-[11px] font-bold text-slate-400 mb-1 uppercase">
                                      Detail Konteks Tambahan
                                    </div>
                                    <pre className="bg-slate-950 border border-slate-800 rounded-lg p-3 overflow-x-auto text-[11px] leading-relaxed text-sky-200 whitespace-pre-wrap break-all">
                                      {JSON.stringify(entry.details, null, 2)}
                                    </pre>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* =============================================================== */}
              {/* TAB 3: SCAN APLIKASI MENYELURUH                                 */}
              {/* =============================================================== */}
              {activeTab === 'scanner' && (
                <div className="space-y-4">
                  {/* Scanner Hero Control Card */}
                  <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div>
                        <h3 className="text-base font-bold text-slate-900">
                          Pemindai Diagnostik Aplikasi Menyeluruh (6 Fase Audit)
                        </h3>
                        <p className="text-xs text-slate-600 mt-1 max-w-2xl leading-relaxed">
                          Mengaudit integritas relasi data master & transaksi, kesehatan tabel & latensi database aktif, keamanan PIN & konfigurasi cloud, kapasitas localStorage, aset DOM rusak, dan korelasi log bug terbuka.
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {scanReport && (
                          <button
                            type="button"
                            onClick={handleExportScanJson}
                            className="px-3 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold inline-flex items-center gap-1.5"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Ekspor JSON</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={handleRunFullScan}
                          disabled={isScanning}
                          className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-2 transition-colors"
                        >
                          {isScanning ? (
                            <RefreshCw className="w-4 h-4 animate-spin" />
                          ) : (
                            <Play className="w-4 h-4 fill-current" />
                          )}
                          <span>{isScanning ? 'Sedang Memindai...' : 'Jalankan Scan Menyeluruh'}</span>
                        </button>
                      </div>
                    </div>

                    {/* Progress bar */}
                    {(isScanning || scanReport) && (
                      <div className="space-y-1.5 pt-2 border-t border-slate-100">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-medium text-slate-700">{scanProgress.phase}</span>
                          <span className="font-mono tabular-nums font-bold text-slate-900">
                            {scanProgress.percent}%
                          </span>
                        </div>
                        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-emerald-600 transition-all duration-300"
                            style={{ width: `${scanProgress.percent}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Scan Metrics */}
                  {scanReport && (
                    <>
                      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
                        {[
                          { label: 'Total Cek', value: scanReport.checksRun, cls: 'text-slate-900' },
                          { label: 'Lolos', value: scanReport.summary.passedChecks, cls: 'text-emerald-600' },
                          { label: 'Critical', value: scanReport.summary.critical, cls: 'text-rose-600' },
                          { label: 'High', value: scanReport.summary.high, cls: 'text-orange-600' },
                          { label: 'Medium', value: scanReport.summary.medium, cls: 'text-amber-600' },
                          { label: 'Low', value: scanReport.summary.low, cls: 'text-sky-600' },
                          { label: 'Storage KB', value: scanReport.summary.storageUsedKb, cls: 'text-slate-800' },
                          {
                            label: 'Latensi DB',
                            value:
                              scanReport.summary.dbLatencyMs !== undefined
                                ? `${scanReport.summary.dbLatencyMs}ms`
                                : '-',
                            cls: 'text-indigo-600'
                          }
                        ].map((m) => (
                          <div
                            key={m.label}
                            className="bg-white border border-slate-200 rounded-xl px-3 py-2.5"
                          >
                            <div className="text-[11px] font-medium text-slate-500">{m.label}</div>
                            <div className={`text-base font-bold font-mono tabular-nums mt-0.5 ${m.cls}`}>
                              {m.value}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Filters */}
                      <div className="bg-white border border-slate-200 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={scanCategoryFilter}
                            onChange={(e) => setScanCategoryFilter(e.target.value as any)}
                            className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-700"
                          >
                            <option value="all">Semua Kategori</option>
                            <option value="data-integrity">Integritas Data</option>
                            <option value="database-health">Database Health</option>
                            <option value="security-config">Keamanan & Konfig</option>
                            <option value="storage-cache">Storage & Cache</option>
                            <option value="dom-ui">DOM & UI</option>
                            <option value="runtime-logs">Log Runtime</option>
                          </select>

                          <select
                            value={scanSeverityFilter}
                            onChange={(e) => setScanSeverityFilter(e.target.value as any)}
                            className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-700"
                          >
                            <option value="all">Semua Tingkat</option>
                            <option value="critical">Critical</option>
                            <option value="high">High</option>
                            <option value="medium">Medium</option>
                            <option value="low">Low</option>
                          </select>
                        </div>

                        <div className="text-[11px] font-mono text-slate-500">
                          Durasi Scan: {scanReport.durationMs}ms • Selesai {formatTimestamp(scanReport.finishedAt)}
                        </div>
                      </div>

                      {/* Findings List */}
                      {filteredFindings.length === 0 ? (
                        <div className="bg-white border border-emerald-200 rounded-xl p-8 text-center">
                          <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-2" />
                          <h4 className="text-sm font-bold text-slate-900">
                            Semua Pemeriksaan Pada Filter Ini Bersih!
                          </h4>
                          <p className="text-xs text-slate-600 mt-1">
                            Tidak ditemukan anomali integritas data, skema, maupun log terbuka pada kategori ini.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {filteredFindings.map((finding) => {
                            const isExpanded = Boolean(expandedFindings[finding.id]);
                            const isFixing = fixingId === finding.id;
                            return (
                              <div
                                key={finding.id}
                                className="bg-white border border-slate-200 rounded-xl p-4 space-y-3"
                              >
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                  <div className="space-y-1 flex-1 min-w-0">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <span
                                        className={`px-2 py-0.5 rounded border text-[10px] font-bold uppercase ${
                                          SCAN_SEVERITY_STYLES[finding.severity]
                                        }`}
                                      >
                                        {finding.severity}
                                      </span>
                                      <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-700 text-[10px] font-semibold">
                                        {finding.categoryLabel}
                                      </span>
                                      <span className="px-2 py-0.5 rounded bg-slate-900 text-white text-[10px] font-mono tabular-nums">
                                        {finding.count} item/temuan
                                      </span>
                                    </div>
                                    <h4 className="text-sm font-bold text-slate-900">{finding.title}</h4>
                                    <p className="text-xs text-slate-700 leading-relaxed">
                                      {finding.description}
                                    </p>
                                  </div>

                                  {finding.autoFixId && (
                                    <button
                                      type="button"
                                      onClick={() => handleAutoFix(finding)}
                                      disabled={Boolean(fixingId)}
                                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0 transition-colors"
                                    >
                                      {isFixing ? (
                                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                      ) : (
                                        <Sparkles className="w-3.5 h-3.5" />
                                      )}
                                      <span>{finding.autoFixLabel || 'Perbaiki Otomatis'}</span>
                                    </button>
                                  )}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                                    <div className="font-bold text-slate-800 mb-0.5">Akar Masalah:</div>
                                    <div className="text-slate-600 leading-relaxed">{finding.rootCause}</div>
                                  </div>
                                  <div className="p-3 rounded-lg bg-emerald-50/70 border border-emerald-200">
                                    <div className="font-bold text-emerald-900 mb-0.5">
                                      Rekomendasi Penanggulangan:
                                    </div>
                                    <div className="text-emerald-950 leading-relaxed">
                                      {finding.recommendation}
                                    </div>
                                  </div>
                                </div>

                                {finding.affectedItems && finding.affectedItems.length > 0 && (
                                  <div>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setExpandedFindings((prev) => ({
                                          ...prev,
                                          [finding.id]: !prev[finding.id]
                                        }))
                                      }
                                      className="text-xs font-semibold text-slate-700 hover:text-slate-900 inline-flex items-center gap-1"
                                    >
                                      {isExpanded ? (
                                        <ChevronDown className="w-3.5 h-3.5" />
                                      ) : (
                                        <ChevronRight className="w-3.5 h-3.5" />
                                      )}
                                      <span>
                                        Lihat Daftar Item Terdampak ({finding.affectedItems.length})
                                      </span>
                                    </button>

                                    {isExpanded && (
                                      <div className="mt-2 border border-slate-200 rounded-lg divide-y divide-slate-100 max-h-56 overflow-y-auto">
                                        {finding.affectedItems.map((item, idx) => (
                                          <div
                                            key={`${item.id}-${idx}`}
                                            className="px-3 py-2 text-[11px] flex flex-wrap items-center justify-between gap-2 bg-slate-50/50"
                                          >
                                            <div>
                                              <span className="font-bold text-slate-900">{item.label}</span>
                                              <span className="ml-2 font-mono text-slate-400">
                                                ({item.id})
                                              </span>
                                            </div>
                                            <span className="text-slate-600">{item.detail}</span>
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              {/* =============================================================== */}
              {/* TAB 4: INSPEKTOR STATE & KEAMANAN SESI                          */}
              {/* =============================================================== */}
              {activeTab === 'inspector' && (
                <div className="space-y-4">
                  {/* Developer Login Account Configuration */}
                  <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                        <KeyRound className="w-4 h-4 text-emerald-600" />
                        <span>Pengaturan Akun Login Mode Developer</span>
                      </h3>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                          credsMeta.isCustom
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {credsMeta.isCustom
                          ? `Akun Kustom Aktif${credsMeta.usernameLabel ? ` (${credsMeta.usernameLabel})` : ''}`
                          : 'Akun Bawaan (Disarankan Diubah)'}
                      </span>
                    </div>

                    {accountFeedback && (
                      <div
                        className={`p-3 rounded-lg border text-xs font-semibold flex items-start gap-2 ${
                          accountFeedback.type === 'success'
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                            : 'bg-rose-50 border-rose-200 text-rose-900'
                        }`}
                      >
                        {accountFeedback.type === 'success' ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                        )}
                        <span>{accountFeedback.text}</span>
                      </div>
                    )}

                    <form onSubmit={handleSaveDevAccount} className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Password Saat Ini (Verifikasi)
                        </label>
                        <input
                          type={showAccountPasswords ? 'text' : 'password'}
                          value={currentPasswordInput}
                          onChange={(e) => setCurrentPasswordInput(e.target.value)}
                          placeholder="Password aktif saat ini..."
                          className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/15"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Username Baru (min. 3 karakter)
                        </label>
                        <input
                          type="text"
                          value={newUsernameInput}
                          onChange={(e) => setNewUsernameInput(e.target.value)}
                          placeholder="Masukkan username developer baru..."
                          className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/15"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Password Baru (min. 4 karakter)
                        </label>
                        <input
                          type={showAccountPasswords ? 'text' : 'password'}
                          value={newPasswordInput}
                          onChange={(e) => setNewPasswordInput(e.target.value)}
                          placeholder="Masukkan password baru..."
                          className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/15"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Konfirmasi Password Baru
                        </label>
                        <input
                          type={showAccountPasswords ? 'text' : 'password'}
                          value={confirmNewPasswordInput}
                          onChange={(e) => setConfirmNewPasswordInput(e.target.value)}
                          placeholder="Ulangi password baru..."
                          className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/15"
                        />
                      </div>

                      <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2 pt-1">
                        <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={showAccountPasswords}
                            onChange={(e) => setShowAccountPasswords(e.target.checked)}
                            className="rounded border-slate-300 text-slate-900"
                          />
                          <span>Tampilkan karakter password</span>
                        </label>

                        <div className="flex flex-wrap items-center gap-2">
                          {credsMeta.isCustom && (
                            <button
                              type="button"
                              onClick={handleResetDevAccount}
                              className="px-3 py-1.5 rounded-lg bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>Reset ke Bawaan</span>
                            </button>
                          )}
                          <button
                            type="submit"
                            className="px-4 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                          >
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Simpan Username & Password</span>
                          </button>
                        </div>
                      </div>
                    </form>
                  </div>

                  {/* Secret Session Controls */}
                  <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <ShieldAlert className="w-4 h-4 text-amber-600" />
                      <span>Kontrol Sesi Mode Developer Rahasia</span>
                    </h3>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200">
                      <div>
                        <div className="text-xs font-bold text-slate-900">
                          Tampilkan Tombol Cepat Mengambang (DEV)
                        </div>
                        <p className="text-[11px] text-slate-600 mt-0.5">
                          Default selalu NONAKTIF agar tidak ada satu pun pengguna biasa yang mengetahui fitur ini. Aktifkan hanya saat Anda sedang aktif debugging, lalu matikan kembali sebelum meninggalkan perangkat.
                        </p>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={sessionPrefs.showFloatingTrigger}
                        onClick={() =>
                          handleToggleFloatingTrigger(!sessionPrefs.showFloatingTrigger)
                        }
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                          sessionPrefs.showFloatingTrigger ? 'bg-emerald-600' : 'bg-slate-300'
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                            sessionPrefs.showFloatingTrigger ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200">
                      <div>
                        <div className="text-xs font-bold text-slate-900">
                          Pertahankan Sesi Login Saat Konsol Ditutup
                        </div>
                        <p className="text-[11px] text-slate-600 mt-0.5">
                          Jika NONAKTIF (disarankan), setiap kali konsol ditutup maka akses otomatis terkunci dan mewajibkan login ulang dengan username & password.
                        </p>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={sessionPrefs.keepSessionOnClose}
                        onClick={() =>
                          handleToggleKeepSessionOnClose(!sessionPrefs.keepSessionOnClose)
                        }
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                          sessionPrefs.keepSessionOnClose ? 'bg-emerald-600' : 'bg-slate-300'
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                            sessionPrefs.keepSessionOnClose ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Live Application State Snapshot */}
                  <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <Database className="w-4 h-4 text-sky-600" />
                      <span>Snapshot Memori State Aktif</span>
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                      {[
                        { label: 'Suppliers', value: suppliers.length },
                        { label: 'Products', value: products.length },
                        { label: 'Reports', value: reports.length },
                        { label: 'Stock Outs', value: stockOuts.length },
                        { label: 'Near Expired', value: nearExpiredList.length },
                        { label: 'DB Provider', value: dbProvider.toUpperCase() }
                      ].map((row) => (
                        <div
                          key={row.label}
                          className="p-3 rounded-lg bg-slate-50 border border-slate-200"
                        >
                          <div className="text-[11px] text-slate-500">{row.label}</div>
                          <div className="text-sm font-bold font-mono text-slate-900 mt-0.5">
                            {row.value}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* localStorage Inspector */}
                  <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                    <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">
                          Inspektor Penyimpanan Browser (localStorage)
                        </h3>
                        <p className="text-[11px] text-slate-500">
                          {localStorageEntries.length} kunci tersimpan di browser ini.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStorageRefreshTick((t) => t + 1)}
                        className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700 inline-flex items-center gap-1"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Muat Ulang</span>
                      </button>
                    </div>

                    <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                      {localStorageEntries.map((item) => (
                        <div
                          key={item.key}
                          className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <code className="font-mono font-bold text-slate-900">{item.key}</code>
                              <span className="font-mono text-[10px] text-slate-500 tabular-nums">
                                {(item.bytes / 1024).toFixed(2)} KB
                              </span>
                              {!item.validJson && (
                                <span className="px-1.5 py-0.5 rounded bg-rose-50 border border-rose-200 text-rose-700 text-[10px] font-bold">
                                  JSON Korup
                                </span>
                              )}
                              {item.isProtected && (
                                <span className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-600 text-[10px] font-semibold">
                                  Kunci Inti
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] font-mono text-slate-500 truncate mt-0.5">
                              {item.preview || '(kosong)'}
                            </div>
                          </div>

                          {!item.isProtected && (
                            <button
                              type="button"
                              onClick={() => {
                                localStorage.removeItem(item.key);
                                setStorageRefreshTick((t) => t + 1);
                                showToast(`Kunci cache "${item.key}" dihapus.`);
                              }}
                              className="px-2.5 py-1 rounded-md bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-semibold shrink-0"
                            >
                              Hapus Cache
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
