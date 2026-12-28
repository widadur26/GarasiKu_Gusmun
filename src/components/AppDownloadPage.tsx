import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Download,
  CheckCircle2,
  Smartphone,
  Share,
  PlusSquare,
  Copy,
  Check,
  ArrowLeft,
  ShieldCheck,
  LayoutDashboard,
  WifiOff,
  MoreVertical,
  ExternalLink,
  FileDown,
} from 'lucide-react';
import { usePWAInstall, useOnlineStatus } from '../hooks/usePWAInstall';
import { GarasiKuMark } from './Icons';

interface AppDownloadPageProps {
  onBackToSite: () => void;
}

export function AppDownloadPage({ onBackToSite }: AppDownloadPageProps) {
  const { isInstallable, isInstalled, isIOS, isInIframe, install } = usePWAInstall();
  const isOnline = useOnlineStatus();
  const [installing, setInstalling] = useState(false);
  const [copied, setCopied] = useState(false);
  const [shortcutSaved, setShortcutSaved] = useState(false);
  const [showManualHint, setShowManualHint] = useState(false);

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const shareUrl = origin ? `${origin}/unduh` : '/unduh';
  const dashboardUrl = origin ? `${origin}/masuk` : '/masuk';

  const handleInstallClick = async () => {
    if (isInstallable) {
      setInstalling(true);
      try {
        await install();
      } finally {
        setInstalling(false);
      }
      return;
    }
    setShowManualHint(true);
  };

  const handleCopyLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  // Real downloadable shortcut file launching directly into /masuk Dashboard Gusmun
  const handleDownloadShortcut = () => {
    const safeUrl = dashboardUrl.replace(/"/g, '&quot;');
    const html = `<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="refresh" content="0;url=${safeUrl}" />
  <title>Dashboard Gusmun</title>
</head>
<body style="font-family:system-ui,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;background:#06181D;color:#fff;text-align:center;padding:24px;">
  <div>
    <h1 style="margin:0 0 8px;">Membuka Dashboard Gusmun...</h1>
    <p style="margin:0 0 18px;opacity:.85;">Jika tidak terbuka otomatis, klik tombol di bawah untuk masuk ke dashboard.</p>
    <a href="${safeUrl}" style="display:inline-block;padding:12px 24px;background:#BC832A;color:#fff;text-decoration:none;border-radius:999px;font-weight:700;">Buka Dashboard Gusmun</a>
  </div>
</body>
</html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Dashboard-Gusmun.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setShortcutSaved(true);
    window.setTimeout(() => setShortcutSaved(false), 2800);
  };

  return (
    <div className="min-h-screen bg-[#F6F9F9] dark:bg-[#06181D] text-[#08242B] dark:text-slate-100 relative overflow-hidden flex flex-col justify-between">
      {/* Subtle sweeping Deep Teal & Antique Gold brand curves */}
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden select-none"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 1440 600"
          fill="none"
          preserveAspectRatio="none"
          className="w-full h-full opacity-[0.09] dark:opacity-[0.2]"
        >
          <path
            d="M 0 580 C 480 560, 880 420, 1440 60 L 1440 600 L 0 600 Z"
            fill="#0D5466"
          />
          <path
            d="M 0 594 C 580 580, 980 490, 1440 210 L 1440 600 L 0 600 Z"
            fill="#BC832A"
          />
        </svg>
      </div>

      {/* Top minimal bar */}
      <header className="relative z-10 max-w-4xl w-full mx-auto px-4 sm:px-6 pt-6 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackToSite}
          className="inline-flex items-center gap-2 text-[13.5px] font-semibold text-[#0D5466] dark:text-[#E2B25D] hover:opacity-80 transition-opacity cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Website</span>
        </button>

        {!isOnline && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#BC832A]/15 text-[#8F6018] dark:text-[#E2B25D] text-[12px] font-semibold">
            <WifiOff className="w-3.5 h-3.5" />
            <span>Mode Offline</span>
          </span>
        )}
      </header>

      {/* Main Centered Installer Card */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-6 py-10">
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-lg rounded-[32px] bg-white dark:bg-[#0B2A33] border border-slate-200/80 dark:border-[#1A4E5C] shadow-[0_24px_60px_rgba(13,84,102,0.14)] overflow-hidden"
        >
          {/* Brand Header Banner */}
          <div className="bg-gradient-to-br from-[#0D5466] via-[#0F6074] to-[#06181D] px-7 sm:px-9 pt-9 pb-8 text-white text-center relative overflow-hidden">
            <div className="mx-auto w-20 h-20 rounded-2xl bg-white shadow-lg flex items-center justify-center mb-4">
              <GarasiKuMark className="w-16 h-14" />
            </div>
            <h1 className="text-[24px] sm:text-[26px] font-extrabold tracking-tight leading-snug">
              Dashboard Gusmun
            </h1>
            <p className="mt-1.5 text-[13.5px] text-white/80 max-w-xs mx-auto leading-relaxed">
              Aplikasi khusus admin &amp; tim showroom — saat dibuka langsung masuk ke halaman login dashboard (<span className="font-mono-num text-[#E2B25D]">/masuk</span>).
            </p>
          </div>

          {/* Installer Content Body */}
          <div className="px-7 sm:px-9 py-8 space-y-5">
            {/* Compact highlights */}
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-2xl bg-[#F6F9F9] dark:bg-[#072027] p-3 border border-slate-200/70 dark:border-[#165060]/60">
                <LayoutDashboard className="w-4 h-4 mx-auto text-[#BC832A] mb-1.5" />
                <p className="text-[11.5px] font-bold text-[#0D5466] dark:text-white">
                  Langsung /masuk
                </p>
              </div>
              <div className="rounded-2xl bg-[#F6F9F9] dark:bg-[#072027] p-3 border border-slate-200/70 dark:border-[#165060]/60">
                <Smartphone className="w-4 h-4 mx-auto text-[#0D5466] dark:text-[#E2B25D] mb-1.5" />
                <p className="text-[11.5px] font-bold text-[#0D5466] dark:text-white">
                  Layar Penuh
                </p>
              </div>
              <div className="rounded-2xl bg-[#F6F9F9] dark:bg-[#072027] p-3 border border-slate-200/70 dark:border-[#165060]/60">
                <ShieldCheck className="w-4 h-4 mx-auto text-[#16A34A] mb-1.5" />
                <p className="text-[11.5px] font-bold text-[#0D5466] dark:text-white">
                  Khusus Tim
                </p>
              </div>
            </div>

            {/* Iframe Breakout Notice */}
            {isInIframe && !isInstalled && (
              <div className="rounded-2xl bg-[#BC832A]/12 border border-[#BC832A]/35 p-4 space-y-2.5">
                <p className="text-[13px] font-bold text-[#0D5466] dark:text-[#E2B25D]">
                  Buka di Tab Browser Asli untuk Memasang
                </p>
                <p className="text-[12.5px] text-[#485E64] dark:text-slate-300 leading-relaxed">
                  Browser memblokir instalasi aplikasi saat halaman dibuka di dalam preview. Klik tombol di bawah untuk membuka di tab Chrome / Safari baru:
                </p>
                <a
                  href={shareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-xl bg-[#0D5466] hover:bg-[#093E4B] text-white text-[13px] font-bold transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Buka Halaman Install di Tab Baru</span>
                </a>
              </div>
            )}

            {/* Dynamic Install State */}
            {isInstalled ? (
              <div className="rounded-2xl bg-[#16A34A]/10 border border-[#16A34A]/25 p-5 text-center space-y-2">
                <CheckCircle2 className="w-9 h-9 text-[#16A34A] mx-auto" />
                <p className="text-[15px] font-bold text-[#0D5466] dark:text-white">
                  Dashboard Gusmun Sudah Terpasang
                </p>
                <p className="text-[13px] text-[#485E64] dark:text-slate-300">
                  Buka ikon <strong>Dashboard Gusmun</strong> dari layar utama perangkat Anda untuk langsung masuk ke dashboard.
                </p>
              </div>
            ) : isIOS ? (
              <div className="rounded-2xl bg-[#F6F9F9] dark:bg-[#072027] border border-slate-200 dark:border-[#165060] p-5 space-y-3.5">
                <p className="text-[14px] font-extrabold text-[#0D5466] dark:text-white">
                  Cara Pasang Dashboard Gusmun di iPhone / iPad (Safari):
                </p>
                <ol className="space-y-2.5 text-[13.5px] text-[#3E545A] dark:text-slate-200">
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#0D5466] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      1
                    </span>
                    <span className="flex items-center flex-wrap gap-1">
                      Ketuk tombol <Share className="w-4 h-4 text-[#0D5466] dark:text-[#E2B25D] inline" /> <strong>Bagikan</strong> di bagian bawah Safari.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#0D5466] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      2
                    </span>
                    <span className="flex items-center flex-wrap gap-1">
                      Pilih <PlusSquare className="w-4 h-4 text-[#BC832A] inline" /> <strong>Tambahkan ke Layar Utama</strong>.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#0D5466] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      3
                    </span>
                    <span>
                      Pastikan namanya <strong>Dashboard Gusmun</strong> lalu ketuk <strong>Tambah</strong>.
                    </span>
                  </li>
                </ol>
              </div>
            ) : (
              <div className="space-y-3">
                {isInstallable ? (
                  <button
                    type="button"
                    onClick={handleInstallClick}
                    disabled={installing}
                    className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-2xl bg-[#BC832A] hover:bg-[#A36F1F] active:scale-[0.99] text-white text-[15px] font-extrabold shadow-lg shadow-[#BC832A]/25 transition-all cursor-pointer disabled:opacity-65"
                  >
                    <Download className="w-5 h-5 shrink-0" />
                    <span>
                      {installing
                        ? 'Menyiapkan Pemasangan...'
                        : 'Install Dashboard Gusmun'}
                    </span>
                  </button>
                ) : (
                  <div className="rounded-2xl bg-[#F6F9F9] dark:bg-[#072027] border border-slate-200/90 dark:border-[#165060] p-4 space-y-2 text-[12.5px] text-[#485E64] dark:text-slate-300 leading-relaxed">
                    <p className="font-bold text-[#0D5466] dark:text-white flex items-center gap-1.5">
                      <MoreVertical className="w-3.5 h-3.5 text-[#BC832A]" />
                      <span>Cara Pasang Dashboard Gusmun (Chrome / Edge):</span>
                    </p>
                    <ol className="list-decimal list-inside space-y-1">
                      <li>Buka halaman ini langsung di <strong>Chrome / Edge</strong> (bukan di dalam preview).</li>
                      <li>Ketuk menu <strong>⋮</strong> di kanan atas (atau ikon install di bilah alamat).</li>
                      <li>Pilih <strong>Install Dashboard Gusmun</strong> / <strong>Tambahkan ke layar utama</strong>.</li>
                    </ol>
                  </div>
                )}

                {showManualHint && !isInstallable && (
                  <p className="text-[12px] text-[#8F6018] dark:text-[#E2B25D] text-center">
                    Ikuti langkah di atas atau unduh file pintasan di bawah ini.
                  </p>
                )}

                {/* Real downloadable shortcut file opening /masuk directly */}
                <button
                  type="button"
                  onClick={handleDownloadShortcut}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-white dark:bg-[#072027] hover:bg-slate-50 dark:hover:bg-[#103843] border border-[#0D5466]/25 dark:border-[#1A4E5C] text-[#0D5466] dark:text-white text-[13.5px] font-bold transition-colors cursor-pointer"
                >
                  {shortcutSaved ? (
                    <>
                      <Check className="w-4 h-4 text-[#16A34A]" />
                      <span>Dashboard-Gusmun.html Berhasil Diunduh</span>
                    </>
                  ) : (
                    <>
                      <FileDown className="w-4 h-4 text-[#BC832A]" />
                      <span>Unduh Pintasan Dashboard-Gusmun.html</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Private Link Copy Action */}
            <div className="pt-4 border-t border-slate-200/80 dark:border-[#165060]/60 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Link Install Tersembunyi (Khusus Admin)
                </p>
                <p className="text-[12.5px] font-mono-num text-[#0D5466] dark:text-[#E2B25D] truncate">
                  {shareUrl}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0D5466] hover:bg-[#093E4B] text-white text-[12px] font-semibold shrink-0 transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Tersalin' : 'Salin'}</span>
              </button>
            </div>
          </div>
        </motion.div>
      </main>

      <footer className="relative z-10 pb-6 text-center text-[11.5px] text-[#485E64]/80 dark:text-slate-400 px-4">
        © {new Date().getFullYear()} Dashboard Gusmun · Cilacap
      </footer>
    </div>
  );
}
