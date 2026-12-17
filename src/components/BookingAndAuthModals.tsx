import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  X,
  CheckCircle2,
  Calendar,
  Star,
  Loader2,
  ClipboardList,
  LogIn,
  ShieldCheck,
  AlertCircle,
  Ban,
} from 'lucide-react';
import { Lang } from '../data/translations';
import { VEHICLE_UNITS, VehicleUnit, formatIDR } from '../data/vehicles';
import {
  PaymentMethod,
  TestimonialRecord,
  VehicleBookingRecord,
  cancelMyBooking,
  createTestimonial,
  createVehicleBooking,
} from '../firebase';
import { WhatsAppIcon } from './Icons';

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

function getDefaultVisitDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

/* ==================== 1. Vehicle Booking Modal (Requires Google Login) ==================== */
interface BookingModalProps {
  lang: Lang;
  unit: VehicleUnit | null;
  user: User | null;
  authLoading: boolean;
  onLogin: () => Promise<void>;
  onClose: () => void;
  onBookingCreated: (booking: VehicleBookingRecord) => void;
  onOpenMyBookings: () => void;
  onConsultWA: (topic: string) => void;
}

export function BookingModal({
  lang,
  unit,
  user,
  authLoading,
  onLogin,
  onClose,
  onBookingCreated,
  onOpenMyBookings,
  onConsultWA,
}: BookingModalProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [visitDate, setVisitDate] = useState(getDefaultVisitDate());
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdBooking, setCreatedBooking] = useState<VehicleBookingRecord | null>(null);

  useEffect(() => {
    if (user?.displayName && !customerName) {
      setCustomerName(user.displayName);
    }
  }, [user, customerName]);

  useEffect(() => {
    if (unit) {
      setCreatedBooking(null);
      setError('');
    }
  }, [unit]);

  if (!unit) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (customerName.trim().length < 2) {
      setError(
        lang === 'ID'
          ? 'Nama pemesan minimal 2 karakter.'
          : 'Customer name must be at least 2 characters.',
      );
      return;
    }
    const phoneDigits = customerPhone.replace(/\D/g, '');
    if (phoneDigits.length < 9) {
      setError(
        lang === 'ID'
          ? 'Masukkan nomor WhatsApp aktif yang valid (minimal 9 digit).'
          : 'Please enter a valid active WhatsApp number (min. 9 digits).',
      );
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(visitDate)) {
      setError(
        lang === 'ID'
          ? 'Pilih tanggal rencana cek unit yang valid.'
          : 'Please select a valid visit date.',
      );
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const booking = await createVehicleBooking(user, {
        customerName,
        customerPhone,
        vehicleId: unit.id,
        vehicleName: unit.name,
        vehiclePrice: unit.price,
        paymentMethod,
        visitDate,
        notes,
      });
      setCreatedBooking(booking);
      onBookingCreated(booking);
    } catch (err) {
      console.error(err);
      setError(
        lang === 'ID'
          ? 'Gagal menyimpan pesanan. Pastikan Anda sudah login dan coba lagi.'
          : 'Failed to save booking. Please make sure you are signed in and try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'ID' ? 'Pesan Unit Kendaraan' : 'Book Vehicle Unit'}
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#131F36] border border-slate-200 dark:border-slate-700 p-6 sm:p-7 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h3 className="text-[20px] font-extrabold text-[#1A2B4C] dark:text-white">
              {lang === 'ID' ? 'Pesan & Jadwalkan Cek Unit' : 'Reserve & Schedule Viewing'}
            </h3>
            <p className="text-[13px] text-[#64748B] dark:text-slate-400 mt-0.5">
              {lang === 'ID'
                ? 'Booking unit aman tanpa DP awal di Showroom Jl. Puter, Rawajarit.'
                : 'Reserve with zero upfront deposit at Jl. Puter, Rawajarit Showroom.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-700 shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Selected Vehicle Mini Card */}
        <div className="flex items-center gap-3.5 p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#0D1526] border border-slate-200/80 dark:border-slate-800 mb-5">
          <img
            src={unit.image}
            alt={unit.name}
            className="w-20 h-15 rounded-lg object-cover shrink-0"
          />
          <div className="min-w-0">
            <p className="text-[14px] font-bold text-[#1A2B4C] dark:text-white truncate">
              {unit.name}
            </p>
            <p className="text-[14px] font-extrabold text-[#0B4FFF] dark:text-[#4C82FF] tabular-nums">
              {formatIDR(unit.price)}
            </p>
            <p className="text-[11.5px] text-[#64748B] dark:text-slate-400">
              {unit.plateCode} · {unit.location}
            </p>
          </div>
        </div>

        {!user ? (
          <div className="py-5 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#0B4FFF]/10 dark:bg-[#0B4FFF]/20 text-[#0B4FFF] dark:text-[#6091FF] flex items-center justify-center mx-auto">
              <LogIn className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h4 className="text-[17px] font-bold text-[#1A2B4C] dark:text-white">
                {lang === 'ID'
                  ? 'Masuk Terlebih Dahulu untuk Memesan'
                  : 'Sign In to Reserve This Unit'}
              </h4>
              <p className="text-[13.5px] text-[#475569] dark:text-slate-300 leading-relaxed">
                {lang === 'ID'
                  ? 'Login dengan akun Google agar data pesanan Anda tersimpan aman dan status pemesanan bisa dipantau kapan saja.'
                  : 'Sign in with Google so your reservation is saved securely and you can track your booking status anytime.'}
              </p>
            </div>
            <button
              type="button"
              disabled={authLoading}
              onClick={() => void onLogin()}
              className="w-full inline-flex items-center justify-center gap-2.5 py-3 px-5 rounded-full bg-white dark:bg-[#1B2B4B] hover:bg-slate-50 dark:hover:bg-[#243860] border border-slate-300 dark:border-slate-600 text-[#1A2B4C] dark:text-white text-[14px] font-bold shadow-sm transition-colors cursor-pointer disabled:opacity-60"
            >
              {authLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <GoogleGIcon className="w-4.5 h-4.5" />
              )}
              <span>{lang === 'ID' ? 'Masuk dengan Google' : 'Continue with Google'}</span>
            </button>
          </div>
        ) : createdBooking ? (
          <div className="py-4 text-center space-y-3.5">
            <CheckCircle2 className="w-12 h-12 text-[#25D366] mx-auto" />
            <h4 className="text-[18px] font-extrabold text-[#1A2B4C] dark:text-white">
              {lang === 'ID' ? 'Pesanan Unit Berhasil Tercatat!' : 'Vehicle Reservation Confirmed!'}
            </h4>
            <p className="text-[13.5px] text-[#475569] dark:text-slate-300 leading-relaxed">
              {lang === 'ID'
                ? `Unit ${createdBooking.vehicleName} telah dijadwalkan untuk dicek pada ${createdBooking.visitDate}. Tim Gusmun akan menghubungi WhatsApp Anda.`
                : `${createdBooking.vehicleName} is scheduled for viewing on ${createdBooking.visitDate}. Our team will contact your WhatsApp shortly.`}
            </p>
            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenMyBookings();
                }}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-full bg-[#0B4FFF] hover:bg-[#083ED4] text-white text-[13px] font-semibold transition-colors cursor-pointer"
              >
                <ClipboardList className="w-4 h-4" />
                <span>{lang === 'ID' ? 'Lihat Pesanan Saya' : 'View My Bookings'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onConsultWA(
                    lang === 'ID'
                      ? `Halo Gusmun, saya baru saja memesan jadwal cek unit ${createdBooking.vehicleName} untuk tanggal ${createdBooking.visitDate} atas nama ${createdBooking.customerName}.`
                      : `Hi Gusmun, I just booked a viewing for ${createdBooking.vehicleName} on ${createdBooking.visitDate} under ${createdBooking.customerName}.`,
                  );
                }}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-full bg-[#25D366] hover:bg-[#1FB858] text-white text-[13px] font-semibold transition-colors cursor-pointer"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>{lang === 'ID' ? 'Konfirmasi WA' : 'Confirm via WA'}</span>
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="booking-name"
                  className="block text-[12px] font-semibold text-[#1A2B4C] dark:text-slate-200 mb-1"
                >
                  {lang === 'ID' ? 'Nama Lengkap' : 'Full Name'}
                </label>
                <input
                  id="booking-name"
                  type="text"
                  maxLength={80}
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0D1526] border border-slate-200 dark:border-slate-700 text-[14px] text-[#1A2B4C] dark:text-white focus:outline-none focus:border-[#0B4FFF]"
                />
              </div>
              <div>
                <label
                  htmlFor="booking-phone"
                  className="block text-[12px] font-semibold text-[#1A2B4C] dark:text-slate-200 mb-1"
                >
                  {lang === 'ID' ? 'Nomor WhatsApp Aktif' : 'Active WhatsApp'}
                </label>
                <input
                  id="booking-phone"
                  type="tel"
                  maxLength={25}
                  placeholder="0812xxxxxxxx"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0D1526] border border-slate-200 dark:border-slate-700 text-[14px] text-[#1A2B4C] dark:text-white focus:outline-none focus:border-[#0B4FFF]"
                />
              </div>
            </div>

            <div>
              <span className="block text-[12px] font-semibold text-[#1A2B4C] dark:text-slate-200 mb-1.5">
                {lang === 'ID' ? 'Rencana Pembayaran' : 'Payment Preference'}
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { key: 'cash', label: 'Cash' },
                    { key: 'kredit', label: lang === 'ID' ? 'Kredit' : 'Credit' },
                    {
                      key: 'tukar_tambah',
                      label: lang === 'ID' ? 'Tukar Tambah' : 'Trade-In',
                    },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setPaymentMethod(opt.key)}
                    className={`py-2 px-2 rounded-xl text-[12.5px] font-semibold border transition-colors cursor-pointer ${
                      paymentMethod === opt.key
                        ? 'bg-[#0B4FFF] border-[#0B4FFF] text-white'
                        : 'bg-[#F8FAFC] dark:bg-[#0D1526] border-slate-200 dark:border-slate-700 text-[#334155] dark:text-slate-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="booking-date"
                className="block text-[12px] font-semibold text-[#1A2B4C] dark:text-slate-200 mb-1"
              >
                {lang === 'ID' ? 'Tanggal Rencana Cek Unit di Showroom' : 'Preferred Viewing Date'}
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="booking-date"
                  type="date"
                  value={visitDate}
                  min={new Date().toISOString().slice(0, 10)}
                  onChange={(e) => setVisitDate(e.target.value)}
                  required
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0D1526] border border-slate-200 dark:border-slate-700 text-[14px] text-[#1A2B4C] dark:text-white focus:outline-none focus:border-[#0B4FFF]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="booking-notes"
                className="block text-[12px] font-semibold text-[#1A2B4C] dark:text-slate-200 mb-1"
              >
                {lang === 'ID' ? 'Catatan Tambahan (Opsional)' : 'Additional Notes (Optional)'}
              </label>
              <textarea
                id="booking-notes"
                rows={2}
                maxLength={400}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={
                  lang === 'ID'
                    ? 'Contoh: Rencana datang jam 10 pagi / mau sekalian tukar tambah motor lama'
                    : 'e.g. Planning to visit around 10 AM / bringing a trade-in vehicle'
                }
                className="w-full px-3.5 py-2 rounded-xl bg-[#F8FAFC] dark:bg-[#0D1526] border border-slate-200 dark:border-slate-700 text-[13.5px] text-[#1A2B4C] dark:text-white focus:outline-none focus:border-[#0B4FFF] resize-none"
              />
            </div>

            {error && (
              <p className="flex items-center gap-1.5 text-[12.5px] font-medium text-red-600 dark:text-red-400">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full bg-[#FF5500] hover:bg-[#E04B00] text-white text-[14px] font-bold shadow-md transition-colors cursor-pointer disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ShieldCheck className="w-4 h-4" />
              )}
              <span>
                {submitting
                  ? lang === 'ID'
                    ? 'Menyimpan Pesanan...'
                    : 'Saving Reservation...'
                  : lang === 'ID'
                  ? 'Konfirmasi Pesan Unit'
                  : 'Confirm Reservation'}
              </span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

/* ==================== 2. My Bookings History Modal ==================== */
interface MyBookingsModalProps {
  lang: Lang;
  open: boolean;
  bookings: VehicleBookingRecord[];
  loading: boolean;
  onClose: () => void;
  onBookingCancelled: (id: string) => void;
  onConsultWA: (topic: string) => void;
}

export function MyBookingsModal({
  lang,
  open,
  bookings,
  loading,
  onClose,
  onBookingCancelled,
  onConsultWA,
}: MyBookingsModalProps) {
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  if (!open) return null;

  const handleCancel = async (id: string) => {
    setCancellingId(id);
    try {
      await cancelMyBooking(id);
      onBookingCancelled(id);
    } catch (err) {
      console.error(err);
    } finally {
      setCancellingId(null);
    }
  };

  const paymentLabel = (m: PaymentMethod) => {
    if (m === 'kredit') return lang === 'ID' ? 'Kredit' : 'Credit';
    if (m === 'tukar_tambah') return lang === 'ID' ? 'Tukar Tambah' : 'Trade-In';
    return 'Cash';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'ID' ? 'Pesanan Saya' : 'My Bookings'}
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[88vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#131F36] border border-slate-200 dark:border-slate-700 p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 mb-5">
          <div>
            <h3 className="text-[20px] font-extrabold text-[#1A2B4C] dark:text-white">
              {lang === 'ID' ? 'Daftar Pesanan Unit Saya' : 'My Vehicle Reservations'}
            </h3>
            <p className="text-[13px] text-[#64748B] dark:text-slate-400">
              {lang === 'ID'
                ? 'Riwayat booking & jadwal cek unit Anda di Showroom Gusmun.'
                : 'Your saved booking & viewing schedules at Gusmun Showroom.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {loading ? (
          <div className="py-10 flex items-center justify-center gap-2 text-[#475569] dark:text-slate-300 text-sm">
            <Loader2 className="w-4 h-4 animate-spin text-[#0B4FFF]" />
            <span>{lang === 'ID' ? 'Memuat pesanan...' : 'Loading bookings...'}</span>
          </div>
        ) : bookings.length === 0 ? (
          <div className="py-10 text-center space-y-2 rounded-xl bg-[#F8FAFC] dark:bg-[#0D1526] border border-slate-200/80 dark:border-slate-800 p-6">
            <ClipboardList className="w-9 h-9 text-slate-400 mx-auto" />
            <p className="text-[15px] font-bold text-[#1A2B4C] dark:text-white">
              {lang === 'ID' ? 'Belum ada pesanan unit' : 'No reservations yet'}
            </p>
            <p className="text-[13px] text-[#64748B] dark:text-slate-400">
              {lang === 'ID'
                ? 'Pilih mobil atau motor di katalog lalu klik tombol "Pesan Unit" untuk menjadwalkan cek unit.'
                : 'Browse our catalog and click "Reserve Unit" to schedule a showroom viewing.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {bookings.map((bk) => {
              const isCancelled = bk.status === 'dibatalkan';
              return (
                <div
                  key={bk.id}
                  className="rounded-xl bg-[#F8FAFC] dark:bg-[#0D1526] border border-slate-200/80 dark:border-slate-800 p-4 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[15px] font-bold text-[#1A2B4C] dark:text-white">
                        {bk.vehicleName}
                      </p>
                      <p className="text-[13px] font-bold text-[#0B4FFF] dark:text-[#4C82FF] tabular-nums">
                        {formatIDR(bk.vehiclePrice)} · {paymentLabel(bk.paymentMethod)}
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap ${
                        isCancelled
                          ? 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                          : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                      }`}
                    >
                      {isCancelled
                        ? lang === 'ID'
                          ? 'Dibatalkan'
                          : 'Cancelled'
                        : lang === 'ID'
                        ? 'Menunggu Cek Unit'
                        : 'Scheduled'}
                    </span>
                  </div>

                  <p className="text-[12.5px] text-[#475569] dark:text-slate-300">
                    {lang === 'ID' ? 'Jadwal Kunjungan:' : 'Viewing Date:'}{' '}
                    <strong className="text-[#1A2B4C] dark:text-white tabular-nums">
                      {bk.visitDate}
                    </strong>{' '}
                    · WA: <span className="tabular-nums">{bk.customerPhone}</span>
                  </p>

                  {bk.notes && (
                    <p className="text-[12.5px] text-[#64748B] dark:text-slate-400 italic">
                      “{bk.notes}”
                    </p>
                  )}

                  {!isCancelled && (
                    <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onConsultWA(
                            `Halo Gusmun, saya ingin konfirmasi pesanan unit ${bk.vehicleName} untuk tanggal ${bk.visitDate}.`,
                          );
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#25D366] hover:bg-[#1FB858] text-white text-[12px] font-semibold transition-colors cursor-pointer"
                      >
                        <WhatsAppIcon className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </button>
                      <button
                        type="button"
                        disabled={cancellingId === bk.id}
                        onClick={() => void handleCancel(bk.id)}
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 text-[12px] font-semibold transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {cancellingId === bk.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Ban className="w-3.5 h-3.5" />
                        )}
                        <span>{lang === 'ID' ? 'Batalkan' : 'Cancel'}</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

/* ==================== 3. Submit Testimonial Modal (Requires Google Login) ==================== */
interface SubmitTestimonialModalProps {
  lang: Lang;
  open: boolean;
  user: User | null;
  authLoading: boolean;
  onLogin: () => Promise<void>;
  onClose: () => void;
  onTestimonialCreated: (item: TestimonialRecord) => void;
}

export function SubmitTestimonialModal({
  lang,
  open,
  user,
  authLoading,
  onLogin,
  onClose,
  onTestimonialCreated,
}: SubmitTestimonialModalProps) {
  const [authorName, setAuthorName] = useState('');
  const [area, setArea] = useState('Kesugihan, Cilacap');
  const [vehicleBought, setVehicleBought] = useState(VEHICLE_UNITS[0].name);
  const [rating, setRating] = useState(5);
  const [quote, setQuote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (user?.displayName && !authorName) {
      setAuthorName(user.displayName);
    }
  }, [user, authorName]);

  if (!open) return null;

  const handleClose = () => {
    setDone(false);
    setError('');
    setQuote('');
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (authorName.trim().length < 2) {
      setError(lang === 'ID' ? 'Nama minimal 2 karakter.' : 'Name must be at least 2 characters.');
      return;
    }
    if (area.trim().length < 2) {
      setError(
        lang === 'ID'
          ? 'Isi domisili/kecamatan Anda (misal: Cilacap Kota).'
          : 'Please enter your area/district.',
      );
      return;
    }
    if (quote.trim().length < 10) {
      setError(
        lang === 'ID'
          ? 'Testimoni minimal 10 karakter agar informatif.'
          : 'Review must be at least 10 characters.',
      );
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const created = await createTestimonial(user, {
        authorName,
        area,
        vehicleBought,
        rating,
        quote,
      });
      onTestimonialCreated(created);
      setDone(true);
    } catch (err) {
      console.error(err);
      setError(
        lang === 'ID'
          ? 'Gagal mengirim testimoni. Pastikan Anda sudah login dan coba kembali.'
          : 'Failed to submit testimonial. Please check your login and retry.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'ID' ? 'Kirim Testimoni Pembeli' : 'Submit Buyer Review'}
      onClick={handleClose}
    >
      <div
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#131F36] border border-slate-200 dark:border-slate-700 p-6 sm:p-7 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <h3 className="text-[20px] font-extrabold text-[#1A2B4C] dark:text-white">
              {lang === 'ID' ? 'Kirim Testimoni Pembeli' : 'Share Your Experience'}
            </h3>
            <p className="text-[13px] text-[#64748B] dark:text-slate-400 mt-0.5">
              {lang === 'ID'
                ? 'Ceritakan pengalaman beli atau tukar tambah kendaraan di Gusmun Cilacap.'
                : 'Share your buying or trade-in experience at Gusmun Cilacap.'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Tutup"
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!user ? (
          <div className="py-5 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#FF5500]/10 text-[#FF5500] flex items-center justify-center mx-auto">
              <Star className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h4 className="text-[17px] font-bold text-[#1A2B4C] dark:text-white">
                {lang === 'ID'
                  ? 'Masuk untuk Mengirim Testimoni'
                  : 'Sign In to Post a Testimonial'}
              </h4>
              <p className="text-[13.5px] text-[#475569] dark:text-slate-300 leading-relaxed">
                {lang === 'ID'
                  ? 'Silakan login dengan akun Google terlebih dahulu agar testimoni Anda terverifikasi dan langsung tampil di halaman utama.'
                  : 'Please sign in with Google first so your review is verified and published immediately.'}
              </p>
            </div>
            <button
              type="button"
              disabled={authLoading}
              onClick={() => void onLogin()}
              className="w-full inline-flex items-center justify-center gap-2.5 py-3 px-5 rounded-full bg-white dark:bg-[#1B2B4B] hover:bg-slate-50 dark:hover:bg-[#243860] border border-slate-300 dark:border-slate-600 text-[#1A2B4C] dark:text-white text-[14px] font-bold shadow-sm transition-colors cursor-pointer disabled:opacity-60"
            >
              {authLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <GoogleGIcon className="w-4.5 h-4.5" />
              )}
              <span>{lang === 'ID' ? 'Masuk dengan Google' : 'Continue with Google'}</span>
            </button>
          </div>
        ) : done ? (
          <div className="py-6 text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-[#25D366] mx-auto" />
            <h4 className="text-[18px] font-bold text-[#1A2B4C] dark:text-white">
              {lang === 'ID' ? 'Terima Kasih atas Testimoninya!' : 'Thank You for Your Review!'}
            </h4>
            <p className="text-[13.5px] text-[#475569] dark:text-slate-300 leading-relaxed">
              {lang === 'ID'
                ? 'Ulasan Anda sudah tersimpan dan langsung tampil pada slide cerita pembeli.'
                : 'Your testimonial has been published and now appears in the buyer stories slider.'}
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="mt-2 px-6 py-2.5 rounded-full bg-[#0B4FFF] hover:bg-[#083ED4] text-white text-[13.5px] font-semibold cursor-pointer"
            >
              {lang === 'ID' ? 'Selesai' : 'Done'}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="testi-name"
                  className="block text-[12px] font-semibold text-[#1A2B4C] dark:text-slate-200 mb-1"
                >
                  {lang === 'ID' ? 'Nama Tampilan' : 'Display Name'}
                </label>
                <input
                  id="testi-name"
                  type="text"
                  maxLength={60}
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0D1526] border border-slate-200 dark:border-slate-700 text-[14px] text-[#1A2B4C] dark:text-white focus:outline-none focus:border-[#0B4FFF]"
                />
              </div>
              <div>
                <label
                  htmlFor="testi-area"
                  className="block text-[12px] font-semibold text-[#1A2B4C] dark:text-slate-200 mb-1"
                >
                  {lang === 'ID' ? 'Domisili / Kecamatan' : 'Area / District'}
                </label>
                <input
                  id="testi-area"
                  type="text"
                  maxLength={60}
                  placeholder="Kesugihan, Cilacap"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0D1526] border border-slate-200 dark:border-slate-700 text-[14px] text-[#1A2B4C] dark:text-white focus:outline-none focus:border-[#0B4FFF]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="testi-unit"
                className="block text-[12px] font-semibold text-[#1A2B4C] dark:text-slate-200 mb-1"
              >
                {lang === 'ID' ? 'Unit yang Dibeli / Tukar Tambah' : 'Vehicle Purchased'}
              </label>
              <select
                id="testi-unit"
                value={vehicleBought}
                onChange={(e) => setVehicleBought(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0D1526] border border-slate-200 dark:border-slate-700 text-[14px] text-[#1A2B4C] dark:text-white focus:outline-none focus:border-[#0B4FFF]"
              >
                {VEHICLE_UNITS.map((u) => (
                  <option key={u.id} value={u.name}>
                    {u.name}
                  </option>
                ))}
                <option value={lang === 'ID' ? 'Unit Mobil / Motor Lainnya' : 'Other Used Vehicle'}>
                  {lang === 'ID' ? 'Unit Mobil / Motor Lainnya' : 'Other Used Vehicle'}
                </option>
              </select>
            </div>

            {/* Interactive Star Rating */}
            <div>
              <span className="block text-[12px] font-semibold text-[#1A2B4C] dark:text-slate-200 mb-1.5">
                {lang === 'ID' ? 'Rating Kepuasan' : 'Satisfaction Rating'}
              </span>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    aria-label={`${star} bintang`}
                    className="p-1 cursor-pointer transition-transform hover:scale-110"
                  >
                    <Star
                      className={`w-6 h-6 ${
                        star <= rating
                          ? 'fill-[#FF5500] text-[#FF5500]'
                          : 'text-slate-300 dark:text-slate-600'
                      }`}
                    />
                  </button>
                ))}
                <span className="ml-2 text-[13px] font-bold text-[#1A2B4C] dark:text-white tabular-nums">
                  {rating}/5
                </span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label
                  htmlFor="testi-quote"
                  className="text-[12px] font-semibold text-[#1A2B4C] dark:text-slate-200"
                >
                  {lang === 'ID' ? 'Ulasan / Testimoni Anda' : 'Your Testimonial'}
                </label>
                <span className="text-[11px] text-[#64748B] tabular-nums">
                  {quote.length}/350
                </span>
              </div>
              <textarea
                id="testi-quote"
                rows={3}
                maxLength={350}
                value={quote}
                onChange={(e) => setQuote(e.target.value)}
                placeholder={
                  lang === 'ID'
                    ? 'Tulis pengalaman Anda tentang kondisi unit, pelayanan showroom, atau proses surat-surat...'
                    : 'Write your experience regarding vehicle condition, service, or paperwork...'
                }
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0D1526] border border-slate-200 dark:border-slate-700 text-[13.5px] text-[#1A2B4C] dark:text-white focus:outline-none focus:border-[#0B4FFF] resize-none"
              />
            </div>

            {error && (
              <p className="flex items-center gap-1.5 text-[12.5px] font-medium text-red-600 dark:text-red-400">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full bg-[#0B4FFF] hover:bg-[#083ED4] text-white text-[14px] font-bold shadow-md transition-colors cursor-pointer disabled:opacity-60"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>
                {submitting
                  ? lang === 'ID'
                    ? 'Mengirim Testimoni...'
                    : 'Publishing Review...'
                  : lang === 'ID'
                  ? 'Kirim Testimoni Sekarang'
                  : 'Publish Testimonial'}
              </span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
