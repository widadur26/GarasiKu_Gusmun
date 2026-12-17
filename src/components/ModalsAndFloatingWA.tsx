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
} from 'lucide-react';
import { COPY, Lang } from '../data/translations';
import { VehicleUnit, formatIDR, formatNumber } from '../data/vehicles';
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65"
      role="dialog"
      aria-modal="true"
      aria-label={unit.name}
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#131F36] border border-slate-200 dark:border-slate-700 shadow-2xl"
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
            className="absolute top-3.5 right-3.5 z-20 w-9 h-9 rounded-full bg-white/95 text-[#1A2B4C] flex items-center justify-center shadow-md hover:bg-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-[12px] font-semibold text-[#0B4FFF] dark:text-[#4C82FF]">
                {unit.bodyType} · {unit.location} · {unit.plateCode}
              </p>
              <h3 className="text-[22px] font-extrabold text-[#1A2B4C] dark:text-white mt-0.5">
                {unit.name}
              </h3>
              <p className="text-[13px] text-[#64748B] dark:text-slate-400 mt-1 tabular-nums">
                {formatNumber(unit.mileageKm)} km · {unit.transmission} · {unit.fuel} ·{' '}
                {lang === 'ID' ? 'Pajak' : 'Tax'} {unit.taxValidUntil}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[22px] font-extrabold text-[#1A2B4C] dark:text-white tabular-nums">
                {formatIDR(unit.price)}
              </p>
              <p className="text-[12px] font-semibold text-[#FF5500]">
                {lang === 'ID' ? 'Harga Cash & Kredit Transparan' : 'Transparent Cash & Credit Price'}
              </p>
            </div>
          </div>

          {/* 150-Point Verified Breakdown */}
          <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#0D1526] border border-slate-200/80 dark:border-slate-800 p-4 space-y-3">
            <div className="flex items-center gap-2 text-[14px] font-bold text-[#1A2B4C] dark:text-white">
              <ShieldCheck className="w-4 h-4 text-[#0B4FFF] dark:text-[#4C82FF]" />
              <span>
                {lang === 'ID'
                  ? 'Ringkasan Laporan Inspeksi 150 Titik'
                  : '150-Point Inspection Report Summary'}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px] text-[#334155] dark:text-slate-300">
              <div>
                <p className="font-semibold text-[#1A2B4C] dark:text-white">
                  {lang === 'ID' ? 'Eksterior & Cat' : 'Exterior & Paint'}
                </p>
                <p className="text-[#64748B] dark:text-slate-400">{unit.inspectionSummary.exterior}</p>
              </div>
              <div>
                <p className="font-semibold text-[#1A2B4C] dark:text-white">
                  {lang === 'ID' ? 'Mesin & Transmisi' : 'Engine & Gearbox'}
                </p>
                <p className="text-[#64748B] dark:text-slate-400">{unit.inspectionSummary.engine}</p>
              </div>
              <div>
                <p className="font-semibold text-[#1A2B4C] dark:text-white">
                  {lang === 'ID' ? 'Kaki-Kaki & Rangka' : 'Chassis & Suspension'}
                </p>
                <p className="text-[#64748B] dark:text-slate-400">{unit.inspectionSummary.chassis}</p>
              </div>
              <div>
                <p className="font-semibold text-[#1A2B4C] dark:text-white">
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
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#FF5500] hover:bg-[#E04B00] text-white text-[13px] font-bold shadow-sm transition-colors whitespace-nowrap cursor-pointer"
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
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#0B4FFF] hover:bg-[#083ED4] text-white text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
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

/* ---------------- 2. Sell Vehicle Modal ---------------- */
interface SellVehicleModalProps {
  lang: Lang;
  open: boolean;
  onClose: () => void;
}

export function SellVehicleModal({ lang, open, onClose }: SellVehicleModalProps) {
  const t = COPY[lang].sellModal;
  const [vehicleType, setVehicleType] = useState<'car' | 'motorcycle'>('car');
  const [model, setModel] = useState('');
  const [year, setYear] = useState('2021');
  const [km, setKm] = useState('');
  const [city, setCity] = useState('');
  const [wa, setWa] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!model.trim() || !wa.trim() || wa.replace(/\D/g, '').length < 9) {
      setError(
        lang === 'ID'
          ? 'Mohon isi merek/tipe kendaraan dan nomor WhatsApp aktif.'
          : 'Please enter the vehicle model and a valid WhatsApp number.',
      );
      return;
    }
    setError('');
    setSubmitted(true);
  };

  const resetAndClose = () => {
    setSubmitted(false);
    setError('');
    setModel('');
    setKm('');
    setCity('');
    setWa('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65"
      role="dialog"
      aria-modal="true"
      aria-label={t.title}
      onClick={resetAndClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#131F36] border border-slate-200 dark:border-slate-700 p-6 sm:p-7 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <h3 className="text-[20px] font-extrabold text-[#1A2B4C] dark:text-white">
              {t.title}
            </h3>
            <p className="text-[13px] text-[#64748B] dark:text-slate-400 mt-1 leading-relaxed">
              {t.subtitle}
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

        {submitted ? (
          <div className="py-6 text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-[#25D366] mx-auto" />
            <h4 className="text-[18px] font-bold text-[#1A2B4C] dark:text-white">
              {t.successTitle}
            </h4>
            <p className="text-[14px] text-[#475569] dark:text-slate-300 leading-relaxed">
              {t.successDesc}
            </p>
            <button
              type="button"
              onClick={resetAndClose}
              className="mt-3 px-6 py-2.5 rounded-full bg-[#0B4FFF] text-white text-[14px] font-semibold hover:bg-[#083ED4] cursor-pointer"
            >
              {t.close}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <span className="block text-[12px] font-semibold text-[#1A2B4C] dark:text-slate-200 mb-1.5">
                {t.typeLabel}
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setVehicleType('car')}
                  className={`py-2.5 rounded-xl text-[13px] font-semibold border transition-colors cursor-pointer ${
                    vehicleType === 'car'
                      ? 'bg-[#0B4FFF] border-[#0B4FFF] text-white'
                      : 'bg-[#F8FAFC] dark:bg-[#0D1526] border-slate-200 dark:border-slate-700 text-[#334155] dark:text-slate-300'
                  }`}
                >
                  {lang === 'ID' ? 'Mobil Bekas' : 'Used Car'}
                </button>
                <button
                  type="button"
                  onClick={() => setVehicleType('motorcycle')}
                  className={`py-2.5 rounded-xl text-[13px] font-semibold border transition-colors cursor-pointer ${
                    vehicleType === 'motorcycle'
                      ? 'bg-[#0B4FFF] border-[#0B4FFF] text-white'
                      : 'bg-[#F8FAFC] dark:bg-[#0D1526] border-slate-200 dark:border-slate-700 text-[#334155] dark:text-slate-300'
                  }`}
                >
                  {lang === 'ID' ? 'Motor Bekas' : 'Used Motorcycle'}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="sell-model"
                className="block text-[12px] font-semibold text-[#1A2B4C] dark:text-slate-200 mb-1"
              >
                {t.brandModel}
              </label>
              <input
                id="sell-model"
                type="text"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0D1526] border border-slate-200 dark:border-slate-700 text-[14px] text-[#1A2B4C] dark:text-white focus:outline-none focus:border-[#0B4FFF]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="sell-year"
                  className="block text-[12px] font-semibold text-[#1A2B4C] dark:text-slate-200 mb-1"
                >
                  {t.year}
                </label>
                <input
                  id="sell-year"
                  type="number"
                  min={2010}
                  max={2026}
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0D1526] border border-slate-200 dark:border-slate-700 text-[14px] text-[#1A2B4C] dark:text-white tabular-nums focus:outline-none focus:border-[#0B4FFF]"
                />
              </div>
              <div>
                <label
                  htmlFor="sell-km"
                  className="block text-[12px] font-semibold text-[#1A2B4C] dark:text-slate-200 mb-1"
                >
                  {t.km}
                </label>
                <input
                  id="sell-km"
                  type="text"
                  placeholder="25.000"
                  value={km}
                  onChange={(e) => setKm(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0D1526] border border-slate-200 dark:border-slate-700 text-[14px] text-[#1A2B4C] dark:text-white tabular-nums focus:outline-none focus:border-[#0B4FFF]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="sell-city"
                  className="block text-[12px] font-semibold text-[#1A2B4C] dark:text-slate-200 mb-1"
                >
                  {t.city}
                </label>
                <input
                  id="sell-city"
                  type="text"
                  placeholder="Kesugihan, Cilacap"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0D1526] border border-slate-200 dark:border-slate-700 text-[14px] text-[#1A2B4C] dark:text-white focus:outline-none focus:border-[#0B4FFF]"
                />
              </div>
              <div>
                <label
                  htmlFor="sell-wa"
                  className="block text-[12px] font-semibold text-[#1A2B4C] dark:text-slate-200 mb-1"
                >
                  {t.whatsapp}
                </label>
                <input
                  id="sell-wa"
                  type="tel"
                  placeholder="0812xxxxxxxx"
                  value={wa}
                  onChange={(e) => setWa(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0D1526] border border-slate-200 dark:border-slate-700 text-[14px] text-[#1A2B4C] dark:text-white focus:outline-none focus:border-[#0B4FFF]"
                />
              </div>
            </div>

            {error && (
              <p className="text-[13px] font-medium text-red-600 dark:text-red-400">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-full bg-[#FF5500] hover:bg-[#E04B00] text-white text-[14px] font-bold shadow-md transition-colors cursor-pointer"
            >
              {t.submit}
            </button>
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
  onOpen: () => void;
  onClose: () => void;
}

export function WhatsAppFloatingWidget({
  lang,
  open,
  initialMessage,
  onOpen,
  onClose,
}: WhatsAppWidgetProps) {
  const t = COPY[lang].waModal;
  const [draft, setDraft] = useState(initialMessage);
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);

  React.useEffect(() => {
    if (initialMessage) {
      setDraft(initialMessage);
      setSent(false);
    }
  }, [initialMessage]);

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText('+62 812-9000-4545').catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    setSent(true);
  };

  return (
    <>
      {open && (
        <div
          className="fixed bottom-22 right-4 sm:right-6 z-50 w-[min(360px,calc(100vw-2rem))] rounded-2xl bg-white dark:bg-[#131F36] border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden"
          role="dialog"
          aria-label={t.title}
        >
          <div className="bg-[#1A2B4C] text-white px-5 py-4 flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-[#25D366] flex items-center justify-center shrink-0">
                <WhatsAppIcon className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-[14px] font-bold leading-snug">{t.title}</p>
                <p className="text-[11px] text-white/75 leading-snug mt-0.5">
                  {t.subtitle}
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
            {sent ? (
              <div className="py-4 text-center space-y-2.5">
                <CheckCircle2 className="w-10 h-10 text-[#25D366] mx-auto" />
                <p className="text-[13px] font-medium text-[#1A2B4C] dark:text-slate-100 leading-relaxed">
                  {t.sentMsg}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSent(false);
                    setDraft('');
                  }}
                  className="text-[12px] font-semibold text-[#0B4FFF] dark:text-[#4C82FF] hover:underline cursor-pointer"
                >
                  {lang === 'ID' ? 'Tulis pesan baru' : 'Write another message'}
                </button>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap gap-1.5">
                  {t.quickTopics.map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => setDraft(topic)}
                      className="text-left px-3 py-1.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0D1526] border border-slate-200 dark:border-slate-700 text-[12px] text-[#334155] dark:text-slate-300 hover:border-[#0B4FFF] hover:text-[#0B4FFF] transition-colors cursor-pointer"
                    >
                      {topic}
                    </button>
                  ))}
                </div>

                <form onSubmit={handleSend} className="space-y-2.5">
                  <textarea
                    rows={3}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder={t.placeholder}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0D1526] border border-slate-200 dark:border-slate-700 text-[13px] text-[#1A2B4C] dark:text-white focus:outline-none focus:border-[#25D366] resize-none"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-full bg-[#25D366] hover:bg-[#1FB858] text-white text-[13px] font-bold transition-colors cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{t.sendBtn}</span>
                    </button>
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
                </form>
              </>
            )}
          </div>
        </div>
      )}

      {/* Floating Circular Green WhatsApp Button (Bottom-Right Corner) */}
      <button
        type="button"
        onClick={() => (open ? onClose() : onOpen())}
        aria-label="Konsultasi via WhatsApp"
        className="fixed bottom-5 right-5 z-40 w-14 h-14 rounded-full bg-[#25D366] hover:bg-[#1EB958] active:scale-95 text-white shadow-xl shadow-emerald-600/30 flex items-center justify-center transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A2B4C]"
      >
        {open ? <X className="w-6 h-6" /> : <WhatsAppIcon className="w-7 h-7" />}
      </button>
    </>
  );
}
