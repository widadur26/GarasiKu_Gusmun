import React, { useEffect, useRef, useState } from 'react';
import { User } from 'firebase/auth';
import {
  CarFront,
  Menu,
  X,
  LogIn,
  LogOut,
  ClipboardList,
  MessageSquarePlus,
  Loader2,
  ChevronDown,
} from 'lucide-react';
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
  user: User | null;
  authLoading: boolean;
  activeBookingCount: number;
  onNavigate: (section: NavSectionKey) => void;
  onOpenSellModal: () => void;
  onLogin: () => Promise<void>;
  onLogout: () => Promise<void>;
  onOpenMyBookings: () => void;
  onOpenTestimonialModal: () => void;
}

export function Navbar({
  lang,
  activeNav,
  user,
  authLoading,
  activeBookingCount,
  onNavigate,
  onOpenSellModal,
  onLogin,
  onLogout,
  onOpenMyBookings,
  onOpenTestimonialModal,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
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

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleNavClick = (key: NavSectionKey) => {
    onNavigate(key);
    setMobileOpen(false);
  };

  const firstName =
    user?.displayName?.split(' ')[0] || user?.email?.split('@')[0] || 'Akun';

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 lg:gap-4">
        {/* Zone 1: GM Swoosh Monogram + 2-Line Stacked Brand Wordmark */}
        <a
          href="#beranda"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('beranda');
          }}
          className="inline-flex items-center gap-2 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B4FFF] rounded-lg"
        >
          <GarasiKuMark className="w-11 h-9 sm:w-12 sm:h-10 shrink-0" />
          <div className="flex flex-col leading-none">
            <span className="text-[20px] sm:text-[22px] font-extrabold tracking-tight text-[#13264A] dark:text-white leading-none">
              Gusmun
            </span>
            <span className="mt-0.5 text-[8.5px] sm:text-[9.5px] font-bold tracking-[0.05em] text-[#E65A1A] uppercase whitespace-nowrap leading-tight">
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
                    ? 'text-[#0B4FFF] dark:text-[#4C82FF] font-semibold'
                    : 'text-[#334155] dark:text-slate-300 hover:text-[#0B4FFF] dark:hover:text-[#4C82FF]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute left-0 right-0 -bottom-1 h-0.5 rounded-full bg-[#0B4FFF] dark:bg-[#4C82FF]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Auth Login/Account + Primary Sell CTA + Mobile Menu */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Login / Account Control */}
          <div className="relative" ref={menuRef}>
            {!user ? (
              <button
                type="button"
                disabled={authLoading}
                onClick={() => void onLogin()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F36] hover:border-[#0B4FFF] text-[#1A2B4C] dark:text-slate-100 text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
              >
                {authLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0B4FFF]" />
                ) : (
                  <LogIn className="w-3.5 h-3.5 text-[#0B4FFF] dark:text-[#4C82FF] shrink-0" />
                )}
                <span>{lang === 'ID' ? 'Masuk' : 'Sign In'}</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((prev) => !prev)}
                  className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#131F36] hover:border-[#0B4FFF] text-[#1A2B4C] dark:text-white text-[13px] font-semibold transition-colors cursor-pointer"
                >
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={firstName}
                      referrerPolicy="no-referrer"
                      className="w-7 h-7 rounded-full object-cover"
                    />
                  ) : (
                    <span className="w-7 h-7 rounded-full bg-[#0B4FFF] text-white text-[12px] font-bold flex items-center justify-center">
                      {firstName.slice(0, 1).toUpperCase()}
                    </span>
                  )}
                  <span className="hidden sm:inline max-w-[84px] truncate">
                    {firstName}
                  </span>
                  {activeBookingCount > 0 && (
                    <span className="w-5 h-5 rounded-full bg-[#FF5500] text-white text-[10.5px] font-bold flex items-center justify-center tabular-nums">
                      {activeBookingCount}
                    </span>
                  )}
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {accountMenuOpen && (
                  <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-white dark:bg-[#131F36] border border-slate-200 dark:border-slate-700 shadow-xl p-2 z-50">
                    <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800">
                      <p className="text-[13px] font-bold text-[#1A2B4C] dark:text-white truncate">
                        {user.displayName || firstName}
                      </p>
                      <p className="text-[11.5px] text-[#64748B] dark:text-slate-400 truncate">
                        {user.email}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        onOpenMyBookings();
                      }}
                      className="w-full mt-1 flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-[13px] font-medium text-[#1A2B4C] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-2">
                        <ClipboardList className="w-4 h-4 text-[#0B4FFF] dark:text-[#4C82FF]" />
                        <span>{lang === 'ID' ? 'Pesanan Saya' : 'My Bookings'}</span>
                      </span>
                      {activeBookingCount > 0 && (
                        <span className="text-[11px] font-bold text-[#FF5500] tabular-nums">
                          {activeBookingCount}
                        </span>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        onOpenTestimonialModal();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-[13px] font-medium text-[#1A2B4C] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      <MessageSquarePlus className="w-4 h-4 text-[#FF5500]" />
                      <span>{lang === 'ID' ? 'Kirim Testimoni' : 'Write Review'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        void onLogout();
                      }}
                      className="w-full mt-1 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 px-3 py-2 rounded-xl text-[13px] font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>{lang === 'ID' ? 'Keluar' : 'Sign Out'}</span>
                    </button>
                  </div>
                )}
              </>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenSellModal}
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0B4FFF] hover:bg-[#083ED4] active:scale-[0.98] text-white text-[13px] font-semibold shadow-sm shadow-blue-600/20 transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            <CarFront className="w-4 h-4 shrink-0" />
            <span>{t.sellCta}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle Menu"
            aria-expanded={mobileOpen}
            className="xl:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-slate-200 dark:border-slate-700 text-[#1A2B4C] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileOpen && (
        <div className="xl:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] px-4 py-4 shadow-lg">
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
                      ? 'bg-[#0B4FFF]/10 text-[#0B4FFF] dark:bg-[#0B4FFF]/20 dark:text-[#6091FF] font-semibold'
                      : 'text-[#334155] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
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
              className="mt-2 sm:hidden w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#0B4FFF] text-white text-sm font-semibold cursor-pointer"
            >
              <CarFront className="w-4 h-4" />
              <span>{t.sellCta}</span>
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
