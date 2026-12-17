import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  FileCheck2,
  RefreshCw,
} from 'lucide-react';
import { COPY, Lang } from '../data/translations';
import { VehicleUnit, formatIDR } from '../data/vehicles';
import { WhatsAppIcon } from './Icons';
import { UnitBrandStamp } from './UnitBrandStamp';

interface HeroSectionProps {
  lang: Lang;
  featuredUnits: VehicleUnit[];
  onExploreCatalog: () => void;
  onOpenWhatsApp: (topic?: string) => void;
}

export function HeroSection({
  lang,
  featuredUnits,
  onExploreCatalog,
  onOpenWhatsApp,
}: HeroSectionProps) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [imgErrorIds, setImgErrorIds] = useState<Record<string, boolean>>({});

  const t = COPY[lang].hero;
  const total = featuredUnits.length;
  const currentUnit = featuredUnits[activeSlide] ?? featuredUnits[0];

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
      className="relative overflow-hidden bg-[#F8FAFC] dark:bg-[#0B1220] pt-10 pb-24 sm:pt-14 sm:pb-28 lg:pt-16 lg:pb-32 transition-colors"
    >
      {/* Dynamic Layered Wave Graphics — stays low under left text column, sweeps up under right slider */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[280px] sm:h-[340px] lg:h-[430px] select-none overflow-hidden"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 1440 460"
          fill="none"
          preserveAspectRatio="none"
          className="w-full h-full"
        >
          {/* Upper Electric Blue sweeping ribbon wave */}
          <path
            d="M0 434 C380 436, 650 418, 865 316 C1080 214, 1280 105, 1440 44 L1440 460 L0 460 Z"
            fill="#0B4FFF"
          />
          {/* Lower Vibrant Orange sweeping ribbon wave overlapping cleanly */}
          <path
            d="M0 446 C420 450, 705 436, 955 352 C1170 278, 1320 192, 1440 142 L1440 460 L0 460 Z"
            fill="#FF5500"
          />
          {/* Crisp bottom edge baseline */}
          <rect x="0" y="456" width="1440" height="4" fill="#FF5500" />
        </svg>
      </div>

      {/* Main 2-Column Content Grid */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Headline, Copy, Dual CTAs, 3 Trust Points */}
          <div className="lg:col-span-6 space-y-6 lg:pr-4">
            <h1 className="text-[clamp(2.2rem,3.9vw,3.55rem)] font-extrabold tracking-tight leading-[1.12] text-balance text-[#1A2B4C] dark:text-white">
              {t.titleMain}
              <span className="text-[#0B4FFF] dark:text-[#4C82FF]">
                {t.titleAccent}
              </span>
            </h1>

            <p className="text-[15px] sm:text-[16px] leading-[1.68] text-[#475569] dark:text-slate-300 max-w-xl">
              {t.subtitle}
            </p>

            {/* Two side-by-side rounded-full CTA buttons */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <button
                type="button"
                onClick={onExploreCatalog}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#0B4FFF] hover:bg-[#083ED4] active:scale-[0.98] text-white text-[14px] sm:text-[15px] font-semibold shadow-lg shadow-blue-600/25 transition-all whitespace-nowrap cursor-pointer"
              >
                <span>{t.primaryCta}</span>
                <ChevronRight className="w-4 h-4 shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => onOpenWhatsApp()}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white dark:bg-[#131F36] hover:bg-slate-50 dark:hover:bg-[#1A2A47] border border-slate-200 dark:border-slate-700 text-[#1A2B4C] dark:text-slate-100 text-[14px] sm:text-[15px] font-semibold shadow-sm transition-all whitespace-nowrap cursor-pointer"
              >
                <WhatsAppIcon className="w-4 h-4 text-[#25D366] shrink-0" />
                <span>{t.secondaryCta}</span>
              </button>
            </div>

            {/* 3 Concise Trust Points in clean 2-row / 2-column grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-3 pt-3 max-w-[470px]">
              <div className="flex items-center gap-2.5 text-[13px] sm:text-[14px] font-medium text-[#334155] dark:text-slate-200">
                <ShieldCheck className="w-4 h-4 text-[#0B4FFF] dark:text-[#4C82FF] shrink-0" />
                <span>{t.trust1}</span>
              </div>
              <div className="flex items-center gap-2.5 text-[13px] sm:text-[14px] font-medium text-[#334155] dark:text-slate-200">
                <FileCheck2 className="w-4 h-4 text-[#FF5500] shrink-0" />
                <span>{t.trust2}</span>
              </div>
              <div className="flex items-center gap-2.5 text-[13px] sm:text-[14px] font-medium text-[#334155] dark:text-slate-200 sm:col-span-2">
                <RefreshCw className="w-4 h-4 text-[#0B4FFF] dark:text-[#4C82FF] shrink-0" />
                <span>{t.trust3}</span>
              </div>
            </div>
          </div>

          {/* Right Column: Large Framed Rounded-[28px] Image Slider Card */}
          <div className="lg:col-span-6">
            <div
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
              className="relative rounded-[40px] overflow-hidden bg-slate-200 dark:bg-slate-800 border-[3px] border-white dark:border-slate-700/90 shadow-[0_18px_45px_rgba(26,43,76,0.22)] aspect-[4/3] w-full"
            >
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
                    className={`absolute inset-0 transition-opacity duration-500 ease-out bg-slate-900 ${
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
                      <div className="w-full h-full bg-gradient-to-br from-[#1A2B4C] via-[#0B4FFF] to-[#1A2B4C] flex flex-col items-center justify-center p-8 text-white text-center">
                        <span className="text-xl font-bold">{unit.name}</span>
                        <span className="text-sm text-white/80 mt-1">
                          {formatIDR(unit.price)}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Bottom Scrim + Caption + Dots + White Circular Arrows */}
              <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/85 via-black/45 to-transparent pt-12 pb-4 px-5 sm:px-6 flex items-end justify-between gap-4">
                <div className="min-w-0 space-y-2">
                  <p className="text-white font-bold text-[14px] sm:text-[16px] leading-snug drop-shadow-sm truncate">
                    {lang === 'ID' ? currentUnit.captionId : currentUnit.captionEn}
                  </p>

                  {/* Dot indicators (active elongated orange) */}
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
                              ? 'w-6 bg-[#FF5500]'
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
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Unit sebelumnya"
                    className="w-10 h-10 rounded-full bg-white/95 hover:bg-white text-[#1A2B4C] flex items-center justify-center shadow-md active:scale-95 transition-all cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Unit berikutnya"
                    className="w-10 h-10 rounded-full bg-white/95 hover:bg-white text-[#1A2B4C] flex items-center justify-center shadow-md active:scale-95 transition-all cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
