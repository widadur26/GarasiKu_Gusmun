import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  SlidersHorizontal,
  ArrowUpRight,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  CalendarCheck,
} from 'lucide-react';
import { COPY, Lang } from '../data/translations';
import {
  VehicleCategory,
  VehicleUnit,
  formatIDR,
  formatNumber,
} from '../data/vehicles';
import { UnitBrandStamp } from './UnitBrandStamp';
import { BrandMarquee } from './BrandMarquee';
import { ScrollReveal } from './ScrollReveal';

export type CatalogFilter = 'all' | VehicleCategory;
type SortOption = 'newest' | 'priceAsc' | 'kmAsc';

interface CatalogSectionProps {
  lang: Lang;
  units: VehicleUnit[];
  filter: CatalogFilter;
  onChangeFilter: (f: CatalogFilter) => void;
  onSelectUnitDetail: (unit: VehicleUnit) => void;
  onBookUnit: (unit: VehicleUnit) => void;
}

function estimateMonthly(price: number): number {
  const dp = price * 0.25;
  const principal = price - dp;
  const months = 12;
  const totalWithInterest = principal * (1 + 0.075 * (months / 12));
  return Math.round(totalWithInterest / months / 10000) * 10000;
}

function useCardsPerSlide(): number {
  const [perSlide, setPerSlide] = useState<number>(() => {
    if (typeof window === 'undefined') return 3;
    if (window.innerWidth >= 1024) return 3;
    if (window.innerWidth >= 768) return 2;
    return 1;
  });

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) setPerSlide(3);
      else if (window.innerWidth >= 768) setPerSlide(2);
      else setPerSlide(1);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return perSlide;
}

export function CatalogSection({
  lang,
  units,
  filter,
  onChangeFilter,
  onSelectUnitDetail,
  onBookUnit,
}: CatalogSectionProps) {
  const t = COPY[lang].catalog;
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const [pageIndex, setPageIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const cardsPerSlide = useCardsPerSlide();

  const filteredUnits = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = units.filter((u) => {
      const matchCat = filter === 'all' || u.category === filter;
      const matchQuery =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.brand.toLowerCase().includes(q) ||
        u.bodyType.toLowerCase().includes(q) ||
        u.location.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'priceAsc') return a.price - b.price;
      if (sortBy === 'kmAsc') return a.mileageKm - b.mileageKm;
      if (a.featuredInHero !== b.featuredInHero) return a.featuredInHero ? -1 : 1;
      return b.year - a.year || a.mileageKm - b.mileageKm;
    });
  }, [units, filter, query, sortBy]);

  // Group vehicles into clean horizontal slides so the page stays uncluttered
  const slides = useMemo(() => {
    const chunks: VehicleUnit[][] = [];
    for (let i = 0; i < filteredUnits.length; i += cardsPerSlide) {
      chunks.push(filteredUnits.slice(i, i + cardsPerSlide));
    }
    return chunks;
  }, [filteredUnits, cardsPerSlide]);

  const totalSlides = slides.length;

  useEffect(() => {
    setPageIndex(0);
  }, [filter, query, sortBy, cardsPerSlide]);

  useEffect(() => {
    if (isPaused || totalSlides <= 1) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setPageIndex((prev) => (prev + 1) % totalSlides);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [isPaused, totalSlides]);

  const handlePrev = () => {
    setPageIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  const handleNext = () => {
    setPageIndex((prev) => (prev + 1) % totalSlides);
  };

  return (
    <section
      id="katalog"
      className="py-16 sm:py-20 bg-white dark:bg-[#082128] transition-colors"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading + Category Filter */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <ScrollReveal className="max-w-2xl">
            <h2 className="text-[28px] sm:text-[36px] font-extrabold tracking-tight text-[#0D5466] dark:text-white leading-tight text-balance">
              {t.heading}
            </h2>
            <p className="mt-3 text-[15px] sm:text-[16px] text-[#475569] dark:text-slate-300 leading-relaxed">
              {t.subheading}
            </p>
          </ScrollReveal>

          {/* Interactive Category Segmented Filter */}
          <div
            role="tablist"
            aria-label="Kategori kendaraan"
            className="inline-flex items-center p-1 rounded-full bg-white dark:bg-[#0B2A33] border border-slate-200 dark:border-slate-800 shadow-xs self-start lg:self-auto"
          >
            {(
              [
                { key: 'all', label: t.tabAll },
                { key: 'car', label: t.tabCars },
                { key: 'motorcycle', label: t.tabMotorcycles },
              ] as const
            ).map((tab) => {
              const active = filter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onChangeFilter(tab.key)}
                  className={`px-4 sm:px-5 py-2 rounded-full text-[13px] font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#0D5466] text-white shadow-sm'
                      : 'text-[#475569] dark:text-slate-300 hover:text-[#0D5466] dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Search, Sort & Carousel Controls Toolbar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 mb-7">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full pl-11 pr-4 py-2.5 rounded-full bg-white dark:bg-[#0B2A33] border border-slate-200 dark:border-slate-700 text-[14px] text-[#0D5466] dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-[#0D5466] focus:ring-2 focus:ring-[#0D5466]/15 transition-all"
            />
          </div>

          <div className="flex items-center justify-between md:justify-end gap-3">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Urutkan unit"
                className="px-4 py-2.5 rounded-full bg-white dark:bg-[#0B2A33] border border-slate-200 dark:border-slate-700 text-[13px] font-medium text-[#0D5466] dark:text-slate-200 focus:outline-none focus:border-[#0D5466] cursor-pointer"
              >
                <option value="newest">{t.sortNewest}</option>
                <option value="priceAsc">{t.sortPriceAsc}</option>
                <option value="kmAsc">{t.sortKmAsc}</option>
              </select>
            </div>

            {totalSlides > 1 && (
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[12px] font-bold text-[#64748B] dark:text-slate-400 tabular-nums mr-1">
                  {pageIndex + 1}/{totalSlides}
                </span>
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Slide kendaraan sebelumnya"
                  className="w-10 h-10 rounded-full bg-white dark:bg-[#0B2A33] border border-slate-200 dark:border-slate-700 hover:border-[#0D5466] text-[#0D5466] dark:text-white flex items-center justify-center shadow-xs active:scale-95 transition-all cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Slide kendaraan berikutnya"
                  className="w-10 h-10 rounded-full bg-white dark:bg-[#0B2A33] border border-slate-200 dark:border-slate-700 hover:border-[#0D5466] text-[#0D5466] dark:text-white flex items-center justify-center shadow-xs active:scale-95 transition-all cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Horizontal Sliding Vehicle Carousel */}
        {filteredUnits.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-[#0B2A33] border border-slate-200 dark:border-slate-800 p-12 text-center">
            <p className="text-lg font-bold text-[#0D5466] dark:text-white">
              {t.emptyTitle}
            </p>
            <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400">
              {t.emptyDesc}
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                onChangeFilter('all');
              }}
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0D5466] text-white text-sm font-semibold hover:bg-[#093E4B] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{t.resetFilter}</span>
            </button>
          </div>
        ) : (
          <div
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            className="overflow-hidden"
          >
            <div
              className="flex transition-transform duration-500 ease-out"
              style={{ transform: `translateX(-${pageIndex * 100}%)` }}
            >
              {slides.map((slideUnits, sIdx) => (
                <div
                  key={sIdx}
                  className="w-full shrink-0 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 px-0.5 py-1"
                >
                  {slideUnits.map((unit) => {
                    const estMonthly = estimateMonthly(unit.price);
                    const hasErr = imgErrors[unit.id];

                    return (
                      <article
                        key={unit.id}
                        className="group rounded-2xl bg-white dark:bg-[#0B2A33] border border-slate-200/90 dark:border-slate-800 overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0D5466]/40 dark:hover:border-[#BC832A]/50 flex flex-col"
                      >
                        {/* 4:3 Full-Bleed Photo + Gusmun Brand Logo Stamp */}
                        <div className="relative aspect-[4/3] bg-slate-200 dark:bg-slate-800 overflow-hidden">
                          <UnitBrandStamp compact />
                          {unit.availability && unit.availability !== 'tersedia' && (
                            <span
                              className={`absolute top-3 right-3 z-20 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wide shadow-md ${
                                unit.availability === 'terjual'
                                  ? 'bg-slate-900/90 text-white'
                                  : 'bg-[#BC832A] text-white'
                              }`}
                            >
                              {unit.availability === 'terjual'
                                ? lang === 'ID'
                                  ? 'Terjual'
                                  : 'Sold'
                                : lang === 'ID'
                                ? 'Dipesan'
                                : 'Reserved'}
                            </span>
                          )}
                          {!hasErr ? (
                            <img
                              src={unit.image}
                              alt={unit.name}
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              onError={() =>
                                setImgErrors((prev) => ({ ...prev, [unit.id]: true }))
                              }
                              className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-[#0D5466] to-[#0D5466] flex items-center justify-center p-6 text-white font-bold text-center">
                              {unit.name}
                            </div>
                          )}
                        </div>

                        {/* Card Body */}
                        <div className="p-5 flex-1 flex flex-col">
                          <div className="flex items-center gap-2 text-[12px] font-medium text-[#64748B] dark:text-slate-400">
                            <span className="text-[#0D5466] dark:text-[#BC832A] font-semibold">
                              {unit.bodyType}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{unit.location}</span>
                            <span aria-hidden="true">·</span>
                            <span>{unit.plateCode}</span>
                          </div>

                          <h3 className="mt-1.5 text-[18px] font-bold text-[#0D5466] dark:text-white leading-snug">
                            {unit.name}
                          </h3>

                          <p className="mt-1.5 text-[13px] text-[#475569] dark:text-slate-300 leading-relaxed line-clamp-2">
                            {lang === 'ID' ? unit.highlightId : unit.highlightEn}
                          </p>

                          <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-[#475569] dark:text-slate-400 tabular-nums">
                            <span>{formatNumber(unit.mileageKm)} km</span>
                            <span aria-hidden="true">·</span>
                            <span>{unit.transmission}</span>
                            <span aria-hidden="true">·</span>
                            <span>
                              {lang === 'ID' ? 'Pajak' : 'Tax'} {unit.taxValidUntil}
                            </span>
                          </div>

                          {/* Price & Installment */}
                          <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                            <span className="text-[19px] font-extrabold text-[#0D5466] dark:text-white tabular-nums">
                              {formatIDR(unit.price)}
                            </span>
                            <span className="text-[11.5px] font-semibold text-[#8F6018] dark:text-[#BC832A] tabular-nums whitespace-nowrap">
                              {t.estInstallment} {formatIDR(estMonthly)}
                              {t.perMonth}
                            </span>
                          </div>

                          {/* Actions: Primary Reserve Unit (Login-enabled) + Detail */}
                          <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => onBookUnit(unit)}
                              className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-[#0D5466] hover:bg-[#093E4B] text-white text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
                            >
                              <CalendarCheck className="w-3.5 h-3.5 shrink-0" />
                              <span>{lang === 'ID' ? 'Pesan Unit' : 'Reserve Unit'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => onSelectUnitDetail(unit)}
                              className="inline-flex items-center justify-center gap-1 px-4 py-2.5 rounded-full bg-[#F8FAFC] dark:bg-[#14424E] hover:bg-slate-200/70 dark:hover:bg-[#195261] border border-slate-200 dark:border-slate-700 text-[#0D5466] dark:text-slate-100 text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
                            >
                              <span>{lang === 'ID' ? 'Detail' : 'Details'}</span>
                              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ))}
            </div>

            {/* Slide Indicator Dots */}
            {totalSlides > 1 && (
              <div
                className="mt-7 flex items-center justify-center gap-2"
                role="tablist"
                aria-label="Halaman slide kendaraan"
              >
                {slides.map((_, idx) => {
                  const active = idx === pageIndex;
                  return (
                    <button
                      key={idx}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={`Slide ${idx + 1}`}
                      onClick={() => setPageIndex(idx)}
                      className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                        active
                          ? 'w-8 bg-[#BC832A]'
                          : 'w-2.5 bg-slate-300 dark:bg-slate-700 hover:bg-slate-400 dark:hover:bg-slate-600'
                      }`}
                    />
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Animated Automotive Brand Logo Marquee below unit catalog */}
        <BrandMarquee lang={lang} />
      </div>
    </section>
  );
}
