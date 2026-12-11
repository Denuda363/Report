import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { logDevBug } from '../lib/devLogger';

interface DevErrorBoundaryProps {
  children: React.ReactNode;
  boundaryName?: string;
}

interface DevErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class DevErrorBoundary extends React.Component<
  DevErrorBoundaryProps,
  DevErrorBoundaryState
> {
  declare props: DevErrorBoundaryProps;
  declare state: DevErrorBoundaryState;
  declare setState: (
    partial:
      | DevErrorBoundaryState
      | Partial<DevErrorBoundaryState>
      | ((prevState: DevErrorBoundaryState) => Partial<DevErrorBoundaryState> | null),
    callback?: () => void
  ) => void;

  constructor(props: DevErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): DevErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Terjadi kesalahan saat merender tampilan.'
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    logDevBug({
      title: `React Render Crash (${this.props.boundaryName || 'App'})`,
      message: error?.message || 'Unknown React render error',
      severity: 'critical',
      category: 'react',
      source: `ErrorBoundary:${this.props.boundaryName || 'Root'}`,
      stack: error?.stack,
      componentStack: errorInfo?.componentStack || undefined,
      details: {
        errorName: error?.name,
        boundaryName: this.props.boundaryName || 'Root'
      },
      remediation:
        'Komponen mengalami crash saat render. Periksa componentStack dan data state yang digunakan pada tab aktif, lalu klik Muat Ulang Tampilan.'
    });
  }

  handleRecover = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[260px] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-rose-200 rounded-2xl p-6 text-center shadow-sm">
            <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-3 border border-rose-100">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Terjadi Gangguan Tampilan
            </h3>
            <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
              Sistem menangkap kesalahan pada komponen ini agar aplikasi tidak berhenti total. Detail teknis telah dicatat secara otomatis.
            </p>
            <div className="mt-4 flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={this.handleRecover}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Muat Ulang Bagian Ini</span>
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors"
              >
                Muat Ulang Halaman
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
