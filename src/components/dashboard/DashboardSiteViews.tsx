import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Eye,
  EyeOff,
  ExternalLink,
  MapPin,
  Megaphone,
  Moon,
  Plus,
  RotateCcw,
  Save,
  Star,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import {
  DashAboutStats,
  DashCreditConfig,
  DashHeroConfig,
  DashLocationConfig,
  DashSiteSettings,
  DashTestimonial,
  DashVehicleItem,
} from '../../data/dashboardMockData';
import { formatIDR } from '../../data/vehicles';
import { Lang } from '../../data/translations';
import { BrandMarquee } from '../BrandMarquee';
import { GarasiKuMark } from '../Icons';
import { formatCompactIDR, useAnimatedCounter } from './DashboardOverview';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

const inputClass =
  'w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#072027] border border-slate-200 dark:border-slate-700/80 text-[13.5px] text-[#0A242B] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0D5466] transition-colors';

const labelClass =
  'block text-[11.5px] font-semibold uppercase tracking-[0.06em] text-slate-500 dark:text-slate-400 mb-1.5';

function SwitchToggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
        checked ? 'bg-[#0D5466]' : 'bg-slate-300 dark:bg-slate-700'
      }`}
    >
      <motion.span
        layout
        transition={{ type: 'spring', stiffness: 500, damping: 32 }}
        className={`inline-block h-4.5 w-4.5 rounded-full bg-white shadow-sm ${
          checked ? 'translate-x-5.5' : 'translate-x-0.5'
        }`}
      />
    </button>
  );
}

/* ============================================================
 * 1. BERANDA & HERO BANNER VIEW
 * ============================================================ */
interface HeroSectionViewProps {
  heroConfig: DashHeroConfig;
  vehicles: DashVehicleItem[];
  onSaveHero: (next: DashHeroConfig) => void;
  onToggleHeroVehicle: (id: string) => void;
  onToast: (kind: 'success' | 'info', text: string) => void;
}

export function HeroSectionView({
  heroConfig,
  vehicles,
  onSaveHero,
  onToggleHeroVehicle,
  onToast,
}: HeroSectionViewProps) {
  const [draft, setDraft] = useState<DashHeroConfig>(heroConfig);
  const [newPoint, setNewPoint] = useState('');
  const [slideIdx, setSlideIdx] = useState(0);

  const featured = useMemo(() => {
    const list = vehicles.filter((v) => v.featuredInHero && v.isPublished);
    return list.length > 0 ? list : vehicles.slice(0, 3);
  }, [vehicles]);

  const safeSlideIdx = featured.length > 0 ? slideIdx % featured.length : 0;
  const activeSlide = featured[safeSlideIdx];

  const handleSave = () => {
    onSaveHero(draft);
    onToast('success', 'Konfigurasi Beranda & Hero Banner berhasil disimpan.');
  };

  const handleAddTrustPoint = () => {
    const trimmed = newPoint.trim();
    if (!trimmed) return;
    setDraft((prev) => ({ ...prev, trustPoints: [...prev.trustPoints, trimmed] }));
    setNewPoint('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#0D5466] dark:text-[#BC832A]">
            Konten Halaman Utama
          </p>
          <h2 className="mt-1 text-[22px] sm:text-[26px] font-bold tracking-[-0.02em] text-[#0A242B] dark:text-white">
            Beranda &amp; Hero Banner
          </h2>
          <p className="mt-1 text-[13.5px] text-slate-500 dark:text-slate-400">
            Atur judul utama, teks promo atas, poin kepercayaan, dan unit pilihan di slider Hero.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setDraft(heroConfig);
              onToast('info', 'Perubahan dikembalikan ke versi tersimpan.');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-[13px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0D5466] hover:bg-[#093E4B] active:scale-[0.98] text-white text-[13px] font-semibold transition-all cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Simpan Perubahan</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Editor Column */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
          className="xl:col-span-7 rounded-2xl bg-white dark:bg-[#0B2A33] border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className={labelClass}>Judul Utama Hero</label>
              <input
                type="text"
                value={draft.titleMain}
                onChange={(e) => setDraft({ ...draft, titleMain: e.target.value })}
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Teks Aksen Biru</label>
              <input
                type="text"
                value={draft.titleAccent}
                onChange={(e) => setDraft({ ...draft, titleAccent: e.target.value })}
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Deskripsi Singkat</label>
              <textarea
                rows={3}
                value={draft.subtitle}
                onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>

          {/* Promo Banner Toggle */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <Megaphone className="w-4 h-4 text-[#8F6018] dark:text-[#BC832A]" />
                <div>
                  <p className="text-[13.5px] font-semibold text-[#0A242B] dark:text-white">
                    Banner Promo Atas
                  </p>
                  <p className="text-[12px] text-slate-500 dark:text-slate-400">
                    Tampilkan pita pengumuman di bagian paling atas website
                  </p>
                </div>
              </div>
              <SwitchToggle
                checked={draft.announcementActive}
                onChange={(val) => setDraft({ ...draft, announcementActive: val })}
                label="Aktifkan Banner Promo"
              />
            </div>
            <input
              type="text"
              value={draft.announcementBanner}
              onChange={(e) => setDraft({ ...draft, announcementBanner: e.target.value })}
              placeholder="Tulis pengumuman promo showroom..."
              className={inputClass}
            />
          </div>

          {/* Trust Points */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 space-y-3">
            <label className={labelClass}>Poin Kepercayaan di Bawah Tombol</label>
            <div className="space-y-2">
              {draft.trustPoints.map((pt, idx) => (
                <div key={`${idx}-${pt}`} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={pt}
                    onChange={(e) => {
                      const next = [...draft.trustPoints];
                      next[idx] = e.target.value;
                      setDraft({ ...draft, trustPoints: next });
                    }}
                    className={inputClass}
                  />
                  <button
                    type="button"
                    aria-label="Hapus poin"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        trustPoints: draft.trustPoints.filter((_, i) => i !== idx),
                      })
                    }
                    className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-red-500 hover:border-red-300 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newPoint}
                onChange={(e) => setNewPoint(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTrustPoint();
                  }
                }}
                placeholder="Tambah poin kepercayaan baru..."
                className={inputClass}
              />
              <button
                type="button"
                onClick={handleAddTrustPoint}
                className="inline-flex items-center gap-1 px-3.5 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-700 hover:bg-[#0D5466] text-white text-[13px] font-semibold shrink-0 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah</span>
              </button>
            </div>
          </div>
        </motion.div>

        {/* Live Mini-Preview Column */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05, ease: EASE_OUT_EXPO }}
          className="xl:col-span-5 space-y-5"
        >
          <div className="rounded-2xl bg-white dark:bg-[#0B2A33] border border-slate-200/90 dark:border-slate-800 overflow-hidden">
            <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11.5px] font-semibold text-slate-500 dark:text-slate-400">
              <span>Pratinjau Langsung Hero</span>
              <span className="font-mono-num">
                Slide {featured.length > 0 ? safeSlideIdx + 1 : 0}/{featured.length}
              </span>
            </div>

            {draft.announcementActive && draft.announcementBanner.trim() && (
              <div className="bg-gradient-to-r from-[#BC832A] to-[#0D5466] px-3 py-1.5 text-[10.5px] font-semibold text-white text-center truncate">
                {draft.announcementBanner}
              </div>
            )}

            <div className="relative p-5 bg-gradient-to-br from-white via-slate-50 to-[#BC832A]/10 dark:from-[#06181D] dark:via-[#0B2A33] dark:to-[#0E3540]">
              <h3 className="text-[19px] font-extrabold leading-tight tracking-tight text-[#0D5466] dark:text-white">
                {draft.titleMain}
                <span className="text-[#0D5466] dark:text-[#BC832A]">{draft.titleAccent}</span>
              </h3>
              <p className="mt-2 text-[11.5px] leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-3">
                {draft.subtitle}
              </p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {draft.trustPoints.slice(0, 3).map((tp, i) => (
                  <span
                    key={`${i}-${tp}`}
                    className="inline-flex items-center gap-1 text-[10.5px] font-medium text-slate-600 dark:text-slate-300"
                  >
                    <Check className="w-3 h-3 text-[#0D5466]" />
                    {tp}
                    {i < Math.min(draft.trustPoints.length, 3) - 1 && (
                      <span className="text-slate-300 dark:text-slate-600 ml-1">·</span>
                    )}
                  </span>
                ))}
              </div>

              {activeSlide && (
                <div className="mt-4 relative rounded-xl overflow-hidden aspect-[16/9] bg-slate-200 dark:bg-slate-800">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={activeSlide.id}
                      src={activeSlide.image}
                      alt={activeSlide.name}
                      initial={{ opacity: 0.3, scale: 1.04 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0.3, scale: 0.98 }}
                      transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
                      className="w-full h-full object-cover"
                    />
                  </AnimatePresence>
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent p-3 flex items-end justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[12px] font-bold text-white truncate">
                        {activeSlide.name}
                      </p>
                      <p className="text-[11px] font-mono-num text-[#BC832A]">
                        {formatIDR(activeSlide.price)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        aria-label="Slide sebelumnya"
                        onClick={() =>
                          setSlideIdx((p) => (p - 1 + featured.length) % featured.length)
                        }
                        className="w-7 h-7 rounded-full bg-white/90 text-slate-900 flex items-center justify-center hover:bg-white cursor-pointer"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label="Slide berikutnya"
                        onClick={() => setSlideIdx((p) => (p + 1) % featured.length)}
                        className="w-7 h-7 rounded-full bg-white/90 text-slate-900 flex items-center justify-center hover:bg-white cursor-pointer"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Toggle Featured Vehicles */}
          <div className="rounded-2xl bg-white dark:bg-[#0B2A33] border border-slate-200/90 dark:border-slate-800 p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[14px] font-bold text-[#0A242B] dark:text-white">
                Unit di Slider Hero
              </h3>
              <span className="text-[12px] font-mono-num text-slate-500 dark:text-slate-400">
                {vehicles.filter((v) => v.featuredInHero).length} aktif
              </span>
            </div>
            <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80 pr-1">
              {vehicles.map((v) => (
                <div key={v.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={v.image}
                      alt={v.name}
                      className="w-11 h-8 rounded-lg object-cover shrink-0 bg-slate-100 dark:bg-slate-800"
                    />
                    <div className="min-w-0">
                      <p className="text-[12.5px] font-semibold text-[#0A242B] dark:text-white truncate">
                        {v.name}
                      </p>
                      <p className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400">
                        {formatCompactIDR(v.price)} · {v.year}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleHeroVehicle(v.id)}
                    className={`inline-flex items-center gap-1 text-[11.5px] font-semibold px-2.5 py-1 rounded-lg transition-colors cursor-pointer shrink-0 ${
                      v.featuredInHero
                        ? 'bg-[#BC832A]/12 text-[#8F6018] dark:text-[#E2B25D]'
                        : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Star
                      className="w-3.5 h-3.5"
                      fill={v.featuredInHero ? 'currentColor' : 'none'}
                    />
                    <span>{v.featuredInHero ? 'Tampil' : 'Off'}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

/* ============================================================
 * 2. SIMULASI KREDIT VIEW
 * ============================================================ */
interface CreditConfigViewProps {
  creditConfig: DashCreditConfig;
  vehicles: DashVehicleItem[];
  onSaveCredit: (next: DashCreditConfig) => void;
  onToast: (kind: 'success' | 'info', text: string) => void;
}

const TENOR_OPTIONS: { months: 3 | 6 | 12; label: string; key: 'm3' | 'm6' | 'm12' }[] = [
  { months: 3, label: '3 bln', key: 'm3' },
  { months: 6, label: '6 bln', key: 'm6' },
  { months: 12, label: '1 thn', key: 'm12' },
];

export function CreditConfigView({
  creditConfig,
  vehicles,
  onSaveCredit,
  onToast,
}: CreditConfigViewProps) {
  const [draft, setDraft] = useState<DashCreditConfig>(creditConfig);
  const [selectedUnitId, setSelectedUnitId] = useState<string>(vehicles[0]?.id || '');
  const [dpPercent, setDpPercent] = useState<number>(creditConfig.defaultDpPercent);
  const [tenorMonths, setTenorMonths] = useState<3 | 6 | 12>(12);
  const [copied, setCopied] = useState(false);

  const selectedUnit = useMemo(
    () => vehicles.find((v) => v.id === selectedUnitId) || vehicles[0],
    [vehicles, selectedUnitId],
  );

  const calc = useMemo(() => {
    const price = selectedUnit?.price || 100000000;
    const dpAmount = Math.round((price * dpPercent) / 100);
    const principal = Math.max(0, price - dpAmount);
    const annualRate =
      tenorMonths === 3 ? draft.rates.m3 : tenorMonths === 6 ? draft.rates.m6 : draft.rates.m12;
    const totalInterest = Math.round(principal * (annualRate / 100) * (tenorMonths / 12));
    const insurance = Math.round((price * draft.insuranceRatePercent) / 100);
    const totalLoan = principal + totalInterest;
    const monthly = Math.round(totalLoan / tenorMonths);
    const totalFirstPay = dpAmount + draft.adminFee + insurance + monthly;
    return { price, dpAmount, principal, annualRate, totalInterest, insurance, monthly, totalFirstPay };
  }, [selectedUnit, dpPercent, tenorMonths, draft]);

  const animatedMonthly = useAnimatedCounter(calc.monthly);
  const animatedFirstPay = useAnimatedCounter(calc.totalFirstPay);

  const donutData = [
    { name: 'Pokok Hutang', value: calc.principal, color: '#0D5466' },
    { name: 'Total Bunga', value: calc.totalInterest, color: '#BC832A' },
    { name: 'Admin & Asuransi', value: draft.adminFee + calc.insurance, color: '#0D5466' },
  ];

  const handleCopy = () => {
    const summary = `Simulasi Kredit ${selectedUnit?.name || 'Unit'} | Harga ${formatIDR(calc.price)} | DP ${dpPercent}% (${formatIDR(calc.dpAmount)}) | Tenor ${tenorMonths === 12 ? '1 thn' : `${tenorMonths} bln`} | Bunga ${calc.annualRate}% flat/thn | Angsuran ${formatIDR(calc.monthly)}/bln | Total Bayar Awal ${formatIDR(calc.totalFirstPay)}.`;
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(summary);
    }
    setCopied(true);
    onToast('success', 'Ringkasan simulasi kredit disalin ke clipboard.');
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#0D5466] dark:text-[#BC832A]">
            Parameter Pembiayaan
          </p>
          <h2 className="mt-1 text-[22px] sm:text-[26px] font-bold tracking-[-0.02em] text-[#0A242B] dark:text-white">
            Simulasi Kredit
          </h2>
          <p className="mt-1 text-[13.5px] text-slate-500 dark:text-slate-400">
            Atur suku bunga flat tenor 3 bln, 6 bln, dan 1 thn beserta biaya admin dan asuransi.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            onSaveCredit(draft);
            onToast('success', 'Parameter simulasi kredit berhasil diperbarui.');
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0D5466] hover:bg-[#093E4B] active:scale-[0.98] text-white text-[13px] font-semibold transition-all cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          <span>Simpan Skema</span>
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Editable Config Panel */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
          className="xl:col-span-5 rounded-2xl bg-white dark:bg-[#0B2A33] border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 space-y-5"
        >
          <h3 className="text-[15px] font-bold text-[#0A242B] dark:text-white">
            Konfigurasi Bunga &amp; Biaya
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Default DP (%)</label>
              <input
                type="number"
                min={10}
                max={80}
                value={draft.defaultDpPercent}
                onChange={(e) => {
                  const val = Math.max(10, Math.min(80, Number(e.target.value) || 20));
                  setDraft({ ...draft, defaultDpPercent: val });
                  setDpPercent(val);
                }}
                className={`${inputClass} font-mono-num`}
              />
            </div>
            <div>
              <label className={labelClass}>Asuransi (%)</label>
              <input
                type="number"
                step={0.1}
                min={0}
                max={10}
                value={draft.insuranceRatePercent}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    insuranceRatePercent: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className={`${inputClass} font-mono-num`}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Biaya Administrasi (Rp)</label>
              <input
                type="number"
                step={100000}
                min={0}
                value={draft.adminFee}
                onChange={(e) =>
                  setDraft({ ...draft, adminFee: Math.max(0, Number(e.target.value) || 0) })
                }
                className={`${inputClass} font-mono-num`}
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 space-y-3">
            <p className={labelClass}>Suku Bunga Flat per Tahun (%)</p>
            <div className="grid grid-cols-3 gap-3">
              {TENOR_OPTIONS.map((opt) => (
                <div key={opt.key}>
                  <label className="block text-[11.5px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {opt.label}
                  </label>
                  <input
                    type="number"
                    step={0.1}
                    min={0}
                    max={30}
                    value={draft.rates[opt.key]}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        rates: {
                          ...draft.rates,
                          [opt.key]: Math.max(0, Number(e.target.value) || 0),
                        },
                      })
                    }
                    className={`${inputClass} font-mono-num px-2.5`}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[12.5px] text-slate-500 dark:text-slate-400">
            <span>Tenor Aktif di Website</span>
            <span className="font-mono-num font-semibold text-[#0A242B] dark:text-white">
              3 bln · 6 bln · 1 thn
            </span>
          </div>
        </motion.div>

        {/* Live Interactive Simulator + Donut */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05, ease: EASE_OUT_EXPO }}
          className="xl:col-span-7 rounded-2xl bg-white dark:bg-[#0B2A33] border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-[15px] font-bold text-[#0A242B] dark:text-white">
                Uji Hitung Langsung
              </h3>
              <p className="text-[12px] text-slate-500 dark:text-slate-400">
                Pilih unit dan ubah DP untuk melihat simulasi yang tampil di halaman pembeli.
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[12px] font-semibold text-slate-700 dark:text-slate-200 hover:border-[#0D5466] transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Tersalin' : 'Salin Ringkasan'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Pilih Unit</label>
              <select
                value={selectedUnit?.id || ''}
                onChange={(e) => setSelectedUnitId(e.target.value)}
                className={inputClass}
              >
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} ({formatCompactIDR(v.price)})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Tenor Cicilan</label>
              <div className="relative grid grid-cols-3 p-1 rounded-xl bg-slate-100 dark:bg-[#072027] border border-slate-200/80 dark:border-slate-700/70">
                {TENOR_OPTIONS.map((opt) => {
                  const active = tenorMonths === opt.months;
                  return (
                    <button
                      key={opt.months}
                      type="button"
                      onClick={() => setTenorMonths(opt.months)}
                      className={`relative py-2 text-[12.5px] font-semibold rounded-lg transition-colors cursor-pointer z-10 ${
                        active ? 'text-white' : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="credit-tenor-pill"
                          transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                          className="absolute inset-0 rounded-lg bg-[#0D5466] -z-10"
                        />
                      )}
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className={labelClass + ' mb-0'}>Uang Muka (DP)</span>
              <span className="text-[13px] font-mono-num font-bold text-[#0D5466] dark:text-[#BC832A]">
                {dpPercent}% · {formatIDR(calc.dpAmount)}
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={75}
              step={5}
              value={dpPercent}
              onChange={(e) => setDpPercent(Number(e.target.value))}
              className="w-full accent-[#0D5466] cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 pt-3 border-t border-slate-100 dark:border-slate-800/80 items-center">
            <div className="md:col-span-5 h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={donutData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={48}
                    outerRadius={74}
                    paddingAngle={2}
                    strokeWidth={0}
                  >
                    {donutData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val: unknown) => formatIDR(Number(val) || 0)}
                    contentStyle={{
                      borderRadius: '10px',
                      border: '1px solid rgba(148,163,184,0.25)',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="md:col-span-7 space-y-4">
              <div>
                <p className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-slate-500 dark:text-slate-400">
                  Estimasi Angsuran / Bulan
                </p>
                <p className="mt-1 text-[32px] font-bold tracking-tight font-mono-num text-[#0A242B] dark:text-white leading-none">
                  {formatIDR(animatedMonthly)}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 text-[12.5px]">
                <div>
                  <p className="text-slate-500 dark:text-slate-400">Total Bayar Awal</p>
                  <p className="font-mono-num font-semibold text-[#0A242B] dark:text-white mt-0.5">
                    {formatIDR(animatedFirstPay)}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500 dark:text-slate-400">Bunga Flat</p>
                  <p className="font-mono-num font-semibold text-[#8F6018] dark:text-[#BC832A] mt-0.5">
                    {calc.annualRate}% / thn
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-[11.5px] text-slate-500 dark:text-slate-400">
                {donutData.map((d) => (
                  <span key={d.name} className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: d.color }} />
                    {d.name}: <span className="font-mono-num font-medium text-slate-700 dark:text-slate-200">{formatCompactIDR(d.value)}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

/* ============================================================
 * 3. TENTANG & TESTIMONI VIEW
 * ============================================================ */
interface AboutTestimonialsViewProps {
  aboutStats: DashAboutStats;
  testimonials: DashTestimonial[];
  onSaveAbout: (next: DashAboutStats) => void;
  onAddTestimonial: (item: DashTestimonial) => void;
  onToggleTestimonialPublic: (id: string) => void;
  onDeleteTestimonial: (id: string) => void;
  onToast: (kind: 'success' | 'info', text: string) => void;
}

export function AboutTestimonialsView({
  aboutStats,
  testimonials,
  onSaveAbout,
  onAddTestimonial,
  onToggleTestimonialPublic,
  onDeleteTestimonial,
  onToast,
}: AboutTestimonialsViewProps) {
  const [statsDraft, setStatsDraft] = useState<DashAboutStats>(aboutStats);
  const [addOpen, setAddOpen] = useState(false);
  const [confirmDelId, setConfirmDelId] = useState<string | null>(null);
  const [newAuthor, setNewAuthor] = useState('');
  const [newArea, setNewArea] = useState('Kesugihan, Cilacap');
  const [newVehicle, setNewVehicle] = useState('');
  const [newRating, setNewRating] = useState(5);
  const [newQuote, setNewQuote] = useState('');

  const handleSubmitTesti = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAuthor.trim() || !newQuote.trim()) return;
    onAddTestimonial({
      id: `ts-${Date.now()}`,
      authorName: newAuthor.trim(),
      area: newArea.trim() || 'Cilacap',
      vehicleBought: newVehicle.trim() || 'Unit Showroom Gusmun',
      rating: newRating,
      quote: newQuote.trim(),
      isPublic: true,
      createdAtMs: Date.now(),
    });
    setNewAuthor('');
    setNewVehicle('');
    setNewQuote('');
    setNewRating(5);
    setAddOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#0D5466] dark:text-[#BC832A]">
            Profil &amp; Ulasan Pembeli
          </p>
          <h2 className="mt-1 text-[22px] sm:text-[26px] font-bold tracking-[-0.02em] text-[#0A242B] dark:text-white">
            Tentang &amp; Testimoni
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0D5466] hover:bg-[#093E4B] active:scale-[0.98] text-white text-[13px] font-semibold transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Testimoni</span>
        </button>
      </div>

      {/* Showroom Stats Editor */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
        className="rounded-2xl bg-white dark:bg-[#0B2A33] border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-[15px] font-bold text-[#0A242B] dark:text-white">
            Statistik Kepercayaan Showroom
          </h3>
          <button
            type="button"
            onClick={() => {
              onSaveAbout(statsDraft);
              onToast('success', 'Statistik halaman Tentang berhasil disimpan.');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-900 dark:bg-[#0D5466] hover:bg-[#0D5466] text-white text-[12.5px] font-semibold transition-colors cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Simpan Profil</span>
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className={labelClass}>Unit Terjual</label>
            <input
              type="text"
              value={statsDraft.unitsSold}
              onChange={(e) => setStatsDraft({ ...statsDraft, unitsSold: e.target.value })}
              className={`${inputClass} font-mono-num font-semibold`}
            />
          </div>
          <div>
            <label className={labelClass}>Rating Pembeli</label>
            <input
              type="text"
              value={statsDraft.ratingScore}
              onChange={(e) => setStatsDraft({ ...statsDraft, ratingScore: e.target.value })}
              className={`${inputClass} font-mono-num font-semibold`}
            />
          </div>
          <div>
            <label className={labelClass}>Pengalaman</label>
            <input
              type="text"
              value={statsDraft.yearsExperience}
              onChange={(e) => setStatsDraft({ ...statsDraft, yearsExperience: e.target.value })}
              className={`${inputClass} font-mono-num font-semibold`}
            />
          </div>
          <div>
            <label className={labelClass}>Titik Inspeksi</label>
            <input
              type="text"
              value={statsDraft.inspectionPoints}
              onChange={(e) => setStatsDraft({ ...statsDraft, inspectionPoints: e.target.value })}
              className={`${inputClass} font-mono-num font-semibold`}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Judul Bagian Tentang</label>
            <input
              type="text"
              value={statsDraft.headline}
              onChange={(e) => setStatsDraft({ ...statsDraft, headline: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Ringkasan Showroom</label>
            <input
              type="text"
              value={statsDraft.description}
              onChange={(e) => setStatsDraft({ ...statsDraft, description: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>
      </motion.div>

      {/* Testimonials Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <AnimatePresence>
          {testimonials.map((t, idx) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3, delay: Math.min(idx * 0.03, 0.18), ease: EASE_OUT_EXPO }}
              className={`rounded-2xl bg-white dark:bg-[#0B2A33] border border-slate-200/90 dark:border-slate-800 p-5 flex flex-col justify-between gap-4 transition-opacity ${
                t.isPublic ? 'opacity-100' : 'opacity-65'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[14px] font-bold text-[#0A242B] dark:text-white">
                      {t.authorName}
                    </p>
                    <p className="text-[12px] text-slate-500 dark:text-slate-400">
                      {t.area} · {t.vehicleBought}
                    </p>
                  </div>
                  <div className="flex items-center gap-0.5 text-amber-400 shrink-0">
                    {Array.from({ length: t.rating }).map((_, s) => (
                      <Star key={s} className="w-3.5 h-3.5" fill="currentColor" />
                    ))}
                  </div>
                </div>
                <p className="text-[13px] leading-relaxed text-slate-600 dark:text-slate-300">
                  “{t.quote}”
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onToggleTestimonialPublic(t.id)}
                  className={`inline-flex items-center gap-1.5 text-[12px] font-semibold cursor-pointer ${
                    t.isPublic
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {t.isPublic ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{t.isPublic ? 'Tampil di Web' : 'Disembunyikan'}</span>
                </button>

                {confirmDelId === t.id ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteTestimonial(t.id);
                        setConfirmDelId(null);
                      }}
                      className="px-2 py-1 rounded-md bg-red-600 text-white text-[11px] font-semibold cursor-pointer"
                    >
                      Hapus
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelId(null)}
                      className="px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-500 cursor-pointer"
                    >
                      Batal
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    aria-label="Hapus testimoni"
                    onClick={() => setConfirmDelId(t.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Add Testimonial Modal */}
      <AnimatePresence>
        {addOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setAddOpen(false)}
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleSubmitTesti}
              className="w-full max-w-md rounded-2xl bg-white dark:bg-[#0B2A33] border border-slate-200 dark:border-slate-700 p-6 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-[16px] font-bold text-[#0A242B] dark:text-white">
                  Tambah Testimoni Pembeli
                </h3>
                <button
                  type="button"
                  onClick={() => setAddOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-3">
                <div>
                  <label className={labelClass}>Nama Pembeli</label>
                  <input
                    required
                    type="text"
                    value={newAuthor}
                    onChange={(e) => setNewAuthor(e.target.value)}
                    placeholder="Contoh: Agus Setiawan"
                    className={inputClass}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>Wilayah</label>
                    <input
                      type="text"
                      value={newArea}
                      onChange={(e) => setNewArea(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Unit Dibeli</label>
                    <input
                      type="text"
                      value={newVehicle}
                      onChange={(e) => setNewVehicle(e.target.value)}
                      placeholder="Brio RS 2019"
                      className={inputClass}
                    />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Rating Bintang</label>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((starVal) => (
                      <button
                        key={starVal}
                        type="button"
                        onClick={() => setNewRating(starVal)}
                        className="p-1 cursor-pointer"
                      >
                        <Star
                          className={`w-5 h-5 ${
                            starVal <= newRating ? 'text-amber-400' : 'text-slate-300 dark:text-slate-600'
                          }`}
                          fill={starVal <= newRating ? 'currentColor' : 'none'}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Isi Ulasan</label>
                  <textarea
                    required
                    rows={3}
                    value={newQuote}
                    onChange={(e) => setNewQuote(e.target.value)}
                    placeholder="Tulis pengalaman pembeli di showroom..."
                    className={inputClass}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-[13px] font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#0D5466] hover:bg-[#093E4B] text-white text-[13px] font-semibold cursor-pointer"
                >
                  Simpan Ulasan
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ============================================================
 * 4. LOKASI & JAM SHOWROOM VIEW
 * ============================================================ */
interface LocationShowroomViewProps {
  locationConfig: DashLocationConfig;
  onSaveLocation: (next: DashLocationConfig) => void;
  onToast: (kind: 'success' | 'info', text: string) => void;
}

export function LocationShowroomView({
  locationConfig,
  onSaveLocation,
  onToast,
}: LocationShowroomViewProps) {
  const [draft, setDraft] = useState<DashLocationConfig>(locationConfig);

  const mapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(
    draft.mapQuery || draft.address,
  )}&t=&z=14&ie=UTF8&iwloc=&output=embed`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#0D5466] dark:text-[#BC832A]">
            Alamat &amp; Operasional
          </p>
          <h2 className="mt-1 text-[22px] sm:text-[26px] font-bold tracking-[-0.02em] text-[#0A242B] dark:text-white">
            Lokasi &amp; Jam Showroom
          </h2>
        </div>
        <button
          type="button"
          onClick={() => {
            onSaveLocation(draft);
            onToast('success', 'Alamat dan jadwal buka showroom berhasil disimpan.');
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0D5466] hover:bg-[#093E4B] active:scale-[0.98] text-white text-[13px] font-semibold transition-all cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          <span>Simpan Lokasi</span>
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
          className="xl:col-span-6 rounded-2xl bg-white dark:bg-[#0B2A33] border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 space-y-5"
        >
          <div className="space-y-4">
            <div>
              <label className={labelClass}>Alamat Lengkap Showroom</label>
              <textarea
                rows={2}
                value={draft.address}
                onChange={(e) => setDraft({ ...draft, address: e.target.value })}
                className={inputClass}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Kecamatan / Kota</label>
                <input
                  type="text"
                  value={draft.district}
                  onChange={(e) => setDraft({ ...draft, district: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Ringkasan Jam</label>
                <input
                  type="text"
                  value={draft.openHoursSummary}
                  onChange={(e) => setDraft({ ...draft, openHoursSummary: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Latitude</label>
                <input
                  type="text"
                  value={draft.latitude}
                  onChange={(e) => setDraft({ ...draft, latitude: e.target.value })}
                  className={`${inputClass} font-mono-num`}
                />
              </div>
              <div>
                <label className={labelClass}>Longitude</label>
                <input
                  type="text"
                  value={draft.longitude}
                  onChange={(e) => setDraft({ ...draft, longitude: e.target.value })}
                  className={`${inputClass} font-mono-num`}
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 space-y-2.5">
            <p className={labelClass}>Jadwal Operasional Harian</p>
            <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {draft.schedule.map((row, idx) => (
                <div key={row.day} className="py-2 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-[100px]">
                    <SwitchToggle
                      checked={row.open}
                      onChange={(open) => {
                        const next = [...draft.schedule];
                        next[idx] = { ...row, open };
                        setDraft({ ...draft, schedule: next });
                      }}
                      label={`Buka hari ${row.day}`}
                    />
                    <span className="text-[13px] font-semibold text-[#0A242B] dark:text-white">
                      {row.day}
                    </span>
                  </div>
                  <input
                    type="text"
                    disabled={!row.open}
                    value={row.open ? row.hours : 'Tutup'}
                    onChange={(e) => {
                      const next = [...draft.schedule];
                      next[idx] = { ...row, hours: e.target.value };
                      setDraft({ ...draft, schedule: next });
                    }}
                    className={`${inputClass} py-1.5 max-w-[180px] text-[12.5px] font-mono-num disabled:opacity-50`}
                  />
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05, ease: EASE_OUT_EXPO }}
          className="xl:col-span-6 rounded-2xl bg-white dark:bg-[#0B2A33] border border-slate-200/90 dark:border-slate-800 overflow-hidden"
        >
          <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <MapPin className="w-4 h-4 text-[#8F6018] dark:text-[#BC832A] shrink-0" />
              <span className="text-[13px] font-bold text-[#0A242B] dark:text-white truncate">
                Pratinjau Peta Showroom
              </span>
            </div>
            <span className="inline-flex items-center gap-1 text-[11.5px] font-mono-num text-slate-500 dark:text-slate-400 shrink-0">
              {draft.latitude}, {draft.longitude}
              <ExternalLink className="w-3 h-3" />
            </span>
          </div>
          <div className="p-4 border-b border-slate-100 dark:border-slate-800">
            <label className={labelClass}>Kata Kunci Pencarian Peta</label>
            <input
              type="text"
              value={draft.mapQuery}
              onChange={(e) => setDraft({ ...draft, mapQuery: e.target.value })}
              className={inputClass}
            />
          </div>
          <div className="aspect-[16/11] w-full bg-slate-100 dark:bg-slate-800">
            <iframe
              title="Pratinjau Lokasi Showroom Gusmun"
              src={mapEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full h-full border-0"
            />
          </div>
        </motion.div>
      </div>
    </div>
  );
}

/* ============================================================
 * 5. PENGATURAN WEB & MEREK VIEW
 * ============================================================ */
interface SettingsBrandViewProps {
  settings: DashSiteSettings;
  darkMode: boolean;
  lang: Lang;
  onToggleDark: () => void;
  onToggleLang: () => void;
  onSaveSettings: (next: DashSiteSettings) => void;
  onToast: (kind: 'success' | 'info', text: string) => void;
}

export function SettingsBrandView({
  settings,
  darkMode,
  lang,
  onToggleDark,
  onToggleLang,
  onSaveSettings,
  onToast,
}: SettingsBrandViewProps) {
  const [draft, setDraft] = useState<DashSiteSettings>(settings);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#0D5466] dark:text-[#BC832A]">
            Identitas &amp; Tampilan
          </p>
          <h2 className="mt-1 text-[22px] sm:text-[26px] font-bold tracking-[-0.02em] text-[#0A242B] dark:text-white">
            Pengaturan Web &amp; Merek
          </h2>
        </div>
        <button
          type="button"
          onClick={() => {
            onSaveSettings(draft);
            onToast('success', 'Pengaturan merek & tampilan website berhasil disimpan.');
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0D5466] hover:bg-[#093E4B] active:scale-[0.98] text-white text-[13px] font-semibold transition-all cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          <span>Simpan Pengaturan</span>
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
          className="xl:col-span-7 rounded-2xl bg-white dark:bg-[#0B2A33] border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 space-y-5"
        >
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100 dark:border-slate-800/80">
            <GarasiKuMark className="w-12 h-10 shrink-0" />
            <div>
              <p className="text-[17px] font-extrabold tracking-tight text-[#0A242B] dark:text-white leading-none">
                {draft.brandName}
              </p>
              <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.06em] text-[#8F6018] dark:text-[#BC832A]">
                {draft.tagline}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Nama Brand</label>
              <input
                type="text"
                value={draft.brandName}
                onChange={(e) => setDraft({ ...draft, brandName: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Tagline Showroom</label>
              <input
                type="text"
                value={draft.tagline}
                onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Nomor WhatsApp Utama</label>
              <input
                type="text"
                value={draft.whatsappNumber}
                onChange={(e) => setDraft({ ...draft, whatsappNumber: e.target.value })}
                className={`${inputClass} font-mono-num`}
              />
            </div>
            <div>
              <label className={labelClass}>Email Showroom</label>
              <input
                type="email"
                value={draft.showroomEmail}
                onChange={(e) => setDraft({ ...draft, showroomEmail: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Akun Facebook</label>
              <input
                type="text"
                value={draft.facebookHandle}
                onChange={(e) => setDraft({ ...draft, facebookHandle: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Akun TikTok</label>
              <input
                type="text"
                value={draft.tiktokHandle}
                onChange={(e) => setDraft({ ...draft, tiktokHandle: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05, ease: EASE_OUT_EXPO }}
          className="xl:col-span-5 rounded-2xl bg-white dark:bg-[#0B2A33] border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 space-y-4"
        >
          <h3 className="text-[15px] font-bold text-[#0A242B] dark:text-white">
            Preferensi Tampilan
          </h3>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            <div className="py-3 flex items-center justify-between gap-4">
              <div>
                <p className="text-[13.5px] font-semibold text-[#0A242B] dark:text-white">
                  Tema Dashboard &amp; Web
                </p>
                <p className="text-[12px] text-slate-500 dark:text-slate-400">
                  Mode saat ini: {darkMode ? 'Gelap (Dark)' : 'Terang (Light)'}
                </p>
              </div>
              <button
                type="button"
                onClick={onToggleDark}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[12.5px] font-semibold text-[#0A242B] dark:text-white hover:border-[#0D5466] transition-colors cursor-pointer"
              >
                {darkMode ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-[#0D5466]" />}
                <span>{darkMode ? 'Terang' : 'Gelap'}</span>
              </button>
            </div>

            <div className="py-3 flex items-center justify-between gap-4">
              <div>
                <p className="text-[13.5px] font-semibold text-[#0A242B] dark:text-white">
                  Bahasa Default Website
                </p>
                <p className="text-[12px] text-slate-500 dark:text-slate-400">
                  Saat ini: {lang === 'ID' ? 'Bahasa Indonesia' : 'English'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onToggleLang();
                  setDraft({ ...draft, defaultLang: lang === 'ID' ? 'EN' : 'ID' });
                }}
                className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-[12.5px] font-mono-num font-bold text-[#0A242B] dark:text-white cursor-pointer"
              >
                {lang}
              </button>
            </div>

            <div className="py-3 flex items-center justify-between gap-4">
              <div>
                <p className="text-[13.5px] font-semibold text-[#0A242B] dark:text-white">
                  Auto-Slide Hero Banner
                </p>
                <p className="text-[12px] text-slate-500 dark:text-slate-400">
                  Putar otomatis unit unggulan di Beranda
                </p>
              </div>
              <SwitchToggle
                checked={draft.autoSlideHero}
                onChange={(val) => setDraft({ ...draft, autoSlideHero: val })}
                label="Aktifkan auto slide hero"
              />
            </div>

            <div className="py-3 flex items-center justify-between gap-4">
              <div>
                <p className="text-[13.5px] font-semibold text-[#0A242B] dark:text-white">
                  Widget Chat WhatsApp
                </p>
                <p className="text-[12px] text-slate-500 dark:text-slate-400">
                  Tampilkan tombol bulat WhatsApp di pojok
                </p>
              </div>
              <SwitchToggle
                checked={draft.showWhatsAppWidget}
                onChange={(val) => setDraft({ ...draft, showWhatsAppWidget: val })}
                label="Tampilkan widget WhatsApp"
              />
            </div>

            <div className="py-3 flex items-center justify-between gap-4">
              <div>
                <p className="text-[13.5px] font-semibold text-[#0A242B] dark:text-white">
                  Animasi Logo Merek Berjalan
                </p>
                <p className="text-[12px] text-slate-500 dark:text-slate-400">
                  Abu-abu saat berjalan, berwarna saat berhenti
                </p>
              </div>
              <SwitchToggle
                checked={draft.marqueeEnabled}
                onChange={(val) => setDraft({ ...draft, marqueeEnabled: val })}
                label="Aktifkan logo merek berjalan"
              />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Live BrandMarquee Preview */}
      {draft.marqueeEnabled && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
          className="rounded-2xl bg-white dark:bg-[#06181D] border border-slate-200/90 dark:border-slate-800 px-5 pb-6 overflow-hidden"
        >
          <BrandMarquee lang={lang} />
          <p className="mt-3 text-center text-[11.5px] text-slate-500 dark:text-slate-400">
            Arahkan kursor atau klik deretan logo di atas untuk melihat warna asli merek.
          </p>
        </motion.div>
      )}
    </div>
  );
}
