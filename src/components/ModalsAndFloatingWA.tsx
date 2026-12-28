import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  ShieldCheck,
  Calculator,
  Copy,
  Check,
  Send,
  CalendarCheck,
  ExternalLink,
  AlertCircle,
} from 'lucide-react';
import { COPY, Lang } from '../data/translations';
import { VehicleUnit, formatIDR, formatNumber } from '../data/vehicles';
import {
  OWNER_WA_DISPLAY,
  OWNER_WA_LOCAL,
  buildOwnerWhatsAppUrl,
  isValidEmail,
  isValidPhone,
} from '../data/ownerContact';
import { WhatsAppIcon } from './Icons';
import { UnitBrandStamp } from './UnitBrandStamp';

/* ---------------- 1. Unit Detail Modal ---------------- */
interface UnitDetailModalProps {
  lang: Lang;
  unit: VehicleUnit | null;
  onClose: () => void;
  onBookUnit: (unit: VehicleUnit) => void;
  onSimulateCredit: (unit: VehicleUnit) => void;
  onConsultWA: (topic: string) => void;
}

export function UnitDetailModal({
  lang,
  unit,
  onClose,
  onBookUnit,
  onSimulateCredit,
  onConsultWA,
}: UnitDetailModalProps) {
  if (!unit) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={unit.name}
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#0B2A33] border border-slate-200 dark:border-slate-700 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative aspect-[4/3] bg-slate-900 overflow-hidden">
          <UnitBrandStamp compact />
          <img
            src={unit.image}
            alt={unit.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail"
            className="absolute top-3.5 right-3.5 z-20 w-9 h-9 rounded-full bg-white/95 text-[#0D5466] flex items-center justify-center shadow-md hover:bg-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-[12px] font-semibold text-[#0D5466] dark:text-[#BC832A]">
                {unit.bodyType} · {unit.location} · {unit.plateCode}
              </p>
              <h3 className="text-[22px] font-extrabold text-[#0D5466] dark:text-white mt-0.5">
                {unit.name}
              </h3>
              <p className="text-[13px] text-[#64748B] dark:text-slate-400 mt-1 tabular-nums">
                {formatNumber(unit.mileageKm)} km · {unit.transmission} · {unit.fuel} ·{' '}
                {lang === 'ID' ? 'Pajak' : 'Tax'} {unit.taxValidUntil}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[22px] font-extrabold text-[#0D5466] dark:text-white tabular-nums">
                {formatIDR(unit.price)}
              </p>
              <p className="text-[12px] font-semibold text-[#8F6018] dark:text-[#BC832A]">
                {lang === 'ID' ? 'Harga Cash & Kredit Transparan' : 'Transparent Cash & Credit Price'}
              </p>
            </div>
          </div>

          {/* 150-Point Verified Breakdown */}
          <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#082128] border border-slate-200/80 dark:border-slate-800 p-4 space-y-3">
            <div className="flex items-center gap-2 text-[14px] font-bold text-[#0D5466] dark:text-white">
              <ShieldCheck className="w-4 h-4 text-[#0D5466] dark:text-[#BC832A]" />
              <span>
                {lang === 'ID'
                  ? 'Ringkasan Laporan Inspeksi 150 Titik'
                  : '150-Point Inspection Report Summary'}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px] text-[#334155] dark:text-slate-300">
              <div>
                <p className="font-semibold text-[#0D5466] dark:text-white">
                  {lang === 'ID' ? 'Eksterior & Cat' : 'Exterior & Paint'}
                </p>
                <p className="text-[#64748B] dark:text-slate-400">{unit.inspectionSummary.exterior}</p>
              </div>
              <div>
                <p className="font-semibold text-[#0D5466] dark:text-white">
                  {lang === 'ID' ? 'Mesin & Transmisi' : 'Engine & Gearbox'}
                </p>
                <p className="text-[#64748B] dark:text-slate-400">{unit.inspectionSummary.engine}</p>
              </div>
              <div>
                <p className="font-semibold text-[#0D5466] dark:text-white">
                  {lang === 'ID' ? 'Kaki-Kaki & Rangka' : 'Chassis & Suspension'}
                </p>
                <p className="text-[#64748B] dark:text-slate-400">{unit.inspectionSummary.chassis}</p>
              </div>
              <div>
                <p className="font-semibold text-[#0D5466] dark:text-white">
                  {lang === 'ID' ? 'Dokumen & Legalitas' : 'Legal Documents'}
                </p>
                <p className="text-[#64748B] dark:text-slate-400">{unit.inspectionSummary.documents}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                onClose();
                onBookUnit(unit);
              }}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#BC832A] hover:bg-[#A36F1F] text-white text-[13px] font-bold shadow-sm transition-colors whitespace-nowrap cursor-pointer"
            >
              <CalendarCheck className="w-4 h-4" />
              <span>{lang === 'ID' ? 'Pesan Unit' : 'Reserve Unit'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onSimulateCredit(unit);
              }}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#0D5466] hover:bg-[#093E4B] text-white text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <Calculator className="w-4 h-4" />
              <span>{lang === 'ID' ? 'Simulasi Cicilan' : 'Simulate Credit'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onConsultWA(
                  lang === 'ID'
                    ? `Halo Gusmun, saya tertarik dengan ${unit.name} (${formatIDR(unit.price)}). Boleh info jadwal cek unit di Jl. Puter, Rawajarit, Menganti, Cilacap?`
                    : `Hi Gusmun, I am interested in ${unit.name} (${formatIDR(unit.price)}). Can I book a viewing at Jl. Puter, Rawajarit, Menganti, Cilacap?`,
                );
              }}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#25D366] hover:bg-[#1FB858] text-white text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <WhatsAppIcon className="w-4 h-4" />
              <span>WhatsApp</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- 2. Sell Vehicle Modal (Direct Email + Phone -> Owner WA) ---------------- */
interface SellVehicleModalProps {
  lang: Lang;
  open: boolean;
  onClose: () => void;
}

export function SellVehicleModal({ lang, open, onClose }: SellVehicleModalProps) {
  const t = COPY[lang].sellModal;
  const [ownerName, setOwnerName] = useState('');
  const [email, setEmail] = useState('');
  const [vehicleType, setVehicleType] = useState<'car' | 'motorcycle'>('car');
  const [model, setModel] = useState('');
  const [year, setYear] = useState('2021');
  const [km, setKm] = useState('');
  const [city, setCity] = useState('');
  const [wa, setWa] = useState('');
  const [error, setError] = useState('');
  const [submittedWaUrl, setSubmittedWaUrl] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (ownerName.trim().length < 2) {
      setError(
        lang === 'ID'
          ? 'Mohon isi nama lengkap Anda (minimal 2 karakter).'
          : 'Please enter your full name (min. 2 characters).',
      );
      return;
    }
    if (!isValidEmail(email)) {
      setError(
        lang === 'ID'
          ? 'Masukkan alamat email aktif yang valid (contoh: nama@email.com).'
          : 'Please enter a valid email address.',
      );
      return;
    }
    if (model.trim().length < 2) {
      setError(
        lang === 'ID'
          ? 'Mohon isi merek/tipe kendaraan yang ingin dijual atau tukar tambah.'
          : 'Please enter the vehicle brand and model.',
      );
      return;
    }
    if (!isValidPhone(wa)) {
      setError(
        lang === 'ID'
          ? 'Masukkan nomor HP / WhatsApp aktif yang valid (9–15 digit).'
          : 'Please enter a valid active WhatsApp number (9–15 digits).',
      );
      return;
    }

    setError('');
    const typeText = vehicleType === 'car' ? 'Mobil Bekas' : 'Motor Bekas';
    const message = [
      `Halo Owner Gusmun Showroom Cilacap,`,
      `Saya ingin menawarkan *jual / tukar tambah* kendaraan:`,
      ``,
      `• Jenis: ${typeText}`,
      `• Merek & Tipe: *${model.trim()}*`,
      `• Tahun: ${year}`,
      km.trim() ? `• Jarak Tempuh: ${km.trim()} km` : '',
      city.trim() ? `• Domisili: ${city.trim()}` : '',
      ``,
      `Data Pemilik:`,
      `• Nama: ${ownerName.trim()}`,
      `• Email: ${email.trim()}`,
      `• No. HP/WA: ${wa.trim()}`,
    ]
      .filter(Boolean)
      .join('\n');

    setSubmittedWaUrl(buildOwnerWhatsAppUrl(message));
  };

  const resetAndClose = () => {
    setSubmittedWaUrl(null);
    setError('');
    setOwnerName('');
    setEmail('');
    setModel('');
    setKm('');
    setCity('');
    setWa('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={t.title}
      onClick={resetAndClose}
    >
      <div
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#0B2A33] border border-slate-200 dark:border-slate-700 p-6 sm:p-7 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <h3 className="text-[20px] font-extrabold text-[#0D5466] dark:text-white">
              {t.title}
            </h3>
            <p className="text-[13px] text-[#64748B] dark:text-slate-400 mt-1 leading-relaxed">
              {lang === 'ID'
                ? 'Cukup isi email & nomor HP valid — penawaran otomatis diteruskan ke WhatsApp Owner.'
                : 'Just enter valid email & phone — your offer routes straight to the owner.'}
            </p>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label={t.close}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-700 shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submittedWaUrl ? (
          <div className="py-5 text-center space-y-4">
            <CheckCircle2 className="w-12 h-12 text-[#25D366] mx-auto" />
            <h4 className="text-[18px] font-bold text-[#0D5466] dark:text-white">
              {lang === 'ID' ? 'Penawaran Siap Dikirim ke Owner!' : 'Offer Ready for Owner!'}
            </h4>
            <p className="text-[13.5px] text-[#475569] dark:text-slate-300 leading-relaxed">
              {lang === 'ID'
                ? `Klik tombol di bawah untuk langsung mengirim detail kendaraan Anda ke WhatsApp Owner Gusmun (${OWNER_WA_LOCAL}).`
                : `Click below to send your vehicle details directly to Gusmun Owner WhatsApp (${OWNER_WA_LOCAL}).`}
            </p>
            <div className="flex flex-col sm:flex-row gap-2.5 pt-2 justify-center">
              <a
                href={submittedWaUrl}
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
                onClick={resetAndClose}
                className="px-6 py-3 rounded-full border border-slate-200 dark:border-slate-700 text-[#334155] dark:text-slate-200 text-[13px] font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                {t.close}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <span className="block text-[12px] font-semibold text-[#0D5466] dark:text-slate-200 mb-1.5">
                {t.typeLabel}
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setVehicleType('car')}
                  className={`py-2.5 rounded-xl text-[13px] font-semibold border transition-colors cursor-pointer ${
                    vehicleType === 'car'
                      ? 'bg-[#0D5466] border-[#0D5466] text-white'
                      : 'bg-[#F8FAFC] dark:bg-[#082128] border-slate-200 dark:border-slate-700 text-[#334155] dark:text-slate-300'
                  }`}
                >
                  {lang === 'ID' ? 'Mobil Bekas' : 'Used Car'}
                </button>
                <button
                  type="button"
                  onClick={() => setVehicleType('motorcycle')}
                  className={`py-2.5 rounded-xl text-[13px] font-semibold border transition-colors cursor-pointer ${
                    vehicleType === 'motorcycle'
                      ? 'bg-[#0D5466] border-[#0D5466] text-white'
                      : 'bg-[#F8FAFC] dark:bg-[#082128] border-slate-200 dark:border-slate-700 text-[#334155] dark:text-slate-300'
                  }`}
                >
                  {lang === 'ID' ? 'Motor Bekas' : 'Used Motorcycle'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="sell-owner-name"
                  className="block text-[12px] font-semibold text-[#0D5466] dark:text-slate-200 mb-1"
                >
                  {lang === 'ID' ? 'Nama Lengkap Pemilik' : 'Owner Full Name'}
                </label>
                <input
                  id="sell-owner-name"
                  type="text"
                  maxLength={80}
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#082128] border border-slate-200 dark:border-slate-700 text-[14px] text-[#0D5466] dark:text-white focus:outline-none focus:border-[#0D5466]"
                />
              </div>
              <div>
                <label
                  htmlFor="sell-email"
                  className="block text-[12px] font-semibold text-[#0D5466] dark:text-slate-200 mb-1"
                >
                  {lang === 'ID' ? 'Email Aktif Valid' : 'Valid Email'}
                </label>
                <input
                  id="sell-email"
                  type="email"
                  maxLength={100}
                  placeholder="nama@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#082128] border border-slate-200 dark:border-slate-700 text-[14px] text-[#0D5466] dark:text-white focus:outline-none focus:border-[#0D5466]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="sell-model"
                className="block text-[12px] font-semibold text-[#0D5466] dark:text-slate-200 mb-1"
              >
                {t.brandModel}
              </label>
              <input
                id="sell-model"
                type="text"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#082128] border border-slate-200 dark:border-slate-700 text-[14px] text-[#0D5466] dark:text-white focus:outline-none focus:border-[#0D5466]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="sell-year"
                  className="block text-[12px] font-semibold text-[#0D5466] dark:text-slate-200 mb-1"
                >
                  {t.year}
                </label>
                <input
                  id="sell-year"
                  type="number"
                  min={2005}
                  max={2026}
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#082128] border border-slate-200 dark:border-slate-700 text-[14px] text-[#0D5466] dark:text-white tabular-nums focus:outline-none focus:border-[#0D5466]"
                />
              </div>
              <div>
                <label
                  htmlFor="sell-km"
                  className="block text-[12px] font-semibold text-[#0D5466] dark:text-slate-200 mb-1"
                >
                  {t.km}
                </label>
                <input
                  id="sell-km"
                  type="text"
                  placeholder="25.000"
                  value={km}
                  onChange={(e) => setKm(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#082128] border border-slate-200 dark:border-slate-700 text-[14px] text-[#0D5466] dark:text-white tabular-nums focus:outline-none focus:border-[#0D5466]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="sell-city"
                  className="block text-[12px] font-semibold text-[#0D5466] dark:text-slate-200 mb-1"
                >
                  {t.city}
                </label>
                <input
                  id="sell-city"
                  type="text"
                  placeholder="Kesugihan, Cilacap"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#082128] border border-slate-200 dark:border-slate-700 text-[14px] text-[#0D5466] dark:text-white focus:outline-none focus:border-[#0D5466]"
                />
              </div>
              <div>
                <label
                  htmlFor="sell-wa"
                  className="block text-[12px] font-semibold text-[#0D5466] dark:text-slate-200 mb-1"
                >
                  {lang === 'ID' ? 'No. HP / WhatsApp Valid' : 'Valid Phone / WA'}
                </label>
                <input
                  id="sell-wa"
                  type="tel"
                  maxLength={20}
                  placeholder="08xxxxxxxxxx"
                  value={wa}
                  onChange={(e) => setWa(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#082128] border border-slate-200 dark:border-slate-700 text-[14px] text-[#0D5466] dark:text-white focus:outline-none focus:border-[#0D5466]"
                />
              </div>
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
              <WhatsAppIcon className="w-4 h-4" />
              <span>
                {lang === 'ID'
                  ? 'Kirim Penawaran ke WA Owner'
                  : 'Send Offer to Owner WA'}
              </span>
            </button>

            <p className="text-center text-[11.5px] text-[#64748B] dark:text-slate-400">
              {lang === 'ID'
                ? `Otomatis menuju nomor resmi Owner Gusmun: ${OWNER_WA_LOCAL}`
                : `Automatically routed to Gusmun Owner WhatsApp: ${OWNER_WA_LOCAL}`}
            </p>
          </form>
        )}
      </div>
    </div>
  );
}

/* ---------------- 3. WhatsApp Consultation Drawer + Floating Green Button ---------------- */
interface WhatsAppWidgetProps {
  lang: Lang;
  open: boolean;
  initialMessage: string;
  phoneNumber?: string;
  onOpen: () => void;
  onClose: () => void;
}

export function WhatsAppFloatingWidget({
  lang,
  open,
  initialMessage,
  phoneNumber = OWNER_WA_DISPLAY,
  onOpen,
  onClose,
}: WhatsAppWidgetProps) {
  const t = COPY[lang].waModal;
  const [draft, setDraft] = useState(initialMessage);
  const [copied, setCopied] = useState(false);

  React.useEffect(() => {
    if (initialMessage) {
      setDraft(initialMessage);
    }
  }, [initialMessage]);

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(OWNER_WA_LOCAL).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const waUrl = buildOwnerWhatsAppUrl(
    draft.trim() ||
      (lang === 'ID'
        ? 'Halo Owner Gusmun Showroom Cilacap, saya ingin konsultasi unit mobil / motor second.'
        : 'Hi Gusmun Owner, I would like to inquire about your used vehicles.'),
  );

  return (
    <>
      {open && (
        <div
          className="fixed bottom-22 right-4 sm:right-6 z-50 w-[min(360px,calc(100vw-2rem))] rounded-2xl bg-white dark:bg-[#0B2A33] border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden"
          role="dialog"
          aria-label={t.title}
        >
          <div className="bg-[#0D5466] text-white px-5 py-4 flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-[#25D366] flex items-center justify-center shrink-0">
                <WhatsAppIcon className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-[14px] font-bold leading-snug">{t.title}</p>
                <p className="text-[11px] text-white/80 leading-snug mt-0.5 tabular-nums">
                  {phoneNumber} · 08.30 – 19.00 WIB
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup chat"
              className="text-white/75 hover:text-white p-1 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {t.quickTopics.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => setDraft(topic)}
                  className="text-left px-3 py-1.5 rounded-xl bg-[#F8FAFC] dark:bg-[#082128] border border-slate-200 dark:border-slate-700 text-[12px] text-[#334155] dark:text-slate-300 hover:border-[#0D5466] hover:text-[#0D5466] transition-colors cursor-pointer"
                >
                  {topic}
                </button>
              ))}
            </div>

            <div className="space-y-2.5">
              <textarea
                rows={3}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={t.placeholder}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#082128] border border-slate-200 dark:border-slate-700 text-[13px] text-[#0D5466] dark:text-white focus:outline-none focus:border-[#25D366] resize-none"
              />
              <div className="flex items-center gap-2">
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-full bg-[#25D366] hover:bg-[#1FB858] text-white text-[13px] font-bold transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{lang === 'ID' ? 'Buka WA Owner' : 'Open Owner WA'}</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1 px-3 py-2.5 rounded-full border border-slate-200 dark:border-slate-700 text-[12px] font-semibold text-[#334155] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#25D366]" />
                      <span>{t.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{t.copyPhone}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Circular Green WhatsApp Button (Bottom-Right Corner) */}
      <button
        type="button"
        onClick={() => (open ? onClose() : onOpen())}
        aria-label="Konsultasi via WhatsApp"
        className="fixed bottom-5 right-5 z-40 w-14 h-14 rounded-full bg-[#25D366] hover:bg-[#1EB958] active:scale-95 text-white shadow-xl shadow-emerald-600/30 flex items-center justify-center transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D5466]"
      >
        {open ? <X className="w-6 h-6" /> : <WhatsAppIcon className="w-7 h-7" />}
      </button>
    </>
  );
}
