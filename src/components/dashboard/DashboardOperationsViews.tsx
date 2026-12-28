import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  Calendar,
  Check,
  CheckCheck,
  Copy,
  Mail,
  Plus,
  Search,
  Send,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import {
  DashBooking,
  DashBookingStatus,
  DashContactMessage,
  DashMessageStatus,
  DashNotification,
  DashPaymentMethod,
  DashSellRequest,
  DashSellStatus,
  DashUserAccount,
  DashVehicleItem,
} from '../../data/dashboardMockData';
import { VehicleCategory, formatIDR } from '../../data/vehicles';
import { WhatsAppIcon } from '../Icons';
import { formatCompactIDR } from './DashboardOverview';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

const inputClass =
  'w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#072027] border border-slate-200 dark:border-slate-700/80 text-[13.5px] text-[#0A242B] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0D5466] transition-colors';

const labelClass =
  'block text-[11.5px] font-semibold uppercase tracking-[0.06em] text-slate-500 dark:text-slate-400 mb-1.5';

function formatRelativeTime(ms: number): string {
  const diffMin = Math.max(1, Math.floor((Date.now() - ms) / 60000));
  if (diffMin < 60) return `${diffMin} mnt lalu`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} jam lalu`;
  const diffDay = Math.floor(diffHour / 24);
  return `${diffDay} hari lalu`;
}

function WhatsAppPreviewModal({
  open,
  recipientName,
  phone,
  defaultMessage,
  onClose,
  onToast,
}: {
  open: boolean;
  recipientName: string;
  phone: string;
  defaultMessage: string;
  onClose: () => void;
  onToast: (kind: 'success' | 'info', text: string) => void;
}) {
  const [text, setText] = useState(defaultMessage);

  React.useEffect(() => {
    setText(defaultMessage);
  }, [defaultMessage, open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#0B2A33] border border-slate-200 dark:border-slate-700 p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-[#25D366]/15 text-[#16A34A] flex items-center justify-center">
                  <WhatsAppIcon className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-[14.5px] font-bold text-[#0A242B] dark:text-white">
                    Pratinjau Pesan WhatsApp
                  </h3>
                  <p className="text-[11.5px] text-slate-500 dark:text-slate-400 font-mono-num">
                    {recipientName} · {phone}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <textarea
              rows={4}
              value={text}
              onChange={(e) => setText(e.target.value)}
              className={inputClass}
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-[12.5px] font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => {
                  if (navigator.clipboard?.writeText) {
                    void navigator.clipboard.writeText(text);
                  }
                  onToast('success', `Draf pesan WhatsApp untuk ${recipientName} disalin.`);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-[12.5px] font-semibold cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Salin Pesan</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ============================================================
 * 1. PESANAN & JADWAL CEK VIEW
 * ============================================================ */
const BOOKING_TABS: { key: 'all' | DashBookingStatus; label: string }[] = [
  { key: 'all', label: 'Semua' },
  { key: 'menunggu', label: 'Menunggu' },
  { key: 'dikonfirmasi', label: 'Dikonfirmasi' },
  { key: 'selesai', label: 'Selesai' },
  { key: 'dibatalkan', label: 'Dibatalkan' },
];

const PAYMENT_LABEL: Record<DashPaymentMethod, string> = {
  cash: 'Cash',
  kredit: 'Kredit',
  tukar_tambah: 'Tukar Tambah',
};

const BOOKING_STATUS_COLOR: Record<DashBookingStatus, string> = {
  menunggu: 'text-amber-600 dark:text-amber-400',
  dikonfirmasi: 'text-[#0D5466] dark:text-[#BC832A]',
  selesai: 'text-emerald-600 dark:text-emerald-400',
  dibatalkan: 'text-slate-400',
};

interface BookingsViewProps {
  bookings: DashBooking[];
  vehicles: DashVehicleItem[];
  onAddBooking: (item: DashBooking) => void;
  onUpdateBooking: (id: string, patch: Partial<DashBooking>) => void;
  onToast: (kind: 'success' | 'info', text: string) => void;
}

export function BookingsView({
  bookings,
  vehicles,
  onAddBooking,
  onUpdateBooking,
  onToast,
}: BookingsViewProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | DashBookingStatus>('all');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [waTarget, setWaTarget] = useState<DashBooking | null>(null);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  const [newCustomer, setNewCustomer] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newVehicleId, setNewVehicleId] = useState(vehicles[0]?.id || '');
  const [newPayment, setNewPayment] = useState<DashPaymentMethod>('cash');
  const [newDate, setNewDate] = useState(new Date().toISOString().slice(0, 10));
  const [newNotes, setNewNotes] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter !== 'all' && b.status !== statusFilter) return false;
      if (
        q &&
        !`${b.customerName} ${b.vehicleName} ${b.customerPhone}`.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [bookings, statusFilter, search]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const chosen = vehicles.find((v) => v.id === newVehicleId) || vehicles[0];
    if (!newCustomer.trim() || !chosen) return;
    onAddBooking({
      id: `bk-${Date.now()}`,
      customerName: newCustomer.trim(),
      customerPhone: newPhone.trim() || '0812-0000-0000',
      vehicleId: chosen.id,
      vehicleName: chosen.name,
      vehiclePrice: chosen.price,
      paymentMethod: newPayment,
      visitDate: newDate,
      notes: newNotes.trim(),
      adminNote: '',
      status: 'menunggu',
      createdAtMs: Date.now(),
    });
    setNewCustomer('');
    setNewPhone('');
    setNewNotes('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#0D5466] dark:text-[#BC832A]">
            Operasional Showroom
          </p>
          <h2 className="mt-1 text-[22px] sm:text-[26px] font-bold tracking-[-0.02em] text-[#0A242B] dark:text-white">
            Pesanan &amp; Jadwal Cek
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0D5466] hover:bg-[#093E4B] active:scale-[0.98] text-white text-[13px] font-semibold transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Jadwal</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#0B2A33] border border-slate-200/90 dark:border-slate-800 overflow-x-auto">
          {BOOKING_TABS.map((tab) => {
            const active = statusFilter === tab.key;
            const count =
              tab.key === 'all'
                ? bookings.length
                : bookings.filter((b) => b.status === tab.key).length;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`relative px-3 py-1.5 rounded-lg text-[12.5px] font-semibold whitespace-nowrap transition-colors cursor-pointer z-10 ${
                  active ? 'text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="bookings-filter-pill"
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-[#0D5466] -z-10"
                  />
                )}
                {tab.label} <span className="font-mono-num opacity-75 ml-1">{count}</span>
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
            placeholder="Cari nama pembeli atau unit..."
            className={`${inputClass} pl-9 py-2 bg-white dark:bg-[#0B2A33]`}
          />
        </div>
      </div>

      {/* Bookings List */}
      <div className="rounded-2xl bg-white dark:bg-[#0B2A33] border border-slate-200/90 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800/80 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-[13.5px] text-slate-500 dark:text-slate-400">
            Tidak ada jadwal cek unit yang cocok dengan filter ini.
          </div>
        ) : (
          filtered.map((b) => (
            <motion.div
              key={b.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
              className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/25 transition-colors"
            >
              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="text-[14.5px] font-bold text-[#0A242B] dark:text-white">
                    {b.customerName}
                  </span>
                  <span className="text-slate-300 dark:text-slate-600">·</span>
                  <span className="text-[12.5px] font-mono-num text-slate-500 dark:text-slate-400">
                    {b.customerPhone}
                  </span>
                  <span className="text-slate-300 dark:text-slate-600">·</span>
                  <span className={`text-[12px] font-semibold capitalize ${BOOKING_STATUS_COLOR[b.status]}`}>
                    {b.status}
                  </span>
                </div>
                <p className="text-[13px] font-medium text-slate-700 dark:text-slate-200">
                  {b.vehicleName}{' '}
                  <span className="font-mono-num text-slate-500 dark:text-slate-400">
                    ({formatCompactIDR(b.vehiclePrice)})
                  </span>
                </p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1 font-mono-num">
                    <Calendar className="w-3.5 h-3.5" />
                    {b.visitDate}
                  </span>
                  <span>·</span>
                  <span>{PAYMENT_LABEL[b.paymentMethod]}</span>
                  <span>·</span>
                  <span>{formatRelativeTime(b.createdAtMs)}</span>
                </div>
                {b.notes && (
                  <p className="text-[12.5px] text-slate-600 dark:text-slate-300 pt-1">
                    “{b.notes}”
                  </p>
                )}

                {editingNoteId === b.id ? (
                  <div className="flex items-center gap-2 pt-2 max-w-lg">
                    <input
                      type="text"
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      placeholder="Tulis catatan admin..."
                      className={`${inputClass} py-1.5 text-[12.5px]`}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateBooking(b.id, { adminNote: noteDraft });
                        setEditingNoteId(null);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#0D5466] text-white text-[12px] font-semibold cursor-pointer"
                    >
                      Simpan
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingNoteId(b.id);
                      setNoteDraft(b.adminNote);
                    }}
                    className="text-[12px] text-[#0D5466] dark:text-[#BC832A] hover:underline pt-1 cursor-pointer"
                  >
                    {b.adminNote ? `Catatan Admin: ${b.adminNote}` : '+ Tambah catatan admin'}
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <select
                  aria-label={`Ubah status pesanan ${b.customerName}`}
                  value={b.status}
                  onChange={(e) =>
                    onUpdateBooking(b.id, { status: e.target.value as DashBookingStatus })
                  }
                  className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#072027] border border-slate-200 dark:border-slate-700 text-[12.5px] font-semibold text-[#0A242B] dark:text-white cursor-pointer"
                >
                  <option value="menunggu">Menunggu</option>
                  <option value="dikonfirmasi">Dikonfirmasi</option>
                  <option value="selesai">Selesai</option>
                  <option value="dibatalkan">Dibatalkan</option>
                </select>
                <button
                  type="button"
                  onClick={() => setWaTarget(b)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#25D366]/12 hover:bg-[#25D366]/20 text-[#15803D] dark:text-[#4ADE80] text-[12.5px] font-semibold transition-colors cursor-pointer"
                >
                  <WhatsAppIcon className="w-3.5 h-3.5" />
                  <span>Balas WA</span>
                </button>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Add Booking Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setModalOpen(false)}
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleCreate}
              className="w-full max-w-md rounded-2xl bg-white dark:bg-[#0B2A33] border border-slate-200 dark:border-slate-700 p-6 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-[16px] font-bold text-[#0A242B] dark:text-white">
                  Tambah Jadwal Cek Unit
                </h3>
                <button type="button" onClick={() => setModalOpen(false)} className="text-slate-400 cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-3">
                <div>
                  <label className={labelClass}>Nama Calon Pembeli</label>
                  <input required type="text" value={newCustomer} onChange={(e) => setNewCustomer(e.target.value)} className={inputClass} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>No. WhatsApp</label>
                    <input type="text" value={newPhone} onChange={(e) => setNewPhone(e.target.value)} placeholder="0812..." className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Tanggal Kunjungan</label>
                    <input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} className={inputClass} />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Unit Diminati</label>
                  <select value={newVehicleId} onChange={(e) => setNewVehicleId(e.target.value)} className={inputClass}>
                    {vehicles.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name} ({formatCompactIDR(v.price)})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Rencana Pembayaran</label>
                  <select value={newPayment} onChange={(e) => setNewPayment(e.target.value as DashPaymentMethod)} className={inputClass}>
                    <option value="cash">Cash</option>
                    <option value="kredit">Kredit</option>
                    <option value="tukar_tambah">Tukar Tambah</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Catatan Pembeli</label>
                  <textarea rows={2} value={newNotes} onChange={(e) => setNewNotes(e.target.value)} className={inputClass} />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-[13px] font-semibold text-slate-600 dark:text-slate-300 cursor-pointer">
                  Batal
                </button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-[#0D5466] text-white text-[13px] font-semibold cursor-pointer">
                  Simpan Jadwal
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      <WhatsAppPreviewModal
        open={Boolean(waTarget)}
        recipientName={waTarget?.customerName || ''}
        phone={waTarget?.customerPhone || ''}
        defaultMessage={
          waTarget
            ? `Halo ${waTarget.customerName}, kami dari Showroom Gusmun Cilacap mengonfirmasi jadwal cek unit ${waTarget.vehicleName} pada ${waTarget.visitDate}. Ditunggu kedatangannya di Jl. Puter, Rawajarit, Menganti, Kesugihan!`
            : ''
        }
        onClose={() => setWaTarget(null)}
        onToast={onToast}
      />
    </div>
  );
}

/* ============================================================
 * 2. JUAL / TUKAR TAMBAH VIEW
 * ============================================================ */
const SELL_TABS: { key: 'all' | DashSellStatus; label: string }[] = [
  { key: 'all', label: 'Semua' },
  { key: 'baru', label: 'Baru' },
  { key: 'ditinjau', label: 'Ditinjau' },
  { key: 'selesai', label: 'Selesai' },
  { key: 'ditolak', label: 'Ditolak' },
];

interface SellRequestsViewProps {
  sellRequests: DashSellRequest[];
  onAddSellRequest: (item: DashSellRequest) => void;
  onUpdateSellRequest: (id: string, patch: Partial<DashSellRequest>) => void;
  onToast: (kind: 'success' | 'info', text: string) => void;
}

export function SellRequestsView({
  sellRequests,
  onAddSellRequest,
  onUpdateSellRequest,
  onToast,
}: SellRequestsViewProps) {
  const [filter, setFilter] = useState<'all' | DashSellStatus>('all');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [waTarget, setWaTarget] = useState<DashSellRequest | null>(null);

  const [type, setType] = useState<VehicleCategory>('car');
  const [brandModel, setBrandModel] = useState('');
  const [year, setYear] = useState(2019);
  const [mileageText, setMileageText] = useState('45.000 km');
  const [city, setCity] = useState('Kesugihan, Cilacap');
  const [ownerName, setOwnerName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [expectedPrice, setExpectedPrice] = useState(110000000);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sellRequests.filter((r) => {
      if (filter !== 'all' && r.status !== filter) return false;
      if (q && !`${r.brandModel} ${r.ownerName} ${r.city}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [sellRequests, filter, search]);

  const totalValuation = useMemo(
    () => sellRequests.filter((r) => r.status !== 'ditolak').reduce((s, r) => s + r.expectedPrice, 0),
    [sellRequests],
  );

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandModel.trim() || !ownerName.trim()) return;
    onAddSellRequest({
      id: `sl-${Date.now()}`,
      vehicleType: type,
      brandModel: brandModel.trim(),
      year,
      mileageText,
      city,
      ownerName: ownerName.trim(),
      whatsapp: whatsapp.trim() || '0812-0000-0000',
      expectedPrice,
      status: 'baru',
      createdAtMs: Date.now(),
    });
    setBrandModel('');
    setOwnerName('');
    setWhatsapp('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#0D5466] dark:text-[#BC832A]">
            Penawaran Masuk · Estimasi {formatCompactIDR(totalValuation)}
          </p>
          <h2 className="mt-1 text-[22px] sm:text-[26px] font-bold tracking-[-0.02em] text-[#0A242B] dark:text-white">
            Jual / Tukar Tambah
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#BC832A] hover:bg-[#A36F1F] active:scale-[0.98] text-white text-[13px] font-bold transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Catat Penawaran</span>
        </button>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#0B2A33] border border-slate-200/90 dark:border-slate-800 overflow-x-auto">
          {SELL_TABS.map((t) => {
            const active = filter === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setFilter(t.key)}
                className={`relative px-3 py-1.5 rounded-lg text-[12.5px] font-semibold whitespace-nowrap cursor-pointer z-10 ${
                  active ? 'text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="sell-filter-pill"
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-[#0D5466] dark:bg-[#BC832A] -z-10"
                  />
                )}
                {t.label}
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
            placeholder="Cari model atau nama pemilik..."
            className={`${inputClass} pl-9 py-2 bg-white dark:bg-[#0B2A33]`}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <AnimatePresence>
          {filtered.map((item) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
              className="rounded-2xl bg-white dark:bg-[#0B2A33] border border-slate-200/90 dark:border-slate-800 p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8F6018] dark:text-[#BC832A]">
                      {item.vehicleType === 'car' ? 'Mobil' : 'Motor'} · {item.year}
                    </p>
                    <h3 className="text-[15.5px] font-bold text-[#0A242B] dark:text-white mt-0.5">
                      {item.brandModel}
                    </h3>
                  </div>
                  <p className="text-[15px] font-mono-num font-bold text-[#0D5466] dark:text-[#BC832A] shrink-0">
                    {formatCompactIDR(item.expectedPrice)}
                  </p>
                </div>
                <p className="text-[12.5px] text-slate-500 dark:text-slate-400">
                  {item.ownerName} · {item.city} · {item.mileageText}
                </p>
                <p className="text-[12px] font-mono-num text-slate-400">
                  {item.whatsapp} · {formatRelativeTime(item.createdAtMs)}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2">
                <select
                  aria-label={`Status penawaran ${item.brandModel}`}
                  value={item.status}
                  onChange={(e) =>
                    onUpdateSellRequest(item.id, { status: e.target.value as DashSellStatus })
                  }
                  className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-[#072027] border border-slate-200 dark:border-slate-700 text-[12px] font-semibold text-[#0A242B] dark:text-white cursor-pointer"
                >
                  <option value="baru">Baru</option>
                  <option value="ditinjau">Ditinjau</option>
                  <option value="selesai">Selesai</option>
                  <option value="ditolak">Ditolak</option>
                </select>
                <button
                  type="button"
                  onClick={() => setWaTarget(item)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#25D366]/12 hover:bg-[#25D366]/20 text-[#15803D] dark:text-[#4ADE80] text-[12px] font-semibold cursor-pointer"
                >
                  <WhatsAppIcon className="w-3.5 h-3.5" />
                  <span>Tindak Lanjut WA</span>
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setModalOpen(false)}
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleAdd}
              className="w-full max-w-md rounded-2xl bg-white dark:bg-[#0B2A33] border border-slate-200 dark:border-slate-700 p-6 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-[16px] font-bold text-[#0A242B] dark:text-white">
                  Catat Penawaran Jual Unit
                </h3>
                <button type="button" onClick={() => setModalOpen(false)} className="text-slate-400 cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>Jenis</label>
                    <select value={type} onChange={(e) => setType(e.target.value as VehicleCategory)} className={inputClass}>
                      <option value="car">Mobil</option>
                      <option value="motorcycle">Motor</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Tahun</label>
                    <input type="number" value={year} onChange={(e) => setYear(Number(e.target.value))} className={`${inputClass} font-mono-num`} />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Merek &amp; Tipe</label>
                  <input required type="text" value={brandModel} onChange={(e) => setBrandModel(e.target.value)} placeholder="Contoh: Honda Brio E Satya" className={inputClass} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>Kilometer</label>
                    <input type="text" value={mileageText} onChange={(e) => setMileageText(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Harga Harapan (Rp)</label>
                    <input type="number" step={500000} value={expectedPrice} onChange={(e) => setExpectedPrice(Number(e.target.value))} className={`${inputClass} font-mono-num`} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>Nama Pemilik</label>
                    <input required type="text" value={ownerName} onChange={(e) => setOwnerName(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>WhatsApp</label>
                    <input type="text" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="0812..." className={inputClass} />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Lokasi Pemilik</label>
                  <input type="text" value={city} onChange={(e) => setCity(e.target.value)} className={inputClass} />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-[13px] font-semibold text-slate-600 dark:text-slate-300 cursor-pointer">
                  Batal
                </button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-[#BC832A] text-white text-[13px] font-semibold cursor-pointer">
                  Simpan Penawaran
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      <WhatsAppPreviewModal
        open={Boolean(waTarget)}
        recipientName={waTarget?.ownerName || ''}
        phone={waTarget?.whatsapp || ''}
        defaultMessage={
          waTarget
            ? `Halo ${waTarget.ownerName}, terima kasih sudah menawarkan ${waTarget.brandModel} (${waTarget.year}) ke Showroom Gusmun Cilacap dengan estimasi ${formatIDR(waTarget.expectedPrice)}. Boleh kirim foto STNK & tampak samping unitnya untuk penaksiran?`
            : ''
        }
        onClose={() => setWaTarget(null)}
        onToast={onToast}
      />
    </div>
  );
}

/* ============================================================
 * 3. PESAN KONTAK & WA (SPLIT-PANE INBOX)
 * ============================================================ */
interface MessagesInboxViewProps {
  messages: DashContactMessage[];
  onUpdateStatus: (id: string, status: DashMessageStatus) => void;
  onMarkAllRead: () => void;
  onDeleteMessage: (id: string) => void;
  onToast: (kind: 'success' | 'info', text: string) => void;
}

export function MessagesInboxView({
  messages,
  onUpdateStatus,
  onMarkAllRead,
  onDeleteMessage,
  onToast,
}: MessagesInboxViewProps) {
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string>(messages[0]?.id || '');
  const [replyDraft, setReplyDraft] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return messages.filter(
      (m) =>
        !q ||
        `${m.senderName} ${m.subject} ${m.message}`.toLowerCase().includes(q),
    );
  }, [messages, search]);

  const activeMsg = useMemo(
    () => messages.find((m) => m.id === selectedId) || filtered[0] || null,
    [messages, filtered, selectedId],
  );

  const handleSelect = (msg: DashContactMessage) => {
    setSelectedId(msg.id);
    if (msg.status === 'baru') onUpdateStatus(msg.id, 'dibaca');
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMsg || !replyDraft.trim()) return;
    onUpdateStatus(activeMsg.id, 'dibalas');
    setReplyDraft('');
    onToast('success', `Balasan untuk ${activeMsg.senderName} ditandai terkirim.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#0D5466] dark:text-[#BC832A]">
            Kotak Masuk Pelanggan
          </p>
          <h2 className="mt-1 text-[22px] sm:text-[26px] font-bold tracking-[-0.02em] text-[#0A242B] dark:text-white">
            Pesan Kontak &amp; WA
          </h2>
        </div>
        <button
          type="button"
          onClick={onMarkAllRead}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-[13px] font-semibold text-slate-700 dark:text-slate-200 hover:border-[#0D5466] transition-colors cursor-pointer"
        >
          <CheckCheck className="w-4 h-4 text-[#0D5466]" />
          <span>Tandai Semua Dibaca</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl bg-white dark:bg-[#0B2A33] border border-slate-200/90 dark:border-slate-800 overflow-hidden min-h-[460px]">
        {/* Message List */}
        <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-slate-200/80 dark:border-slate-800 flex flex-col">
          <div className="p-3 border-b border-slate-100 dark:border-slate-800/80">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari pengirim atau subjek..."
                className={`${inputClass} pl-9 py-2 text-[13px]`}
              />
            </div>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/70 overflow-y-auto max-h-[420px] flex-1">
            {filtered.map((m) => {
              const selected = activeMsg?.id === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleSelect(m)}
                  className={`w-full text-left p-4 transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#0D5466]/8 dark:bg-[#0D5466]/18'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/35'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[13.5px] font-bold text-[#0A242B] dark:text-white truncate flex items-center gap-2">
                      {m.status === 'baru' && (
                        <span className="w-2 h-2 rounded-full bg-[#BC832A] shrink-0" />
                      )}
                      {m.senderName}
                    </p>
                    <span className="text-[11px] font-mono-num text-slate-400 shrink-0">
                      {formatRelativeTime(m.createdAtMs)}
                    </span>
                  </div>
                  <p className="mt-1 text-[12.5px] font-semibold text-slate-700 dark:text-slate-200 truncate">
                    {m.subject}
                  </p>
                  <p className="mt-0.5 text-[12px] text-slate-500 dark:text-slate-400 line-clamp-1">
                    {m.message}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Message Detail & Reply */}
        <div className="lg:col-span-7 flex flex-col">
          {!activeMsg ? (
            <div className="flex-1 flex flex-col items-center justify-center p-10 text-slate-400">
              <Mail className="w-8 h-8 mb-2 opacity-60" />
              <p className="text-[13.5px]">Pilih pesan untuk membaca dan membalas.</p>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeMsg.id}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
                className="flex-1 flex flex-col justify-between p-5 sm:p-6 gap-5"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800/80">
                    <div>
                      <h3 className="text-[17px] font-bold text-[#0A242B] dark:text-white">
                        {activeMsg.subject}
                      </h3>
                      <p className="mt-1 text-[12.5px] text-slate-500 dark:text-slate-400">
                        {activeMsg.senderName} ·{' '}
                        <span className="font-mono-num">{activeMsg.senderPhone}</span> ·{' '}
                        <span className="capitalize font-semibold text-[#0D5466] dark:text-[#BC832A]">
                          {activeMsg.status}
                        </span>
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label="Hapus pesan"
                      onClick={() => onDeleteMessage(activeMsg.id)}
                      className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-[14px] leading-relaxed text-slate-700 dark:text-slate-200 whitespace-pre-line">
                    {activeMsg.message}
                  </p>
                </div>

                <form onSubmit={handleSendReply} className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800/80">
                  <label className={labelClass}>Balas Cepat</label>
                  <textarea
                    rows={3}
                    value={replyDraft}
                    onChange={(e) => setReplyDraft(e.target.value)}
                    placeholder={`Tulis balasan untuk ${activeMsg.senderName}...`}
                    className={inputClass}
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={!replyDraft.trim()}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0D5466] hover:bg-[#093E4B] disabled:opacity-50 text-white text-[13px] font-semibold cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Kirim Balasan</span>
                    </button>
                  </div>
                </form>
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================
 * 4. NOTIFIKASI LIVE CENTER
 * ============================================================ */
interface NotificationsCenterViewProps {
  notifications: DashNotification[];
  onToggleRead: (id: string) => void;
  onMarkAllRead: () => void;
  onDelete: (id: string) => void;
  onTriggerSample: () => void;
  onJump: (notif: DashNotification) => void;
}

export function NotificationsCenterView({
  notifications,
  onToggleRead,
  onMarkAllRead,
  onDelete,
  onTriggerSample,
  onJump,
}: NotificationsCenterViewProps) {
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const visible = useMemo(
    () => (filter === 'unread' ? notifications.filter((n) => !n.isRead) : notifications),
    [notifications, filter],
  );

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#0D5466] dark:text-[#BC832A]">
            Aktivitas Showroom · {unreadCount} Belum Dibaca
          </p>
          <h2 className="mt-1 text-[22px] sm:text-[26px] font-bold tracking-[-0.02em] text-[#0A242B] dark:text-white">
            Notifikasi Live
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onTriggerSample}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#BC832A] hover:bg-[#A36F1F] text-white text-[12.5px] font-bold cursor-pointer"
          >
            <Bell className="w-3.5 h-3.5" />
            <span>Simulasi Notif Baru</span>
          </button>
          <button
            type="button"
            onClick={onMarkAllRead}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-[12.5px] font-semibold text-slate-700 dark:text-slate-200 hover:border-[#0D5466] cursor-pointer"
          >
            <CheckCheck className="w-3.5 h-3.5 text-[#0D5466]" />
            <span>Tandai Semua Dibaca</span>
          </button>
        </div>
      </div>

      <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#0B2A33] border border-slate-200/90 dark:border-slate-800">
        {(
          [
            { key: 'all', label: `Semua (${notifications.length})` },
            { key: 'unread', label: `Belum Dibaca (${unreadCount})` },
          ] as const
        ).map((tab) => {
          const active = filter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`relative px-3.5 py-1.5 rounded-lg text-[12.5px] font-semibold cursor-pointer z-10 ${
                active ? 'text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="notif-filter-pill"
                  transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                  className="absolute inset-0 rounded-lg bg-[#0D5466] -z-10"
                />
              )}
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl bg-white dark:bg-[#0B2A33] border border-slate-200/90 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800/80 overflow-hidden">
        <AnimatePresence>
          {visible.length === 0 ? (
            <div className="p-10 text-center text-[13.5px] text-slate-500 dark:text-slate-400">
              Semua notifikasi sudah dibaca.
            </div>
          ) : (
            visible.map((n) => (
              <motion.div
                key={n.id}
                layout
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
                className={`p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  n.isRead ? '' : 'bg-[#0D5466]/[0.03] dark:bg-[#0D5466]/[0.08]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onJump(n)}
                  className="text-left flex items-start gap-3 min-w-0 flex-1 cursor-pointer group"
                >
                  <span
                    className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${
                      n.isRead ? 'bg-slate-300 dark:bg-slate-600' : 'bg-[#BC832A]'
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="text-[14px] font-bold text-[#0A242B] dark:text-white group-hover:text-[#0D5466] dark:group-hover:text-[#BC832A] transition-colors">
                      {n.title}
                    </p>
                    <p className="mt-0.5 text-[13px] text-slate-600 dark:text-slate-300">
                      {n.body}
                    </p>
                    <p className="mt-1 text-[11.5px] font-mono-num text-slate-400">
                      {formatRelativeTime(n.createdAtMs)} · Menu:{' '}
                      <span className="capitalize">{n.targetMenu}</span>
                    </p>
                  </div>
                </button>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleRead(n.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[12px] font-semibold text-slate-600 dark:text-slate-300 hover:border-[#0D5466] cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{n.isRead ? 'Belum Baca' : 'Dibaca'}</span>
                  </button>
                  <button
                    type="button"
                    aria-label="Hapus notifikasi"
                    onClick={() => onDelete(n.id)}
                    className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ============================================================
 * 5. PENGGUNA (SUPER ADMIN, ADMIN, KARYAWAN)
 * ============================================================ */
const ROLE_FILTERS: ('all' | DashUserAccount['role'])[] = [
  'all',
  'Super Admin',
  'Admin',
  'Karyawan',
];

const ROLE_BADGE_STYLE: Record<DashUserAccount['role'], string> = {
  'Super Admin': 'bg-[#0D5466]/12 text-[#0D5466] dark:text-[#BC832A]',
  Admin: 'bg-[#BC832A]/12 text-[#8F6018] dark:text-[#BC832A]',
  Karyawan: 'bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-200',
};

interface UsersDirectoryViewProps {
  users: DashUserAccount[];
  canManage: boolean;
  onAddUser: (user: DashUserAccount) => void;
  onChangeUserRole: (id: string, role: DashUserAccount['role']) => void;
  onToggleUserStatus: (id: string) => void;
}

export function UsersDirectoryView({
  users,
  canManage,
  onAddUser,
  onChangeUserRole,
  onToggleUserStatus,
}: UsersDirectoryViewProps) {
  const [roleFilter, setRoleFilter] = useState<'all' | DashUserAccount['role']>('all');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('password123');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<DashUserAccount['role']>('Karyawan');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (q && !`${u.name} ${u.username} ${u.email} ${u.phone}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [users, roleFilter, search]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !username.trim()) return;
    onAddUser({
      id: `usr-${Date.now()}`,
      name: name.trim(),
      username: username.trim().toLowerCase().replace(/\s+/g, ''),
      password: password.trim() || 'password123',
      email: email.trim() || `${username.trim().toLowerCase()}@gusmun.id`,
      phone: phone.trim() || '0812-0000-0000',
      role,
      status: 'aktif',
      joinedDate: 'Hari ini',
      totalBookings: 0,
    });
    setName('');
    setUsername('');
    setPassword('password123');
    setEmail('');
    setPhone('');
    setRole('Karyawan');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#0D5466] dark:text-[#BC832A]">
            Akses &amp; Sistem
          </p>
          <h2 className="mt-1 text-[22px] sm:text-[26px] font-bold tracking-[-0.02em] text-[#0A242B] dark:text-white">
            Pengguna
          </h2>
          <p className="mt-1 text-[13.5px] text-slate-500 dark:text-slate-400">
            Kelola akun Super Admin, Admin, dan Karyawan yang dapat masuk ke dashboard showroom.
          </p>
        </div>
        {canManage && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0D5466] hover:bg-[#093E4B] active:scale-[0.98] text-white text-[13px] font-semibold transition-all cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Tambah Pengguna</span>
          </button>
        )}
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#0B2A33] border border-slate-200/90 dark:border-slate-800 overflow-x-auto">
          {ROLE_FILTERS.map((r) => {
            const active = roleFilter === r;
            return (
              <button
                key={r}
                type="button"
                onClick={() => setRoleFilter(r)}
                className={`relative px-3 py-1.5 rounded-lg text-[12.5px] font-semibold whitespace-nowrap cursor-pointer z-10 ${
                  active ? 'text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="users-role-pill"
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-[#0D5466] -z-10"
                  />
                )}
                {r === 'all' ? 'Semua' : r}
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
            placeholder="Cari nama, username, email..."
            className={`${inputClass} pl-9 py-2 bg-white dark:bg-[#0B2A33]`}
          />
        </div>
      </div>

      <div className="rounded-2xl bg-white dark:bg-[#0B2A33] border border-slate-200/90 dark:border-slate-800 overflow-x-auto">
        <table className="w-full text-left text-[13px] min-w-[700px]">
          <thead className="border-b border-slate-100 dark:border-slate-800/80 text-[11px] uppercase tracking-[0.06em] text-slate-500 dark:text-slate-400">
            <tr>
              <th className="py-3.5 px-5 font-semibold">Pengguna</th>
              <th className="py-3.5 px-4 font-semibold">Username</th>
              <th className="py-3.5 px-4 font-semibold">Role</th>
              <th className="py-3.5 px-4 font-semibold">Telepon</th>
              <th className="py-3.5 px-4 font-semibold">Bergabung</th>
              <th className="py-3.5 px-5 font-semibold text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
            {filtered.map((u) => (
              <tr key={u.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/25 transition-colors">
                <td className="py-3.5 px-5">
                  <p className="font-semibold text-[#0A242B] dark:text-white">{u.name}</p>
                  <p className="text-[12px] text-slate-500 dark:text-slate-400">{u.email}</p>
                </td>
                <td className="py-3.5 px-4 font-mono-num text-slate-600 dark:text-slate-300">
                  @{u.username}
                </td>
                <td className="py-3.5 px-4">
                  {canManage && u.role !== 'Super Admin' ? (
                    <select
                      aria-label={`Ubah role ${u.name}`}
                      value={u.role}
                      onChange={(e) =>
                        onChangeUserRole(u.id, e.target.value as DashUserAccount['role'])
                      }
                      className={`px-2.5 py-1 rounded-lg text-[11.5px] font-semibold cursor-pointer border-0 focus:outline-none ${ROLE_BADGE_STYLE[u.role]}`}
                    >
                      <option value="Admin">Admin</option>
                      <option value="Karyawan">Karyawan</option>
                    </select>
                  ) : (
                    <span
                      className={`inline-block px-2.5 py-1 rounded-lg text-[11.5px] font-semibold ${ROLE_BADGE_STYLE[u.role]}`}
                    >
                      {u.role}
                    </span>
                  )}
                </td>
                <td className="py-3.5 px-4 font-mono-num text-slate-500 dark:text-slate-400">
                  {u.phone}
                </td>
                <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400">{u.joinedDate}</td>
                <td className="py-3.5 px-5 text-right">
                  <button
                    type="button"
                    disabled={!canManage || u.role === 'Super Admin'}
                    onClick={() => onToggleUserStatus(u.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11.5px] font-semibold transition-colors ${
                      u.status === 'aktif'
                        ? 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400'
                        : 'bg-slate-200/70 dark:bg-slate-800 text-slate-500'
                    } ${
                      !canManage || u.role === 'Super Admin'
                        ? 'opacity-80 cursor-not-allowed'
                        : 'cursor-pointer'
                    }`}
                  >
                    {u.status === 'aktif' ? 'Aktif' : 'Nonaktif'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setModalOpen(false)}
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleSubmit}
              className="w-full max-w-md rounded-2xl bg-white dark:bg-[#0B2A33] border border-slate-200 dark:border-slate-700 p-6 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-[16px] font-bold text-[#0A242B] dark:text-white">
                  Tambah Pengguna Baru
                </h3>
                <button type="button" onClick={() => setModalOpen(false)} className="text-slate-400 cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-3">
                <div>
                  <label className={labelClass}>Nama Lengkap</label>
                  <input required type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>Username</label>
                    <input required type="text" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="nama.staf" className={`${inputClass} font-mono-num`} />
                  </div>
                  <div>
                    <label className={labelClass}>Password Awal</label>
                    <input required type="text" value={password} onChange={(e) => setPassword(e.target.value)} className={`${inputClass} font-mono-num`} />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Email</label>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="staf@gusmun.id" className={inputClass} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>Telepon</label>
                    <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0812..." className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Role</label>
                    <select value={role} onChange={(e) => setRole(e.target.value as DashUserAccount['role'])} className={inputClass}>
                      <option value="Admin">Admin</option>
                      <option value="Karyawan">Karyawan</option>
                      <option value="Super Admin">Super Admin</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-[13px] font-semibold text-slate-600 dark:text-slate-300 cursor-pointer">
                  Batal
                </button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-[#0D5466] text-white text-[13px] font-semibold cursor-pointer">
                  Tambahkan
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
