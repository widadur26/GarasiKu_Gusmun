import React, { useState } from 'react';
import { CarFront, Menu, X } from 'lucide-react';
import { COPY, Lang } from '../data/translations';
import { GarasiKuMark } from './Icons';

export type NavSectionKey =
  | 'beranda'
  | 'mobil'
  | 'motor'
  | 'kredit'
  | 'lokasi'
  | 'tentang'
  | 'kontak';

interface NavbarProps {
  lang: Lang;
  activeNav: NavSectionKey;
  onNavigate: (section: NavSectionKey) => void;
  onOpenSellModal: () => void;
}

export function Navbar({
  lang,
  activeNav,
  onNavigate,
  onOpenSellModal,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = COPY[lang].nav;

  const navItems: { key: NavSectionKey; label: string }[] = [
    { key: 'beranda', label: t.home },
    { key: 'mobil', label: t.cars },
    { key: 'motor', label: t.motorcycles },
    { key: 'kredit', label: t.credit },
    { key: 'tentang', label: t.about },
    { key: 'lokasi', label: t.location },
    { key: 'kontak', label: t.contact },
  ];

  const handleNavClick = (key: NavSectionKey) => {
    onNavigate(key);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#082229]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-[#0D5466]/60 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 lg:gap-4">
        {/* Zone 1: GM Swoosh Monogram + 2-Line Stacked Brand Wordmark */}
        <a
          href="#beranda"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('beranda');
          }}
          className="inline-flex items-center gap-2 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0D5466] rounded-lg"
        >
          <GarasiKuMark className="w-11 h-9 sm:w-12 sm:h-10 shrink-0" />
          <div className="flex flex-col leading-none">
            <span className="text-[20px] sm:text-[22px] font-extrabold tracking-tight text-[#0D5466] dark:text-white leading-none">
              Gusmun
            </span>
            <span className="mt-0.5 text-[8.5px] sm:text-[9.5px] font-bold tracking-[0.05em] text-[#855916] dark:text-[#BC832A] uppercase whitespace-nowrap leading-tight">
              JUAL MOBIL &amp; MOTOR SECOND
            </span>
          </div>
        </a>

        {/* Zone 2: Clean horizontal nav links */}
        <nav
          aria-label="Navigasi Utama"
          className="hidden xl:flex items-center gap-5 text-[13.5px] font-medium"
        >
          {navItems.map((item) => {
            const isActive = activeNav === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleNavClick(item.key)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#0D5466] dark:text-[#BC832A] font-bold'
                    : 'text-[#3E545A] dark:text-slate-300 hover:text-[#0D5466] dark:hover:text-[#BC832A]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute left-0 right-0 -bottom-1 h-[3px] rounded-full bg-[#BC832A]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Direct Sell CTA + Mobile Menu */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSellModal}
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white hover:bg-[#F3F8F9] active:scale-[0.98] text-[#0D5466] border border-[#0D5466]/20 text-[13px] font-bold shadow-sm transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            <CarFront className="w-4 h-4 text-[#0D5466] shrink-0" />
            <span>{t.sellCta}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle Menu"
            aria-expanded={mobileOpen}
            className="xl:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-slate-200 dark:border-[#165060] text-[#0D5466] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#103945] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileOpen && (
        <div className="xl:hidden border-t border-slate-200 dark:border-[#0D5466]/60 bg-white dark:bg-[#082229] px-4 py-4 shadow-lg">
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => {
              const isActive = activeNav === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleNavClick(item.key)}
                  className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#BC832A]/30 text-[#0D5466] dark:bg-[#BC832A]/15 dark:text-[#BC832A] font-bold'
                      : 'text-[#3E545A] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#103945]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenSellModal();
              }}
              className="mt-2 sm:hidden w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-white hover:bg-[#F3F8F9] text-[#0D5466] border border-[#0D5466]/20 text-sm font-bold shadow-sm cursor-pointer"
            >
              <CarFront className="w-4 h-4 text-[#0D5466]" />
              <span>{t.sellCta}</span>
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
