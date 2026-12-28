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
  Database,
  Loader2,
  Download,
  Check,
  Target,
  Minus,
  Plus,
  ArrowUpDown,
} from 'lucide-react';
import { VEHICLE_UNITS, VehicleCategory, formatIDR, formatNumber } from '../data/vehicles';
import {
  AdminNotificationRecord,
  ContactMessageRecord,
  SellRequestRecord,
  TestimonialRecord,
  VehicleBookingRecord,
  VehicleListingRecord,
} from '../firebase';
import type { AdminTabKey } from './AdminDashboard';

interface AdminAnalyticsViewProps {
  vehicles: VehicleListingRecord[];
  bookings: VehicleBookingRecord[];
  sellRequests: SellRequestRecord[];
  messages: ContactMessageRecord[];
  testimonials: TestimonialRecord[];
  notifications: AdminNotificationRecord[];
  loadingData: boolean;
  seedingDefaults: boolean;
  onSeedDefaults: () => void;
  onNavigateTab: (tab: AdminTabKey) => void;
  onJumpNotification: (notif: AdminNotificationRecord) => void;
}

type ScopeFilter = 'all' | VehicleCategory;
type TimeRange = '7d' | '30d' | 'all';
type MainChartMode = 'pricing' | 'activity' | 'year';
type DonutMode = 'brand' | 'status' | 'category';
type BrandBarMetric = 'total' | 'avg';
type UnitSortKey = 'price' | 'mileage' | 'year';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];
const MONTHLY_TARGET_KEY = 'gusmun_admin_monthly_target_v1';

const BRAND_PALETTE = [
  '#1A2B4C',
  '#0B4FFF',
  '#FF5500',
  '#0F766E',
  '#475569',
  '#D97706',
  '#2563EB',
];

const STATUS_COLORS: Record<string, string> = {
  Tersedia: '#0B4FFF',
  Dipesan: '#D97706',
  Terjual: '#16A34A',
};

const CATEGORY_COLORS: Record<string, string> = {
  Mobil: '#1A2B4C',
  Motor: '#FF5500',
};

function useAnimatedValue(target: number, durationMs = 540): number {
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
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplay(target);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, durationMs]);

  return display;
}

function formatCompactIDR(value: number): string {
  if (value >= 1_000_000_000) {
    return `Rp ${(value / 1_000_000_000).toFixed(2).replace('.', ',')} M`;
  }
  if (value >= 1_000_000) {
    return `Rp ${(value / 1_000_000).toFixed(1).replace('.', ',')} Jt`;
  }
  return formatIDR(Math.round(value));
}

function formatShortDate(ms: number): string {
  return new Date(ms).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
  });
}

function formatRelative(ms: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diffSec < 60) return 'Baru saja';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} mnt lalu`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} jam lalu`;
  return formatShortDate(ms);
}

function escapeCsvCell(val: string | number): string {
  const raw = String(val ?? '');
  const str = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

interface NormalizedUnit {
  id: string;
  name: string;
  shortName: string;
  brand: string;
  year: number;
  category: VehicleCategory;
  price: number;
  mileageKm: number;
  plateCode: string;
  image: string;
  availability: 'tersedia' | 'dipesan' | 'terjual';
  isPublished: boolean;
}

export function AdminAnalyticsView({
  vehicles,
  bookings,
  sellRequests,
  messages,
  testimonials,
  notifications,
  loadingData,
  seedingDefaults,
  onSeedDefaults,
  onNavigateTab,
  onJumpNotification,
}: AdminAnalyticsViewProps) {
  const [scope, setScope] = useState<ScopeFilter>('all');
  const [timeRange, setTimeRange] = useState<TimeRange>('7d');
  const [mainChartMode, setMainChartMode] = useState<MainChartMode>('pricing');
  const [donutMode, setDonutMode] = useState<DonutMode>('brand');
  const [activeDonutIdx, setActiveDonutIdx] = useState<number | null>(null);
  const [brandBarMetric, setBrandBarMetric] = useState<BrandBarMetric>('total');
  const [unitSort, setUnitSort] = useState<UnitSortKey>('price');
  const [csvExported, setCsvExported] = useState(false);
  const [monthlyTarget, setMonthlyTarget] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem(MONTHLY_TARGET_KEY));
      return saved >= 1 && saved <= 100 ? saved : 12;
    } catch {
      return 12;
    }
  });

  const updateMonthlyTarget = (delta: number) => {
    setMonthlyTarget((prev) => {
      const next = Math.min(100, Math.max(2, prev + delta));
      try {
        localStorage.setItem(MONTHLY_TARGET_KEY, String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  // Normalize live Firestore vehicles or fallback to bundled 9 showroom units
  const normalizedUnits = useMemo<NormalizedUnit[]>(() => {
    if (vehicles.length > 0) {
      return vehicles.map((v) => ({
        id: v.id,
        name: v.name,
        shortName: v.name.replace(/\s+\d{4}$/, '').split(' ').slice(0, 2).join(' '),
        brand: v.brand,
        year: v.year,
        category: v.category,
        price: v.price,
        mileageKm: v.mileageKm,
        plateCode: v.plateCode,
        image: v.image,
        availability: v.availability,
        isPublished: v.isPublished,
      }));
    }
    return VEHICLE_UNITS.map((u) => ({
      id: u.id,
      name: u.name,
      shortName: u.name.replace(/\s+\d{4}$/, '').split(' ').slice(0, 2).join(' '),
      brand: u.brand,
      year: u.year,
      category: u.category,
      price: u.price,
      mileageKm: u.mileageKm,
      plateCode: u.plateCode,
      image: u.image,
      availability: u.availability || 'tersedia',
      isPublished: true,
    }));
  }, [vehicles]);

  const scopedUnits = useMemo(
    () =>
      scope === 'all'
        ? normalizedUnits
        : normalizedUnits.filter((u) => u.category === scope),
    [normalizedUnits, scope],
  );

  // Filter leads by selected timeframe
  const cutoffMs = useMemo(() => {
    if (timeRange === 'all') return 0;
    const days = timeRange === '7d' ? 7 : 30;
    return Date.now() - days * 24 * 60 * 60 * 1000;
  }, [timeRange]);

  const rangedBookings = useMemo(
    () => (cutoffMs === 0 ? bookings : bookings.filter((b) => b.createdAtMs >= cutoffMs)),
    [bookings, cutoffMs],
  );
  const rangedSellRequests = useMemo(
    () => (cutoffMs === 0 ? sellRequests : sellRequests.filter((s) => s.createdAtMs >= cutoffMs)),
    [sellRequests, cutoffMs],
  );
  const rangedMessages = useMemo(
    () => (cutoffMs === 0 ? messages : messages.filter((m) => m.createdAtMs >= cutoffMs)),
    [messages, cutoffMs],
  );

  // Core executive KPIs
  const metrics = useMemo(() => {
    const activeStock = scopedUnits.filter((u) => u.availability !== 'terjual');
    const soldStock = scopedUnits.filter((u) => u.availability === 'terjual');
    const totalValuation = activeStock.reduce((acc, u) => acc + u.price, 0);
    const carValuation = activeStock
      .filter((u) => u.category === 'car')
      .reduce((acc, u) => acc + u.price, 0);
    const avgPrice = activeStock.length > 0 ? totalValuation / activeStock.length : 0;
    const carsCount = scopedUnits.filter((u) => u.category === 'car').length;
    const motosCount = scopedUnits.filter((u) => u.category === 'motorcycle').length;
    const carValuationPct =
      totalValuation > 0 ? Math.round((carValuation / totalValuation) * 100) : 0;

    const pendingBookings = rangedBookings.filter((b) => b.status === 'menunggu').length;
    const confirmedBookings = rangedBookings.filter((b) => b.status === 'dikonfirmasi').length;
    const completedBookings = rangedBookings.filter((b) => b.status === 'selesai').length;
    const activeOrDoneBookings = confirmedBookings + completedBookings;
    const conversionPct =
      rangedBookings.length > 0
        ? Math.round((activeOrDoneBookings / rangedBookings.length) * 100)
        : 0;

    const totalLeads = rangedBookings.length + rangedSellRequests.length + rangedMessages.length;
    const unreadNotifs = notifications.filter((n) => !n.isRead).length;
    const avgRating =
      testimonials.length > 0
        ? testimonials.reduce((acc, t) => acc + t.rating, 0) / testimonials.length
        : 5.0;

    const readyRatioPct =
      scopedUnits.length > 0 ? Math.round((activeStock.length / scopedUnits.length) * 100) : 0;

    const dealProgressCount = completedBookings + soldStock.length;
    const targetProgressPct = Math.min(
      100,
      Math.round((dealProgressCount / Math.max(1, monthlyTarget)) * 100),
    );

    return {
      totalValuation,
      avgPrice,
      carValuationPct,
      totalUnits: scopedUnits.length,
      activeCount: activeStock.length,
      soldCount: soldStock.length,
      readyRatioPct,
      carsCount,
      motosCount,
      pendingBookings,
      confirmedBookings,
      completedBookings,
      conversionPct,
      totalLeads,
      unreadNotifs,
      avgRating,
      dealProgressCount,
      targetProgressPct,
    };
  }, [
    scopedUnits,
    rangedBookings,
    rangedSellRequests,
    rangedMessages,
    notifications,
    testimonials,
    monthlyTarget,
  ]);

  const animValuation = useAnimatedValue(metrics.totalValuation);
  const animUnits = useAnimatedValue(metrics.totalUnits, 420);
  const animLeads = useAnimatedValue(metrics.totalLeads, 420);
  const animUnread = useAnimatedValue(metrics.unreadNotifs, 420);

  // Chart 1A: Dual-Axis Price (Juta Rp) + Mileage (Ribu km) ComposedChart
  const pricingSeries = useMemo(() => {
    return [...scopedUnits]
      .sort((a, b) => b.price - a.price)
      .map((u) => ({
        label: u.shortName,
        fullName: u.name,
        hargaJuta: Number((u.price / 1_000_000).toFixed(1)),
        hargaRp: u.price,
        kmRibu: Number((u.mileageKm / 1000).toFixed(1)),
        mileageKm: u.mileageKm,
        year: u.year,
        status: u.availability,
      }));
  }, [scopedUnits]);

  // Chart 1B: Real Activity Timeline over 7d or 14/30d buckets
  const activitySeries = useMemo(() => {
    const numDays = timeRange === '7d' ? 7 : 14;
    const days: {
      dayKey: string;
      label: string;
      pesanan: number;
      penawaran: number;
      pesan: number;
      total: number;
    }[] = [];
    const now = new Date();
    for (let offset = numDays - 1; offset >= 0; offset--) {
      const d = new Date(now);
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - offset);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: numDays > 7 ? 'short' : undefined,
        weekday: numDays <= 7 ? 'short' : undefined,
      });
      days.push({ dayKey: key, label, pesanan: 0, penawaran: 0, pesan: 0, total: 0 });
    }
    const map = new Map(days.map((item) => [item.dayKey, item]));

    const bucket = (ms: number, field: 'pesanan' | 'penawaran' | 'pesan') => {
      const key = new Date(ms).toISOString().slice(0, 10);
      const entry = map.get(key);
      if (entry) {
        entry[field] += 1;
        entry.total += 1;
      }
    };

    rangedBookings.forEach((b) => bucket(b.createdAtMs, 'pesanan'));
    rangedSellRequests.forEach((s) => bucket(s.createdAtMs, 'penawaran'));
    rangedMessages.forEach((m) => bucket(m.createdAtMs, 'pesan'));
    return days;
  }, [rangedBookings, rangedSellRequests, rangedMessages, timeRange]);

  // Chart 1C: Stock Distribution & Average Valuation by Production Year
  const yearDistributionSeries = useMemo(() => {
    const map = new Map<number, { year: string; count: number; totalPrice: number }>();
    scopedUnits.forEach((u) => {
      const prev = map.get(u.year) || { year: String(u.year), count: 0, totalPrice: 0 };
      prev.count += 1;
      prev.totalPrice += u.price;
      map.set(u.year, prev);
    });
    return Array.from(map.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([, item]) => ({
        year: item.year,
        jumlahUnit: item.count,
        rataHargaJuta: Number((item.totalPrice / item.count / 1_000_000).toFixed(1)),
      }));
  }, [scopedUnits]);

  // Chart 2: 3-Mode Interactive Donut (Brand / Status / Category)
  const donutData = useMemo(() => {
    if (donutMode === 'status') {
      const map = new Map<string, { value: number; totalRp: number }>();
      scopedUnits.forEach((u) => {
        const label =
          u.availability === 'dipesan'
            ? 'Dipesan'
            : u.availability === 'terjual'
            ? 'Terjual'
            : 'Tersedia';
        const prev = map.get(label) || { value: 0, totalRp: 0 };
        prev.value += 1;
        prev.totalRp += u.price;
        map.set(label, prev);
      });
      return Array.from(map.entries()).map(([name, d]) => ({
        name,
        value: d.value,
        totalRp: d.totalRp,
        color: STATUS_COLORS[name] || '#0B4FFF',
      }));
    }

    if (donutMode === 'category') {
      const map = new Map<string, { value: number; totalRp: number }>();
      scopedUnits.forEach((u) => {
        const label = u.category === 'car' ? 'Mobil' : 'Motor';
        const prev = map.get(label) || { value: 0, totalRp: 0 };
        prev.value += 1;
        prev.totalRp += u.price;
        map.set(label, prev);
      });
      return Array.from(map.entries()).map(([name, d]) => ({
        name,
        value: d.value,
        totalRp: d.totalRp,
        color: CATEGORY_COLORS[name] || '#1A2B4C',
      }));
    }

    const brandMap = new Map<string, { value: number; totalRp: number }>();
    scopedUnits.forEach((u) => {
      const prev = brandMap.get(u.brand) || { value: 0, totalRp: 0 };
      prev.value += 1;
      prev.totalRp += u.price;
      brandMap.set(u.brand, prev);
    });
    return Array.from(brandMap.entries())
      .sort((a, b) => b[1].value - a[1].value)
      .map(([name, d], idx) => ({
        name,
        value: d.value,
        totalRp: d.totalRp,
        color: BRAND_PALETTE[idx % BRAND_PALETTE.length],
      }));
  }, [scopedUnits, donutMode]);

  // Chart 3: Brand Valuation (Total vs Avg Price)
  const brandValuationData = useMemo(() => {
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

  // Chart 4: Payment Breakdown & Conversion Funnel
  const pipelineData = useMemo(() => {
    const paymentCounts = { cash: 0, kredit: 0, tukar_tambah: 0 };
    rangedBookings.forEach((b) => {
      if (b.paymentMethod in paymentCounts) paymentCounts[b.paymentMethod] += 1;
    });

    const totalBk = rangedBookings.length;
    const confirmedPlus = metrics.confirmedBookings + metrics.completedBookings;

    return {
      paymentRows: [
        {
          label: 'Pembelian Cash',
          count: paymentCounts.cash,
          color: 'bg-[#1A2B4C] dark:bg-[#4C82FF]',
        },
        {
          label: 'Kredit / Cicilan',
          count: paymentCounts.kredit,
          color: 'bg-[#0B4FFF]',
        },
        {
          label: 'Tukar Tambah',
          count: paymentCounts.tukar_tambah,
          color: 'bg-[#FF5500]',
        },
      ],
      funnelSteps: [
        {
          label: 'Pesanan Masuk',
          count: totalBk,
          pct: totalBk > 0 ? 100 : 0,
          bar: 'bg-[#1A2B4C] dark:bg-slate-400',
        },
        {
          label: 'Dikonfirmasi Showroom',
          count: confirmedPlus,
          pct: totalBk > 0 ? Math.round((confirmedPlus / totalBk) * 100) : 0,
          bar: 'bg-[#0B4FFF]',
        },
        {
          label: 'Transaksi Selesai',
          count: metrics.completedBookings,
          pct: totalBk > 0 ? Math.round((metrics.completedBookings / totalBk) * 100) : 0,
          bar: 'bg-emerald-600',
        },
      ],
    };
  }, [rangedBookings, metrics.confirmedBookings, metrics.completedBookings]);

  // Sortable Priority Inventory Table
  const rankedUnits = useMemo(() => {
    const copy = [...scopedUnits];
    if (unitSort === 'mileage') return copy.sort((a, b) => a.mileageKm - b.mileageKm);
    if (unitSort === 'year') return copy.sort((a, b) => b.year - a.year || b.price - a.price);
    return copy.sort((a, b) => b.price - a.price);
  }, [scopedUnits, unitSort]);

  // 1-Click CSV Report Export (UTF-8 BOM for clean Excel opening)
  const handleExportCsv = () => {
    const headers = [
      'Nama Unit',
      'Merek',
      'Kategori',
      'Tahun',
      'Harga (Rp)',
      'Kilometer',
      'Plat',
      'Status',
    ];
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

    const summaryRows = [
      [],
      ['RINGKASAN SHOWROOM GUSMUN'],
      ['Total Unit', scopedUnits.length],
      ['Nilai Stok Aktif (Rp)', metrics.totalValuation],
      ['Total Pesanan', rangedBookings.length],
      ['Penawaran Jual', rangedSellRequests.length],
      ['Pesan Kontak', rangedMessages.length],
    ];

    const csvText =
      '\uFEFF' +
      [headers, ...rows, ...summaryRows].map((row) => row.join(',')).join('\n');

    const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `laporan-showroom-gusmun-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setCsvExported(true);
    window.setTimeout(() => setCsvExported(false), 2600);
  };

  const activeDonutSlice =
    activeDonutIdx !== null && donutData[activeDonutIdx] ? donutData[activeDonutIdx] : null;
  const donutTotal = donutData.reduce((acc, d) => acc + d.value, 0);

  return (
    <div className="space-y-6">
      {/* Sync Default Units Banner (Hairline, Zero Slop) */}
      {!loadingData && vehicles.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
          className="rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="space-y-0.5">
            <p className="text-[14px] font-bold text-[#1A2B4C] dark:text-white">
              Katalog Firestore belum disinkronkan
            </p>
            <p className="text-[13px] text-[#64748B] dark:text-slate-400">
              Analitik saat ini membaca 9 unit bawaan showroom. Sinkronkan ke database agar harga, foto, dan status terjual bisa dikelola penuh.
            </p>
          </div>
          <button
            type="button"
            disabled={seedingDefaults}
            onClick={onSeedDefaults}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#1A2B4C] hover:bg-[#0B4FFF] dark:bg-[#0B4FFF] dark:hover:bg-[#083ED4] text-white text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            {seedingDefaults ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Database className="w-4 h-4" />
            )}
            <span>Sinkronkan 9 Unit Bawaan</span>
          </button>
        </motion.div>
      )}

      {/* Executive Command Header + Scope + Timeframe + CSV Export */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h2 className="text-[20px] sm:text-[22px] font-extrabold tracking-tight text-[#1A2B4C] dark:text-white">
            Analitik Eksekutif &amp; Performa Showroom
          </h2>
          <p className="text-[13px] text-[#64748B] dark:text-slate-400 mt-0.5">
            Pantau valuasi aset, komparasi harga vs kilometer, konversi pesanan, dan target penjualan secara langsung
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Category Scope Switcher */}
          <div
            role="tablist"
            aria-label="Filter kategori analitik"
            className="inline-flex items-center p-1 rounded-lg bg-slate-200/75 dark:bg-slate-800/90"
          >
            {(
              [
                { key: 'all', label: 'Semua' },
                { key: 'car', label: 'Mobil' },
                { key: 'motorcycle', label: 'Motor' },
              ] as const
            ).map((item) => {
              const active = scope === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setScope(item.key);
                    setActiveDonutIdx(null);
                  }}
                  className={`relative px-3 py-1.5 rounded-md text-[12px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'text-[#1A2B4C] dark:text-white'
                      : 'text-[#64748B] dark:text-slate-400 hover:text-[#1A2B4C] dark:hover:text-slate-200'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="analytics-scope-pill"
                      transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                      className="absolute inset-0 rounded-md bg-white dark:bg-[#131F36] shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Timeframe Switcher */}
          <div
            role="tablist"
            aria-label="Rentang waktu aktivitas"
            className="inline-flex items-center p-1 rounded-lg bg-slate-200/75 dark:bg-slate-800/90"
          >
            {(
              [
                { key: '7d', label: '7 Hari' },
                { key: '30d', label: '30 Hari' },
                { key: 'all', label: 'Semua' },
              ] as const
            ).map((item) => {
              const active = timeRange === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTimeRange(item.key)}
                  className={`relative px-2.5 py-1.5 rounded-md text-[12px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'text-[#1A2B4C] dark:text-white'
                      : 'text-[#64748B] dark:text-slate-400 hover:text-[#1A2B4C] dark:hover:text-slate-200'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="analytics-time-pill"
                      transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                      className="absolute inset-0 rounded-md bg-white dark:bg-[#131F36] shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* 1-Click CSV Export */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A] hover:border-[#0B4FFF] text-[12px] font-semibold text-[#1A2B4C] dark:text-slate-200 transition-colors whitespace-nowrap cursor-pointer"
          >
            {csvExported ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <Download className="w-3.5 h-3.5 text-[#0B4FFF] dark:text-[#6091FF]" />
            )}
            <span>{csvExported ? 'CSV Diunduh' : 'Unduh CSV'}</span>
          </motion.button>
        </div>
      </div>

      {/* 4-Column Unified Executive Metric Strip with Drill-Down & Mini Ratio Bars */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.36, ease: EASE_OUT_EXPO }}
        className="rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200/90 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200/80 dark:divide-slate-800 overflow-hidden"
      >
        {/* KPI 1: Nilai Stok Aktif */}
        <div className="p-5 flex flex-col justify-between gap-3 transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-900/50">
          <div>
            <p className="text-[12px] font-semibold text-[#64748B] dark:text-slate-400">
              Nilai Stok Aktif
            </p>
            <p className="mt-2 text-[24px] font-extrabold tracking-tight text-[#1A2B4C] dark:text-white font-mono-num">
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
                animate={{ width: `${metrics.carValuationPct}%` }}
                transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
                className="h-full bg-[#0B4FFF]"
              />
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.max(0, 100 - metrics.carValuationPct)}%` }}
                transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
                className="h-full bg-[#FF5500]"
              />
            </div>
            <p className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
              Porsi aset: {metrics.carValuationPct}% mobil · {100 - metrics.carValuationPct}% motor
            </p>
          </div>
        </div>

        {/* KPI 2: Total Unit Katalog (Clickable Drill-Down) */}
        <button
          type="button"
          onClick={() => onNavigateTab('vehicles')}
          className="text-left p-5 flex flex-col justify-between gap-3 transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-900/50 cursor-pointer group"
        >
          <div>
            <div className="flex items-center justify-between">
              <p className="text-[12px] font-semibold text-[#64748B] dark:text-slate-400">
                Total Unit Katalog
              </p>
              <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#0B4FFF] transition-colors" />
            </div>
            <p className="mt-2 text-[24px] font-extrabold tracking-tight text-[#1A2B4C] dark:text-white font-mono-num">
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
              {metrics.readyRatioPct}% stok siap tampil ({metrics.activeCount} unit aktif)
            </p>
          </div>
        </button>

        {/* KPI 3: Pipeline & Konversi Leads (Clickable Drill-Down) */}
        <button
          type="button"
          onClick={() => onNavigateTab('bookings')}
          className="text-left p-5 flex flex-col justify-between gap-3 transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-900/50 cursor-pointer group"
        >
          <div>
            <div className="flex items-center justify-between">
              <p className="text-[12px] font-semibold text-[#64748B] dark:text-slate-400">
                Pipeline &amp; Leads ({timeRange === '7d' ? '7 Hr' : timeRange === '30d' ? '30 Hr' : 'Total'})
              </p>
              <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#0B4FFF] transition-colors" />
            </div>
            <div className="mt-2 flex items-baseline gap-2.5">
              <span className="text-[24px] font-extrabold tracking-tight text-[#0B4FFF] dark:text-[#6091FF] font-mono-num">
                {Math.round(animLeads)}
              </span>
              <span className="text-[12px] font-semibold text-emerald-600 dark:text-emerald-400 font-mono-num">
                {metrics.conversionPct}% konversi
              </span>
            </div>
            <p className="mt-1 text-[12px] text-[#64748B] dark:text-slate-400 tabular-nums">
              {metrics.pendingBookings} menunggu · {rangedSellRequests.length} penawaran jual
            </p>
          </div>
          <div className="space-y-1">
            <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: Math.max(metrics.conversionPct / 100, rangedBookings.length > 0 ? 0.05 : 0) }}
                transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
                style={{ transformOrigin: 'left center' }}
                className="h-full rounded-full bg-[#0B4FFF]"
              />
            </div>
            <p className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
              {metrics.confirmedBookings} dikonfirmasi · {metrics.completedBookings} selesai
            </p>
          </div>
        </button>

        {/* KPI 4: Notifikasi & Rating Pembeli (Clickable Drill-Down) */}
        <button
          type="button"
          onClick={() => onNavigateTab('notifications')}
          className="text-left p-5 flex flex-col justify-between gap-3 transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-900/50 cursor-pointer group"
        >
          <div>
            <div className="flex items-center justify-between">
              <p className="text-[12px] font-semibold text-[#64748B] dark:text-slate-400">
                Notifikasi &amp; Kepuasan
              </p>
              <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#FF5500] transition-colors" />
            </div>
            <div className="mt-2 flex items-baseline gap-2.5">
              <span className="text-[24px] font-extrabold tracking-tight text-[#FF5500] font-mono-num">
                {Math.round(animUnread)}
              </span>
              <span className="text-[12px] font-semibold text-[#64748B] dark:text-slate-400">
                belum dibaca
              </span>
            </div>
            <p className="mt-1 text-[12px] text-[#64748B] dark:text-slate-400 tabular-nums">
              Rating {metrics.avgRating.toFixed(1)}/5 · {rangedMessages.length} pesan kontak
            </p>
          </div>
          <div className="space-y-1">
            <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: metrics.avgRating / 5 }}
                transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
                style={{ transformOrigin: 'left center' }}
                className="h-full rounded-full bg-[#FF5500]"
              />
            </div>
            <p className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
              {testimonials.length} ulasan pembeli tersimpan
            </p>
          </div>
        </button>
      </motion.div>

      {/* Primary Visualization Grid: 8-Col Multi-Mode Composed Chart + 4-Col 3-Mode Interactive Donut */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Chart 1: 3-Mode Focal Analytics Chart */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.06, ease: EASE_OUT_EXPO }}
          className="xl:col-span-8 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 flex flex-col"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h3 className="text-[15.5px] font-bold text-[#1A2B4C] dark:text-white">
                {mainChartMode === 'pricing'
                  ? 'Komparasi Harga (Jt) & Kilometer (Ribu km)'
                  : mainChartMode === 'activity'
                  ? `Tren Aktivitas Pelanggan (${timeRange === '7d' ? '7 Hari' : '14 Hari'} Terakhir)`
                  : 'Sebaran Tahun Produksi & Rata-Rata Harga'}
              </h3>
              <p className="text-[12.5px] text-[#64748B] dark:text-slate-400 mt-0.5">
                {mainChartMode === 'pricing'
                  ? 'Area biru menunjukkan harga jual · garis oranye memetakan jarak tempuh tiap unit'
                  : mainChartMode === 'activity'
                  ? 'Perbandingan harian pesanan unit, penawaran jual, dan pesan masuk'
                  : 'Distribusi usia kendaraan showroom beserta rata-rata valuasi per tahun'}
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
                    className={`relative px-3 py-1 rounded-md text-[12px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'text-[#1A2B4C] dark:text-white'
                        : 'text-[#64748B] dark:text-slate-400'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="main-chart-mode"
                        transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                        className="absolute inset-0 rounded-md bg-white dark:bg-[#131F36] shadow-xs"
                      />
                    )}
                    <span className="relative z-10">{tab.l}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="h-[305px] w-full">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${mainChartMode}-${scope}-${timeRange}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="h-full w-full"
              >
                <ResponsiveContainer width="100%" height="100%">
                  {mainChartMode === 'pricing' ? (
                    <ComposedChart
                      data={pricingSeries}
                      margin={{ top: 10, right: 8, left: -8, bottom: 8 }}
                    >
                      <defs>
                        <linearGradient id="gusmunPriceFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#0B4FFF" stopOpacity={0.22} />
                          <stop offset="95%" stopColor="#0B4FFF" stopOpacity={0.01} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="#94A3B8"
                        strokeOpacity={0.22}
                      />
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
                        tickFormatter={(v) => `${v}k km`}
                      />
                      <Tooltip
                        cursor={{ stroke: '#0B4FFF', strokeWidth: 1, strokeDasharray: '4 4' }}
                        content={({ active, payload }) => {
                          if (!active || !payload?.length) return null;
                          const d = payload[0].payload as (typeof pricingSeries)[number];
                          return (
                            <div className="rounded-lg bg-[#101C33] text-white px-3.5 py-2.5 shadow-xl border border-white/10 text-[12px] space-y-1">
                              <p className="font-bold text-[12.5px]">{d.fullName}</p>
                              <p className="font-mono-num text-[#60A5FA] font-bold text-[13px]">
                                Harga: {formatIDR(d.hargaRp)}
                              </p>
                              <p className="font-mono-num text-[#FF9B66] font-semibold">
                                Odometer: {formatNumber(d.mileageKm)} km
                              </p>
                              <p className="text-white/70 tabular-nums">
                                Tahun {d.year} · Status{' '}
                                <span className="capitalize text-white">{d.status}</span>
                              </p>
                            </div>
                          );
                        }}
                      />
                      <Area
                        yAxisId="price"
                        type="monotone"
                        dataKey="hargaJuta"
                        stroke="#0B4FFF"
                        strokeWidth={2.4}
                        fill="url(#gusmunPriceFill)"
                        activeDot={{ r: 5, fill: '#0B4FFF', stroke: '#FFFFFF', strokeWidth: 2 }}
                        animationDuration={680}
                      />
                      <Line
                        yAxisId="km"
                        type="monotone"
                        dataKey="kmRibu"
                        stroke="#FF5500"
                        strokeWidth={2}
                        strokeDasharray="5 4"
                        dot={{ r: 3.5, fill: '#FF5500', strokeWidth: 0 }}
                        activeDot={{ r: 5, fill: '#FF5500', stroke: '#FFFFFF', strokeWidth: 2 }}
                        animationDuration={780}
                      />
                    </ComposedChart>
                  ) : mainChartMode === 'activity' ? (
                    <AreaChart
                      data={activitySeries}
                      margin={{ top: 10, right: 12, left: -16, bottom: 4 }}
                    >
                      <defs>
                        <linearGradient id="gusmunBookingFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#0B4FFF" stopOpacity={0.24} />
                          <stop offset="95%" stopColor="#0B4FFF" stopOpacity={0.01} />
                        </linearGradient>
                        <linearGradient id="gusmunSellFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#FF5500" stopOpacity={0.22} />
                          <stop offset="95%" stopColor="#FF5500" stopOpacity={0.01} />
                        </linearGradient>
                        <linearGradient id="gusmunMsgFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10B981" stopOpacity={0.2} />
                          <stop offset="95%" stopColor="#10B981" stopOpacity={0.01} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="#94A3B8"
                        strokeOpacity={0.22}
                      />
                      <XAxis
                        dataKey="label"
                        tick={{ fontSize: 11.5, fill: '#64748B' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fontSize: 11.5, fill: '#64748B' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        content={({ active, payload, label }) => {
                          if (!active || !payload?.length) return null;
                          const d = payload[0].payload as (typeof activitySeries)[number];
                          return (
                            <div className="rounded-lg bg-[#101C33] text-white px-3.5 py-2.5 shadow-xl border border-white/10 text-[12px] space-y-1">
                              <p className="font-bold">{label}</p>
                              <p className="text-[#93C5FD] tabular-nums">
                                Pesanan Unit: <strong>{d.pesanan}</strong>
                              </p>
                              <p className="text-[#FDBA74] tabular-nums">
                                Penawaran Jual: <strong>{d.penawaran}</strong>
                              </p>
                              <p className="text-emerald-300 tabular-nums">
                                Pesan Kontak: <strong>{d.pesan}</strong>
                              </p>
                            </div>
                          );
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="pesanan"
                        stroke="#0B4FFF"
                        strokeWidth={2.2}
                        fill="url(#gusmunBookingFill)"
                        animationDuration={650}
                      />
                      <Area
                        type="monotone"
                        dataKey="penawaran"
                        stroke="#FF5500"
                        strokeWidth={2.2}
                        fill="url(#gusmunSellFill)"
                        animationDuration={720}
                      />
                      <Area
                        type="monotone"
                        dataKey="pesan"
                        stroke="#10B981"
                        strokeWidth={2}
                        fill="url(#gusmunMsgFill)"
                        animationDuration={780}
                      />
                    </AreaChart>
                  ) : (
                    <ComposedChart
                      data={yearDistributionSeries}
                      margin={{ top: 10, right: 10, left: -12, bottom: 4 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="#94A3B8"
                        strokeOpacity={0.22}
                      />
                      <XAxis
                        dataKey="year"
                        tick={{ fontSize: 12, fill: '#64748B', fontWeight: 600 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        yAxisId="count"
                        allowDecimals={false}
                        tick={{ fontSize: 11.5, fill: '#64748B' }}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(v) => `${v} u`}
                      />
                      <YAxis
                        yAxisId="avg"
                        orientation="right"
                        tick={{ fontSize: 11, fill: '#94A3B8' }}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(v) => `${v} jt`}
                      />
                      <Tooltip
                        content={({ active, payload }) => {
                          if (!active || !payload?.length) return null;
                          const d = payload[0].payload as (typeof yearDistributionSeries)[number];
                          return (
                            <div className="rounded-lg bg-[#101C33] text-white px-3.5 py-2.5 shadow-xl border border-white/10 text-[12px] space-y-1">
                              <p className="font-bold">Tahun Produksi {d.year}</p>
                              <p className="font-mono-num text-[#93C5FD]">
                                Jumlah Stok: <strong>{d.jumlahUnit} unit</strong>
                              </p>
                              <p className="font-mono-num text-[#FDBA74]">
                                Rata-Rata Harga: <strong>Rp {d.rataHargaJuta} Jt</strong>
                              </p>
                            </div>
                          );
                        }}
                      />
                      <Bar
                        yAxisId="count"
                        dataKey="jumlahUnit"
                        fill="#1A2B4C"
                        radius={[6, 6, 0, 0]}
                        barSize={32}
                        animationDuration={650}
                      />
                      <Line
                        yAxisId="avg"
                        type="monotone"
                        dataKey="rataHargaJuta"
                        stroke="#FF5500"
                        strokeWidth={2.4}
                        dot={{ r: 4, fill: '#FF5500', strokeWidth: 0 }}
                        animationDuration={750}
                      />
                    </ComposedChart>
                  )}
                </ResponsiveContainer>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.section>

        {/* Chart 2: 3-Mode Interactive Donut Composition */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.12, ease: EASE_OUT_EXPO }}
          className="xl:col-span-4 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 flex flex-col"
        >
          <div className="flex items-start justify-between gap-2 mb-3">
            <div>
              <h3 className="text-[15.5px] font-bold text-[#1A2B4C] dark:text-white">
                Komposisi Stok
              </h3>
              <p className="text-[12px] text-[#64748B] dark:text-slate-400">
                Arahkan kursor untuk valuasi per segmen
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
                      active
                        ? 'text-[#1A2B4C] dark:text-white'
                        : 'text-[#64748B] dark:text-slate-400'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="donut-mode-pill"
                        transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                        className="absolute inset-0 rounded-md bg-white dark:bg-[#131F36] shadow-xs"
                      />
                    )}
                    <span className="relative z-10">{tab.l}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="relative h-[205px] w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={donutData}
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={84}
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
                      opacity={activeDonutIdx === null || activeDonutIdx === idx ? 1 : 0.4}
                    />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>

            {/* Dynamic Center Readout */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-8">
              <span className="text-[22px] font-extrabold text-[#1A2B4C] dark:text-white font-mono-num leading-none">
                {activeDonutSlice ? activeDonutSlice.value : donutTotal}
              </span>
              <span className="mt-1 text-[11px] font-semibold text-[#64748B] dark:text-slate-400 truncate max-w-[110px]">
                {activeDonutSlice
                  ? `${activeDonutSlice.name} (${Math.round(
                      (activeDonutSlice.value / Math.max(1, donutTotal)) * 100,
                    )}%)`
                  : 'Total Unit'}
              </span>
              {activeDonutSlice && (
                <span className="mt-0.5 text-[10.5px] font-mono-num font-bold text-[#0B4FFF] dark:text-[#6091FF]">
                  {formatCompactIDR(activeDonutSlice.totalRp)}
                </span>
              )}
            </div>
          </div>

          {/* Unboxed Legend List */}
          <div className="mt-2 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
            {donutData.map((item, idx) => {
              const pct = Math.round((item.value / Math.max(1, donutTotal)) * 100);
              const isHighlighted = activeDonutIdx === idx;
              return (
                <div
                  key={item.name}
                  onMouseEnter={() => setActiveDonutIdx(idx)}
                  onMouseLeave={() => setActiveDonutIdx(null)}
                  className={`flex items-center justify-between text-[12px] px-1.5 py-0.5 rounded-md transition-colors cursor-default ${
                    isHighlighted ? 'bg-slate-100/80 dark:bg-slate-800/70' : ''
                  }`}
                >
                  <span className="inline-flex items-center gap-2 text-[#334155] dark:text-slate-300 font-medium">
                    <span
                      className="w-2.5 h-2.5 rounded-xs shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span>{item.name}</span>
                  </span>
                  <span className="font-mono-num font-semibold text-[#1A2B4C] dark:text-white">
                    {item.value} u <span className="text-[#64748B] font-normal">({pct}%)</span>
                  </span>
                </div>
              );
            })}
          </div>
        </motion.section>
      </div>

      {/* Mid Power Grid: 6-Col Brand Valuation/Avg Bar + 6-Col Monthly Target & Funnel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Chart 3: Brand Valuation vs Average Price Horizontal Bar */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.16, ease: EASE_OUT_EXPO }}
          className="xl:col-span-6 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-[15.5px] font-bold text-[#1A2B4C] dark:text-white">
                {brandBarMetric === 'total'
                  ? 'Total Valuasi Stok per Merek'
                  : 'Rata-Rata Harga per Merek'}
              </h3>
              <p className="text-[12.5px] text-[#64748B] dark:text-slate-400 mt-0.5">
                {brandBarMetric === 'total'
                  ? 'Akumulasi nilai aset aktif di showroom (Juta Rp)'
                  : 'Rata-rata harga jual unit tiap merek (Juta Rp)'}
              </p>
            </div>

            <div className="inline-flex p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800/90 self-start sm:self-auto">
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
                      active
                        ? 'text-[#1A2B4C] dark:text-white'
                        : 'text-[#64748B] dark:text-slate-400'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="brand-bar-metric"
                        transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                        className="absolute inset-0 rounded-md bg-white dark:bg-[#131F36] shadow-xs"
                      />
                    )}
                    <span className="relative z-10">{tab.l}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={brandValuationData}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 6, bottom: 4 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                  stroke="#94A3B8"
                  strokeOpacity={0.22}
                />
                <XAxis
                  type="number"
                  tick={{ fontSize: 11.5, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${v} jt`}
                />
                <YAxis
                  type="category"
                  dataKey="brand"
                  width={78}
                  tick={{ fontSize: 12, fill: '#334155', fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(11, 79, 255, 0.06)' }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const d = payload[0].payload as (typeof brandValuationData)[number];
                    return (
                      <div className="rounded-lg bg-[#101C33] text-white px-3.5 py-2.5 shadow-xl text-[12px] space-y-0.5">
                        <p className="font-bold">
                          {d.brand} · {d.count} unit
                        </p>
                        <p className="font-mono-num text-[#93C5FD]">
                          Total: Rp {d.totalJuta.toLocaleString('id-ID')} Jt
                        </p>
                        <p className="font-mono-num text-[#FDBA74]">
                          Rata-rata: Rp {d.avgJuta.toLocaleString('id-ID')} Jt / unit
                        </p>
                      </div>
                    );
                  }}
                />
                <Bar
                  dataKey={brandBarMetric === 'total' ? 'totalJuta' : 'avgJuta'}
                  radius={[0, 6, 6, 0]}
                  barSize={22}
                  animationDuration={700}
                >
                  {brandValuationData.map((entry, idx) => (
                    <Cell
                      key={entry.brand}
                      fill={idx === 0 ? '#0B4FFF' : idx === 1 ? '#1A2B4C' : '#FF5500'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.section>

        {/* Chart 4: Interactive Monthly Target + Conversion Funnel + Payment Preference */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2, ease: EASE_OUT_EXPO }}
          className="xl:col-span-6 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 flex flex-col justify-between gap-5"
        >
          {/* Interactive Monthly Sales Target Tracker */}
          <div className="space-y-2.5 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-[#FF5500] shrink-0" />
                <div>
                  <h3 className="text-[14.5px] font-bold text-[#1A2B4C] dark:text-white leading-tight">
                    Target Penjualan Bulanan
                  </h3>
                  <p className="text-[11.5px] text-[#64748B] dark:text-slate-400">
                    Unit terjual &amp; pesanan selesai dibanding target showroom
                  </p>
                </div>
              </div>

              <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-1.5 py-1">
                <button
                  type="button"
                  onClick={() => updateMonthlyTarget(-1)}
                  aria-label="Kurangi target"
                  className="w-6 h-6 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="font-mono-num text-[12.5px] font-bold px-1.5">
                  {monthlyTarget} unit
                </span>
                <button
                  type="button"
                  onClick={() => updateMonthlyTarget(1)}
                  aria-label="Tambah target"
                  className="w-6 h-6 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-[12px]">
              <span className="font-mono-num font-bold text-[#1A2B4C] dark:text-white">
                Tercapai: {metrics.dealProgressCount} / {monthlyTarget} unit
              </span>
              <span className="font-mono-num font-bold text-[#0B4FFF] dark:text-[#6091FF]">
                {metrics.targetProgressPct}%
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: Math.max(metrics.targetProgressPct / 100, 0.03) }}
                transition={{ duration: 0.75, ease: EASE_OUT_EXPO }}
                style={{ transformOrigin: 'left center' }}
                className="h-full rounded-full bg-gradient-to-r from-[#0B4FFF] to-[#FF5500]"
              />
            </div>
          </div>

          {/* 2-Column Split: Conversion Funnel + Payment Preference */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-3">
              <p className="text-[12.5px] font-bold text-[#1A2B4C] dark:text-white">
                Funnel Konversi Pesanan
              </p>
              {pipelineData.funnelSteps.map((step, idx) => (
                <div key={step.label} className="space-y-1">
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="text-[#475569] dark:text-slate-300">{step.label}</span>
                    <span className="font-mono-num font-semibold text-[#1A2B4C] dark:text-white">
                      {step.count} <span className="text-[#64748B] font-normal">({step.pct}%)</span>
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <motion.div
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: Math.max(step.pct / 100, step.count > 0 ? 0.05 : 0) }}
                      transition={{ duration: 0.65, delay: 0.1 + idx * 0.08, ease: EASE_OUT_EXPO }}
                      style={{ transformOrigin: 'left center' }}
                      className={`h-full rounded-full ${step.bar}`}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              <p className="text-[12.5px] font-bold text-[#1A2B4C] dark:text-white">
                Minat Metode Bayar
              </p>
              {pipelineData.paymentRows.map((row, idx) => {
                const pct =
                  rangedBookings.length > 0
                    ? Math.round((row.count / rangedBookings.length) * 100)
                    : 0;
                return (
                  <div key={row.label} className="space-y-1">
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="text-[#475569] dark:text-slate-300">{row.label}</span>
                      <span className="font-mono-num font-semibold text-[#1A2B4C] dark:text-white">
                        {row.count} <span className="text-[#64748B] font-normal">({pct}%)</span>
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <motion.div
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: Math.max(pct / 100, row.count > 0 ? 0.05 : 0) }}
                        transition={{ duration: 0.65, delay: 0.12 + idx * 0.08, ease: EASE_OUT_EXPO }}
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

      {/* Sortable Priority Inventory Performance Matrix */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.22, ease: EASE_OUT_EXPO }}
        className="rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200/90 dark:border-slate-800 overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-[14.5px] font-bold text-[#1A2B4C] dark:text-white">
              Matriks Prioritas Inventaris Showroom
            </h3>
            <p className="text-[12px] text-[#64748B] dark:text-slate-400">
              Urutkan unit untuk mengevaluasi stok bernilai tertinggi, kilometer terendah, atau tahun termuda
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
                    ? 'bg-[#1A2B4C] border-[#1A2B4C] text-white dark:bg-[#0B4FFF] dark:border-[#0B4FFF]'
                    : 'bg-white dark:bg-[#131F36] border-slate-200 dark:border-slate-700 text-[#475569] dark:text-slate-300 hover:border-[#0B4FFF]'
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
                  onClick={() => onNavigateTab('vehicles')}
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
                        <p className="font-semibold text-[#1A2B4C] dark:text-white truncate">
                          {u.name}
                        </p>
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
                  <td className="py-3 px-3 text-right font-mono-num font-bold text-[#1A2B4C] dark:text-white whitespace-nowrap">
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

      {/* Bottom Operational Tables: Recent Bookings & Live Notifications */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25, ease: EASE_OUT_EXPO }}
          className="xl:col-span-7 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200/90 dark:border-slate-800 overflow-hidden"
        >
          <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <h3 className="text-[14.5px] font-bold text-[#1A2B4C] dark:text-white">
              Antrean Pesanan Unit Terbaru
            </h3>
            <button
              type="button"
              onClick={() => onNavigateTab('bookings')}
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#0B4FFF] dark:text-[#6091FF] hover:underline cursor-pointer"
            >
              <span>Kelola Semua</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {bookings.length === 0 ? (
            <div className="p-8 text-center text-[13px] text-[#64748B] dark:text-slate-400">
              Belum ada pesanan masuk. Pesanan cek unit dari pengunjung akan langsung tercatat di sini.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-[11.5px] font-semibold text-[#64748B] dark:text-slate-400">
                    <th className="py-2.5 px-5">Pemesan &amp; Unit</th>
                    <th className="py-2.5 px-3">Jadwal Cek</th>
                    <th className="py-2.5 px-3 text-right">Harga</th>
                    <th className="py-2.5 px-5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-[13px]">
                  {bookings.slice(0, 5).map((bk) => (
                    <tr
                      key={bk.id}
                      onClick={() => onNavigateTab('bookings')}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
                    >
                      <td className="py-3 px-5">
                        <p className="font-semibold text-[#1A2B4C] dark:text-white">
                          {bk.vehicleName}
                        </p>
                        <p className="text-[11.5px] text-[#64748B] dark:text-slate-400">
                          {bk.customerName} · {bk.customerPhone}
                        </p>
                      </td>
                      <td className="py-3 px-3 font-mono-num text-[12px] text-[#475569] dark:text-slate-300 whitespace-nowrap">
                        {bk.visitDate}
                      </td>
                      <td className="py-3 px-3 text-right font-mono-num font-semibold text-[#1A2B4C] dark:text-white whitespace-nowrap">
                        {formatCompactIDR(bk.vehiclePrice)}
                      </td>
                      <td className="py-3 px-5 text-right whitespace-nowrap">
                        <span
                          className={`text-[12px] font-semibold capitalize ${
                            bk.status === 'dikonfirmasi' || bk.status === 'selesai'
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : bk.status === 'menunggu'
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-slate-500'
                          }`}
                        >
                          {bk.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.section>

        {/* Live Notifications Feed */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.28, ease: EASE_OUT_EXPO }}
          className="xl:col-span-5 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200/90 dark:border-slate-800 overflow-hidden flex flex-col"
        >
          <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <h3 className="text-[14.5px] font-bold text-[#1A2B4C] dark:text-white">
              Aktivitas &amp; Notifikasi Live
            </h3>
            <button
              type="button"
              onClick={() => onNavigateTab('notifications')}
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#0B4FFF] dark:text-[#6091FF] hover:underline cursor-pointer"
            >
              <span>Buka Pusat</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {notifications.length === 0 ? (
            <div className="p-8 text-center text-[13px] text-[#64748B] dark:text-slate-400">
              Belum ada notifikasi aktivitas masuk.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {notifications.slice(0, 5).map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => onJumpNotification(n)}
                  className={`w-full text-left px-5 py-3.5 transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40 cursor-pointer ${
                    n.isRead ? '' : 'bg-blue-50/40 dark:bg-blue-950/20'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[13px] font-semibold text-[#1A2B4C] dark:text-white truncate">
                      {n.title}
                    </p>
                    <span className="text-[11px] font-mono-num text-[#64748B] dark:text-slate-400 whitespace-nowrap shrink-0">
                      {formatRelative(n.createdAtMs)}
                    </span>
                  </div>
                  <p className="text-[12px] text-[#64748B] dark:text-slate-400 line-clamp-1 mt-0.5">
                    {n.body}
                  </p>
                </button>
              ))}
            </div>
          )}
        </motion.section>
      </div>
    </div>
  );
}
