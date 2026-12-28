import React, { useEffect, useState } from 'react';
import {
  X,
  CheckCircle2,
  Calendar,
  Star,
  AlertCircle,
  Mail,
  Phone,
  ShieldCheck,
  ExternalLink,
} from 'lucide-react';
import { Lang } from '../data/translations';
import { VEHICLE_UNITS, VehicleUnit, formatIDR } from '../data/vehicles';
import { PaymentMethod, TestimonialRecord } from '../firebase';
import {
  OWNER_WA_LOCAL,
  buildOwnerWhatsAppUrl,
  isValidEmail,
  isValidPhone,
} from '../data/ownerContact';
import { WhatsAppIcon } from './Icons';

function getDefaultVisitDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

/* ==================== 1. Vehicle Booking Modal (Direct Email + Phone -> Owner WA) ==================== */
interface BookingModalProps {
  lang: Lang;
  unit: VehicleUnit | null;
  onClose: () => void;
}

interface LocalBookingSummary {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  vehicleName: string;
  vehiclePrice: number;
  paymentMethod: PaymentMethod;
  visitDate: string;
  notes: string;
  waUrl: string;
}

export function BookingModal({ lang, unit, onClose }: BookingModalProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [visitDate, setVisitDate] = useState(getDefaultVisitDate());
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [createdBooking, setCreatedBooking] = useState<LocalBookingSummary | null>(null);

  useEffect(() => {
    if (unit) {
      setCreatedBooking(null);
      setError('');
    }
  }, [unit]);

  if (!unit) return null;

  const paymentLabel = (m: PaymentMethod) => {
    if (m === 'kredit') return lang === 'ID' ? 'Kredit' : 'Credit';
    if (m === 'tukar_tambah') return lang === 'ID' ? 'Tukar Tambah' : 'Trade-In';
    return 'Cash';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (customerName.trim().length < 2) {
      setError(
        lang === 'ID'
          ? 'Nama pemesan minimal 2 karakter.'
          : 'Customer name must be at least 2 characters.',
      );
      return;
    }
    if (!isValidEmail(customerEmail)) {
      setError(
        lang === 'ID'
          ? 'Masukkan alamat email aktif yang valid (contoh: nama@email.com).'
          : 'Please enter a valid email address (e.g. name@email.com).',
      );
      return;
    }
    if (!isValidPhone(customerPhone)) {
      setError(
        lang === 'ID'
          ? 'Masukkan nomor HP / WhatsApp aktif yang valid (9–15 digit).'
          : 'Please enter a valid active phone / WhatsApp number (9–15 digits).',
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
    const waMessage = [
      `Halo Owner Gusmun Showroom Cilacap,`,
      `Saya ingin *pesan & jadwalkan cek unit*:`,
      ``,
      `• Unit: *${unit.name}*`,
      `• Harga: ${formatIDR(unit.price)}`,
      `• Pembayaran: ${paymentLabel(paymentMethod)}`,
      `• Tanggal Cek Unit: ${visitDate}`,
      ``,
      `Data Pemesan:`,
      `• Nama: ${customerName.trim()}`,
      `• Email: ${customerEmail.trim()}`,
      `• No. HP/WA: ${customerPhone.trim()}`,
      notes.trim() ? `• Catatan: ${notes.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    setCreatedBooking({
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      customerPhone: customerPhone.trim(),
      vehicleName: unit.name,
      vehiclePrice: unit.price,
      paymentMethod,
      visitDate,
      notes: notes.trim(),
      waUrl: buildOwnerWhatsAppUrl(waMessage),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'ID' ? 'Pesan Unit Kendaraan' : 'Book Vehicle Unit'}
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#0B2A33] border border-slate-200 dark:border-slate-700 p-6 sm:p-7 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h3 className="text-[20px] font-extrabold text-[#0D5466] dark:text-white">
              {lang === 'ID' ? 'Pesan & Jadwalkan Cek Unit' : 'Reserve & Schedule Viewing'}
            </h3>
            <p className="text-[13px] text-[#64748B] dark:text-slate-400 mt-0.5">
              {lang === 'ID'
                ? 'Tanpa perlu buat akun — cukup isi email & nomor HP valid, langsung terhubung ke Owner.'
                : 'No account needed — enter valid email & phone, routed directly to the owner.'}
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
        <div className="flex items-center gap-3.5 p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#082128] border border-slate-200/80 dark:border-slate-800 mb-5">
          <img
            src={unit.image}
            alt={unit.name}
            className="w-20 h-15 rounded-lg object-cover shrink-0"
          />
          <div className="min-w-0">
            <p className="text-[14px] font-bold text-[#0D5466] dark:text-white truncate">
              {unit.name}
            </p>
            <p className="text-[14px] font-extrabold text-[#0D5466] dark:text-[#BC832A] tabular-nums">
              {formatIDR(unit.price)}
            </p>
            <p className="text-[11.5px] text-[#64748B] dark:text-slate-400">
              {unit.plateCode} · {unit.location}
            </p>
          </div>
        </div>

        {createdBooking ? (
          <div className="py-4 text-center space-y-4">
            <CheckCircle2 className="w-12 h-12 text-[#25D366] mx-auto" />
            <div className="space-y-1.5">
              <h4 className="text-[18px] font-extrabold text-[#0D5466] dark:text-white">
                {lang === 'ID' ? 'Data Pesanan Siap Dikirim!' : 'Reservation Ready to Send!'}
              </h4>
              <p className="text-[13.5px] text-[#475569] dark:text-slate-300 leading-relaxed">
                {lang === 'ID'
                  ? `Klik tombol di bawah untuk langsung meneruskan detail pesanan ${createdBooking.vehicleName} ke WhatsApp Owner Gusmun (${OWNER_WA_LOCAL}).`
                  : `Click below to send your ${createdBooking.vehicleName} reservation directly to the owner's WhatsApp (${OWNER_WA_LOCAL}).`}
              </p>
            </div>

            <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#082128] border border-slate-200 dark:border-slate-800 p-3.5 text-left text-[12.5px] text-[#334155] dark:text-slate-300 space-y-1">
              <p>
                <span className="text-[#64748B] dark:text-slate-400">Nama:</span>{' '}
                <strong className="text-[#0D5466] dark:text-white">{createdBooking.customerName}</strong>
              </p>
              <p>
                <span className="text-[#64748B] dark:text-slate-400">Email:</span>{' '}
                <strong className="text-[#0D5466] dark:text-white">{createdBooking.customerEmail}</strong>
              </p>
              <p>
                <span className="text-[#64748B] dark:text-slate-400">No. HP/WA:</span>{' '}
                <strong className="text-[#0D5466] dark:text-white tabular-nums">{createdBooking.customerPhone}</strong>
              </p>
              <p>
                <span className="text-[#64748B] dark:text-slate-400">Jadwal Cek:</span>{' '}
                <strong className="text-[#0D5466] dark:text-white tabular-nums">{createdBooking.visitDate}</strong> · {paymentLabel(createdBooking.paymentMethod)}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <a
                href={createdBooking.waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-full bg-[#25D366] hover:bg-[#1FB858] text-white text-[13.5px] font-bold shadow-md transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>
                  {lang === 'ID'
                    ? `Kirim ke WA Owner (${OWNER_WA_LOCAL})`
                    : `Send to Owner WA (${OWNER_WA_LOCAL})`}
                </span>
                <ExternalLink className="w-3.5 h-3.5 opacity-85" />
              </a>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-3 rounded-full border border-slate-200 dark:border-slate-700 text-[13px] font-semibold text-[#334155] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                {lang === 'ID' ? 'Tutup' : 'Close'}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="booking-name"
                className="block text-[12px] font-semibold text-[#0D5466] dark:text-slate-200 mb-1"
              >
                {lang === 'ID' ? 'Nama Lengkap' : 'Full Name'}
              </label>
              <input
                id="booking-name"
                type="text"
                maxLength={80}
                placeholder={lang === 'ID' ? 'Masukkan nama lengkap Anda' : 'Enter your full name'}
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#082128] border border-slate-200 dark:border-slate-700 text-[14px] text-[#0D5466] dark:text-white focus:outline-none focus:border-[#0D5466]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="booking-email"
                  className="block text-[12px] font-semibold text-[#0D5466] dark:text-slate-200 mb-1"
                >
                  {lang === 'ID' ? 'Email Aktif Valid' : 'Valid Email Address'}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="booking-email"
                    type="email"
                    maxLength={100}
                    placeholder="nama@email.com"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    required
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#082128] border border-slate-200 dark:border-slate-700 text-[14px] text-[#0D5466] dark:text-white focus:outline-none focus:border-[#0D5466]"
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="booking-phone"
                  className="block text-[12px] font-semibold text-[#0D5466] dark:text-slate-200 mb-1"
                >
                  {lang === 'ID' ? 'No. HP / WhatsApp Valid' : 'Valid Phone / WA'}
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="booking-phone"
                    type="tel"
                    maxLength={20}
                    placeholder="08xxxxxxxxxx"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    required
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#082128] border border-slate-200 dark:border-slate-700 text-[14px] text-[#0D5466] dark:text-white focus:outline-none focus:border-[#0D5466]"
                  />
                </div>
              </div>
            </div>

            <div>
              <span className="block text-[12px] font-semibold text-[#0D5466] dark:text-slate-200 mb-1.5">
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
                        ? 'bg-[#0D5466] border-[#0D5466] text-white'
                        : 'bg-[#F8FAFC] dark:bg-[#082128] border-slate-200 dark:border-slate-700 text-[#334155] dark:text-slate-300'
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
                className="block text-[12px] font-semibold text-[#0D5466] dark:text-slate-200 mb-1"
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
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#082128] border border-slate-200 dark:border-slate-700 text-[14px] text-[#0D5466] dark:text-white focus:outline-none focus:border-[#0D5466]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="booking-notes"
                className="block text-[12px] font-semibold text-[#0D5466] dark:text-slate-200 mb-1"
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
                className="w-full px-3.5 py-2 rounded-xl bg-[#F8FAFC] dark:bg-[#082128] border border-slate-200 dark:border-slate-700 text-[13.5px] text-[#0D5466] dark:text-white focus:outline-none focus:border-[#0D5466] resize-none"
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
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full bg-[#BC832A] hover:bg-[#A36F1F] text-white text-[14px] font-bold shadow-md transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>
                {lang === 'ID'
                  ? 'Lanjutkan ke WhatsApp Owner'
                  : 'Continue to Owner WhatsApp'}
              </span>
            </button>

            <p className="text-center text-[11.5px] text-[#64748B] dark:text-slate-400">
              {lang === 'ID'
                ? `Otomatis diteruskan ke nomor resmi Owner Gusmun: ${OWNER_WA_LOCAL}`
                : `Automatically routed to Gusmun Owner WhatsApp: ${OWNER_WA_LOCAL}`}
            </p>
          </form>
        )}
      </div>
    </div>
  );
}

/* ==================== 2. Submit Testimonial Modal (Direct Email + Phone, No Account) ==================== */
interface SubmitTestimonialModalProps {
  lang: Lang;
  open: boolean;
  units?: VehicleUnit[];
  onClose: () => void;
  onTestimonialCreated: (item: TestimonialRecord) => void;
}

export function SubmitTestimonialModal({
  lang,
  open,
  units = VEHICLE_UNITS,
  onClose,
  onTestimonialCreated,
}: SubmitTestimonialModalProps) {
  const [authorName, setAuthorName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [area, setArea] = useState('Kesugihan, Cilacap');
  const [vehicleBought, setVehicleBought] = useState(units[0]?.name || VEHICLE_UNITS[0].name);
  const [rating, setRating] = useState(5);
  const [quote, setQuote] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [lastWaUrl, setLastWaUrl] = useState('');

  if (!open) return null;

  const handleClose = () => {
    setDone(false);
    setError('');
    setQuote('');
    setEmail('');
    setPhone('');
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (authorName.trim().length < 2) {
      setError(lang === 'ID' ? 'Nama minimal 2 karakter.' : 'Name must be at least 2 characters.');
      return;
    }
    if (!isValidEmail(email)) {
      setError(
        lang === 'ID'
          ? 'Masukkan alamat email aktif yang valid.'
          : 'Please enter a valid email address.',
      );
      return;
    }
    if (!isValidPhone(phone)) {
      setError(
        lang === 'ID'
          ? 'Masukkan nomor HP / WhatsApp aktif yang valid (9–15 digit).'
          : 'Please enter a valid phone / WhatsApp number.',
      );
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
    const record: TestimonialRecord = {
      id: `guest_testi_${Date.now()}`,
      userId: 'guest',
      authorName: authorName.trim(),
      area: area.trim(),
      vehicleBought,
      rating,
      quote: quote.trim(),
      isPublic: true,
      createdAtMs: Date.now(),
    };
    onTestimonialCreated(record);

    const waMsg = [
      `Halo Owner Gusmun Cilacap,`,
      `Saya baru saja mengirim *testimoni pembeli*:`,
      `• Nama: ${authorName.trim()}`,
      `• Email: ${email.trim()}`,
      `• No. HP/WA: ${phone.trim()}`,
      `• Domisili: ${area.trim()}`,
      `• Unit: ${vehicleBought}`,
      `• Rating: ${rating}/5 bintang`,
      `• Ulasan: "${quote.trim()}"`,
    ].join('\n');
    setLastWaUrl(buildOwnerWhatsAppUrl(waMsg));
    setDone(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'ID' ? 'Kirim Testimoni Pembeli' : 'Submit Buyer Review'}
      onClick={handleClose}
    >
      <div
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#0B2A33] border border-slate-200 dark:border-slate-700 p-6 sm:p-7 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <h3 className="text-[20px] font-extrabold text-[#0D5466] dark:text-white">
              {lang === 'ID' ? 'Kirim Testimoni Pembeli' : 'Share Your Experience'}
            </h3>
            <p className="text-[13px] text-[#64748B] dark:text-slate-400 mt-0.5">
              {lang === 'ID'
                ? 'Cukup isi email & nomor HP valid — tidak perlu daftar akun.'
                : 'Just enter valid email & phone — no account required.'}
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

        {done ? (
          <div className="py-6 text-center space-y-3.5">
            <CheckCircle2 className="w-12 h-12 text-[#25D366] mx-auto" />
            <h4 className="text-[18px] font-bold text-[#0D5466] dark:text-white">
              {lang === 'ID' ? 'Terima Kasih atas Testimoninya!' : 'Thank You for Your Review!'}
            </h4>
            <p className="text-[13.5px] text-[#475569] dark:text-slate-300 leading-relaxed">
              {lang === 'ID'
                ? 'Ulasan Anda langsung tampil pada slide cerita pembeli. Anda juga dapat meneruskannya ke WhatsApp Owner.'
                : 'Your review now appears in the buyer stories slider. You can also forward it to the owner on WhatsApp.'}
            </p>
            <div className="flex flex-col sm:flex-row gap-2.5 pt-2 justify-center">
              <a
                href={lastWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#25D366] hover:bg-[#1FB858] text-white text-[13px] font-bold transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>{lang === 'ID' ? `Kirim ke WA Owner (${OWNER_WA_LOCAL})` : 'Forward to Owner WA'}</span>
              </a>
              <button
                type="button"
                onClick={handleClose}
                className="px-6 py-2.5 rounded-full bg-[#0D5466] hover:bg-[#093E4B] text-white text-[13.5px] font-semibold cursor-pointer"
              >
                {lang === 'ID' ? 'Selesai' : 'Done'}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="testi-name"
                  className="block text-[12px] font-semibold text-[#0D5466] dark:text-slate-200 mb-1"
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
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#082128] border border-slate-200 dark:border-slate-700 text-[14px] text-[#0D5466] dark:text-white focus:outline-none focus:border-[#0D5466]"
                />
              </div>
              <div>
                <label
                  htmlFor="testi-area"
                  className="block text-[12px] font-semibold text-[#0D5466] dark:text-slate-200 mb-1"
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
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#082128] border border-slate-200 dark:border-slate-700 text-[14px] text-[#0D5466] dark:text-white focus:outline-none focus:border-[#0D5466]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="testi-email"
                  className="block text-[12px] font-semibold text-[#0D5466] dark:text-slate-200 mb-1"
                >
                  {lang === 'ID' ? 'Email Aktif Valid' : 'Valid Email'}
                </label>
                <input
                  id="testi-email"
                  type="email"
                  maxLength={100}
                  placeholder="nama@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#082128] border border-slate-200 dark:border-slate-700 text-[14px] text-[#0D5466] dark:text-white focus:outline-none focus:border-[#0D5466]"
                />
              </div>
              <div>
                <label
                  htmlFor="testi-phone"
                  className="block text-[12px] font-semibold text-[#0D5466] dark:text-slate-200 mb-1"
                >
                  {lang === 'ID' ? 'No. HP / WhatsApp Valid' : 'Valid Phone / WA'}
                </label>
                <input
                  id="testi-phone"
                  type="tel"
                  maxLength={20}
                  placeholder="08xxxxxxxxxx"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#082128] border border-slate-200 dark:border-slate-700 text-[14px] text-[#0D5466] dark:text-white focus:outline-none focus:border-[#0D5466]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="testi-unit"
                className="block text-[12px] font-semibold text-[#0D5466] dark:text-slate-200 mb-1"
              >
                {lang === 'ID' ? 'Unit yang Dibeli / Tukar Tambah' : 'Vehicle Purchased'}
              </label>
              <select
                id="testi-unit"
                value={vehicleBought}
                onChange={(e) => setVehicleBought(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#082128] border border-slate-200 dark:border-slate-700 text-[14px] text-[#0D5466] dark:text-white focus:outline-none focus:border-[#0D5466]"
              >
                {units.map((u) => (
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
              <span className="block text-[12px] font-semibold text-[#0D5466] dark:text-slate-200 mb-1.5">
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
                          ? 'fill-[#BC832A] text-[#8F6018] dark:text-[#BC832A]'
                          : 'text-slate-300 dark:text-slate-600'
                      }`}
                    />
                  </button>
                ))}
                <span className="ml-2 text-[13px] font-bold text-[#0D5466] dark:text-white tabular-nums">
                  {rating}/5
                </span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label
                  htmlFor="testi-quote"
                  className="text-[12px] font-semibold text-[#0D5466] dark:text-slate-200"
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
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#082128] border border-slate-200 dark:border-slate-700 text-[13.5px] text-[#0D5466] dark:text-white focus:outline-none focus:border-[#0D5466] resize-none"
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
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full bg-[#0D5466] hover:bg-[#093E4B] text-white text-[14px] font-bold shadow-md transition-colors cursor-pointer"
            >
              <span>
                {lang === 'ID' ? 'Kirim Testimoni Sekarang' : 'Publish Testimonial'}
              </span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
