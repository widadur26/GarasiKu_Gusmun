import React, { useState } from 'react';
import { Lang } from '../data/translations';

interface BrandItem {
  id: string;
  name: string;
  renderLogo: () => React.ReactNode;
}

const BRAND_ITEMS: BrandItem[] = [
  {
    id: 'mitsubishi',
    name: 'Mitsubishi',
    renderLogo: () => (
      <svg viewBox="0 0 64 52" className="w-12 h-10" fill="#E60012" aria-hidden="true">
        {/* Authentic Equilateral Three-Diamond Mitsubishi Emblem */}
        <polygon points="32,5 39.5,17.5 32,30 24.5,17.5" />
        <polygon points="32,30 17,30 9.5,42.5 24.5,42.5" />
        <polygon points="32,30 47,30 54.5,42.5 39.5,42.5" />
      </svg>
    ),
  },
  {
    id: 'honda',
    name: 'Honda',
    renderLogo: () => (
      <svg viewBox="0 0 64 52" className="w-12 h-10" fill="none" aria-hidden="true">
        {/* Authentic Honda Automotive Rounded-Trapezoid H Emblem in Honda Red */}
        <path
          d="M13 8.5 C24 6.2, 40 6.2, 51 8.5 C55.6 9.6, 57.5 13.4, 56.5 20.5 L54.4 36.2 C53.6 42.2, 50.4 45.2, 44.5 46 C36.2 47, 27.8 47, 19.5 46 C13.6 45.2, 10.4 42.2, 9.6 36.2 L7.5 20.5 C6.5 13.4, 8.4 9.6, 13 8.5 Z"
          stroke="#CC0000"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        {/* Flared top, gently arched mid-bar, tapered lower legs */}
        <path
          d="M16.2 10.2 L21.8 10.2 L25 26.8 C25.5 28.8, 27.6 29.6, 32 29.6 C36.4 29.6, 38.5 28.8, 39 26.8 L42.2 10.2 L47.8 10.2 L44.3 43.8 L39.2 43.8 L38.2 35 C37.9 33.4, 36.1 32.8, 32 32.8 C27.9 32.8, 26.1 33.4, 25.8 35 L24.8 43.8 L19.7 43.8 Z"
          fill="#CC0000"
        />
      </svg>
    ),
  },
  {
    id: 'nissan',
    name: 'Nissan',
    renderLogo: () => (
      <svg viewBox="0 0 64 52" className="w-12 h-10" fill="none" aria-hidden="true">
        {/* Authentic Classic Nissan Red Sun Circle + Deep Navy Banner Bar */}
        <circle cx="32" cy="26" r="18.5" fill="#C3002F" />
        <circle cx="32" cy="26" r="13.5" fill="#FFFFFF" />
        <rect x="6" y="20" width="52" height="12" rx="1.8" fill="#003087" />
        <text
          x="32"
          y="29"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="9.2"
          fontWeight="800"
          letterSpacing="1.8"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          NISSAN
        </text>
      </svg>
    ),
  },
  {
    id: 'bmw',
    name: 'BMW',
    renderLogo: () => (
      <svg viewBox="0 0 64 52" className="w-12 h-10" fill="none" aria-hidden="true">
        {/* Authentic BMW Roundel: Silver Rim, Black Outer Ring, Bavarian Blue & White Quadrants */}
        <circle cx="32" cy="26" r="21.5" fill="#0F172A" stroke="#CBD5E1" strokeWidth="1.8" />
        <circle cx="32" cy="26" r="13.2" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.2" />
        {/* Official BMW Sky Blue Quadrants */}
        <path d="M32 26 L32 12.8 A13.2 13.2 0 0 0 18.8 26 Z" fill="#0066B1" />
        <path d="M32 26 L45.2 26 A13.2 13.2 0 0 1 32 39.2 Z" fill="#0066B1" />
        {/* Thin Silver Cross Dividers */}
        <line x1="32" y1="12.8" x2="32" y2="39.2" stroke="#CBD5E1" strokeWidth="0.8" />
        <line x1="18.8" y1="26" x2="45.2" y2="26" stroke="#CBD5E1" strokeWidth="0.8" />
        {/* Authentic Radial B - M - W Letters */}
        <text
          x="19.5"
          y="16.8"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="5.8"
          fontWeight="800"
          fontFamily="Plus Jakarta Sans, sans-serif"
          transform="rotate(-40 19.5 16.8)"
        >
          B
        </text>
        <text
          x="32"
          y="10.8"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="5.8"
          fontWeight="800"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          M
        </text>
        <text
          x="44.5"
          y="16.8"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="5.8"
          fontWeight="800"
          fontFamily="Plus Jakarta Sans, sans-serif"
          transform="rotate(40 44.5 16.8)"
        >
          W
        </text>
      </svg>
    ),
  },
  {
    id: 'toyota',
    name: 'Toyota',
    renderLogo: () => (
      <svg viewBox="0 0 64 52" className="w-12 h-10" fill="none" aria-hidden="true">
        {/* Authentic Toyota Three-Ellipse Emblem in Official Toyota Red */}
        <ellipse cx="32" cy="26" rx="22.5" ry="15.5" stroke="#EB0A1E" strokeWidth="3.2" />
        <ellipse cx="32" cy="26.8" rx="6.2" ry="14.2" stroke="#EB0A1E" strokeWidth="2.8" />
        <ellipse cx="32" cy="18.2" rx="15" ry="5.6" stroke="#EB0A1E" strokeWidth="2.8" />
      </svg>
    ),
  },
  {
    id: 'daihatsu',
    name: 'Daihatsu',
    renderLogo: () => (
      <svg viewBox="0 0 64 52" className="w-12 h-10" fill="#E60012" aria-hidden="true">
        {/* Authentic Swept Dynamic Italic Daihatsu "D" Emblem */}
        <path d="M16 12 C28 10.5, 43 11.2, 50.5 16.5 C55.5 20, 56 26.8, 51.5 32.8 C46.5 39.5, 36.5 42.5, 22 42.5 L8 42.5 L12.5 36 L26 36 C36.5 36, 43.2 33.2, 45.2 28.4 C46.8 24.4, 44.5 20.6, 39 19.2 C33.5 17.8, 24.5 18.2, 13 19 Z" />
        <path d="M10.5 23.2 L34.5 23.2 C38 23.2, 39.2 25.5, 37.2 27.6 C35.8 29.1, 33 29.8, 29 29.8 L8.5 29.8 Z" />
      </svg>
    ),
  },
  {
    id: 'suzuki',
    name: 'Suzuki',
    renderLogo: () => (
      <svg viewBox="0 0 64 52" className="w-12 h-10" fill="#E30613" aria-hidden="true">
        {/* Authentic Geometric Folded-Ribbon Suzuki "S" Emblem */}
        <path d="M32 6 L51 18.2 L38.5 25.4 L28 18.8 L34.8 14.8 L24.5 10.5 Z" />
        <path d="M13 18.2 L25.5 11 L49.5 26 L37 33.2 Z" />
        <path d="M32 46 L13 33.8 L25.5 26.6 L36 33.2 L29.2 37.2 L39.5 41.5 Z" />
      </svg>
    ),
  },
  {
    id: 'yamaha',
    name: 'Yamaha',
    renderLogo: () => (
      <svg viewBox="0 0 64 52" className="w-12 h-10" fill="none" aria-hidden="true">
        {/* Authentic Yamaha Motor Crimson Emblem with 3 Crossed Tuning Forks */}
        <circle cx="32" cy="26" r="19.5" fill="#D5001C" stroke="#F87171" strokeWidth="1.2" />
        <circle cx="32" cy="26" r="16.5" stroke="#FFFFFF" strokeWidth="1.3" opacity="0.9" />
        {/* 3 Crossed Tuning Forks (0°, 120°, 240°) */}
        {[0, 120, 240].map((angle) => (
          <g key={angle} transform={`rotate(${angle} 32 26)`}>
            {/* Fork handle */}
            <rect x="31" y="25.5" width="2" height="14" rx="1" fill="#FFFFFF" />
            {/* Fork prongs (U-shape pointing outward) */}
            <path
              d="M29.4 10.8 L29.4 18.5 C29.4 20.5, 30.8 21.8, 32 21.8 C33.2 21.8, 34.6 20.5, 34.6 18.5 L34.6 10.8"
              stroke="#FFFFFF"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
            <line x1="32" y1="21.5" x2="32" y2="26" stroke="#FFFFFF" strokeWidth="2" />
          </g>
        ))}
        <circle cx="32" cy="26" r="2.6" fill="#FFFFFF" />
      </svg>
    ),
  },
  {
    id: 'honda-motor',
    name: 'Honda Motor',
    renderLogo: () => (
      <svg viewBox="0 0 68 52" className="w-13 h-10" fill="#CC0000" aria-hidden="true">
        {/* Authentic Sweeping Honda Motorcycle Red Wing Emblem */}
        <path d="M12 10.5 C26 11.5, 42 15.2, 57.5 18.8 L54.5 22 C41.5 19.6, 27.5 17.5, 14.5 16.5 Z" />
        <path d="M15.5 18.6 C28 19.8, 40.5 22.4, 51.8 24.8 L48.5 27.8 C38.5 26, 27.8 24.4, 17.8 23.8 Z" />
        <path d="M18.8 26 C29 27, 38.8 28.8, 46 30.4 L42.5 33.4 C35.8 32.1, 28.2 31.1, 20.8 30.8 Z" />
        <path d="M21.5 32.8 C28.5 33.4, 34.8 34.4, 39.5 35.4 L36 38.2 C31.5 37.5, 26.8 37.1, 22.8 36.8 Z" />
        {/* Crisp HONDA motorcycle wordmark base */}
        <text
          x="34"
          y="46.5"
          textAnchor="middle"
          fill="#CC0000"
          fontSize="9.2"
          fontWeight="900"
          letterSpacing="1.6"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          HONDA
        </text>
      </svg>
    ),
  },
  {
    id: 'kawasaki',
    name: 'Kawasaki',
    renderLogo: () => (
      <svg viewBox="0 0 68 52" className="w-13 h-10" fill="none" aria-hidden="true">
        {/* Authentic Kawasaki Racing Green Dynamic "K" + Bold Wordmark */}
        <path
          d="M17 8 H27.5 V20.5 L39.5 8 H51.5 L36.5 23 L52.5 37.5 H40 L27.5 25.5 V37.5 H17 Z"
          fill="#66B821"
        />
        {/* Subtle dark racing accent bar */}
        <rect x="14" y="40.5" width="40" height="6" rx="1.5" fill="#111827" />
        <text
          x="34"
          y="45.2"
          textAnchor="middle"
          fill="#66B821"
          fontSize="5.9"
          fontWeight="900"
          letterSpacing="1.2"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          KAWASAKI
        </text>
      </svg>
    ),
  },
];

interface BrandMarqueeProps {
  lang: Lang;
}

export function BrandMarquee({ lang }: BrandMarqueeProps) {
  const [isPaused, setIsPaused] = useState(false);

  return (
    <div className="mt-12 pt-8 border-t border-slate-100 dark:border-slate-800/80">
      <p className="text-center text-[11.5px] font-semibold uppercase tracking-[0.14em] text-[#64748B] dark:text-slate-400 mb-6">
        {lang === 'ID'
          ? 'Merek Mobil & Motor Populer yang Tersedia & Diterima'
          : 'Popular Car & Motorcycle Brands Available & Accepted'}
      </p>

      <div
        onClick={() => setIsPaused((prev) => !prev)}
        title={
          lang === 'ID'
            ? 'Arahkan kursor atau klik untuk menghentikan & melihat warna logo'
            : 'Hover or click to pause and reveal brand colors'
        }
        className={`brand-marquee-wrap relative overflow-hidden select-none cursor-pointer ${
          isPaused ? 'is-paused' : ''
        }`}
        aria-label={
          lang === 'ID'
            ? 'Daftar merek kendaraan berjalan'
            : 'Scrolling automotive brands'
        }
      >
        {/* Soft Left & Right Edge Fade Masks */}
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-24 z-10 bg-gradient-to-r from-white dark:from-[#0B1220] to-transparent"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-24 z-10 bg-gradient-to-l from-white dark:from-[#0B1220] to-transparent"
          aria-hidden="true"
        />

        {/* Dual Seamless Track: Grayscale while scrolling, Full Authentic Brand Colors when stopped */}
        <div className="animate-brand-marquee items-center py-1">
          {[0, 1].map((dupIndex) => (
            <div
              key={dupIndex}
              aria-hidden={dupIndex === 1}
              className="flex items-center shrink-0 gap-14 sm:gap-20 pr-14 sm:pr-20"
            >
              {BRAND_ITEMS.map((brand) => (
                <div
                  key={`${dupIndex}-${brand.id}`}
                  className="brand-logo-item group flex flex-col items-center justify-center gap-2 hover:scale-110 min-w-[82px]"
                >
                  <div className="drop-shadow-[0_1px_2px_rgba(15,23,42,0.08)]">
                    {brand.renderLogo()}
                  </div>
                  <span className="text-[12px] font-semibold tracking-wide text-[#334155] dark:text-slate-300 group-hover:text-[#1A2B4C] dark:group-hover:text-white transition-colors whitespace-nowrap">
                    {brand.name}
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
