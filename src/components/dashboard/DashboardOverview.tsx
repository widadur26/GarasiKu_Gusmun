import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ResponsiveContainer,
  ComposedChart,
  AreaChart,
  Area,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import {
  ArrowUpRight,
  Download,
  Check,
  Target,
  Minus,
  Plus,
  ArrowUpDown,
} from 'lucide-react';
import { VehicleCategory, formatIDR, formatNumber } from '../../data/vehicles';
import {
  DashBooking,
  DashContactMessage,
  DashNotification,
  DashSellRequest,
  DashTestimonial,
  DashVehicleItem,
  DashboardMenuKey,
} from '../../data/dashboardMockData';
import { DeliveryRouteMonitor } from './DeliveryRouteMonitor';

interface DashboardOverviewProps {
  vehicles: DashVehicleItem[];
  bookings: DashBooking[];
  sellRequests: DashSellRequest[];
  messages: DashContactMessage[];
  testimonials: DashTestimonial[];
  notifications: DashNotification[];
  onNavigate: (menu: DashboardMenuKey) => void;
  onJumpNotification: (notif: DashNotification) => void;
  onToast: (kind: 'success' | 'info', text: string) => void;
}

type ScopeFilter = 'all' | VehicleCategory;
type TimeRange = '7d' | '30d' | 'all';
type MainChartMode = 'pricing' | 'activity' | 'year';
type DonutMode = 'brand' | 'status' | 'category';
type BrandBarMetric = 'total' | 'avg';
type UnitSortKey = 'price' | 'mileage' | 'year';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

const BRAND_PALETTE = [
  '#0D5466',
  '#BC832A',
  '#156C80',
  '#1F869E',
  '#9E6C20',
  '#1A4D5B',
];

const STATUS_COLORS: Record<string, string> = {
  Tersedia: '#0D5466',
  Dipesan: '#D97706',
  Terjual: '#16A34A',
};

const CATEGORY_COLORS: Record<string, string> = {
  Mobil: '#0D5466',
  Motor: '#BC832A',
};

export function useAnimatedCounter(target: number, durationMs = 520): number {
  const [display, setDisplay] = useState(target);

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setDisplay(target);
      return;
    }

    const startVal = display;
    const delta = target - startVal;
    if (Math.abs(delta) < 0.01) {
      setDisplay(target);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(startVal + delta * eased);
      if (t < 1) rafId = requestAnimationFrame(tick);
      else setDisplay(target);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, durationMs]);

  return display;
}

export function formatCompactIDR(value: number): string {
  if (value >= 1_000_000_000) {
    return `Rp ${(value / 1_000_000_000).toFixed(2).replace('.', ',')} M`;
  }
  if (value >= 1_000_000) {
    return `Rp ${(value / 1_000_000).toFixed(1).replace('.', ',')} Jt`;
  }
  return formatIDR(Math.round(value));
}

function formatRelative(ms: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diffSec < 60) return 'Baru saja';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} mnt lalu`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} jam lalu`;
  return new Date(ms).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });
}

function escapeCsvCell(val: string | number): string {
  const raw = String(val ?? '');
  const str = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function DashboardOverview({
  vehicles,
  bookings,
  sellRequests,
  messages,
  testimonials,
  notifications,
  onNavigate,
  onJumpNotification,
  onToast,
}: DashboardOverviewProps) {
  const [scope, setScope] = useState<ScopeFilter>('all');
  const [timeRange, setTimeRange] = useState<TimeRange>('7d');
  const [mainChartMode, setMainChartMode] = useState<MainChartMode>('pricing');
  const [donutMode, setDonutMode] = useState<DonutMode>('brand');
  const [activeDonutIdx, setActiveDonutIdx] = useState<number | null>(null);
  const [brandBarMetric, setBrandBarMetric] = useState<BrandBarMetric>('total');
  const [unitSort, setUnitSort] = useState<UnitSortKey>('price');
  const [csvDone, setCsvDone] = useState(false);
  const [monthlyTarget, setMonthlyTarget] = useState(12);

  const scopedUnits = useMemo(
    () => (scope === 'all' ? vehicles : vehicles.filter((v) => v.category === scope)),
    [vehicles, scope],
  );

  const cutoffMs = useMemo(() => {
    if (timeRange === 'all') return 0;
    const days = timeRange === '7d' ? 7 : 30;
    return Date.now() - days * 24 * 60 * 60 * 1000;
  }, [timeRange]);

  const rangedBookings = useMemo(
    () => (cutoffMs === 0 ? bookings : bookings.filter((b) => b.createdAtMs >= cutoffMs)),
    [bookings, cutoffMs],
  );
  const rangedSell = useMemo(
    () => (cutoffMs === 0 ? sellRequests : sellRequests.filter((s) => s.createdAtMs >= cutoffMs)),
    [sellRequests, cutoffMs],
  );
  const rangedMessages = useMemo(
    () => (cutoffMs === 0 ? messages : messages.filter((m) => m.createdAtMs >= cutoffMs)),
    [messages, cutoffMs],
  );

  const metrics = useMemo(() => {
    const activeStock = scopedUnits.filter((u) => u.availability !== 'terjual');
    const soldStock = scopedUnits.filter((u) => u.availability === 'terjual');
    const totalValuation = activeStock.reduce((a, u) => a + u.price, 0);
    const carValuation = activeStock
      .filter((u) => u.category === 'car')
      .reduce((a, u) => a + u.price, 0);
    const avgPrice = activeStock.length > 0 ? totalValuation / activeStock.length : 0;
    const carPct = totalValuation > 0 ? Math.round((carValuation / totalValuation) * 100) : 0;

    const pendingBookings = rangedBookings.filter((b) => b.status === 'menunggu').length;
    const confirmedBookings = rangedBookings.filter((b) => b.status === 'dikonfirmasi').length;
    const completedBookings = rangedBookings.filter((b) => b.status === 'selesai').length;
    const conversionPct =
      rangedBookings.length > 0
        ? Math.round(((confirmedBookings + completedBookings) / rangedBookings.length) * 100)
        : 0;

    const totalLeads = rangedBookings.length + rangedSell.length + rangedMessages.length;
    const unreadNotifs = notifications.filter((n) => !n.isRead).length;
    const avgRating =
      testimonials.length > 0
        ? testimonials.reduce((a, t) => a + t.rating, 0) / testimonials.length
        : 5;

    const readyRatioPct =
      scopedUnits.length > 0 ? Math.round((activeStock.length / scopedUnits.length) * 100) : 0;

    const achieved = completedBookings + soldStock.length;
    const targetPct = Math.min(100, Math.round((achieved / Math.max(1, monthlyTarget)) * 100));

    return {
      totalValuation,
      avgPrice,
      carPct,
      totalUnits: scopedUnits.length,
      activeCount: activeStock.length,
      soldCount: soldStock.length,
      carsCount: scopedUnits.filter((u) => u.category === 'car').length,
      motosCount: scopedUnits.filter((u) => u.category === 'motorcycle').length,
      readyRatioPct,
      pendingBookings,
      confirmedBookings,
      completedBookings,
      conversionPct,
      totalLeads,
      unreadNotifs,
      avgRating,
      achieved,
      targetPct,
    };
  }, [scopedUnits, rangedBookings, rangedSell, rangedMessages, notifications, testimonials, monthlyTarget]);

  const animValuation = useAnimatedCounter(metrics.totalValuation);
  const animUnits = useAnimatedCounter(metrics.totalUnits, 420);
  const animLeads = useAnimatedCounter(metrics.totalLeads, 420);
  const animUnread = useAnimatedCounter(metrics.unreadNotifs, 420);

  const pricingSeries = useMemo(
    () =>
      [...scopedUnits]
        .sort((a, b) => b.price - a.price)
        .map((u) => ({
          label: u.name.replace(/\s+\d{4}$/, '').split(' ').slice(0, 2).join(' '),
          fullName: u.name,
          hargaJuta: Number((u.price / 1_000_000).toFixed(1)),
          hargaRp: u.price,
          kmRibu: Number((u.mileageKm / 1000).toFixed(1)),
          mileageKm: u.mileageKm,
          year: u.year,
          status: u.availability,
        })),
    [scopedUnits],
  );

  const activitySeries = useMemo(() => {
    const numDays = timeRange === '7d' ? 7 : 14;
    const days: {
      dayKey: string;
      label: string;
      pesanan: number;
      penawaran: number;
      pesan: number;
    }[] = [];
    const today = new Date();
    for (let offset = numDays - 1; offset >= 0; offset--) {
      const d = new Date(today);
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - offset);
      days.push({
        dayKey: d.toISOString().slice(0, 10),
        label: d.toLocaleDateString('id-ID', {
          day: '2-digit',
          month: numDays > 7 ? 'short' : undefined,
          weekday: numDays <= 7 ? 'short' : undefined,
        }),
        pesanan: 0,
        penawaran: 0,
        pesan: 0,
      });
    }
    const map = new Map(days.map((d) => [d.dayKey, d]));
    const bump = (ms: number, key: 'pesanan' | 'penawaran' | 'pesan') => {
      const row = map.get(new Date(ms).toISOString().slice(0, 10));
      if (row) row[key] += 1;
    };
    rangedBookings.forEach((b) => bump(b.createdAtMs, 'pesanan'));
    rangedSell.forEach((s) => bump(s.createdAtMs, 'penawaran'));
    rangedMessages.forEach((m) => bump(m.createdAtMs, 'pesan'));
    return days;
  }, [rangedBookings, rangedSell, rangedMessages, timeRange]);

  const yearSeries = useMemo(() => {
    const map = new Map<number, { year: string; count: number; totalRp: number }>();
    scopedUnits.forEach((u) => {
      const prev = map.get(u.year) || { year: String(u.year), count: 0, totalRp: 0 };
      prev.count += 1;
      prev.totalRp += u.price;
      map.set(u.year, prev);
    });
    return Array.from(map.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([, item]) => ({
        year: item.year,
        jumlahUnit: item.count,
        rataHargaJuta: Number((item.totalRp / item.count / 1_000_000).toFixed(1)),
      }));
  }, [scopedUnits]);

  const donutData = useMemo(() => {
    const map = new Map<string, { value: number; totalRp: number }>();
    if (donutMode === 'status') {
      scopedUnits.forEach((u) => {
        const key =
          u.availability === 'dipesan'
            ? 'Dipesan'
            : u.availability === 'terjual'
            ? 'Terjual'
            : 'Tersedia';
        const prev = map.get(key) || { value: 0, totalRp: 0 };
        prev.value += 1;
        prev.totalRp += u.price;
        map.set(key, prev);
      });
      return Array.from(map.entries()).map(([name, d]) => ({
        name,
        ...d,
        color: STATUS_COLORS[name] || '#0D5466',
      }));
    }
    if (donutMode === 'category') {
      scopedUnits.forEach((u) => {
        const key = u.category === 'car' ? 'Mobil' : 'Motor';
        const prev = map.get(key) || { value: 0, totalRp: 0 };
        prev.value += 1;
        prev.totalRp += u.price;
        map.set(key, prev);
      });
      return Array.from(map.entries()).map(([name, d]) => ({
        name,
        ...d,
        color: CATEGORY_COLORS[name] || '#0D5466',
      }));
    }
    scopedUnits.forEach((u) => {
      const prev = map.get(u.brand) || { value: 0, totalRp: 0 };
      prev.value += 1;
      prev.totalRp += u.price;
      map.set(u.brand, prev);
    });
    return Array.from(map.entries())
      .sort((a, b) => b[1].value - a[1].value)
      .map(([name, d], idx) => ({
        name,
        ...d,
        color: BRAND_PALETTE[idx % BRAND_PALETTE.length],
      }));
  }, [scopedUnits, donutMode]);

  const brandBarData = useMemo(() => {
    const map = new Map<string, { brand: string; totalRp: number; count: number }>();
    scopedUnits.forEach((u) => {
      const prev = map.get(u.brand) || { brand: u.brand, totalRp: 0, count: 0 };
      prev.totalRp += u.price;
      prev.count += 1;
      map.set(u.brand, prev);
    });
    return Array.from(map.values())
      .map((item) => ({
        brand: item.brand,
        count: item.count,
        totalJuta: Number((item.totalRp / 1_000_000).toFixed(1)),
        avgJuta: Number((item.totalRp / item.count / 1_000_000).toFixed(1)),
      }))
      .sort((a, b) =>
        brandBarMetric === 'total' ? b.totalJuta - a.totalJuta : b.avgJuta - a.avgJuta,
      );
  }, [scopedUnits, brandBarMetric]);

  const pipeline = useMemo(() => {
    const pay = { cash: 0, kredit: 0, tukar_tambah: 0 };
    rangedBookings.forEach((b) => {
      pay[b.paymentMethod] += 1;
    });
    const total = rangedBookings.length;
    const confirmedPlus = metrics.confirmedBookings + metrics.completedBookings;
    return {
      payments: [
        { label: 'Pembelian Cash', count: pay.cash, color: 'bg-[#0D5466] dark:bg-[#BC832A]' },
        { label: 'Kredit / Cicilan', count: pay.kredit, color: 'bg-[#0D5466]' },
        { label: 'Tukar Tambah', count: pay.tukar_tambah, color: 'bg-[#BC832A]' },
      ],
      funnel: [
        {
          label: 'Pesanan Masuk',
          count: total,
          pct: total > 0 ? 100 : 0,
          bar: 'bg-[#0D5466] dark:bg-slate-400',
        },
        {
          label: 'Dikonfirmasi Showroom',
          count: confirmedPlus,
          pct: total > 0 ? Math.round((confirmedPlus / total) * 100) : 0,
          bar: 'bg-[#0D5466]',
        },
        {
          label: 'Transaksi Selesai',
          count: metrics.completedBookings,
          pct: total > 0 ? Math.round((metrics.completedBookings / total) * 100) : 0,
          bar: 'bg-emerald-600',
        },
      ],
    };
  }, [rangedBookings, metrics.confirmedBookings, metrics.completedBookings]);

  const rankedUnits = useMemo(() => {
    const copy = [...scopedUnits];
    if (unitSort === 'mileage') return copy.sort((a, b) => a.mileageKm - b.mileageKm);
    if (unitSort === 'year') return copy.sort((a, b) => b.year - a.year || b.price - a.price);
    return copy.sort((a, b) => b.price - a.price);
  }, [scopedUnits, unitSort]);

  const handleExportCsv = () => {
    const headers = ['Nama Unit', 'Merek', 'Kategori', 'Tahun', 'Harga (Rp)', 'Kilometer', 'Plat', 'Status'];
    const rows = scopedUnits.map((u) => [
      escapeCsvCell(u.name),
      escapeCsvCell(u.brand),
      escapeCsvCell(u.category === 'car' ? 'Mobil' : 'Motor'),
      escapeCsvCell(u.year),
      escapeCsvCell(u.price),
      escapeCsvCell(u.mileageKm),
      escapeCsvCell(u.plateCode),
      escapeCsvCell(u.availability),
    ]);
    const csv = '\uFEFF' + [headers, ...rows].map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `gusmun-laporan-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setCsvDone(true);
    onToast('success', 'Laporan inventaris berhasil diunduh sebagai file CSV.');
    window.setTimeout(() => setCsvDone(false), 2400);
  };

  const activeDonut =
    activeDonutIdx !== null && donutData[activeDonutIdx] ? donutData[activeDonutIdx] : null;
  const donutTotal = donutData.reduce((a, d) => a + d.value, 0);

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h2 className="text-[22px] sm:text-[26px] font-extrabold tracking-tight text-[#0D5466] dark:text-white leading-tight text-balance">
            Analitik &amp; Ringkasan Showroom
          </h2>
          <p className="text-[13.5px] text-[#64748B] dark:text-slate-400 mt-1">
            Seluruh menu website, katalog, operasional, dan hak akses tim terhubung dalam satu panel kendali Gusmun.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Category Scope */}
          <div className="inline-flex p-1 rounded-lg bg-slate-200/75 dark:bg-slate-800/90">
            {(
              [
                { k: 'all', l: 'Semua' },
                { k: 'car', l: 'Mobil' },
                { k: 'motorcycle', l: 'Motor' },
              ] as const
            ).map((item) => {
              const active = scope === item.k;
              return (
                <button
                  key={item.k}
                  type="button"
                  onClick={() => {
                    setScope(item.k);
                    setActiveDonutIdx(null);
                  }}
                  className={`relative px-3 py-1.5 rounded-md text-[12px] font-semibold whitespace-nowrap cursor-pointer ${
                    active ? 'text-[#0D5466] dark:text-white' : 'text-[#64748B] dark:text-slate-400'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="ov-scope-pill"
                      transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                      className="absolute inset-0 rounded-md bg-white dark:bg-[#0B2A33] shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{item.l}</span>
                </button>
              );
            })}
          </div>

          {/* Timeframe */}
          <div className="inline-flex p-1 rounded-lg bg-slate-200/75 dark:bg-slate-800/90">
            {(
              [
                { k: '7d', l: '7 Hari' },
                { k: '30d', l: '30 Hari' },
                { k: 'all', l: 'Semua' },
              ] as const
            ).map((item) => {
              const active = timeRange === item.k;
              return (
                <button
                  key={item.k}
                  type="button"
                  onClick={() => setTimeRange(item.k)}
                  className={`relative px-2.5 py-1.5 rounded-md text-[12px] font-semibold whitespace-nowrap cursor-pointer ${
                    active ? 'text-[#0D5466] dark:text-white' : 'text-[#64748B] dark:text-slate-400'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="ov-time-pill"
                      transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                      className="absolute inset-0 rounded-md bg-white dark:bg-[#0B2A33] shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{item.l}</span>
                </button>
              );
            })}
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0A242B] hover:border-[#0D5466] text-[12px] font-semibold text-[#0D5466] dark:text-slate-200 transition-colors whitespace-nowrap cursor-pointer"
          >
            {csvDone ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <Download className="w-3.5 h-3.5 text-[#0D5466] dark:text-[#BC832A]" />
            )}
            <span>{csvDone ? 'Diunduh' : 'Unduh CSV'}</span>
          </motion.button>
        </div>
      </div>

      {/* Unified 4-Column Executive KPI Strip */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
        className="rounded-xl bg-white dark:bg-[#0A242B] border border-slate-200/90 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200/80 dark:divide-slate-800 overflow-hidden"
      >
        <div className="p-5 flex flex-col justify-between gap-3">
          <div>
            <p className="text-[12px] font-semibold text-[#64748B] dark:text-slate-400">
              Nilai Stok Aktif
            </p>
            <p className="mt-2 text-[24px] font-extrabold tracking-tight text-[#0D5466] dark:text-white font-mono-num">
              {formatCompactIDR(animValuation)}
            </p>
            <p className="mt-1 text-[12px] text-[#64748B] dark:text-slate-400 tabular-nums">
              Rata-rata {formatCompactIDR(metrics.avgPrice)} / unit
            </p>
          </div>
          <div className="space-y-1">
            <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${metrics.carPct}%` }}
                transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
                className="h-full bg-[#0D5466]"
              />
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.max(0, 100 - metrics.carPct)}%` }}
                transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
                className="h-full bg-[#BC832A]"
              />
            </div>
            <p className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
              {metrics.carPct}% mobil · {100 - metrics.carPct}% motor
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('mobil')}
          className="text-left p-5 flex flex-col justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-900/50 transition-colors cursor-pointer group"
        >
          <div>
            <div className="flex items-center justify-between">
              <p className="text-[12px] font-semibold text-[#64748B] dark:text-slate-400">
                Total Unit Katalog
              </p>
              <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#0D5466] transition-colors" />
            </div>
            <p className="mt-2 text-[24px] font-extrabold tracking-tight text-[#0D5466] dark:text-white font-mono-num">
              {Math.round(animUnits)}{' '}
              <span className="text-[13.5px] font-semibold text-[#64748B]">unit</span>
            </p>
            <p className="mt-1 text-[12px] text-[#64748B] dark:text-slate-400 tabular-nums">
              {metrics.carsCount} mobil · {metrics.motosCount} motor · {metrics.soldCount} terjual
            </p>
          </div>
          <div className="space-y-1">
            <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: metrics.readyRatioPct / 100 }}
                transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
                style={{ transformOrigin: 'left center' }}
                className="h-full rounded-full bg-emerald-600"
              />
            </div>
            <p className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
              {metrics.readyRatioPct}% siap jual ({metrics.activeCount} aktif)
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('pesanan')}
          className="text-left p-5 flex flex-col justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-900/50 transition-colors cursor-pointer group"
        >
          <div>
            <div className="flex items-center justify-between">
              <p className="text-[12px] font-semibold text-[#64748B] dark:text-slate-400">
                Pipeline &amp; Leads
              </p>
              <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#0D5466] transition-colors" />
            </div>
            <div className="mt-2 flex items-baseline gap-2.5">
              <span className="text-[24px] font-extrabold tracking-tight text-[#0D5466] dark:text-[#BC832A] font-mono-num">
                {Math.round(animLeads)}
              </span>
              <span className="text-[12px] font-semibold text-emerald-600 dark:text-emerald-400 font-mono-num">
                {metrics.conversionPct}% konversi
              </span>
            </div>
            <p className="mt-1 text-[12px] text-[#64748B] dark:text-slate-400 tabular-nums">
              {metrics.pendingBookings} menunggu · {rangedSell.length} jual
            </p>
          </div>
          <div className="space-y-1">
            <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: Math.max(metrics.conversionPct / 100, 0.05) }}
                transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
                style={{ transformOrigin: 'left center' }}
                className="h-full rounded-full bg-[#0D5466]"
              />
            </div>
            <p className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
              {metrics.confirmedBookings} dikonfirmasi · {metrics.completedBookings} selesai
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('notifikasi')}
          className="text-left p-5 flex flex-col justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-900/50 transition-colors cursor-pointer group"
        >
          <div>
            <div className="flex items-center justify-between">
              <p className="text-[12px] font-semibold text-[#64748B] dark:text-slate-400">
                Notifikasi &amp; Kepuasan
              </p>
              <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#8F6018] dark:text-[#BC832A] transition-colors" />
            </div>
            <div className="mt-2 flex items-baseline gap-2.5">
              <span className="text-[24px] font-extrabold tracking-tight text-[#8F6018] dark:text-[#BC832A] font-mono-num">
                {Math.round(animUnread)}
              </span>
              <span className="text-[12px] font-semibold text-[#64748B] dark:text-slate-400">
                belum dibaca
              </span>
            </div>
            <p className="mt-1 text-[12px] text-[#64748B] dark:text-slate-400 tabular-nums">
              Rating {metrics.avgRating.toFixed(1)}/5 · {rangedMessages.length} pesan
            </p>
          </div>
          <div className="space-y-1">
            <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: metrics.avgRating / 5 }}
                transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
                style={{ transformOrigin: 'left center' }}
                className="h-full rounded-full bg-[#BC832A]"
              />
            </div>
            <p className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
              {testimonials.length} ulasan pembeli tampil
            </p>
          </div>
        </button>
      </motion.div>

      {/* Illustrative Delivery Route Monitor Card */}
      <DeliveryRouteMonitor compact onOpenFullView={() => onNavigate('pengantaran')} />

      {/* Main Chart Row */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, delay: 0.05, ease: EASE_OUT_EXPO }}
          className="xl:col-span-8 rounded-xl bg-white dark:bg-[#0A242B] border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 flex flex-col"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h3 className="text-[15.5px] font-bold text-[#0D5466] dark:text-white">
                {mainChartMode === 'pricing'
                  ? 'Komparasi Harga (Jt) & Kilometer (Ribu km)'
                  : mainChartMode === 'activity'
                  ? `Tren Aktivitas Pelanggan (${timeRange === '7d' ? '7 Hari' : '14 Hari'})`
                  : 'Sebaran Tahun Produksi & Rata-Rata Harga'}
              </h3>
              <p className="text-[12.5px] text-[#64748B] dark:text-slate-400 mt-0.5">
                {mainChartMode === 'pricing'
                  ? 'Area hijau teal menunjukkan harga jual · garis emas memetakan jarak tempuh unit'
                  : mainChartMode === 'activity'
                  ? 'Rekap harian pesanan unit, penawaran jual, dan pesan masuk'
                  : 'Jumlah stok per tahun produksi dan rata-rata valuasinya'}
              </p>
            </div>
            <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-slate-800/90 self-start sm:self-auto">
              {(
                [
                  { k: 'pricing', l: 'Harga & KM' },
                  { k: 'activity', l: 'Aktivitas' },
                  { k: 'year', l: 'Per Tahun' },
                ] as const
              ).map((tab) => {
                const active = mainChartMode === tab.k;
                return (
                  <button
                    key={tab.k}
                    type="button"
                    onClick={() => setMainChartMode(tab.k)}
                    className={`relative px-3 py-1 rounded-md text-[12px] font-semibold whitespace-nowrap cursor-pointer ${
                      active ? 'text-[#0D5466] dark:text-white' : 'text-[#64748B] dark:text-slate-400'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="ov-chart-tab"
                        transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                        className="absolute inset-0 rounded-md bg-white dark:bg-[#0B2A33] shadow-xs"
                      />
                    )}
                    <span className="relative z-10">{tab.l}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="h-[300px] w-full">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${mainChartMode}-${scope}-${timeRange}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="h-full w-full"
              >
                <ResponsiveContainer width="100%" height="100%">
                  {mainChartMode === 'pricing' ? (
                    <ComposedChart
                      data={pricingSeries}
                      margin={{ top: 10, right: 8, left: -8, bottom: 8 }}
                    >
                      <defs>
                        <linearGradient id="dashPriceFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#0D5466" stopOpacity={0.22} />
                          <stop offset="95%" stopColor="#0D5466" stopOpacity={0.01} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94A3B8" strokeOpacity={0.22} />
                      <XAxis
                        dataKey="label"
                        tick={{ fontSize: 11.5, fill: '#64748B' }}
                        axisLine={false}
                        tickLine={false}
                        interval={0}
                        angle={pricingSeries.length > 6 ? -18 : 0}
                        textAnchor={pricingSeries.length > 6 ? 'end' : 'middle'}
                        height={pricingSeries.length > 6 ? 48 : 30}
                      />
                      <YAxis
                        yAxisId="price"
                        tick={{ fontSize: 11.5, fill: '#64748B' }}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(v) => `${v} jt`}
                      />
                      <YAxis
                        yAxisId="km"
                        orientation="right"
                        tick={{ fontSize: 11, fill: '#94A3B8' }}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(v) => `${v}k`}
                      />
                      <Tooltip
                        cursor={{ stroke: '#0D5466', strokeWidth: 1, strokeDasharray: '4 4' }}
                        content={({ active, payload }) => {
                          if (!active || !payload?.length) return null;
                          const d = payload[0].payload as (typeof pricingSeries)[number];
                          return (
                            <div className="rounded-lg bg-[#0D5466] text-white px-3.5 py-2.5 shadow-xl border border-white/10 text-[12px] space-y-1">
                              <p className="font-bold text-[12.5px]">{d.fullName}</p>
                              <p className="font-mono-num text-[#BC832A] font-bold">{formatIDR(d.hargaRp)}</p>
                              <p className="font-mono-num text-[#E5BC74]">{formatNumber(d.mileageKm)} km</p>
                              <p className="text-white/70">Tahun {d.year} · <span className="capitalize text-white">{d.status}</span></p>
                            </div>
                          );
                        }}
                      />
                      <Area
                        yAxisId="price"
                        type="monotone"
                        dataKey="hargaJuta"
                        stroke="#0D5466"
                        strokeWidth={2.4}
                        fill="url(#dashPriceFill)"
                        activeDot={{ r: 5, fill: '#0D5466', stroke: '#fff', strokeWidth: 2 }}
                        animationDuration={650}
                      />
                      <Line
                        yAxisId="km"
                        type="monotone"
                        dataKey="kmRibu"
                        stroke="#BC832A"
                        strokeWidth={2}
                        strokeDasharray="5 4"
                        dot={{ r: 3.5, fill: '#BC832A', strokeWidth: 0 }}
                        activeDot={{ r: 5, fill: '#BC832A', stroke: '#fff', strokeWidth: 2 }}
                        animationDuration={750}
                      />
                    </ComposedChart>
                  ) : mainChartMode === 'activity' ? (
                    <AreaChart data={activitySeries} margin={{ top: 10, right: 12, left: -16, bottom: 4 }}>
                      <defs>
                        <linearGradient id="dashAct1" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#0D5466" stopOpacity={0.25} />
                          <stop offset="95%" stopColor="#0D5466" stopOpacity={0.01} />
                        </linearGradient>
                        <linearGradient id="dashAct2" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#BC832A" stopOpacity={0.22} />
                          <stop offset="95%" stopColor="#BC832A" stopOpacity={0.01} />
                        </linearGradient>
                        <linearGradient id="dashAct3" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#16A34A" stopOpacity={0.2} />
                          <stop offset="95%" stopColor="#16A34A" stopOpacity={0.01} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94A3B8" strokeOpacity={0.22} />
                      <XAxis dataKey="label" tick={{ fontSize: 11.5, fill: '#64748B' }} axisLine={false} tickLine={false} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11.5, fill: '#64748B' }} axisLine={false} tickLine={false} />
                      <Tooltip
                        content={({ active, payload, label }) => {
                          if (!active || !payload?.length) return null;
                          const d = payload[0].payload as (typeof activitySeries)[number];
                          return (
                            <div className="rounded-lg bg-[#0D5466] text-white px-3.5 py-2.5 shadow-xl border border-white/10 text-[12px] space-y-1">
                              <p className="font-bold">{label}</p>
                              <p className="text-[#E2B25D] tabular-nums">Pesanan: <strong>{d.pesanan}</strong></p>
                              <p className="text-[#E9C789] tabular-nums">Jual/TT: <strong>{d.penawaran}</strong></p>
                              <p className="text-emerald-300 tabular-nums">Pesan: <strong>{d.pesan}</strong></p>
                            </div>
                          );
                        }}
                      />
                      <Area type="monotone" dataKey="pesanan" stroke="#0D5466" strokeWidth={2.2} fill="url(#dashAct1)" animationDuration={600} />
                      <Area type="monotone" dataKey="penawaran" stroke="#BC832A" strokeWidth={2.2} fill="url(#dashAct2)" animationDuration={680} />
                      <Area type="monotone" dataKey="pesan" stroke="#16A34A" strokeWidth={2} fill="url(#dashAct3)" animationDuration={760} />
                    </AreaChart>
                  ) : (
                    <ComposedChart data={yearSeries} margin={{ top: 10, right: 10, left: -12, bottom: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94A3B8" strokeOpacity={0.22} />
                      <XAxis dataKey="year" tick={{ fontSize: 12, fill: '#64748B', fontWeight: 600 }} axisLine={false} tickLine={false} />
                      <YAxis yAxisId="c" allowDecimals={false} tick={{ fontSize: 11.5, fill: '#64748B' }} axisLine={false} tickLine={false} />
                      <YAxis yAxisId="a" orientation="right" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v} jt`} />
                      <Tooltip
                        content={({ active, payload }) => {
                          if (!active || !payload?.length) return null;
                          const d = payload[0].payload as (typeof yearSeries)[number];
                          return (
                            <div className="rounded-lg bg-[#0D5466] text-white px-3.5 py-2.5 shadow-xl border border-white/10 text-[12px] space-y-1">
                              <p className="font-bold">Tahun {d.year}</p>
                              <p className="font-mono-num text-[#E2B25D]">Jumlah: {d.jumlahUnit} unit</p>
                              <p className="font-mono-num text-[#E9C789]">Rata-rata: Rp {d.rataHargaJuta} Jt</p>
                            </div>
                          );
                        }}
                      />
                      <Bar yAxisId="c" dataKey="jumlahUnit" fill="#0D5466" radius={[6, 6, 0, 0]} barSize={32} animationDuration={650} />
                      <Line yAxisId="a" type="monotone" dataKey="rataHargaJuta" stroke="#BC832A" strokeWidth={2.4} dot={{ r: 4, fill: '#BC832A', strokeWidth: 0 }} animationDuration={750} />
                    </ComposedChart>
                  )}
                </ResponsiveContainer>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.section>

        {/* Interactive Donut */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, delay: 0.1, ease: EASE_OUT_EXPO }}
          className="xl:col-span-4 rounded-xl bg-white dark:bg-[#0A242B] border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 flex flex-col"
        >
          <div className="flex items-start justify-between gap-2 mb-3">
            <div>
              <h3 className="text-[15.5px] font-bold text-[#0D5466] dark:text-white">
                Komposisi Stok
              </h3>
              <p className="text-[12px] text-[#64748B] dark:text-slate-400">
                Arahkan kursor untuk detail nilai
              </p>
            </div>
            <div className="inline-flex p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800/90">
              {(
                [
                  { k: 'brand', l: 'Merek' },
                  { k: 'status', l: 'Status' },
                  { k: 'category', l: 'Tipe' },
                ] as const
              ).map((tab) => {
                const active = donutMode === tab.k;
                return (
                  <button
                    key={tab.k}
                    type="button"
                    onClick={() => {
                      setDonutMode(tab.k);
                      setActiveDonutIdx(null);
                    }}
                    className={`relative px-2 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                      active ? 'text-[#0D5466] dark:text-white' : 'text-[#64748B] dark:text-slate-400'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="ov-donut-tab"
                        transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                        className="absolute inset-0 rounded-md bg-white dark:bg-[#0B2A33] shadow-xs"
                      />
                    )}
                    <span className="relative z-10">{tab.l}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="relative h-[200px] w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={donutData}
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={82}
                  paddingAngle={2.5}
                  dataKey="value"
                  stroke="none"
                  animationDuration={620}
                  onMouseEnter={(_, idx) => setActiveDonutIdx(idx)}
                  onMouseLeave={() => setActiveDonutIdx(null)}
                >
                  {donutData.map((entry, idx) => (
                    <Cell
                      key={entry.name}
                      fill={entry.color}
                      opacity={activeDonutIdx === null || activeDonutIdx === idx ? 1 : 0.38}
                    />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-8">
              <span className="text-[22px] font-extrabold text-[#0D5466] dark:text-white font-mono-num leading-none">
                {activeDonut ? activeDonut.value : donutTotal}
              </span>
              <span className="mt-1 text-[11px] font-semibold text-[#64748B] dark:text-slate-400 truncate max-w-[110px]">
                {activeDonut
                  ? `${activeDonut.name} (${Math.round((activeDonut.value / Math.max(1, donutTotal)) * 100)}%)`
                  : 'Total Unit'}
              </span>
              {activeDonut && (
                <span className="mt-0.5 text-[10.5px] font-mono-num font-bold text-[#0D5466] dark:text-[#BC832A]">
                  {formatCompactIDR(activeDonut.totalRp)}
                </span>
              )}
            </div>
          </div>

          <div className="mt-2 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
            {donutData.map((item, idx) => {
              const pct = Math.round((item.value / Math.max(1, donutTotal)) * 100);
              return (
                <div
                  key={item.name}
                  onMouseEnter={() => setActiveDonutIdx(idx)}
                  onMouseLeave={() => setActiveDonutIdx(null)}
                  className={`flex items-center justify-between text-[12px] px-1.5 py-0.5 rounded-md transition-colors cursor-default ${
                    activeDonutIdx === idx ? 'bg-slate-100/80 dark:bg-slate-800/70' : ''
                  }`}
                >
                  <span className="inline-flex items-center gap-2 text-[#334155] dark:text-slate-300 font-medium">
                    <span className="w-2.5 h-2.5 rounded-xs shrink-0" style={{ backgroundColor: item.color }} />
                    <span>{item.name}</span>
                  </span>
                  <span className="font-mono-num font-semibold text-[#0D5466] dark:text-white">
                    {item.value} u <span className="text-[#64748B] font-normal">({pct}%)</span>
                  </span>
                </div>
              );
            })}
          </div>
        </motion.section>
      </div>

      {/* Mid Grid: Brand Valuation + Monthly Target / Funnel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, delay: 0.14, ease: EASE_OUT_EXPO }}
          className="xl:col-span-6 rounded-xl bg-white dark:bg-[#0A242B] border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-[15.5px] font-bold text-[#0D5466] dark:text-white">
                {brandBarMetric === 'total' ? 'Valuasi Stok per Merek' : 'Rata-Rata Harga per Merek'}
              </h3>
              <p className="text-[12.5px] text-[#64748B] dark:text-slate-400">
                Dalam satuan Juta Rupiah
              </p>
            </div>
            <div className="inline-flex p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800/90 self-start">
              {(
                [
                  { k: 'total', l: 'Total Nilai' },
                  { k: 'avg', l: 'Rata-Rata' },
                ] as const
              ).map((tab) => {
                const active = brandBarMetric === tab.k;
                return (
                  <button
                    key={tab.k}
                    type="button"
                    onClick={() => setBrandBarMetric(tab.k)}
                    className={`relative px-2.5 py-1 rounded-md text-[11.5px] font-semibold cursor-pointer ${
                      active ? 'text-[#0D5466] dark:text-white' : 'text-[#64748B] dark:text-slate-400'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="ov-brand-tab"
                        transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                        className="absolute inset-0 rounded-md bg-white dark:bg-[#0B2A33] shadow-xs"
                      />
                    )}
                    <span className="relative z-10">{tab.l}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={brandBarData} layout="vertical" margin={{ top: 4, right: 20, left: 6, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#94A3B8" strokeOpacity={0.22} />
                <XAxis type="number" tick={{ fontSize: 11.5, fill: '#64748B' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v} jt`} />
                <YAxis type="category" dataKey="brand" width={78} tick={{ fontSize: 12, fill: '#475569', fontWeight: 600 }} axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ fill: 'rgba(13, 84, 102, 0.08)' }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const d = payload[0].payload as (typeof brandBarData)[number];
                    return (
                      <div className="rounded-lg bg-[#0D5466] text-white px-3.5 py-2.5 shadow-xl text-[12px]">
                        <p className="font-bold">{d.brand} · {d.count} unit</p>
                        <p className="font-mono-num text-[#E2B25D]">Total: Rp {d.totalJuta} Jt</p>
                        <p className="font-mono-num text-[#E9C789]">Rata-rata: Rp {d.avgJuta} Jt</p>
                      </div>
                    );
                  }}
                />
                <Bar dataKey={brandBarMetric === 'total' ? 'totalJuta' : 'avgJuta'} radius={[0, 6, 6, 0]} barSize={22} animationDuration={680}>
                  {brandBarData.map((entry, idx) => (
                    <Cell key={entry.brand} fill={idx === 0 ? '#0D5466' : idx === 1 ? '#1F869E' : '#BC832A'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, delay: 0.18, ease: EASE_OUT_EXPO }}
          className="xl:col-span-6 rounded-xl bg-white dark:bg-[#0A242B] border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 flex flex-col justify-between gap-5"
        >
          <div className="space-y-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-[#8F6018] dark:text-[#BC832A] shrink-0" />
                <div>
                  <h3 className="text-[14.5px] font-bold text-[#0D5466] dark:text-white leading-tight">
                    Target Penjualan Bulanan
                  </h3>
                  <p className="text-[11.5px] text-[#64748B] dark:text-slate-400">
                    Unit terjual &amp; transaksi selesai
                  </p>
                </div>
              </div>
              <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 p-1">
                <button
                  type="button"
                  onClick={() => setMonthlyTarget((t) => Math.max(2, t - 1))}
                  aria-label="Kurangi target"
                  className="w-6 h-6 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="font-mono-num text-[12px] font-bold px-2">{monthlyTarget} unit</span>
                <button
                  type="button"
                  onClick={() => setMonthlyTarget((t) => Math.min(100, t + 1))}
                  aria-label="Tambah target"
                  className="w-6 h-6 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between text-[12px]">
              <span className="font-mono-num font-bold text-[#0D5466] dark:text-white">
                Tercapai: {metrics.achieved} / {monthlyTarget} unit
              </span>
              <span className="font-mono-num font-bold text-[#0D5466] dark:text-[#BC832A]">
                {metrics.targetPct}%
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: Math.max(metrics.targetPct / 100, 0.03) }}
                transition={{ duration: 0.72, ease: EASE_OUT_EXPO }}
                style={{ transformOrigin: 'left center' }}
                className="h-full rounded-full bg-[#0D5466]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-3">
              <p className="text-[12.5px] font-bold text-[#0D5466] dark:text-white">Funnel Konversi</p>
              {pipeline.funnel.map((s, idx) => (
                <div key={s.label} className="space-y-1">
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="text-[#475569] dark:text-slate-300">{s.label}</span>
                    <span className="font-mono-num font-semibold text-[#0D5466] dark:text-white">
                      {s.count} <span className="text-[#64748B] font-normal">({s.pct}%)</span>
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <motion.div
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: Math.max(s.pct / 100, s.count > 0 ? 0.05 : 0) }}
                      transition={{ duration: 0.65, delay: 0.08 + idx * 0.06, ease: EASE_OUT_EXPO }}
                      style={{ transformOrigin: 'left center' }}
                      className={`h-full rounded-full ${s.bar}`}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="space-y-3">
              <p className="text-[12.5px] font-bold text-[#0D5466] dark:text-white">Metode Bayar</p>
              {pipeline.payments.map((row, idx) => {
                const pct =
                  rangedBookings.length > 0 ? Math.round((row.count / rangedBookings.length) * 100) : 0;
                return (
                  <div key={row.label} className="space-y-1">
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="text-[#475569] dark:text-slate-300">{row.label}</span>
                      <span className="font-mono-num font-semibold text-[#0D5466] dark:text-white">
                        {row.count} <span className="text-[#64748B] font-normal">({pct}%)</span>
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <motion.div
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: Math.max(pct / 100, row.count > 0 ? 0.05 : 0) }}
                        transition={{ duration: 0.65, delay: 0.1 + idx * 0.06, ease: EASE_OUT_EXPO }}
                        style={{ transformOrigin: 'left center' }}
                        className={`h-full rounded-full ${row.color}`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.section>
      </div>

      {/* Sortable Priority Matrix */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38, delay: 0.22, ease: EASE_OUT_EXPO }}
        className="rounded-xl bg-white dark:bg-[#0A242B] border border-slate-200/90 dark:border-slate-800 overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-[14.5px] font-bold text-[#0D5466] dark:text-white">
              Matriks Prioritas Inventaris
            </h3>
            <p className="text-[12px] text-[#64748B] dark:text-slate-400">
              Klik baris untuk langsung membuka manajemen unit terkait
            </p>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            {(
              [
                { k: 'price', l: 'Harga Tertinggi' },
                { k: 'mileage', l: 'KM Terendah' },
                { k: 'year', l: 'Tahun Terbaru' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.k}
                type="button"
                onClick={() => setUnitSort(opt.k)}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11.5px] font-semibold border transition-colors cursor-pointer ${
                  unitSort === opt.k
                    ? 'bg-[#0D5466] border-[#0D5466] text-white dark:bg-[#0D5466] dark:border-[#0D5466]'
                    : 'bg-white dark:bg-[#0B2A33] border-slate-200 dark:border-slate-700 text-[#475569] dark:text-slate-300 hover:border-[#0D5466]'
                }`}
              >
                <ArrowUpDown className="w-3 h-3" />
                <span>{opt.l}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-[11.5px] font-semibold text-[#64748B] dark:text-slate-400">
                <th className="py-2.5 px-5">Kendaraan</th>
                <th className="py-2.5 px-3">Tahun &amp; Plat</th>
                <th className="py-2.5 px-3 text-right">Kilometer</th>
                <th className="py-2.5 px-3 text-right">Harga Jual</th>
                <th className="py-2.5 px-5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-[13px]">
              {rankedUnits.slice(0, 6).map((u) => (
                <tr
                  key={u.id}
                  onClick={() => onNavigate(u.category === 'car' ? 'mobil' : 'motor')}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
                >
                  <td className="py-3 px-5">
                    <div className="flex items-center gap-3">
                      <img
                        src={u.image}
                        alt={u.name}
                        referrerPolicy="no-referrer"
                        className="w-11 h-8 rounded-md object-cover shrink-0 bg-slate-200 dark:bg-slate-800"
                      />
                      <div className="min-w-0">
                        <p className="font-semibold text-[#0D5466] dark:text-white truncate">{u.name}</p>
                        <p className="text-[11.5px] text-[#64748B] dark:text-slate-400">
                          {u.brand} · {u.category === 'car' ? 'Mobil' : 'Motor'}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-3 font-mono-num text-[12px] text-[#475569] dark:text-slate-300 whitespace-nowrap">
                    {u.year} · {u.plateCode}
                  </td>
                  <td className="py-3 px-3 text-right font-mono-num text-[12.5px] text-[#475569] dark:text-slate-300 whitespace-nowrap">
                    {formatNumber(u.mileageKm)} km
                  </td>
                  <td className="py-3 px-3 text-right font-mono-num font-bold text-[#0D5466] dark:text-white whitespace-nowrap">
                    {formatIDR(u.price)}
                  </td>
                  <td className="py-3 px-5 text-right whitespace-nowrap">
                    <span
                      className={`text-[12px] font-semibold capitalize ${
                        u.availability === 'tersedia'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : u.availability === 'dipesan'
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-slate-500'
                      }`}
                    >
                      {u.availability}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.section>

      {/* Bottom Operational Feed */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <section className="xl:col-span-7 rounded-xl bg-white dark:bg-[#0A242B] border border-slate-200/90 dark:border-slate-800 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <h3 className="text-[14.5px] font-bold text-[#0D5466] dark:text-white">
              Pesanan &amp; Jadwal Cek Terbaru
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('pesanan')}
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#0D5466] dark:text-[#BC832A] hover:underline cursor-pointer"
            >
              <span>Kelola Semua</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80 text-[13px]">
            {bookings.slice(0, 4).map((bk) => (
              <div
                key={bk.id}
                onClick={() => onNavigate('pesanan')}
                className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-[#0D5466] dark:text-white truncate">{bk.vehicleName}</p>
                  <p className="text-[11.5px] text-[#64748B] dark:text-slate-400">
                    {bk.customerName} · {bk.visitDate} · {bk.paymentMethod.replace('_', ' ')}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-mono-num font-bold text-[#0D5466] dark:text-white">
                    {formatCompactIDR(bk.vehiclePrice)}
                  </p>
                  <p
                    className={`text-[11.5px] font-semibold capitalize ${
                      bk.status === 'dikonfirmasi' || bk.status === 'selesai'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : bk.status === 'menunggu'
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-slate-500'
                    }`}
                  >
                    {bk.status}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="xl:col-span-5 rounded-xl bg-white dark:bg-[#0A242B] border border-slate-200/90 dark:border-slate-800 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <h3 className="text-[14.5px] font-bold text-[#0D5466] dark:text-white">
              Notifikasi Terbaru
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('notifikasi')}
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#0D5466] dark:text-[#BC832A] hover:underline cursor-pointer"
            >
              <span>Lihat Semua</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {notifications.slice(0, 4).map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => onJumpNotification(n)}
                className={`w-full text-left px-5 py-3.5 transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40 cursor-pointer ${
                  n.isRead ? '' : 'bg-[#BC832A]/12 dark:bg-[#BC832A]/10'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[13px] font-semibold text-[#0D5466] dark:text-white truncate">
                    {n.title}
                  </p>
                  <span className="text-[11px] font-mono-num text-[#64748B] whitespace-nowrap shrink-0">
                    {formatRelative(n.createdAtMs)}
                  </span>
                </div>
                <p className="text-[12px] text-[#64748B] dark:text-slate-400 line-clamp-1 mt-0.5">
                  {n.body}
                </p>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
