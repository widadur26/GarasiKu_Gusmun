import React, { useEffect, useMemo, useState } from 'react';
import { MapPin, Clock, Phone, Mail, CheckCircle2, X, Megaphone } from 'lucide-react';
import { TopBar } from './components/TopBar';
import { Navbar, NavSectionKey } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { CatalogFilter, CatalogSection } from './components/CatalogSection';
import { CreditSimulatorSection } from './components/CreditSimulatorSection';
import { LocationSection } from './components/LocationSection';
import { AboutSection, ContactSection } from './components/AboutContactSection';
import {
  SellVehicleModal,
  UnitDetailModal,
  WhatsAppFloatingWidget,
} from './components/ModalsAndFloatingWA';
import {
  BookingModal,
  SubmitTestimonialModal,
} from './components/BookingAndAuthModals';
import { StandaloneDashboard } from './components/dashboard/StandaloneDashboard';
import { DashboardLoginScreen } from './components/dashboard/DashboardLoginScreen';
import { AppDownloadPage } from './components/AppDownloadPage';
import { DashUserAccount, INITIAL_DASH_USERS } from './data/dashboardMockData';
import {
  FacebookIcon,
  GarasiKuMark,
  TikTokIcon,
  WhatsAppIcon,
} from './components/Icons';
import { COPY, Lang } from './data/translations';
import { OWNER_WA_DISPLAY } from './data/ownerContact';
import { VEHICLE_UNITS, VehicleUnit } from './data/vehicles';
import {
  DEFAULT_SITE_CONFIG,
  SiteConfigRecord,
  TestimonialRecord,
  VehicleListingRecord,
  fetchPublicTestimonials,
  fetchPublishedVehicles,
  fetchSiteConfig,
  mapListingToVehicleUnit,
} from './firebase';

export default function App() {
  const [lang, setLang] = useState<Lang>('ID');
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [activeNav, setActiveNav] = useState<NavSectionKey>('beranda');
  const [catalogFilter, setCatalogFilter] = useState<CatalogFilter>('all');
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState<boolean>(false);

  // Public catalog, testimonials, and showroom config
  const [communityTestimonials, setCommunityTestimonials] = useState<TestimonialRecord[]>([]);
  const [dbVehicles, setDbVehicles] = useState<VehicleListingRecord[]>([]);
  const [siteConfig, setSiteConfig] = useState<SiteConfigRecord>(DEFAULT_SITE_CONFIG);
  const [bannerDismissed, setBannerDismissed] = useState<boolean>(false);

  // Dashboard /masuk routing & local RBAC accounts
  const [dashUsers, setDashUsers] = useState<DashUserAccount[]>(() => {
    try {
      const saved = window.localStorage.getItem('gusmun_dash_users_v1');
      if (saved) return JSON.parse(saved) as DashUserAccount[];
    } catch {
      // ignore storage errors
    }
    return INITIAL_DASH_USERS;
  });
  const [dashSessionUser, setDashSessionUser] = useState<DashUserAccount | null>(null);
  const [routeMode, setRouteMode] = useState<'public' | 'masuk' | 'dashboard' | 'unduh'>(() => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname.replace(/\/+$/, '');
      if (path === '/masuk') return 'masuk';
      if (path === '/unduh' || path === '/download') return 'unduh';
    }
    return 'public';
  });

  // Modals & prefilled state
  const [detailUnit, setDetailUnit] = useState<VehicleUnit | null>(null);
  const [bookingUnit, setBookingUnit] = useState<VehicleUnit | null>(null);
  const [testimonialModalOpen, setTestimonialModalOpen] = useState<boolean>(false);
  const [creditPrefillUnit, setCreditPrefillUnit] = useState<VehicleUnit | null>(null);
  const [sellModalOpen, setSellModalOpen] = useState(false);
  const [waOpen, setWaOpen] = useState(false);
  const [waInitialMsg, setWaInitialMsg] = useState('');

  // Sync `.dark` class on <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', darkMode);
  }, [darkMode]);

  // Persist local dashboard accounts
  useEffect(() => {
    try {
      window.localStorage.setItem('gusmun_dash_users_v1', JSON.stringify(dashUsers));
    } catch {
      // ignore storage errors
    }
  }, [dashUsers]);

  // Listen to browser back/forward navigation for /masuk and hidden /unduh
  useEffect(() => {
    const syncRoute = () => {
      const path = window.location.pathname.replace(/\/+$/, '');
      if (path === '/masuk') {
        setRouteMode((prev) => (prev === 'dashboard' && dashSessionUser ? 'dashboard' : 'masuk'));
      } else if (path === '/unduh' || path === '/download') {
        setRouteMode('unduh');
      } else {
        setRouteMode('public');
      }
    };
    window.addEventListener('popstate', syncRoute);
    return () => window.removeEventListener('popstate', syncRoute);
  }, [dashSessionUser]);

  const navigateRoute = (next: 'public' | 'masuk' | 'dashboard' | 'unduh') => {
    setRouteMode(next);
    const targetPath = next === 'public' ? '/' : next === 'unduh' ? '/unduh' : '/masuk';
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Load public catalog, testimonials, and global site settings once on startup
  useEffect(() => {
    let active = true;
    fetchPublicTestimonials()
      .then((rows) => {
        if (active) setCommunityTestimonials(rows);
      })
      .catch((err) => {
        console.error('Could not load testimonials:', err);
      });

    fetchPublishedVehicles()
      .then((rows) => {
        if (active && rows.length > 0) setDbVehicles(rows);
      })
      .catch(() => {});

    fetchSiteConfig()
      .then((cfg) => {
        if (active && cfg) setSiteConfig(cfg);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  // Listen for Google Maps Platform quota events at root level
  useEffect(() => {
    const handleQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => {
      window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    };
  }, []);

  const activeUnits = useMemo<VehicleUnit[]>(() => {
    const publishedFromDb = dbVehicles.filter((v) => v.isPublished);
    if (publishedFromDb.length > 0) {
      return publishedFromDb.map(mapListingToVehicleUnit);
    }
    return VEHICLE_UNITS;
  }, [dbVehicles]);

  const featuredUnits = useMemo<VehicleUnit[]>(() => {
    const heroOnes = activeUnits.filter((u) => u.featuredInHero);
    return heroOnes.length > 0 ? heroOnes : activeUnits;
  }, [activeUnits]);

  const scrollToSection = (elementId: string) => {
    const el = document.getElementById(elementId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleNavigate = (section: NavSectionKey) => {
    setActiveNav(section);
    if (section === 'mobil') {
      setCatalogFilter('car');
      scrollToSection('katalog');
    } else if (section === 'motor') {
      setCatalogFilter('motorcycle');
      scrollToSection('katalog');
    } else if (section === 'beranda') {
      scrollToSection('beranda');
    } else if (section === 'kredit') {
      scrollToSection('kredit');
    } else if (section === 'lokasi') {
      scrollToSection('lokasi');
    } else if (section === 'tentang') {
      scrollToSection('tentang');
    } else if (section === 'kontak') {
      scrollToSection('kontak');
    }
  };

  const handleSimulateCreditFromUnit = (unit: VehicleUnit) => {
    setCreditPrefillUnit(unit);
    setActiveNav('kredit');
    scrollToSection('kredit');
  };

  const handleOpenWhatsApp = (topic?: string) => {
    if (topic) {
      setWaInitialMsg(topic);
    }
    setWaOpen(true);
  };

  // /masuk login screen with 3-second logo animation
  if (routeMode === 'masuk') {
    return (
      <DashboardLoginScreen
        accounts={dashUsers}
        onLoginSuccess={(acc) => {
          setDashSessionUser(acc);
          navigateRoute('dashboard');
        }}
        onBackToSite={() => navigateRoute('public')}
      />
    );
  }

  // Dashboard (accessible only after authenticating via /masuk)
  if (routeMode === 'dashboard' && dashSessionUser) {
    return (
      <StandaloneDashboard
        currentUser={dashSessionUser}
        users={dashUsers}
        onUsersChange={setDashUsers}
        onCurrentUserChange={setDashSessionUser}
        darkMode={darkMode}
        onToggleDark={() => setDarkMode((prev) => !prev)}
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === 'ID' ? 'EN' : 'ID'))}
        onLogout={() => {
          setDashSessionUser(null);
          navigateRoute('masuk');
        }}
        onBackToSite={() => navigateRoute('public')}
      />
    );
  }

  // Hidden app download / install page (accessible only directly via /unduh or /download)
  if (routeMode === 'unduh') {
    return <AppDownloadPage onBackToSite={() => navigateRoute('public')} />;
  }

  const footerCopy = COPY[lang].footer;
  const navCopy = COPY[lang].nav;
  const utilityCopy = COPY[lang].utility;

  const livePhone =
    siteConfig.whatsappNumber && siteConfig.whatsappNumber !== '+62 812-9000-4545'
      ? siteConfig.whatsappNumber
      : OWNER_WA_DISPLAY;
  const liveEmail = siteConfig.showroomEmail || utilityCopy.email;
  const liveAddress =
    lang === 'ID' && siteConfig.showroomAddress
      ? siteConfig.showroomAddress
      : footerCopy.addressValue;
  const liveHours =
    lang === 'ID' && siteConfig.openHours ? siteConfig.openHours : footerCopy.hoursValue;

  const normalizedSiteConfig: SiteConfigRecord = {
    ...siteConfig,
    whatsappNumber: livePhone,
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#06181D] text-[#0D5466] dark:text-slate-100 transition-colors">
      {/* Compact Sticky Google Maps Quota Notice (rendered only if quota is reached) */}
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/documentation/javascript/error-messages#over-query-limit"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Optional Live Promo / Announcement Banner Controlled via Admin Dashboard */}
      {siteConfig.announcementActive &&
        siteConfig.announcementBanner.trim().length > 0 &&
        !bannerDismissed && (
          <div className="bg-gradient-to-r from-[#BC832A] via-[#125E70] to-[#0D5466] text-white px-4 py-2 text-[12.5px] sm:text-[13px] font-semibold flex items-center justify-center gap-2.5">
            <Megaphone className="w-4 h-4 shrink-0" />
            <span className="text-center">{siteConfig.announcementBanner}</span>
            <button
              type="button"
              onClick={() => setBannerDismissed(true)}
              aria-label="Tutup banner promo"
              className="p-0.5 rounded hover:bg-white/15 shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

      {/* 1. Top Utility Bar */}
      <TopBar
        lang={lang}
        siteConfig={normalizedSiteConfig}
        onToggleLang={() => setLang((prev) => (prev === 'ID' ? 'EN' : 'ID'))}
        darkMode={darkMode}
        onToggleDark={() => setDarkMode((prev) => !prev)}
        onOpenWhatsApp={handleOpenWhatsApp}
      />

      {/* 2. Sticky Main Navbar (clean public site — no account login or Admin/Dashboard buttons) */}
      <Navbar
        lang={lang}
        activeNav={activeNav}
        onNavigate={handleNavigate}
        onOpenSellModal={() => setSellModalOpen(true)}
      />

      {/* Main Content */}
      <main className="flex-1">
        {/* 3. Hero Section with Elegant Sculpted Blue & Orange Accents + Featured Slider */}
        <HeroSection
          lang={lang}
          featuredUnits={featuredUnits}
          siteConfig={normalizedSiteConfig}
          onExploreCatalog={() => {
            setCatalogFilter('all');
            setActiveNav('mobil');
            scrollToSection('katalog');
          }}
          onOpenWhatsApp={handleOpenWhatsApp}
        />

        {/* 4. Next Section: "Mau Cari Kendaraan Apa Hari Ini?" + Sliding Interactive Catalog */}
        <CatalogSection
          lang={lang}
          units={activeUnits}
          filter={catalogFilter}
          onChangeFilter={(f) => {
            setCatalogFilter(f);
            if (f === 'car') setActiveNav('mobil');
            else if (f === 'motorcycle') setActiveNav('motor');
          }}
          onSelectUnitDetail={(unit) => setDetailUnit(unit)}
          onBookUnit={(unit) => setBookingUnit(unit)}
        />

        {/* 5. Transparent Credit Simulator */}
        <CreditSimulatorSection
          lang={lang}
          units={activeUnits}
          prefillUnit={creditPrefillUnit}
          onApplyCredit={(summary) => handleOpenWhatsApp(summary)}
        />

        {/* 6. Trust Proof & Sliding Buyer Testimonials (Tentang) */}
        <AboutSection
          lang={lang}
          siteConfig={normalizedSiteConfig}
          communityTestimonials={communityTestimonials}
          onOpenTestimonialModal={() => setTestimonialModalOpen(true)}
        />

        {/* 7. Interactive Google Maps Showroom Location Section */}
        <LocationSection lang={lang} onOpenWhatsApp={handleOpenWhatsApp} />

        {/* 8. Contact Showroom Form (Direct Email + Phone -> Owner WA) */}
        <ContactSection
          lang={lang}
          siteConfig={normalizedSiteConfig}
          onOpenWhatsApp={handleOpenWhatsApp}
        />
      </main>

      {/* Rich 4-Column Showroom Footer */}
      <footer className="bg-[#0D5466] dark:bg-[#061A20] text-white/85 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Column 1: Brand Profile & Coverage */}
          <div className="lg:col-span-4 space-y-4">
            <div className="inline-flex items-center gap-2">
              <GarasiKuMark className="w-12 h-10 shrink-0" inverted />
              <div className="flex flex-col leading-none">
                <span className="text-[22px] font-extrabold tracking-tight text-white leading-none">
                  Gusmun
                </span>
                <span className="mt-0.5 text-[9.5px] font-bold tracking-[0.05em] text-[#BC832A] uppercase whitespace-nowrap leading-tight">
                  JUAL MOBIL &amp; MOTOR SECOND
                </span>
              </div>
            </div>

            <p className="text-[13.5px] text-white/75 leading-relaxed">
              {footerCopy.tagline}
            </p>

            <p className="text-[13px] text-white/65 leading-relaxed">
              {footerCopy.coverageNote}
            </p>

            {/* Social & Quick Chat Row */}
            <div className="pt-1 flex flex-wrap items-center gap-3">
              <a
                href="#kontak"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavigate('kontak');
                }}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/15 text-[12.5px] font-semibold text-white transition-colors"
              >
                <FacebookIcon className="w-3.5 h-3.5 text-[#BC832A]" />
                <span>Facebook</span>
              </a>
              <a
                href="#kontak"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavigate('kontak');
                }}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/15 text-[12.5px] font-semibold text-white transition-colors"
              >
                <TikTokIcon className="w-3.5 h-3.5 text-[#BC832A]" />
                <span>TikTok</span>
              </a>
              <button
                type="button"
                onClick={() => handleOpenWhatsApp()}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#25D366]/20 hover:bg-[#25D366]/30 text-[12.5px] font-semibold text-[#86EFAC] transition-colors cursor-pointer"
              >
                <WhatsAppIcon className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </button>
            </div>
          </div>

          {/* Column 2: Quick Navigation */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-[14px] font-bold uppercase tracking-wider text-white">
              {footerCopy.navTitle}
            </h3>
            <ul className="space-y-2.5 text-[13.5px] text-white/75">
              <li>
                <button
                  type="button"
                  onClick={() => handleNavigate('beranda')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {navCopy.home}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNavigate('mobil')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {navCopy.cars}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNavigate('motor')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {navCopy.motorcycles}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNavigate('kredit')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {navCopy.credit}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNavigate('tentang')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {navCopy.about}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNavigate('lokasi')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {navCopy.location}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setSellModalOpen(true)}
                  className="font-semibold text-[#BC832A] hover:text-[#E2B25D] transition-colors cursor-pointer"
                >
                  {navCopy.sellCta}
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Services & Showroom Commitments */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-[14px] font-bold uppercase tracking-wider text-white">
              {footerCopy.servicesTitle}
            </h3>
            <ul className="space-y-2.5 text-[13.5px] text-white/75">
              {footerCopy.services.map((service) => (
                <li key={service} className="flex items-start gap-2.5 leading-snug">
                  <CheckCircle2 className="w-4 h-4 text-[#BC832A] shrink-0 mt-0.5" />
                  <span>{service}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Full Showroom Address, Hours & Contact */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-[14px] font-bold uppercase tracking-wider text-white">
              {footerCopy.contactTitle}
            </h3>
            <div className="space-y-3.5 text-[13.5px] text-white/75">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#BC832A] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white text-[13px]">
                    {footerCopy.addressLabel}
                  </p>
                  <p className="mt-0.5 leading-relaxed">{liveAddress}</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#BC832A] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white text-[13px]">
                    {footerCopy.hoursLabel}
                  </p>
                  <p className="mt-0.5 leading-relaxed">{liveHours}</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#25D366] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white text-[13px]">
                    {footerCopy.contactLabel}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleOpenWhatsApp()}
                    className="mt-0.5 block hover:text-white transition-colors tabular-nums cursor-pointer"
                  >
                    {livePhone}
                  </button>
                  <a
                    href={`mailto:${liveEmail}`}
                    className="mt-0.5 inline-flex items-center gap-1.5 hover:text-white transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5 text-white/60" />
                    <span>{liveEmail}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Legal Bar */}
        <div className="border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pr-16 sm:pr-20 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[12px] text-white/65">
            <span>
              © {new Date().getFullYear()} Gusmun Jual Mobil &amp; Motor Second Cilacap.{' '}
              {footerCopy.rights}
            </span>
            <span>
              {footerCopy.mapsNotice}{' '}
              <a
                href="https://cloud.google.com/maps-platform/terms"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-white transition-colors"
              >
                Terms
              </a>
            </span>
          </div>
        </div>
      </footer>

      {/* Modals & Floating Circular Green WhatsApp Button */}
      <UnitDetailModal
        lang={lang}
        unit={detailUnit}
        onClose={() => setDetailUnit(null)}
        onBookUnit={(unit) => setBookingUnit(unit)}
        onSimulateCredit={handleSimulateCreditFromUnit}
        onConsultWA={handleOpenWhatsApp}
      />

      <BookingModal
        lang={lang}
        unit={bookingUnit}
        onClose={() => setBookingUnit(null)}
      />

      <SubmitTestimonialModal
        lang={lang}
        open={testimonialModalOpen}
        units={activeUnits}
        onClose={() => setTestimonialModalOpen(false)}
        onTestimonialCreated={(created) =>
          setCommunityTestimonials((prev) => [created, ...prev])
        }
      />

      <SellVehicleModal
        lang={lang}
        open={sellModalOpen}
        onClose={() => setSellModalOpen(false)}
      />

      <WhatsAppFloatingWidget
        lang={lang}
        open={waOpen}
        initialMessage={waInitialMsg}
        phoneNumber={livePhone}
        onOpen={() => setWaOpen(true)}
        onClose={() => setWaOpen(false)}
      />
    </div>
  );
}
