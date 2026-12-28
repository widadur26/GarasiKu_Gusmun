import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  Mail,
  Lock,
  User as UserIcon,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { Lang } from '../data/translations';
import {
  mapAuthErrorMessage,
  registerWithEmail,
  reloadCurrentUser,
  resendVerificationEmail,
  resetPasswordByEmail,
  signInWithEmail,
  signInWithGoogle,
} from '../firebase';
import { GarasiKuMark } from './Icons';

interface AuthModalProps {
  lang: Lang;
  open: boolean;
  user: User | null;
  onClose: () => void;
  onAuthSuccess: (user: User) => void;
}

type AuthMode = 'login' | 'register' | 'forgot' | 'verify';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

function GoogleGIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.29v3.09A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.29A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.57.38-2.29V6.62H1.29A12 12 0 0 0 0 12c0 1.94.46 3.77 1.29 5.38l3.99-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.76c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.62l3.99 3.09C6.23 6.87 8.88 4.76 12 4.76Z"
      />
    </svg>
  );
}

function getPasswordStrength(password: string): {
  score: 0 | 1 | 2 | 3;
  labelId: string;
  labelEn: string;
  barClass: string;
} {
  if (!password) {
    return { score: 0, labelId: '', labelEn: '', barClass: 'bg-slate-200' };
  }
  let points = 0;
  if (password.length >= 6) points += 1;
  if (password.length >= 10 || (/[A-Z]/.test(password) && /[0-9]/.test(password))) points += 1;
  if (/[^a-zA-Z0-9]/.test(password) && password.length >= 8) points += 1;

  if (points <= 1) {
    return { score: 1, labelId: 'Lemah', labelEn: 'Weak', barClass: 'bg-red-500' };
  }
  if (points === 2) {
    return { score: 2, labelId: 'Cukup Kuat', labelEn: 'Good', barClass: 'bg-amber-500' };
  }
  return { score: 3, labelId: 'Sangat Kuat', labelEn: 'Strong', barClass: 'bg-emerald-500' };
}

export function AuthModal({
  lang,
  open,
  user,
  onClose,
  onAuthSuccess,
}: AuthModalProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [pendingUser, setPendingUser] = useState<User | null>(null);

  useEffect(() => {
    if (open) {
      setError('');
      setInfo('');
      if (user && !user.emailVerified) {
        setPendingUser(user);
        setMode('verify');
      } else {
        setMode('login');
      }
    }
  }, [open, user]);

  const strength = getPasswordStrength(password);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError('');
    setInfo('');
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setInfo('');
    setGoogleBusy(true);
    try {
      const signedUser = await signInWithGoogle();
      onAuthSuccess(signedUser);
      onClose();
    } catch (err) {
      const msg = mapAuthErrorMessage(err, lang);
      if (msg) setError(msg);
    } finally {
      setGoogleBusy(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim().includes('@')) {
      setError(lang === 'ID' ? 'Masukkan alamat email yang valid.' : 'Enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError(
        lang === 'ID' ? 'Password minimal 6 karakter.' : 'Password must be at least 6 characters.',
      );
      return;
    }

    setError('');
    setInfo('');
    setBusy(true);
    try {
      const signedUser = await signInWithEmail(email, password);
      if (!signedUser.emailVerified) {
        setPendingUser(signedUser);
        setMode('verify');
        setInfo(
          lang === 'ID'
            ? 'Akun Anda belum diverifikasi. Cek inbox/spam email Anda lalu klik tautan verifikasi.'
            : 'Your email is not verified yet. Please check your inbox and click the verification link.',
        );
      } else {
        onAuthSuccess(signedUser);
        onClose();
      }
    } catch (err) {
      setError(mapAuthErrorMessage(err, lang));
    } finally {
      setBusy(false);
    }
  };

  const handleEmailRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (displayName.trim().length < 2) {
      setError(
        lang === 'ID' ? 'Nama lengkap minimal 2 karakter.' : 'Full name must be at least 2 characters.',
      );
      return;
    }
    if (!email.trim().includes('@')) {
      setError(lang === 'ID' ? 'Masukkan alamat email yang valid.' : 'Enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError(
        lang === 'ID'
          ? 'Password minimal 6 karakter agar akun aman.'
          : 'Password must be at least 6 characters.',
      );
      return;
    }
    if (password !== confirmPassword) {
      setError(
        lang === 'ID'
          ? 'Konfirmasi password tidak cocok.'
          : 'Password confirmation does not match.',
      );
      return;
    }

    setError('');
    setInfo('');
    setBusy(true);
    try {
      const { user: createdUser, verificationSent } = await registerWithEmail(
        displayName,
        email,
        password,
      );
      setPendingUser(createdUser);
      setMode('verify');
      setInfo(
        verificationSent
          ? lang === 'ID'
            ? `Pendaftaran berhasil! Tautan verifikasi telah dikirim ke ${createdUser.email}.`
            : `Registration successful! A verification link was sent to ${createdUser.email}.`
          : lang === 'ID'
          ? 'Akun berhasil dibuat. Klik tombol kirim ulang verifikasi di bawah untuk memverifikasi email Anda.'
          : 'Account created. Click resend verification below to verify your email.',
      );
    } catch (err) {
      setError(mapAuthErrorMessage(err, lang));
    } finally {
      setBusy(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim().includes('@')) {
      setError(lang === 'ID' ? 'Masukkan email akun Anda.' : 'Enter your account email.');
      return;
    }
    setError('');
    setInfo('');
    setBusy(true);
    try {
      await resetPasswordByEmail(email);
      setInfo(
        lang === 'ID'
          ? `Link reset password sudah dikirim ke ${email.trim()}. Periksa inbox atau folder spam Anda.`
          : `Password reset link sent to ${email.trim()}. Please check your inbox or spam folder.`,
      );
    } catch (err) {
      setError(mapAuthErrorMessage(err, lang));
    } finally {
      setBusy(false);
    }
  };

  const handleCheckVerified = async () => {
    setError('');
    setInfo('');
    setBusy(true);
    try {
      const refreshed = await reloadCurrentUser();
      if (refreshed?.emailVerified) {
        onAuthSuccess(refreshed);
        onClose();
      } else {
        setError(
          lang === 'ID'
            ? 'Email masih terdeteksi belum diverifikasi. Pastikan Anda sudah klik tautan di email lalu coba lagi.'
            : 'Email is still unverified. Please click the verification link in your inbox and retry.',
        );
      }
    } catch (err) {
      setError(mapAuthErrorMessage(err, lang));
    } finally {
      setBusy(false);
    }
  };

  const handleResendVerification = async () => {
    const target = pendingUser || user;
    if (!target) return;
    setError('');
    setInfo('');
    setBusy(true);
    try {
      await resendVerificationEmail(target);
      setInfo(
        lang === 'ID'
          ? `Email verifikasi baru dikirim ulang ke ${target.email}.`
          : `A new verification email was sent to ${target.email}.`,
      );
    } catch (err) {
      setError(mapAuthErrorMessage(err, lang));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label={lang === 'ID' ? 'Masuk atau Daftar Akun' : 'Sign In or Create Account'}
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.26, ease: EASE_OUT_EXPO }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[92vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-2xl"
          >
            {/* Modal Header */}
            <div className="px-6 pt-6 pb-4 flex items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <GarasiKuMark className="w-10 h-8 shrink-0" />
                <div>
                  <h2 className="text-[18px] font-extrabold tracking-tight text-[#1A2B4C] dark:text-white leading-tight">
                    {mode === 'register'
                      ? lang === 'ID'
                        ? 'Daftar Akun Gusmun'
                        : 'Create Gusmun Account'
                      : mode === 'forgot'
                      ? lang === 'ID'
                        ? 'Reset Password'
                        : 'Reset Password'
                      : mode === 'verify'
                      ? lang === 'ID'
                        ? 'Verifikasi Email Anda'
                        : 'Verify Your Email'
                      : lang === 'ID'
                      ? 'Masuk ke Gusmun'
                      : 'Sign In to Gusmun'}
                  </h2>
                  <p className="text-[12px] text-[#64748B] dark:text-slate-400 mt-0.5">
                    {lang === 'ID'
                      ? 'Pesan unit, kirim testimoni, atau akses Dashboard Admin'
                      : 'Reserve vehicles, write reviews, or access Admin Dashboard'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup"
                className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-[#1A2B4C] dark:hover:text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Sliding Login / Register Segmented Control */}
              {(mode === 'login' || mode === 'register') && (
                <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/90">
                  {(
                    [
                      { key: 'login', label: lang === 'ID' ? 'Masuk' : 'Sign In' },
                      { key: 'register', label: lang === 'ID' ? 'Daftar Akun' : 'Sign Up' },
                    ] as const
                  ).map((tab) => {
                    const active = mode === tab.key;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => switchMode(tab.key)}
                        className={`relative py-2 rounded-lg text-[13px] font-bold transition-colors cursor-pointer ${
                          active
                            ? 'text-[#1A2B4C] dark:text-white'
                            : 'text-[#64748B] dark:text-slate-400 hover:text-[#1A2B4C] dark:hover:text-slate-200'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="auth-modal-tab"
                            transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                            className="absolute inset-0 rounded-lg bg-white dark:bg-[#131F36] shadow-xs"
                          />
                        )}
                        <span className="relative z-10">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Inline Error / Info Alerts */}
              {error && (
                <div className="flex items-start gap-2.5 px-3.5 py-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900/70 text-[12.5px] text-red-700 dark:text-red-300 leading-relaxed">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {info && (
                <div className="flex items-start gap-2.5 px-3.5 py-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900/70 text-[12.5px] text-emerald-700 dark:text-emerald-300 leading-relaxed">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{info}</span>
                </div>
              )}

              {/* Mode Views */}
              <AnimatePresence mode="wait">
                {mode === 'login' && (
                  <motion.form
                    key="login-form"
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 8 }}
                    transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                    onSubmit={handleEmailLogin}
                    className="space-y-4"
                    noValidate
                  >
                    <div>
                      <label
                        htmlFor="auth-login-email"
                        className="block text-[12px] font-semibold text-[#1A2B4C] dark:text-slate-200 mb-1.5"
                      >
                        Email
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="auth-login-email"
                          type="email"
                          autoComplete="email"
                          placeholder="nama@email.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                          className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#131F36] border border-slate-200 dark:border-slate-700 text-[13.5px] text-[#1A2B4C] dark:text-white focus:outline-none focus:border-[#0B4FFF]"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label
                          htmlFor="auth-login-password"
                          className="text-[12px] font-semibold text-[#1A2B4C] dark:text-slate-200"
                        >
                          Password
                        </label>
                        <button
                          type="button"
                          onClick={() => switchMode('forgot')}
                          className="text-[11.5px] font-semibold text-[#0B4FFF] dark:text-[#6091FF] hover:underline cursor-pointer"
                        >
                          {lang === 'ID' ? 'Lupa password?' : 'Forgot password?'}
                        </button>
                      </div>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="auth-login-password"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="current-password"
                          placeholder="Masukkan password Anda"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                          className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#131F36] border border-slate-200 dark:border-slate-700 text-[13.5px] text-[#1A2B4C] dark:text-white focus:outline-none focus:border-[#0B4FFF]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <motion.button
                      type="submit"
                      whileTap={{ scale: 0.98 }}
                      disabled={busy || googleBusy}
                      className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-xl bg-[#0B4FFF] hover:bg-[#083ED4] text-white text-[13.5px] font-bold transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {busy && <Loader2 className="w-4 h-4 animate-spin" />}
                      <span>{lang === 'ID' ? 'Masuk dengan Email' : 'Sign In with Email'}</span>
                    </motion.button>
                  </motion.form>
                )}

                {mode === 'register' && (
                  <motion.form
                    key="register-form"
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                    onSubmit={handleEmailRegister}
                    className="space-y-3.5"
                    noValidate
                  >
                    <div>
                      <label
                        htmlFor="auth-reg-name"
                        className="block text-[12px] font-semibold text-[#1A2B4C] dark:text-slate-200 mb-1"
                      >
                        {lang === 'ID' ? 'Nama Lengkap' : 'Full Name'}
                      </label>
                      <div className="relative">
                        <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="auth-reg-name"
                          type="text"
                          autoComplete="name"
                          maxLength={80}
                          placeholder="Contoh: Budi Santoso"
                          value={displayName}
                          onChange={(e) => setDisplayName(e.target.value)}
                          required
                          className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#131F36] border border-slate-200 dark:border-slate-700 text-[13.5px] text-[#1A2B4C] dark:text-white focus:outline-none focus:border-[#0B4FFF]"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="auth-reg-email"
                        className="block text-[12px] font-semibold text-[#1A2B4C] dark:text-slate-200 mb-1"
                      >
                        Email
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="auth-reg-email"
                          type="email"
                          autoComplete="email"
                          placeholder="nama@email.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                          className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#131F36] border border-slate-200 dark:border-slate-700 text-[13.5px] text-[#1A2B4C] dark:text-white focus:outline-none focus:border-[#0B4FFF]"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="auth-reg-password"
                        className="block text-[12px] font-semibold text-[#1A2B4C] dark:text-slate-200 mb-1"
                      >
                        Password
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="auth-reg-password"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="new-password"
                          placeholder="Minimal 6 karakter"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                          className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#131F36] border border-slate-200 dark:border-slate-700 text-[13.5px] text-[#1A2B4C] dark:text-white focus:outline-none focus:border-[#0B4FFF]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>

                      {/* Password Strength Meter */}
                      {password.length > 0 && (
                        <div className="mt-1.5 flex items-center gap-2">
                          <div className="flex-1 grid grid-cols-3 gap-1">
                            {[1, 2, 3].map((step) => (
                              <span
                                key={step}
                                className={`h-1 rounded-full transition-colors ${
                                  strength.score >= step
                                    ? strength.barClass
                                    : 'bg-slate-200 dark:bg-slate-700'
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">
                            {lang === 'ID' ? strength.labelId : strength.labelEn}
                          </span>
                        </div>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="auth-reg-confirm"
                        className="block text-[12px] font-semibold text-[#1A2B4C] dark:text-slate-200 mb-1"
                      >
                        {lang === 'ID' ? 'Ulangi Password' : 'Confirm Password'}
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="auth-reg-confirm"
                          type={showConfirm ? 'text' : 'password'}
                          autoComplete="new-password"
                          placeholder="Masukkan ulang password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          required
                          className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#131F36] border border-slate-200 dark:border-slate-700 text-[13.5px] text-[#1A2B4C] dark:text-white focus:outline-none focus:border-[#0B4FFF]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirm((prev) => !prev)}
                          aria-label={showConfirm ? 'Sembunyikan password' : 'Lihat password'}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                        >
                          {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <motion.button
                      type="submit"
                      whileTap={{ scale: 0.98 }}
                      disabled={busy || googleBusy}
                      className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-xl bg-[#FF5500] hover:bg-[#E04B00] text-white text-[13.5px] font-bold transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {busy && <Loader2 className="w-4 h-4 animate-spin" />}
                      <span>{lang === 'ID' ? 'Daftar Akun Sekarang' : 'Create Account'}</span>
                    </motion.button>
                  </motion.form>
                )}

                {mode === 'forgot' && (
                  <motion.form
                    key="forgot-form"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    onSubmit={handleForgotPassword}
                    className="space-y-4"
                    noValidate
                  >
                    <p className="text-[13px] text-[#475569] dark:text-slate-300 leading-relaxed">
                      {lang === 'ID'
                        ? 'Masukkan alamat email yang terdaftar. Kami akan mengirimkan tautan untuk membuat password baru.'
                        : 'Enter your registered email address and we will send you a password reset link.'}
                    </p>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="email"
                        placeholder="nama@email.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#131F36] border border-slate-200 dark:border-slate-700 text-[13.5px] text-[#1A2B4C] dark:text-white focus:outline-none focus:border-[#0B4FFF]"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={busy}
                      className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-xl bg-[#0B4FFF] hover:bg-[#083ED4] text-white text-[13.5px] font-bold transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {busy && <Loader2 className="w-4 h-4 animate-spin" />}
                      <span>{lang === 'ID' ? 'Kirim Link Reset Password' : 'Send Reset Link'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => switchMode('login')}
                      className="w-full inline-flex items-center justify-center gap-1.5 text-[12.5px] font-semibold text-[#64748B] hover:text-[#1A2B4C] dark:hover:text-white cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>{lang === 'ID' ? 'Kembali ke halaman Masuk' : 'Back to Sign In'}</span>
                    </button>
                  </motion.form>
                )}

                {mode === 'verify' && (
                  <motion.div
                    key="verify-view"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-4 text-center py-2"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-[#0B4FFF]/10 text-[#0B4FFF] dark:text-[#6091FF] flex items-center justify-center mx-auto">
                      <ShieldCheck className="w-6 h-6" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-[14.5px] font-bold text-[#1A2B4C] dark:text-white">
                        {pendingUser?.email || user?.email}
                      </p>
                      <p className="text-[12.5px] text-[#64748B] dark:text-slate-400 leading-relaxed">
                        {lang === 'ID'
                          ? 'Buka kotak masuk email Anda dan klik tautan verifikasi untuk mengaktifkan fitur pemesanan, testimoni, atau akses Dashboard Admin.'
                          : 'Open your inbox and click the verification link to unlock bookings, reviews, or Admin Dashboard access.'}
                      </p>
                    </div>
                    <div className="space-y-2 pt-1">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleCheckVerified()}
                        className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#0B4FFF] hover:bg-[#083ED4] text-white text-[13px] font-bold cursor-pointer disabled:opacity-60"
                      >
                        {busy ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <RefreshCw className="w-4 h-4" />
                        )}
                        <span>
                          {lang === 'ID'
                            ? 'Saya Sudah Verifikasi (Cek Status)'
                            : 'I Have Verified (Refresh Status)'}
                        </span>
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleResendVerification()}
                        className="w-full py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-[12.5px] font-semibold text-[#1A2B4C] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-60"
                      >
                        {lang === 'ID'
                          ? 'Kirim Ulang Email Verifikasi'
                          : 'Resend Verification Email'}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Google OAuth Divider & Quick Login */}
              {(mode === 'login' || mode === 'register') && (
                <>
                  <div className="relative flex items-center">
                    <div className="flex-1 border-t border-slate-200 dark:border-slate-800" />
                    <span className="px-3 text-[11.5px] font-medium text-[#64748B] dark:text-slate-400">
                      {lang === 'ID' ? 'atau lanjut cepat dengan' : 'or continue quickly with'}
                    </span>
                    <div className="flex-1 border-t border-slate-200 dark:border-slate-800" />
                  </div>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    disabled={busy || googleBusy}
                    onClick={() => void handleGoogleSignIn()}
                    className="w-full inline-flex items-center justify-center gap-2.5 py-2.5 px-5 rounded-xl bg-white dark:bg-[#131F36] hover:bg-slate-50 dark:hover:bg-[#1B2A48] border border-slate-200 dark:border-slate-700 text-[#1A2B4C] dark:text-white text-[13.5px] font-bold transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {googleBusy ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <GoogleGIcon className="w-4 h-4" />
                    )}
                    <span>
                      {lang === 'ID' ? 'Masuk dengan Google' : 'Continue with Google'}
                    </span>
                  </motion.button>

                  {/* Helpful Admin Access Clarification (No hardcoded password) */}
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11.5px] text-[#64748B] dark:text-slate-400 leading-relaxed">
                    <span className="font-semibold text-[#1A2B4C] dark:text-slate-200">
                      Akses Admin Showroom:
                    </span>{' '}
                    Gunakan email resmi admin (
                    <span className="font-mono-num text-[#0B4FFF] dark:text-[#6091FF]">
                      ngajibandungan@gmail.com
                    </span>{' '}
                    /{' '}
                    <span className="font-mono-num text-[#0B4FFF] dark:text-[#6091FF]">
                      gusmun25@gmail.com
                    </span>
                    ) via Google atau Email terverifikasi untuk membuka Dashboard Admin.
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
