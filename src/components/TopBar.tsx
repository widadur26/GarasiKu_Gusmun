import React from 'react';
import { Clock, MapPin, Mail, Sun, Moon, Globe } from 'lucide-react';
import { COPY, Lang } from '../data/translations';
import { FacebookIcon, TikTokIcon, WhatsAppIcon } from './Icons';

interface TopBarProps {
  lang: Lang;
  onToggleLang: () => void;
  darkMode: boolean;
  onToggleDark: () => void;
  onOpenWhatsApp: (topic?: string) => void;
}

export function TopBar({
  lang,
  onToggleLang,
  darkMode,
  onToggleDark,
  onOpenWhatsApp,
}: TopBarProps) {
  const t = COPY[lang].utility;

  return (
    <div className="bg-[#1A2B4C] dark:bg-[#0D1629] text-white/90 text-[12px] border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-10 flex items-center justify-between gap-4">
        {/* Left info items */}
        <div className="flex items-center gap-4 lg:gap-5 min-w-0">
          <button
            type="button"
            onClick={() => onOpenWhatsApp()}
            className="inline-flex items-center gap-1.5 text-white hover:text-[#FF8C52] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <WhatsAppIcon className="w-3.5 h-3.5 text-[#25D366] shrink-0" />
            <span className="font-medium tabular-nums">{t.phone}</span>
          </button>

          <span className="hidden md:inline-flex items-center gap-1.5 text-white/80 whitespace-nowrap shrink-0">
            <Clock className="w-3.5 h-3.5 text-white/60 shrink-0" />
            <span>{t.hours}</span>
          </span>

          <span className="hidden xl:inline-flex items-center gap-1.5 text-white/80 whitespace-nowrap shrink-0">
            <MapPin className="w-3.5 h-3.5 text-[#FF5500] shrink-0" />
            <span>{t.location}</span>
          </span>

          <a
            href={`mailto:${t.email}`}
            className="hidden lg:inline-flex items-center gap-1.5 text-white/80 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <Mail className="w-3.5 h-3.5 text-white/60 shrink-0" />
            <span>{t.email}</span>
          </a>
        </div>

        {/* Right social + Dark/Light switch + Language toggle */}
        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          <div className="hidden sm:flex items-center gap-3.5 text-white/80">
            <a
              href="#kontak"
              aria-label="Facebook Gusmun Jual Mobil & Motor Second"
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors whitespace-nowrap"
            >
              <FacebookIcon className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Facebook</span>
            </a>
            <a
              href="#kontak"
              aria-label="TikTok GarasiKu"
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors whitespace-nowrap"
            >
              <TikTokIcon className="w-3.5 h-3.5" />
              <span className="hidden md:inline">TikTok</span>
            </a>
          </div>

          <span className="hidden sm:block h-3.5 w-px bg-white/20" aria-hidden="true" />

          {/* Orange pill Dark/Light mode toggle matching reference */}
          <button
            type="button"
            onClick={onToggleDark}
            aria-label={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="relative inline-flex items-center w-12 h-6 rounded-full bg-[#FF5500] p-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white cursor-pointer shrink-0"
          >
            <span className="flex w-full items-center justify-between px-1 text-white/90">
              <Sun className="w-3 h-3" />
              <Moon className="w-3 h-3" />
            </span>
            <span
              className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm flex items-center justify-center transition-transform duration-200 ${
                darkMode ? 'translate-x-6' : 'translate-x-0'
              }`}
            >
              {darkMode ? (
                <Moon className="w-3 h-3 text-[#1A2B4C]" />
              ) : (
                <Sun className="w-3 h-3 text-[#FF5500]" />
              )}
            </span>
          </button>

          {/* Language Toggle ID / EN */}
          <button
            type="button"
            onClick={onToggleLang}
            aria-label="Toggle language ID or EN"
            className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-[11px] font-semibold text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-[#FF8C52]" />
            <span>{lang === 'ID' ? 'ID' : 'EN'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
