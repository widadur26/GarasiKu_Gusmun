import React, { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Eye, EyeOff, KeyRound, Lock, User } from 'lucide-react';
import { DashUserAccount } from '../../data/dashboardMockData';
import { GarasiKuMark } from '../Icons';

interface DashboardLoginScreenProps {
  accounts: DashUserAccount[];
  onLoginSuccess: (account: DashUserAccount) => void;
  onBackToSite: () => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function DashboardLoginScreen({
  accounts,
  onLoginSuccess,
  onBackToSite,
}: DashboardLoginScreenProps) {
  const [phase, setPhase] = useState<'splash' | 'form'>('splash');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  // 3.0-second animated logo splash intro before showing username/password form
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPhase('form');
    }, 3000);
    return () => window.clearTimeout(timer);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const trimmedUser = username.trim().toLowerCase();
    if (!trimmedUser || !password) {
      setErrorMsg('Username dan password wajib diisi.');
      setShakeKey((k) => k + 1);
      return;
    }

    setSubmitting(true);
    window.setTimeout(() => {
      const matched = accounts.find(
        (acc) =>
          (acc.username.toLowerCase() === trimmedUser || acc.email.toLowerCase() === trimmedUser) &&
          acc.password === password,
      );

      if (!matched) {
        setSubmitting(false);
        setErrorMsg('Username atau password tidak sesuai.');
        setShakeKey((k) => k + 1);
        return;
      }

      if (matched.status !== 'aktif') {
        setSubmitting(false);
        setErrorMsg('Akun ini sedang dinonaktifkan oleh Super Admin.');
        setShakeKey((k) => k + 1);
        return;
      }

      setSubmitting(false);
      onLoginSuccess(matched);
    }, 450);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen overflow-hidden bg-[#071F26] text-white flex items-center justify-center p-4 sm:p-6">
        {/* Subtle Kinetic Automotive Brand Light Backdrop */}
        <motion.div
          aria-hidden="true"
          animate={{
            x: [0, 28, 0],
            y: [0, -18, 0],
            scale: [1, 1.06, 1],
          }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -top-32 -left-32 w-[480px] h-[480px] rounded-full bg-[#0D5466]/22 blur-[110px]"
        />
        <motion.div
          aria-hidden="true"
          animate={{
            x: [0, -24, 0],
            y: [0, 22, 0],
            scale: [1, 1.08, 1],
          }}
          transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -bottom-36 -right-32 w-[500px] h-[500px] rounded-full bg-[#BC832A]/18 blur-[120px]"
        />

        {/* Diagonal subtle speed grid lines */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #94a3b8 1px, transparent 1px), linear-gradient(to bottom, #94a3b8 1px, transparent 1px)',
            backgroundSize: '44px 44px',
          }}
        />

        <AnimatePresence mode="wait">
          {phase === 'splash' ? (
            <motion.div
              key="splash-intro"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 1.08, filter: 'blur(6px)' }}
              transition={{ duration: 0.48, ease: EASE_OUT_EXPO }}
              className="relative z-10 flex flex-col items-center text-center max-w-sm w-full"
            >
              {/* Animated Orbital Ring + GM Logo */}
              <div className="relative w-40 h-40 flex items-center justify-center">
                {/* Outer electric blue arc */}
                <motion.div
                  initial={{ rotate: -180, scale: 0.65, opacity: 0 }}
                  animate={{ rotate: 180, scale: 1, opacity: 1 }}
                  transition={{ duration: 2.8, ease: EASE_OUT_EXPO }}
                  className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#0D5466] border-r-[#0D5466]/50"
                />
                {/* Inner orange counter arc */}
                <motion.div
                  initial={{ rotate: 180, scale: 0.55, opacity: 0 }}
                  animate={{ rotate: -180, scale: 1, opacity: 1 }}
                  transition={{ duration: 2.6, delay: 0.12, ease: EASE_OUT_EXPO }}
                  className="absolute inset-3.5 rounded-full border-2 border-transparent border-b-[#BC832A] border-l-[#BC832A]/50"
                />
                {/* Soft glowing core */}
                <motion.div
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: [0.5, 1.08, 1], opacity: [0, 0.35, 0.18] }}
                  transition={{ duration: 1.4, ease: EASE_OUT_EXPO }}
                  className="absolute inset-6 rounded-full bg-gradient-to-br from-[#0D5466] to-[#BC832A] blur-xl"
                />
                {/* Main GM Vector Mark */}
                <motion.div
                  initial={{ scale: 0.4, opacity: 0, rotate: -12 }}
                  animate={{ scale: 1, opacity: 1, rotate: 0 }}
                  transition={{
                    type: 'spring',
                    stiffness: 210,
                    damping: 18,
                    delay: 0.25,
                  }}
                >
                  <GarasiKuMark className="w-24 h-20 drop-shadow-[0_12px_28px_rgba(11,79,255,0.45)]" inverted />
                </motion.div>
              </div>

              {/* Brand Wordmark Reveal */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.65, ease: EASE_OUT_EXPO }}
                className="mt-6 space-y-1.5"
              >
                <h1 className="text-[32px] font-extrabold tracking-tight text-white leading-none">
                  Gusmun
                </h1>
                <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#BC832A]">
                  Showroom Mobil &amp; Motor Second
                </p>
              </motion.div>

              {/* 3-Second Progress Track */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.85 }}
                className="mt-9 w-56 space-y-2"
              >
                <div className="h-1 w-full rounded-full bg-white/10 overflow-hidden">
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 2.85, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full origin-left bg-gradient-to-r from-[#0D5466] via-[#2A8FA7] to-[#BC832A]"
                  />
                </div>
                <p className="text-[11px] font-mono-num uppercase tracking-[0.16em] text-slate-400">
                  Memuat Panel Pengelola...
                </p>
              </motion.div>
            </motion.div>
          ) : (
            <motion.div
              key="login-card"
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
              className="relative z-10 w-full max-w-[430px]"
            >
              <motion.div
                key={shakeKey}
                animate={shakeKey > 0 ? { x: [-8, 8, -6, 6, -3, 0] } : undefined}
                transition={{ duration: 0.38 }}
                className="rounded-3xl bg-[#092D36]/92 backdrop-blur-xl border border-[#BC832A]/18 p-7 sm:p-8 shadow-2xl shadow-black/50"
              >
                {/* Header */}
                <div className="flex flex-col items-center text-center mb-7">
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 280, damping: 20, delay: 0.08 }}
                  >
                    <GarasiKuMark className="w-16 h-14" inverted />
                  </motion.div>
                  <h2 className="mt-3 text-[22px] font-extrabold tracking-tight text-white">
                    Masuk ke Dashboard
                  </h2>
                  <p className="mt-1 text-[13px] text-slate-400">
                    Masukkan username dan password akun pengelola Gusmun.
                  </p>
                </div>

                {/* Username & Password Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="login-username"
                      className="block text-[11.5px] font-semibold uppercase tracking-[0.08em] text-slate-300 mb-1.5"
                    >
                      Username
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="login-username"
                        type="text"
                        autoFocus
                        autoComplete="username"
                        value={username}
                        onChange={(e) => {
                          setUsername(e.target.value);
                          if (errorMsg) setErrorMsg(null);
                        }}
                        placeholder="superadmin / admin / karyawan"
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#061A20] border border-white/12 text-[14px] text-white placeholder:text-slate-400 focus:outline-none focus:border-[#BC832A] transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="login-password"
                      className="block text-[11.5px] font-semibold uppercase tracking-[0.08em] text-slate-300 mb-1.5"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="login-password"
                        type={showPass ? 'text' : 'password'}
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          if (errorMsg) setErrorMsg(null);
                        }}
                        placeholder="Masukkan password"
                        className="w-full pl-10 pr-11 py-3 rounded-xl bg-[#061A20] border border-white/12 text-[14px] text-white placeholder:text-slate-400 focus:outline-none focus:border-[#BC832A] transition-colors"
                      />
                      <button
                        type="button"
                        aria-label={showPass ? 'Sembunyikan password' : 'Tampilkan password'}
                        onClick={() => setShowPass((v) => !v)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors cursor-pointer"
                      >
                        {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <AnimatePresence>
                    {errorMsg && (
                      <motion.p
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="text-[12.5px] font-semibold text-[#BC832A] bg-[#BC832A]/12 border border-[#BC832A]/25 rounded-xl px-3.5 py-2"
                      >
                        {errorMsg}
                      </motion.p>
                    )}
                  </AnimatePresence>

                  <motion.button
                    type="submit"
                    disabled={submitting}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.985 }}
                    className="w-full mt-2 inline-flex items-center justify-center gap-2 py-3.5 rounded-xl bg-[#BC832A] hover:bg-[#A36F1F] text-white text-[14px] font-extrabold shadow-lg shadow-[#BC832A]/20 transition-all cursor-pointer disabled:opacity-65"
                  >
                    <span>{submitting ? 'Memverifikasi...' : 'Masuk Dashboard'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </motion.button>
                </form>

                {/* Quick Role Fill Helper */}
                <div className="mt-6 pt-5 border-t border-white/10 space-y-2.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                    <KeyRound className="w-3.5 h-3.5 text-[#BC832A]" />
                    <span>Pilih Akun Cepat</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { label: 'Super Admin', user: 'superadmin' },
                      { label: 'Admin', user: 'admin' },
                      { label: 'Karyawan', user: 'karyawan' },
                    ].map((opt) => {
                      const matchedAcc = accounts.find((a) => a.username === opt.user);
                      if (!matchedAcc) return null;
                      return (
                        <button
                          key={opt.user}
                          type="button"
                          onClick={() => {
                            setUsername(matchedAcc.username);
                            setPassword(matchedAcc.password);
                            setErrorMsg(null);
                          }}
                          className="py-2 px-2 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-[11.5px] font-semibold text-slate-200 transition-colors cursor-pointer"
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[11px] font-mono-num text-slate-400 text-center">
                    Password awal: password123
                  </p>
                </div>

                {/* Back to public site */}
                <div className="mt-5 text-center">
                  <button
                    type="button"
                    onClick={onBackToSite}
                    className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-slate-400 hover:text-white transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Kembali ke Website</span>
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
