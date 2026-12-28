import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  Star,
  LayoutGrid,
  List,
  X,
  Eye,
  EyeOff,
  Check,
  CarFront,
} from 'lucide-react';
import {
  VEHICLE_UNITS,
  VehicleAvailability,
  VehicleCategory,
  formatIDR,
  formatNumber,
} from '../../data/vehicles';
import { DashVehicleItem } from '../../data/dashboardMockData';
import { formatCompactIDR } from './DashboardOverview';

interface DashboardVehiclesViewProps {
  category: VehicleCategory;
  vehicles: DashVehicleItem[];
  onSaveVehicle: (item: DashVehicleItem, isNew: boolean) => void;
  onPatchVehicle: (id: string, patch: Partial<DashVehicleItem>) => void;
  onDeleteVehicle: (id: string) => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];
const PRESET_PHOTOS = VEHICLE_UNITS.map((u) => ({ label: u.name, src: u.image }));

const STATUS_STYLE: Record<VehicleAvailability, string> = {
  tersedia: 'text-emerald-600 dark:text-emerald-400',
  dipesan: 'text-amber-600 dark:text-amber-400',
  terjual: 'text-slate-500 dark:text-slate-400',
};

export function DashboardVehiclesView({
  category,
  vehicles,
  onSaveVehicle,
  onPatchVehicle,
  onDeleteVehicle,
}: DashboardVehiclesViewProps) {
  const isCar = category === 'car';
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | VehicleAvailability>('all');
  const [brandFilter, setBrandFilter] = useState<string>('all');
  const [layoutMode, setLayoutMode] = useState<'grid' | 'table'>('grid');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [form, setForm] = useState<DashVehicleItem>({
    id: '',
    name: '',
    brand: isCar ? 'Toyota' : 'Honda',
    year: 2021,
    category,
    bodyType: isCar ? 'MPV 7-Seater' : 'Matic Harian',
    price: isCar ? 115000000 : 18500000,
    mileageKm: 32000,
    transmission: isCar ? 'Manual 5-Speed' : 'Automatic CVT',
    fuel: 'Bensin',
    location: 'Rawajarit, Menganti',
    plateCode: 'R Cilacap',
    taxValidUntil: 'Des 2028',
    highlightId: 'Unit terawat, surat lengkap, mesin halus siap pakai.',
    image: PRESET_PHOTOS[isCar ? 0 : 3].src,
    featuredInHero: false,
    isPublished: true,
    availability: 'tersedia',
    exteriorNote: 'Bodi mulus rapi, bebas bekas tabrak',
    engineNote: 'Mesin kering halus, rutin servis',
    chassisNote: 'Kaki-kaki senyap, ban masih tebal',
    documentsNote: 'BPKB & STNK lengkap asli, pajak aktif',
  });

  const scoped = useMemo(
    () => vehicles.filter((v) => v.category === category),
    [vehicles, category],
  );

  const brands = useMemo(
    () => Array.from(new Set(scoped.map((v) => v.brand))).sort(),
    [scoped],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return scoped.filter((v) => {
      const okStatus = statusFilter === 'all' || v.availability === statusFilter;
      const okBrand = brandFilter === 'all' || v.brand === brandFilter;
      const okQ =
        !q ||
        v.name.toLowerCase().includes(q) ||
        v.brand.toLowerCase().includes(q) ||
        v.plateCode.toLowerCase().includes(q);
      return okStatus && okBrand && okQ;
    });
  }, [scoped, search, statusFilter, brandFilter]);

  const stats = useMemo(() => {
    const ready = scoped.filter((v) => v.availability === 'tersedia').length;
    const booked = scoped.filter((v) => v.availability === 'dipesan').length;
    const sold = scoped.filter((v) => v.availability === 'terjual').length;
    const valuation = scoped
      .filter((v) => v.availability !== 'terjual')
      .reduce((a, v) => a + v.price, 0);
    return { ready, booked, sold, valuation };
  }, [scoped]);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      id: `${category}-${Date.now()}`,
      name: '',
      brand: isCar ? 'Toyota' : 'Honda',
      year: 2022,
      category,
      bodyType: isCar ? 'MPV 7-Seater' : 'Matic Harian',
      price: isCar ? 125000000 : 19500000,
      mileageKm: 28000,
      transmission: isCar ? 'CVT Automatic' : 'Automatic CVT',
      fuel: 'Bensin',
      location: 'Rawajarit, Menganti',
      plateCode: 'R Cilacap',
      taxValidUntil: 'Des 2028',
      highlightId: 'Unit pilihan terawat, pajak panjang, siap langsung pakai.',
      image: PRESET_PHOTOS[isCar ? 0 : 3].src,
      featuredInHero: false,
      isPublished: true,
      availability: 'tersedia',
      exteriorNote: 'Cat rapi terawat, bebas bekas tabrak',
      engineNote: 'Mesin kering halus, servis rutin',
      chassisNote: 'Kaki-kaki empuk senyap, ban tebal',
      documentsNote: 'BPKB, STNK & faktur lengkap asli',
    });
    setModalOpen(true);
  };

  const openEdit = (item: DashVehicleItem) => {
    setEditingId(item.id);
    setForm({ ...item });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.brand.trim()) return;
    onSaveVehicle(
      {
        ...form,
        category,
        id: editingId || `${category}-${Date.now()}`,
        price: Math.max(1000000, Number(form.price) || 0),
        year: Math.min(2030, Math.max(1985, Number(form.year) || 2020)),
        mileageKm: Math.max(0, Number(form.mileageKm) || 0),
      },
      !editingId,
    );
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-[22px] sm:text-[26px] font-extrabold tracking-tight text-[#0D5466] dark:text-white leading-tight">
            {isCar ? 'Katalog Mobil Bekas' : 'Katalog Motor Bekas'}
          </h2>
          <p className="text-[13.5px] text-[#64748B] dark:text-slate-400 mt-1">
            {isCar
              ? 'Kelola stok MPV, Hatchback, dan SUV siap jual beserta status Hero & inspeksi.'
              : 'Kelola stok motor matic & sport (Honda, Yamaha, Kawasaki) siap pakai harian.'}
          </p>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0D5466] hover:bg-[#093E4B] text-white text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{isCar ? 'Tambah Mobil' : 'Tambah Motor'}</span>
        </motion.button>
      </div>

      {/* Hairline KPI Summary */}
      <div className="rounded-xl bg-white dark:bg-[#0A242B] border border-slate-200/90 dark:border-slate-800 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-slate-200/80 dark:divide-slate-800">
        <div className="p-4 sm:p-5">
          <p className="text-[12px] text-[#64748B] dark:text-slate-400">Valuasi Aktif</p>
          <p className="mt-1 text-[20px] font-extrabold font-mono-num text-[#0D5466] dark:text-white">
            {formatCompactIDR(stats.valuation)}
          </p>
        </div>
        <div className="p-4 sm:p-5">
          <p className="text-[12px] text-[#64748B] dark:text-slate-400">Unit Tersedia</p>
          <p className="mt-1 text-[20px] font-extrabold font-mono-num text-emerald-600 dark:text-emerald-400">
            {stats.ready} unit
          </p>
        </div>
        <div className="p-4 sm:p-5">
          <p className="text-[12px] text-[#64748B] dark:text-slate-400">Sedang Dipesan</p>
          <p className="mt-1 text-[20px] font-extrabold font-mono-num text-amber-600 dark:text-amber-400">
            {stats.booked} unit
          </p>
        </div>
        <div className="p-4 sm:p-5">
          <p className="text-[12px] text-[#64748B] dark:text-slate-400">Sudah Terjual</p>
          <p className="mt-1 text-[20px] font-extrabold font-mono-num text-[#0D5466] dark:text-[#BC832A]">
            {stats.sold} unit
          </p>
        </div>
      </div>

      {/* Filter & View Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative flex-1 min-w-[210px] max-w-xs">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Cari nama ${isCar ? 'mobil' : 'motor'}, merek, plat...`}
              className="w-full pl-10 pr-3.5 py-2 rounded-lg bg-white dark:bg-[#0A242B] border border-slate-200 dark:border-slate-800 text-[13px] focus:outline-none focus:border-[#0D5466]"
            />
          </div>

          <select
            value={brandFilter}
            onChange={(e) => setBrandFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-white dark:bg-[#0A242B] border border-slate-200 dark:border-slate-800 text-[12.5px] font-semibold focus:outline-none focus:border-[#0D5466] cursor-pointer"
          >
            <option value="all">Semua Merek</option>
            {brands.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>

          <div className="inline-flex p-1 rounded-lg bg-slate-200/75 dark:bg-slate-800/90">
            {(
              [
                { k: 'all', l: 'Semua' },
                { k: 'tersedia', l: 'Tersedia' },
                { k: 'dipesan', l: 'Dipesan' },
                { k: 'terjual', l: 'Terjual' },
              ] as const
            ).map((opt) => {
              const active = statusFilter === opt.k;
              return (
                <button
                  key={opt.k}
                  type="button"
                  onClick={() => setStatusFilter(opt.k)}
                  className={`relative px-3 py-1 rounded-md text-[12px] font-semibold whitespace-nowrap cursor-pointer ${
                    active ? 'text-[#0D5466] dark:text-white' : 'text-[#64748B] dark:text-slate-400'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={`veh-status-${category}`}
                      transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                      className="absolute inset-0 rounded-md bg-white dark:bg-[#0B2A33] shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{opt.l}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="inline-flex p-1 rounded-lg bg-slate-200/75 dark:bg-slate-800/90 self-start">
          <button
            type="button"
            onClick={() => setLayoutMode('grid')}
            aria-label="Tampilan grid"
            className={`px-2.5 py-1.5 rounded-md transition-colors cursor-pointer ${
              layoutMode === 'grid'
                ? 'bg-white dark:bg-[#0B2A33] text-[#0D5466] dark:text-white shadow-xs'
                : 'text-[#64748B]'
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setLayoutMode('table')}
            aria-label="Tampilan tabel"
            className={`px-2.5 py-1.5 rounded-md transition-colors cursor-pointer ${
              layoutMode === 'table'
                ? 'bg-white dark:bg-[#0B2A33] text-[#0D5466] dark:text-white shadow-xs'
                : 'text-[#64748B]'
            }`}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="rounded-xl bg-white dark:bg-[#0A242B] border border-slate-200 dark:border-slate-800 p-12 text-center space-y-2">
          <CarFront className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="text-[15px] font-bold">Tidak ada unit yang cocok</p>
          <p className="text-[13px] text-[#64748B] dark:text-slate-400">
            Ubah pencarian/filter atau tambahkan unit baru ke katalog.
          </p>
        </div>
      ) : layoutMode === 'grid' ? (
        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          <AnimatePresence>
            {filtered.map((item, idx) => (
              <motion.article
                layout
                key={item.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.28, delay: Math.min(idx * 0.04, 0.24), ease: EASE_OUT_EXPO }}
                className="rounded-xl bg-white dark:bg-[#0A242B] border border-slate-200/90 dark:border-slate-800 overflow-hidden flex flex-col hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
              >
                <div className="relative aspect-[16/10] bg-slate-900 overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.04]"
                  />
                </div>

                <div className="p-4 flex-1 flex flex-col space-y-3">
                  <div>
                    <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-[#64748B] dark:text-slate-400">
                      <span className="font-semibold text-[#0D5466] dark:text-[#BC832A]">
                        {item.brand}
                      </span>
                      <span>·</span>
                      <span>{item.year}</span>
                      <span>·</span>
                      <span className={`font-semibold capitalize ${STATUS_STYLE[item.availability]}`}>
                        {item.availability}
                      </span>
                      {item.featuredInHero && (
                        <>
                          <span>·</span>
                          <span className="text-[#8F6018] dark:text-[#BC832A] font-semibold">Hero</span>
                        </>
                      )}
                      {!item.isPublished && (
                        <>
                          <span>·</span>
                          <span>Draft</span>
                        </>
                      )}
                    </div>
                    <h3 className="text-[15px] font-bold leading-snug mt-1 text-[#0D5466] dark:text-white">
                      {item.name}
                    </h3>
                    <p className="text-[16px] font-extrabold font-mono-num text-[#0D5466] dark:text-white mt-1">
                      {formatIDR(item.price)}
                    </p>
                    <p className="text-[12px] text-[#64748B] dark:text-slate-400 mt-0.5 tabular-nums">
                      {formatNumber(item.mileageKm)} km · {item.plateCode} · Pajak {item.taxValidUntil}
                    </p>
                  </div>

                  {/* Quick Status Selector */}
                  <div className="grid grid-cols-3 gap-1 pt-2 border-t border-slate-100 dark:border-slate-800">
                    {(['tersedia', 'dipesan', 'terjual'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => onPatchVehicle(item.id, { availability: st })}
                        className={`py-1.5 rounded-md text-[11.5px] font-semibold capitalize transition-colors cursor-pointer ${
                          item.availability === st
                            ? 'bg-[#0D5466] text-white dark:bg-[#0D5466]'
                            : 'bg-slate-100 dark:bg-slate-800 text-[#64748B] dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>

                  {/* Footer Actions */}
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 mt-auto">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          onPatchVehicle(item.id, { featuredInHero: !item.featuredInHero })
                        }
                        aria-label="Tampilkan di Hero"
                        title="Tampilkan di Slider Beranda"
                        className={`p-1.5 rounded-md border transition-colors cursor-pointer ${
                          item.featuredInHero
                            ? 'border-[#BC832A] text-[#8F6018] dark:text-[#BC832A] bg-[#BC832A]/18 dark:bg-[#BC832A]/15'
                            : 'border-slate-200 dark:border-slate-700 text-slate-400 hover:text-[#8F6018] dark:text-[#BC832A]'
                        }`}
                      >
                        <Star className={`w-3.5 h-3.5 ${item.featuredInHero ? 'fill-current' : ''}`} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onPatchVehicle(item.id, { isPublished: !item.isPublished })}
                        aria-label="Publikasi unit"
                        title={item.isPublished ? 'Sembunyikan (Draft)' : 'Tampilkan di Web'}
                        className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-[#0D5466] transition-colors cursor-pointer"
                      >
                        {item.isPublished ? (
                          <Eye className="w-3.5 h-3.5" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-[12px] font-semibold hover:border-[#0D5466] cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" />
                        <span>Edit</span>
                      </button>
                      {confirmDeleteId === item.id ? (
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteVehicle(item.id);
                            setConfirmDeleteId(null);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-red-600 text-white text-[12px] font-semibold cursor-pointer"
                        >
                          <Check className="w-3 h-3" />
                          <span>Hapus</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item.id)}
                          aria-label="Hapus unit"
                          className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <div className="rounded-xl bg-white dark:bg-[#0A242B] border border-slate-200/90 dark:border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-[11.5px] font-semibold text-[#64748B] dark:text-slate-400">
                  <th className="py-3 px-5">Kendaraan</th>
                  <th className="py-3 px-3">Tahun / Plat</th>
                  <th className="py-3 px-3 text-right">Kilometer</th>
                  <th className="py-3 px-3 text-right">Harga</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-[13px]">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-5">
                      <div className="flex items-center gap-3">
                        <img
                          src={item.image}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          className="w-12 h-9 rounded-md object-cover shrink-0 bg-slate-200 dark:bg-slate-800"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-[#0D5466] dark:text-white truncate">
                            {item.name}
                          </p>
                          <p className="text-[11.5px] text-[#64748B]">
                            {item.brand} · {item.transmission}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 font-mono-num text-[12px] whitespace-nowrap">
                      {item.year} · {item.plateCode}
                    </td>
                    <td className="py-3 px-3 text-right font-mono-num whitespace-nowrap">
                      {formatNumber(item.mileageKm)} km
                    </td>
                    <td className="py-3 px-3 text-right font-mono-num font-bold whitespace-nowrap">
                      {formatIDR(item.price)}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span className={`text-[12px] font-semibold capitalize ${STATUS_STYLE[item.availability]}`}>
                        {item.availability}
                      </span>
                    </td>
                    <td className="py-3 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-[12px] font-semibold hover:border-[#0D5466] cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteVehicle(item.id)}
                          aria-label="Hapus"
                          className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-[2px]"
            onClick={() => setModalOpen(false)}
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleSubmit}
              className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#0A242B] border border-slate-200 dark:border-slate-800 shadow-2xl"
            >
              <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <h3 className="text-[17px] font-extrabold text-[#0D5466] dark:text-white">
                  {editingId
                    ? `Edit ${isCar ? 'Mobil' : 'Motor'}`
                    : `Tambah ${isCar ? 'Mobil' : 'Motor'} Baru`}
                </h3>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 space-y-4 text-[13px]">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[12px] font-semibold mb-1">Nama Lengkap Unit</label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                      placeholder={isCar ? 'Contoh: Toyota Calya G 2020' : 'Contoh: Honda PCX 160 2022'}
                      className="w-full px-3.5 py-2 rounded-lg bg-[#F8FAFC] dark:bg-[#0B2A33] border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-[#0D5466]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold mb-1">Merek</label>
                    <input
                      type="text"
                      required
                      value={form.brand}
                      onChange={(e) => setForm((f) => ({ ...f, brand: e.target.value }))}
                      placeholder={isCar ? 'Toyota / Honda / Daihatsu' : 'Honda / Yamaha / Kawasaki'}
                      className="w-full px-3.5 py-2 rounded-lg bg-[#F8FAFC] dark:bg-[#0B2A33] border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-[#0D5466]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold mb-1">Harga (Rp)</label>
                    <input
                      type="number"
                      required
                      value={form.price}
                      onChange={(e) => setForm((f) => ({ ...f, price: Number(e.target.value) }))}
                      className="w-full px-3.5 py-2 rounded-lg bg-[#F8FAFC] dark:bg-[#0B2A33] border border-slate-200 dark:border-slate-700 font-mono-num focus:outline-none focus:border-[#0D5466]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[12px] font-semibold mb-1">Tahun</label>
                      <input
                        type="number"
                        value={form.year}
                        onChange={(e) => setForm((f) => ({ ...f, year: Number(e.target.value) }))}
                        className="w-full px-3.5 py-2 rounded-lg bg-[#F8FAFC] dark:bg-[#0B2A33] border border-slate-200 dark:border-slate-700 font-mono-num focus:outline-none focus:border-[#0D5466]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-semibold mb-1">KM</label>
                      <input
                        type="number"
                        value={form.mileageKm}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, mileageKm: Number(e.target.value) }))
                        }
                        className="w-full px-3.5 py-2 rounded-lg bg-[#F8FAFC] dark:bg-[#0B2A33] border border-slate-200 dark:border-slate-700 font-mono-num focus:outline-none focus:border-[#0D5466]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold mb-1">Plat Nomor / Daerah</label>
                    <input
                      type="text"
                      value={form.plateCode}
                      onChange={(e) => setForm((f) => ({ ...f, plateCode: e.target.value }))}
                      className="w-full px-3.5 py-2 rounded-lg bg-[#F8FAFC] dark:bg-[#0B2A33] border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-[#0D5466]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold mb-1">Pajak Berlaku</label>
                    <input
                      type="text"
                      value={form.taxValidUntil}
                      onChange={(e) => setForm((f) => ({ ...f, taxValidUntil: e.target.value }))}
                      className="w-full px-3.5 py-2 rounded-lg bg-[#F8FAFC] dark:bg-[#0B2A33] border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-[#0D5466]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[12px] font-semibold mb-1.5">Pilih Foto Showroom</label>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                    {PRESET_PHOTOS.slice(0, 5).map((p) => (
                      <button
                        key={p.src}
                        type="button"
                        onClick={() => setForm((f) => ({ ...f, image: p.src }))}
                        className={`relative aspect-[4/3] rounded-lg overflow-hidden border-2 cursor-pointer transition-all ${
                          form.image === p.src
                            ? 'border-[#0D5466] scale-[0.98]'
                            : 'border-transparent opacity-75 hover:opacity-100'
                        }`}
                      >
                        <img src={p.src} alt={p.label} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[12px] font-semibold mb-1">Catatan Singkat Unit</label>
                  <textarea
                    rows={2}
                    value={form.highlightId}
                    onChange={(e) => setForm((f) => ({ ...f, highlightId: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#F8FAFC] dark:bg-[#0B2A33] border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-[#0D5466] resize-none"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-5 pt-1">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.featuredInHero}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, featuredInHero: e.target.checked }))
                      }
                      className="accent-[#BC832A]"
                    />
                    <span className="font-medium">Tampilkan di Slider Beranda</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isPublished}
                      onChange={(e) => setForm((f) => ({ ...f, isPublished: e.target.checked }))}
                      className="accent-[#0D5466]"
                    />
                    <span className="font-medium">Publikasikan di Katalog</span>
                  </label>
                </div>
              </div>

              <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-[13px] font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#0D5466] hover:bg-[#093E4B] text-white text-[13px] font-bold cursor-pointer"
                >
                  Simpan Unit
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
