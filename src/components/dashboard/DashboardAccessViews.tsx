import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Eye,
  EyeOff,
  History,
  KeyRound,
  Lock,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  DashActivityLog,
  DashRoleKey,
  DashUserAccount,
  DashboardMenuKey,
  INITIAL_ROLE_PERMISSIONS,
  ROLE_META,
  ROLE_MODULES,
  RolePermissionsMatrix,
} from '../../data/dashboardMockData';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

const inputClass =
  'w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#072027] border border-slate-200 dark:border-slate-700/80 text-[13.5px] text-[#0A242B] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0D5466] transition-colors';

const labelClass =
  'block text-[11.5px] font-semibold uppercase tracking-[0.06em] text-slate-500 dark:text-slate-400 mb-1.5';

function formatRelativeTime(ms: number): string {
  const diffSec = Math.floor((Date.now() - ms) / 1000);
  if (diffSec < 60) return 'Baru saja';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} mnt lalu`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} jam lalu`;
  const diffDay = Math.floor(diffHour / 24);
  return `${diffDay} hari lalu`;
}

/* ============================================================
 * 1. ROLE & HAK AKSES (MATRIKS PER MODUL)
 * Persis seperti layout 3 kartu + matriks checkbox.
 * HANYA Super Admin yang dapat mengklik / mengubah centang.
 * ============================================================ */
interface RolePermissionsViewProps {
  currentUserRole: DashRoleKey;
  permissions: RolePermissionsMatrix;
  onTogglePermission: (roleKey: DashRoleKey, moduleKey: DashboardMenuKey) => void;
  onResetPermissions: () => void;
  onToast: (kind: 'success' | 'info', text: string) => void;
}

export function RolePermissionsView({
  currentUserRole,
  permissions,
  onTogglePermission,
  onResetPermissions,
  onToast,
}: RolePermissionsViewProps) {
  const canEdit = currentUserRole === 'super_admin';
  const totalModules = ROLE_MODULES.length;

  const activeCountForRole = (roleKey: DashRoleKey) =>
    ROLE_MODULES.filter((m) => permissions[roleKey]?.[m.key]).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#0D5466] dark:text-[#BC832A]">
            Akses &amp; Sistem
          </p>
          <h2 className="mt-1 text-[22px] sm:text-[26px] font-bold tracking-[-0.02em] text-[#0A242B] dark:text-white">
            Role &amp; Hak Akses
          </h2>
          <p className="mt-1 text-[13.5px] text-slate-500 dark:text-slate-400">
            {canEdit
              ? 'Klik kotak centang pada kolom Admin atau Karyawan untuk mengatur izin tiap modul.'
              : 'Mode lihat saja. Hanya Super Admin yang dapat mengubah hak akses per modul.'}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {!canEdit && (
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-amber-200 dark:border-amber-900/70 bg-amber-50 dark:bg-amber-950/35 text-[12.5px] font-semibold text-amber-700 dark:text-amber-300">
              <Lock className="w-3.5 h-3.5" />
              <span>Khusus Super Admin</span>
            </div>
          )}
          {canEdit && (
            <button
              type="button"
              onClick={() => {
                onResetPermissions();
                onToast('info', 'Matriks hak akses dikembalikan ke pengaturan awal.');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-[13px] font-semibold text-slate-600 dark:text-slate-300 hover:border-[#0D5466] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Default</span>
            </button>
          )}
        </div>
      </div>

      {/* 3 Role Summary Cards (Super Admin, Admin, Karyawan) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-0 rounded-2xl bg-white dark:bg-[#0B2A33] border border-slate-200/90 dark:border-slate-800 overflow-hidden divide-y md:divide-y-0 md:divide-x divide-slate-200/80 dark:divide-slate-800">
        {ROLE_META.map((role, idx) => {
          const activeCount = activeCountForRole(role.key);
          const isMe = currentUserRole === role.key;
          return (
            <motion.div
              key={role.key}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: idx * 0.06, ease: EASE_OUT_EXPO }}
              whileHover={{ backgroundColor: 'rgba(11, 79, 255, 0.025)' }}
              className="p-5 sm:p-6 flex flex-col justify-between gap-4 transition-colors"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <h3 className="text-[16px] font-bold text-[#0A242B] dark:text-white truncate">
                      {role.label}
                    </h3>
                    {isMe && (
                      <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-md bg-[#0D5466]/10 text-[#0D5466] dark:text-[#BC832A] shrink-0">
                        Aktif
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] font-mono-num font-semibold text-slate-400 shrink-0 tracking-wide">
                    {role.code}
                  </span>
                </div>
                <p className="text-[12.5px] leading-relaxed text-slate-500 dark:text-slate-400">
                  {role.description}
                </p>
              </div>

              <div className="flex items-center justify-between pt-1">
                <motion.span
                  key={activeCount}
                  initial={{ opacity: 0.4, y: -3 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22 }}
                  className="text-[13px] font-mono-num font-bold text-[#0D5466] dark:text-[#BC832A]"
                >
                  {activeCount} / {totalModules} modul aktif
                </motion.span>
                <div className="w-20 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <motion.div
                    initial={false}
                    animate={{ width: `${(activeCount / totalModules) * 100}%` }}
                    transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                    className="h-full rounded-full bg-[#0D5466]"
                  />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Matriks Hak Akses per Modul */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.12, ease: EASE_OUT_EXPO }}
        className="rounded-2xl bg-white dark:bg-[#0B2A33] border border-slate-200/90 dark:border-slate-800 overflow-hidden"
      >
        <div className="px-5 sm:px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-[15.5px] font-bold text-[#0A242B] dark:text-white">
              Matriks Hak Akses per Modul
            </h3>
            <p className="text-[12.5px] text-slate-500 dark:text-slate-400 mt-0.5">
              Tersedia tiga role tetap. Hanya Super Admin yang berwenang mengatur atau mengubah izin per modul.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-slate-500 dark:text-slate-400">
            <ShieldCheck className="w-4 h-4 text-[#0D5466]" />
            <span>{totalModules} Modul Terdaftar</span>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[640px]">
            <thead className="border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-[#0B1324] text-[11px] uppercase tracking-[0.06em] text-slate-500 dark:text-slate-400">
              <tr>
                <th className="py-3.5 px-6 font-semibold">Modul Dashboard</th>
                {ROLE_META.map((role) => (
                  <th key={role.key} className="py-3.5 px-4 font-semibold text-center w-44">
                    {role.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {ROLE_MODULES.map((mod, rowIdx) => (
                <motion.tr
                  key={mod.key}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    duration: 0.25,
                    delay: Math.min(rowIdx * 0.02, 0.24),
                    ease: EASE_OUT_EXPO,
                  }}
                  className="hover:bg-slate-50/70 dark:hover:bg-slate-800/25 transition-colors"
                >
                  <td className="py-3.5 px-6">
                    <p className="text-[13.5px] font-semibold text-[#0A242B] dark:text-white">
                      {mod.label}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">{mod.group}</p>
                  </td>
                  {ROLE_META.map((role) => {
                    const checked = Boolean(permissions[role.key]?.[mod.key]);
                    const isLockedSuperAdmin = role.key === 'super_admin';
                    const isDisabled = !canEdit || isLockedSuperAdmin;

                    return (
                      <td key={role.key} className="py-3.5 px-4 text-center">
                        <div className="flex justify-center">
                          <motion.button
                            type="button"
                            disabled={isDisabled}
                            aria-label={`${role.label} - ${mod.label}: ${checked ? 'Aktif' : 'Nonaktif'}`}
                            title={
                              isLockedSuperAdmin
                                ? 'Akses Super Admin selalu aktif'
                                : !canEdit
                                  ? 'Hanya Super Admin yang dapat mengubah'
                                  : `Ubah izin ${mod.label} untuk ${role.label}`
                            }
                            whileTap={isDisabled ? undefined : { scale: 0.85 }}
                            whileHover={isDisabled ? undefined : { scale: 1.08 }}
                            onClick={() => {
                              if (isDisabled) return;
                              onTogglePermission(role.key, mod.key);
                            }}
                            className={`relative w-7 h-7 rounded-lg flex items-center justify-center border transition-colors ${
                              checked
                                ? 'bg-[#0D5466] border-[#0D5466] text-white shadow-sm shadow-[#0D5466]/20'
                                : 'bg-white dark:bg-[#072027] border-slate-300 dark:border-slate-700 text-transparent'
                            } ${
                              isDisabled
                                ? isLockedSuperAdmin
                                  ? 'opacity-90 cursor-not-allowed'
                                  : 'opacity-65 cursor-not-allowed'
                                : 'cursor-pointer hover:border-[#0D5466]'
                            }`}
                          >
                            <AnimatePresence mode="wait" initial={false}>
                              {checked && (
                                <motion.span
                                  key="check"
                                  initial={{ scale: 0.4, opacity: 0 }}
                                  animate={{ scale: 1, opacity: 1 }}
                                  exit={{ scale: 0.4, opacity: 0 }}
                                  transition={{ type: 'spring', stiffness: 500, damping: 26 }}
                                >
                                  <Check className="w-4 h-4 stroke-[2.75]" />
                                </motion.span>
                              )}
                            </AnimatePresence>
                          </motion.button>
                        </div>
                      </td>
                    );
                  })}
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Subtle safeguard notice */}
      <p className="text-[12px] text-slate-500 dark:text-slate-400">
        Total default izin:{' '}
        <span className="font-mono-num font-semibold text-slate-700 dark:text-slate-200">
          Super Admin {ROLE_MODULES.length}/{ROLE_MODULES.length}
        </span>{' '}
        ·{' '}
        <span className="font-mono-num">
          Admin{' '}
          {ROLE_MODULES.filter((m) => INITIAL_ROLE_PERMISSIONS.admin[m.key]).length}/
          {ROLE_MODULES.length}
        </span>{' '}
        ·{' '}
        <span className="font-mono-num">
          Karyawan{' '}
          {ROLE_MODULES.filter((m) => INITIAL_ROLE_PERMISSIONS.karyawan[m.key]).length}/
          {ROLE_MODULES.length}
        </span>
        . Perubahan langsung memperbarui menu sidebar sesuai role.
      </p>
    </div>
  );
}

/* ============================================================
 * 2. LOG AKTIVITAS
 * ============================================================ */
const LOG_CATEGORIES: { key: 'all' | DashActivityLog['category']; label: string }[] = [
  { key: 'all', label: 'Semua' },
  { key: 'auth', label: 'Login' },
  { key: 'akses', label: 'Hak Akses' },
  { key: 'katalog', label: 'Katalog' },
  { key: 'operasional', label: 'Operasional' },
  { key: 'konten', label: 'Konten' },
  { key: 'akun', label: 'Akun' },
];

const CAT_BADGE: Record<DashActivityLog['category'], string> = {
  auth: 'bg-[#0D5466]/[0.06]0/10 text-[#0D5466] dark:text-[#BC832A]',
  akses: 'bg-[#BC832A]/180/10 text-[#8F6018] dark:text-[#BC832A] dark:text-[#BC832A]',
  katalog: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  operasional: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  konten: 'bg-[#0D5466]/10 text-[#0D5466] dark:bg-[#BC832A]/15 dark:text-[#BC832A]',
  akun: 'bg-slate-500/12 text-slate-600 dark:text-slate-300',
};

interface ActivityLogViewProps {
  logs: DashActivityLog[];
  canClear: boolean;
  onClearLogs: () => void;
}

export function ActivityLogView({ logs, canClear, onClearLogs }: ActivityLogViewProps) {
  const [catFilter, setCatFilter] = useState<'all' | DashActivityLog['category']>('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return logs.filter((l) => {
      if (catFilter !== 'all' && l.category !== catFilter) return false;
      if (q && !`${l.actorName} ${l.actorRole} ${l.action} ${l.detail}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [logs, catFilter, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#0D5466] dark:text-[#BC832A]">
            Akses &amp; Sistem · {logs.length} Catatan
          </p>
          <h2 className="mt-1 text-[22px] sm:text-[26px] font-bold tracking-[-0.02em] text-[#0A242B] dark:text-white">
            Log Aktivitas
          </h2>
          <p className="mt-1 text-[13.5px] text-slate-500 dark:text-slate-400">
            Rekam jejak otomatis perubahan data, login, hak akses, dan aktivitas tim showroom.
          </p>
        </div>

        {canClear && logs.length > 0 && (
          <button
            type="button"
            onClick={onClearLogs}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-[13px] font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Bersihkan Log</span>
          </button>
        )}
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#0B2A33] border border-slate-200/90 dark:border-slate-800 overflow-x-auto">
          {LOG_CATEGORIES.map((c) => {
            const active = catFilter === c.key;
            return (
              <button
                key={c.key}
                type="button"
                onClick={() => setCatFilter(c.key)}
                className={`relative px-3 py-1.5 rounded-lg text-[12px] font-semibold whitespace-nowrap cursor-pointer z-10 ${
                  active ? 'text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="log-cat-pill"
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-[#0D5466] -z-10"
                  />
                )}
                {c.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari aktor atau aktivitas..."
            className={`${inputClass} pl-9 py-2 bg-white dark:bg-[#0B2A33]`}
          />
        </div>
      </div>

      <div className="rounded-2xl bg-white dark:bg-[#0B2A33] border border-slate-200/90 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800/80 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-slate-400 flex flex-col items-center gap-2">
            <History className="w-7 h-7 opacity-60" />
            <p className="text-[13.5px]">Belum ada log aktivitas yang cocok.</p>
          </div>
        ) : (
          filtered.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: Math.min(idx * 0.025, 0.2), ease: EASE_OUT_EXPO }}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/25 transition-colors"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-[#0D5466] dark:text-[#BC832A] flex items-center justify-center shrink-0">
                  <History className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="text-[13.5px] font-bold text-[#0A242B] dark:text-white">
                      {item.action}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold uppercase tracking-wide ${CAT_BADGE[item.category]}`}
                    >
                      {item.category}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[13px] text-slate-600 dark:text-slate-300">
                    {item.detail}
                  </p>
                  <p className="mt-1 text-[11.5px] text-slate-400">
                    {item.actorName} · {item.actorRole}
                  </p>
                </div>
              </div>
              <span className="text-[12px] font-mono-num text-slate-400 shrink-0 pl-12 sm:pl-0">
                {formatRelativeTime(item.createdAtMs)}
              </span>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}

/* ============================================================
 * 3. AKUN & PASSWORD
 * ============================================================ */
interface AccountPasswordViewProps {
  currentUser: DashUserAccount;
  onUpdateProfile: (patch: Partial<DashUserAccount>) => void;
  onToast: (kind: 'success' | 'info', text: string) => void;
}

export function AccountPasswordView({
  currentUser,
  onUpdateProfile,
  onToast,
}: AccountPasswordViewProps) {
  const [name, setName] = useState(currentUser.name);
  const [username, setUsername] = useState(currentUser.username);
  const [email, setEmail] = useState(currentUser.email);
  const [phone, setPhone] = useState(currentUser.phone);

  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [passError, setPassError] = useState<string | null>(null);

  const strength = useMemo(() => {
    if (!newPass) return 0;
    let score = 1;
    if (newPass.length >= 8) score += 1;
    if (/[A-Z]/.test(newPass) && /[0-9]/.test(newPass)) score += 1;
    if (/[^A-Za-z0-9]/.test(newPass) || newPass.length >= 12) score += 1;
    return score;
  }, [newPass]);

  const strengthMeta = [
    { label: '', color: 'bg-slate-200 dark:bg-slate-700' },
    { label: 'Lemah', color: 'bg-red-500' },
    { label: 'Cukup', color: 'bg-amber-500' },
    { label: 'Kuat', color: 'bg-[#0D5466]' },
    { label: 'Sangat Kuat', color: 'bg-emerald-500' },
  ][strength];

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !username.trim()) return;
    onUpdateProfile({
      name: name.trim(),
      username: username.trim().toLowerCase(),
      email: email.trim(),
      phone: phone.trim(),
    });
    onToast('success', 'Profil akun berhasil diperbarui.');
  };

  const handleSavePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPassError(null);
    if (oldPass !== currentUser.password) {
      setPassError('Password saat ini tidak sesuai.');
      return;
    }
    if (newPass.length < 6) {
      setPassError('Password baru minimal 6 karakter.');
      return;
    }
    if (newPass !== confirmPass) {
      setPassError('Konfirmasi password baru tidak cocok.');
      return;
    }
    onUpdateProfile({ password: newPass });
    setOldPass('');
    setNewPass('');
    setConfirmPass('');
    onToast('success', 'Password berhasil diganti dan aktif untuk login berikutnya.');
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#0D5466] dark:text-[#BC832A]">
          Akses &amp; Sistem
        </p>
        <h2 className="mt-1 text-[22px] sm:text-[26px] font-bold tracking-[-0.02em] text-[#0A242B] dark:text-white">
          Akun &amp; Password
        </h2>
        <p className="mt-1 text-[13.5px] text-slate-500 dark:text-slate-400">
          Kelola identitas login username dan ubah kata sandi akun Anda.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Profile Form */}
        <motion.form
          onSubmit={handleSaveProfile}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
          className="xl:col-span-6 rounded-2xl bg-white dark:bg-[#0B2A33] border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 space-y-5"
        >
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#0D5466] text-white font-bold text-[16px] flex items-center justify-center shrink-0">
                {currentUser.name.slice(0, 1).toUpperCase()}
              </div>
              <div>
                <h3 className="text-[15px] font-bold text-[#0A242B] dark:text-white">
                  {currentUser.name}
                </h3>
                <p className="text-[12px] text-slate-500 dark:text-slate-400">
                  @{currentUser.username} · {currentUser.role}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className={labelClass}>Nama Lengkap</label>
              <input
                required
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Username Login</label>
              <input
                required
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value.replace(/\s+/g, ''))}
                className={`${inputClass} font-mono-num`}
              />
            </div>
            <div>
              <label className={labelClass}>No. WhatsApp</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={`${inputClass} font-mono-num`}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0D5466] hover:bg-[#093E4B] active:scale-[0.98] text-white text-[13px] font-semibold transition-all cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Simpan Profil</span>
            </button>
          </div>
        </motion.form>

        {/* Password Change Form */}
        <motion.form
          onSubmit={handleSavePassword}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.06, ease: EASE_OUT_EXPO }}
          className="xl:col-span-6 rounded-2xl bg-white dark:bg-[#0B2A33] border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 space-y-5"
        >
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100 dark:border-slate-800">
            <KeyRound className="w-5 h-5 text-[#8F6018] dark:text-[#BC832A]" />
            <div>
              <h3 className="text-[15px] font-bold text-[#0A242B] dark:text-white">
                Ganti Password
              </h3>
              <p className="text-[12px] text-slate-500 dark:text-slate-400">
                Gunakan kombinasi huruf besar, angka, atau simbol agar lebih aman.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className={labelClass}>Password Saat Ini</label>
              <div className="relative">
                <input
                  required
                  type={showOld ? 'text' : 'password'}
                  value={oldPass}
                  onChange={(e) => setOldPass(e.target.value)}
                  placeholder="Masukkan password saat ini"
                  className={`${inputClass} pr-10`}
                />
                <button
                  type="button"
                  aria-label="Tampilkan password lama"
                  onClick={() => setShowOld((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showOld ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className={labelClass}>Password Baru</label>
              <div className="relative">
                <input
                  required
                  type={showNew ? 'text' : 'password'}
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className={`${inputClass} pr-10`}
                />
                <button
                  type="button"
                  aria-label="Tampilkan password baru"
                  onClick={() => setShowNew((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {newPass && (
                <div className="mt-2 space-y-1">
                  <div className="grid grid-cols-4 gap-1.5 h-1.5">
                    {[1, 2, 3, 4].map((lvl) => (
                      <motion.div
                        key={lvl}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        className={`rounded-full origin-left ${
                          lvl <= strength ? strengthMeta.color : 'bg-slate-200 dark:bg-slate-800'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-[11.5px] font-semibold text-slate-500 dark:text-slate-400">
                    Kekuatan password: {strengthMeta.label}
                  </p>
                </div>
              )}
            </div>

            <div>
              <label className={labelClass}>Konfirmasi Password Baru</label>
              <input
                required
                type={showNew ? 'text' : 'password'}
                value={confirmPass}
                onChange={(e) => setConfirmPass(e.target.value)}
                placeholder="Ulangi password baru"
                className={inputClass}
              />
            </div>

            <AnimatePresence>
              {passError && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-[12.5px] font-semibold text-red-600 dark:text-red-400"
                >
                  {passError}
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#BC832A] hover:bg-[#A36F1F] active:scale-[0.98] text-white text-[13px] font-bold transition-all cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Perbarui Password</span>
            </button>
          </div>
        </motion.form>
      </div>
    </div>
  );
}
