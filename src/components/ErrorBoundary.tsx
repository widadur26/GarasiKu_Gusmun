import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    let display = 'Terjadi gangguan sementara pada sistem. Silakan muat ulang halaman.';
    if (error.message.includes('Quota exceeded')) {
      display =
        'Batas kuota harian database tercapai. Kuota akan otomatis direset besok.';
    } else if (error.message.includes('Missing or insufficient permissions')) {
      display =
        'Akses ditolak. Pastikan Anda sudah masuk menggunakan akun Google yang terverifikasi.';
    }
    return { hasError: true, message: display };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#0B1220] p-6">
          <div className="max-w-md w-full rounded-2xl bg-white dark:bg-[#131F36] border border-slate-200 dark:border-slate-800 p-7 text-center shadow-lg space-y-4">
            <AlertTriangle className="w-11 h-11 text-[#FF5500] mx-auto" />
            <h1 className="text-[19px] font-extrabold text-[#1A2B4C] dark:text-white">
              Ups, Ada Kendala Teknis
            </h1>
            <p className="text-[14px] text-[#475569] dark:text-slate-300 leading-relaxed">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0B4FFF] hover:bg-[#083ED4] text-white text-[13px] font-semibold transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Muat Ulang Halaman</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
