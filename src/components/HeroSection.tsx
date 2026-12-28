import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  FileCheck2,
  RefreshCw,
} from 'lucide-react';
import { COPY, Lang } from '../data/translations';
import { VehicleUnit, formatIDR } from '../data/vehicles';
import { SiteConfigRecord } from '../firebase';
import { WhatsAppIcon } from './Icons';
import { UnitBrandStamp } from './UnitBrandStamp';

interface HeroSectionProps {
  lang: Lang;
  featuredUnits: VehicleUnit[];
  siteConfig?: SiteConfigRecord | null;
  onExploreCatalog: () => void;
  onOpenWhatsApp: (topic?: string) => void;
}

const ROTATING_ACCENTS: Record<Lang, string[]> = {
  ID: [
    'Lebih Aman & Terpercaya.',
    'Surat Lengkap & Pajak Hidup.',
    'Siap Pakai & Bebas Tabrak.',
    'Cash, Kredit & Tukar Tambah.',
  ],
  EN: [
    'Safer & More Trusted.',
    'Clean Papers & Active Tax.',
    'Road-Ready & Accident-Free.',
    'Cash, Credit & Trade-In.',
  ],
};

export function HeroSection({
  lang,
  featuredUnits,
  siteConfig,
  onExploreCatalog,
  onOpenWhatsApp,
}: HeroSectionProps) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [activePhraseIdx, setActivePhraseIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [imgErrorIds, setImgErrorIds] = useState<Record<string, boolean>>({});

  const t = COPY[lang].hero;
  const titleMain = lang === 'ID' && siteConfig?.heroTitleMain ? siteConfig.heroTitleMain : t.titleMain;
  const titleAccent =
    lang === 'ID' && siteConfig?.heroTitleAccent ? siteConfig.heroTitleAccent : t.titleAccent;
  const rotatingPhrases = useMemo(() => {
    const list = ROTATING_ACCENTS[lang];
    return [titleAccent, ...list.filter((item) => item !== titleAccent)];
  }, [lang, titleAccent]);
  const currentPhrase = rotatingPhrases[activePhraseIdx % rotatingPhrases.length];
  const subtitle = lang === 'ID' && siteConfig?.heroSubtitle ? siteConfig.heroSubtitle : t.subtitle;
  const total = featuredUnits.length;
  const currentUnit = featuredUnits[activeSlide] ?? featuredUnits[0];

  useEffect(() => {
    setActivePhraseIdx(0);
  }, [lang, titleAccent]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setActivePhraseIdx((prev) => (prev + 1) % rotatingPhrases.length);
    }, 3400);
    return () => window.clearInterval(timer);
  }, [rotatingPhrases.length]);

  useEffect(() => {
    if (activeSlide >= total && total > 0) {
      setActiveSlide(0);
    }
  }, [activeSlide, total]);

  useEffect(() => {
    if (isPaused || total <= 1) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % total);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [isPaused, total]);

  const handlePrev = () => {
    setActiveSlide((prev) => (prev - 1 + total) % total);
  };

  const handleNext = () => {
    setActiveSlide((prev) => (prev + 1) % total);
  };

  return (
    <section
      id="beranda"
      className="relative overflow-hidden bg-white dark:bg-[#06181D] pt-10 pb-24 sm:pt-14 sm:pb-28 lg:pt-16 lg:pb-32 transition-colors"
    >
      {/* Sweeping Double S-Wave matching zoomed reference silhouette in Deep Teal (#0D5466) & Antique Gold (#BC832A) */}
      <div
        className="pointer-events-none absolute inset-0 select-none overflow-hidden"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 1440 600"
          fill="none"
          preserveAspectRatio="none"
          className="w-full h-full"
        >
          {/* Upper/Back Curve: Deep Teal sweeping cleanly from bottom-left under the card and arching convexly behind the top-right corner */}
          <path
            d="M 0 586 C 520 578, 790 515, 1080 290 C 1210 189, 1290 48, 1440 12 L 1440 600 L 0 600 Z"
            fill="#0D5466"
          />

          {/* Foreground Curve: Warm Antique Gold arching smoothly in parallel, filling the lower-right and sweeping beneath the card */}
          <path
            d="M 0 595 C 560 590, 850 540, 1120 365 C 1250 281, 1315 168, 1440 142 L 1440 600 L 0 600 Z"
            fill="#BC832A"
          />
        </svg>
      </div>

      {/* Main 2-Column Content Grid */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 xl:gap-12 items-center">
          {/* Left Column: Headline, Copy, Dual CTAs, 3 Trust Points with scroll-reveal motion */}
          <div className="lg:col-span-6 space-y-6 lg:pr-8 xl:pr-12">
            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.25 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="text-[clamp(2.2rem,3.9vw,3.55rem)] font-extrabold tracking-tight leading-[1.13] text-balance text-[#08242B] dark:text-white"
            >
              {titleMain}
              <span className="block min-h-[2.38em] sm:min-h-[2.32em] pb-1.5 overflow-hidden mt-0.5">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={currentPhrase}
                    initial={{ opacity: 0, y: 20, filter: 'blur(4px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    exit={{ opacity: 0, y: -18, filter: 'blur(4px)' }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="animate-headline-gradient inline-block"
                  >
                    {currentPhrase}
                  </motion.span>
                </AnimatePresence>
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.25 }}
              transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="text-[15px] sm:text-[16px] leading-[1.68] text-[#485E64] dark:text-slate-300 max-w-xl"
            >
              {subtitle}
            </motion.p>

            {/* Two side-by-side rounded-full CTA buttons */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.25 }}
              transition={{ duration: 0.55, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-wrap items-center gap-3.5 pt-1"
            >
              <button
                type="button"
                onClick={onExploreCatalog}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#0D5466] hover:bg-[#093E4B] active:scale-[0.98] text-white text-[14px] sm:text-[15px] font-semibold shadow-lg shadow-[#0D5466]/25 transition-all whitespace-nowrap cursor-pointer"
              >
                <span>{t.primaryCta}</span>
                <ChevronRight className="w-4 h-4 text-[#BC832A] shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => onOpenWhatsApp()}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white dark:bg-[#0C313B] hover:bg-slate-50 dark:hover:bg-[#12424F] border border-slate-200 dark:border-[#165060] text-[#0D5466] dark:text-white text-[14px] sm:text-[15px] font-semibold shadow-sm transition-all whitespace-nowrap cursor-pointer"
              >
                <WhatsAppIcon className="w-4 h-4 text-[#25D366] shrink-0" />
                <span>{t.secondaryCta}</span>
              </button>
            </motion.div>

            {/* 3 Concise Trust Points */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.25 }}
              transition={{ duration: 0.55, delay: 0.26, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-3 pt-3 border-t border-slate-200/80 dark:border-[#0D5466]/70 max-w-[470px]"
            >
              <div className="flex items-center gap-2.5 text-[13px] sm:text-[14px] font-medium text-[#0D5466] dark:text-slate-200">
                <ShieldCheck className="w-4 h-4 text-[#0D5466] dark:text-[#BC832A] shrink-0" />
                <span>{t.trust1}</span>
              </div>
              <div className="flex items-center gap-2.5 text-[13px] sm:text-[14px] font-medium text-[#0D5466] dark:text-slate-200">
                <FileCheck2 className="w-4 h-4 text-[#9A691E] dark:text-[#BC832A] shrink-0" />
                <span>{t.trust2}</span>
              </div>
              <div className="flex items-center gap-2.5 text-[13px] sm:text-[14px] font-medium text-[#0D5466] dark:text-slate-200 sm:col-span-2">
                <RefreshCw className="w-4 h-4 text-[#0D5466] dark:text-[#BC832A] shrink-0" />
                <span>{t.trust3}</span>
              </div>
            </motion.div>
          </div>

          {/* Right Column: Sleeker Framed Rounded-[34px] Collage shifted right with wide breathing room */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 20 }}
            whileInView={{ opacity: 1, scale: 1, y: 0 }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{ duration: 0.65, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 flex justify-center lg:justify-end pr-2 sm:pr-4 lg:pr-5"
          >
            <div
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
              className="relative w-full max-w-[495px] lg:max-w-[485px] xl:max-w-[535px]"
            >
              {/* Main Rounded White-Bordered Slider Frame */}
              <div className="relative rounded-[34px] overflow-hidden bg-slate-200 dark:bg-slate-800 border-[4px] border-white dark:border-white/25 shadow-[0_22px_50px_rgba(13,84,102,0.3)] aspect-[4/3] w-full">
                {/* Gusmun Brand Stamp on every featured vehicle photo */}
                <UnitBrandStamp />

                {/* Slide Images (Full-bleed 4:3 uncropped vehicle photos) */}
                {featuredUnits.map((unit, idx) => {
                  const isActive = idx === activeSlide;
                  const hasErr = imgErrorIds[unit.id];
                  return (
                    <div
                      key={unit.id}
                      aria-hidden={!isActive}
                      className={`absolute inset-0 transition-opacity duration-500 ease-out bg-[#0A242B] ${
                        isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                      }`}
                    >
                      {!hasErr ? (
                        <img
                          src={unit.image}
                          alt={lang === 'ID' ? unit.captionId : unit.captionEn}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setImgErrorIds((prev) => ({ ...prev, [unit.id]: true }))
                          }
                          className="w-full h-full object-cover object-center"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-[#0D5466] via-[#165060] to-[#0A242B] flex flex-col items-center justify-center p-8 text-white text-center">
                          <span className="text-xl font-bold">{unit.name}</span>
                          <span className="text-sm text-[#BC832A] mt-1 font-semibold">
                            {formatIDR(unit.price)}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Bottom Scrim + Crisp Price Tag + Caption + Dots + White Circular Arrows */}
                <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/85 via-black/45 to-transparent pt-14 pb-4 px-5 flex items-end justify-between gap-3">
                  <div className="min-w-0 space-y-2">
                    <div className="inline-flex items-center gap-2 rounded-xl bg-white/95 px-3 py-1.5 shadow-md">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#BC832A]">
                        {currentUnit.year}
                      </span>
                      <span className="h-3 w-px bg-slate-200" aria-hidden="true" />
                      <span className="text-[13px] sm:text-[14px] font-extrabold text-[#0D5466] tabular-nums">
                        {formatIDR(currentUnit.price)}
                      </span>
                    </div>

                    <p className="text-white font-bold text-[13.5px] sm:text-[15px] leading-snug drop-shadow-sm truncate">
                      {lang === 'ID' ? currentUnit.captionId : currentUnit.captionEn}
                    </p>

                    {/* Dot indicators (active elongated Antique Gold) */}
                    <div
                      className="flex items-center gap-1.5 flex-wrap"
                      role="tablist"
                      aria-label="Slide semua unit kendaraan"
                    >
                      {featuredUnits.map((unit, idx) => {
                        const isActive = idx === activeSlide;
                        return (
                          <button
                            key={unit.id}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            aria-label={unit.name}
                            onClick={() => setActiveSlide(idx)}
                            className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                              isActive
                                ? 'w-6 bg-[#BC832A]'
                                : 'w-2 bg-white/60 hover:bg-white/90'
                            }`}
                          />
                        );
                      })}
                      <span className="ml-1.5 text-[11px] font-semibold text-white/85 tabular-nums">
                        {activeSlide + 1}/{total}
                      </span>
                    </div>
                  </div>

                  {/* Circular white < > arrow buttons */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={handlePrev}
                      aria-label="Unit sebelumnya"
                      className="w-9 h-9 rounded-full bg-white/95 hover:bg-white text-[#0D5466] flex items-center justify-center shadow-md active:scale-95 transition-all cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNext}
                      aria-label="Unit berikutnya"
                      className="w-9 h-9 rounded-full bg-white/95 hover:bg-white text-[#0D5466] flex items-center justify-center shadow-md active:scale-95 transition-all cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
