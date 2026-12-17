import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { MapPin, Clock, Phone, Mail, CheckCircle2, X } from 'lucide-react';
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
  MyBookingsModal,
  SubmitTestimonialModal,
} from './components/BookingAndAuthModals';
import {
  FacebookIcon,
  GarasiKuMark,
  TikTokIcon,
  WhatsAppIcon,
} from './components/Icons';
import { COPY, Lang } from './data/translations';
import { VEHICLE_UNITS, VehicleUnit } from './data/vehicles';
import {
  TestimonialRecord,
  VehicleBookingRecord,
  auth,
  fetchMyBookings,
  fetchPublicTestimonials,
  signInWithGoogle,
  signOutUser,
  upsertUserProfile,
} from './firebase';

export default function App() {
  const [lang, setLang] = useState<Lang>('ID');
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [activeNav, setActiveNav] = useState<NavSectionKey>('beranda');
  const [catalogFilter, setCatalogFilter] = useState<CatalogFilter>('all');
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState<boolean>(false);

  // Firebase Auth & Firestore state
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [myBookings, setMyBookings] = useState<VehicleBookingRecord[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState<boolean>(false);
  const [communityTestimonials, setCommunityTestimonials] = useState<TestimonialRecord[]>([]);

  // Modals & prefilled state
  const [detailUnit, setDetailUnit] = useState<VehicleUnit | null>(null);
  const [bookingUnit, setBookingUnit] = useState<VehicleUnit | null>(null);
  const [myBookingsOpen, setMyBookingsOpen] = useState<boolean>(false);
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

  // Subscribe to Firebase Auth session
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (currentUser) {
        void upsertUserProfile(currentUser).catch((err) => {
          console.error('Failed to sync user profile:', err);
        });
      }
    });
    return () => unsubscribe();
  }, []);

  // Load public buyer testimonials once on startup
  useEffect(() => {
    let active = true;
    fetchPublicTestimonials()
      .then((rows) => {
        if (active) setCommunityTestimonials(rows);
      })
      .catch((err) => {
        console.error('Could not load testimonials:', err);
      });
    return () => {
      active = false;
    };
  }, []);

  // Load current user's vehicle reservations strictly after authReady
  useEffect(() => {
    if (!authReady || !user) {
      setMyBookings([]);
      setBookingsLoading(false);
      return;
    }
    let active = true;
    setBookingsLoading(true);
    fetchMyBookings(user.uid)
      .then((rows) => {
        if (active) setMyBookings(rows);
      })
      .catch((err) => {
        console.error('Could not load user bookings:', err);
      })
      .finally(() => {
        if (active) setBookingsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authReady, user]);

  // Listen for Google Maps Platform quota events at root level
  useEffect(() => {
    const handleQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => {
      window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    };
  }, []);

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

  const handleLogin = async () => {
    setAuthNotice(null);
    setAuthLoading(true);
    try {
      await signInWithGoogle();
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: string }).code)
          : '';
      if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
        setAuthNotice(
          lang === 'ID'
            ? 'Login Google dibatalkan atau popup diblokir browser. Izinkan popup lalu coba lagi.'
            : 'Google sign-in was blocked or cancelled. Please allow popups and try again.',
        );
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    setAuthLoading(true);
    try {
      await signOutUser();
      setMyBookings([]);
      setMyBookingsOpen(false);
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setAuthLoading(false);
    }
  };

  const featuredUnits = VEHICLE_UNITS;
  const activeBookingCount = myBookings.filter((b) => b.status !== 'dibatalkan').length;
  const footerCopy = COPY[lang].footer;
  const navCopy = COPY[lang].nav;
  const utilityCopy = COPY[lang].utility;

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#0B1220] text-[#1A2B4C] dark:text-slate-100 transition-colors">
      {/* Compact Sticky Google Maps Quota Notice (rendered only if quota is reached) */}
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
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

      {/* Dismissible Auth Notice */}
      {authNotice && (
        <div className="bg-red-50 dark:bg-red-950/70 border-b border-red-200 dark:border-red-900 text-red-800 dark:text-red-200 px-4 py-2 text-xs sm:text-sm flex items-center justify-center gap-3">
          <span>{authNotice}</span>
          <button
            type="button"
            onClick={() => setAuthNotice(null)}
            aria-label="Tutup pemberitahuan"
            className="p-0.5 rounded hover:bg-red-100 dark:hover:bg-red-900/60 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 1. Top Utility Bar */}
      <TopBar
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === 'ID' ? 'EN' : 'ID'))}
        darkMode={darkMode}
        onToggleDark={() => setDarkMode((prev) => !prev)}
        onOpenWhatsApp={handleOpenWhatsApp}
      />

      {/* 2. Sticky Main Navbar */}
      <Navbar
        lang={lang}
        activeNav={activeNav}
        user={user}
        authLoading={authLoading}
        activeBookingCount={activeBookingCount}
        onNavigate={handleNavigate}
        onOpenSellModal={() => setSellModalOpen(true)}
        onLogin={handleLogin}
        onLogout={handleLogout}
        onOpenMyBookings={() => setMyBookingsOpen(true)}
        onOpenTestimonialModal={() => setTestimonialModalOpen(true)}
      />

      {/* Main Content */}
      <main className="flex-1">
        {/* 3. Hero Section with Stacked Blue & Orange Waves + Featured Slider */}
        <HeroSection
          lang={lang}
          featuredUnits={featuredUnits}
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
          units={VEHICLE_UNITS}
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
          units={VEHICLE_UNITS}
          prefillUnit={creditPrefillUnit}
          onApplyCredit={(summary) => handleOpenWhatsApp(summary)}
        />

        {/* 6. Trust Proof & Sliding Buyer Testimonials (Tentang) */}
        <AboutSection
          lang={lang}
          user={user}
          communityTestimonials={communityTestimonials}
          onOpenTestimonialModal={() => setTestimonialModalOpen(true)}
          onTestimonialDeleted={(deletedId) =>
            setCommunityTestimonials((prev) => prev.filter((item) => item.id !== deletedId))
          }
        />

        {/* 7. Interactive Google Maps Showroom Location Section (Right after Tentang) */}
        <LocationSection lang={lang} onOpenWhatsApp={handleOpenWhatsApp} />

        {/* 8. Contact Showroom Form */}
        <ContactSection lang={lang} onOpenWhatsApp={handleOpenWhatsApp} />
      </main>

      {/* Rich 4-Column Showroom Footer */}
      <footer className="bg-[#1A2B4C] dark:bg-[#080E1B] text-white/85 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Column 1: Brand Profile & Coverage */}
          <div className="lg:col-span-4 space-y-4">
            <div className="inline-flex items-center gap-2">
              <GarasiKuMark className="w-12 h-10 shrink-0" inverted />
              <div className="flex flex-col leading-none">
                <span className="text-[22px] font-extrabold tracking-tight text-white leading-none">
                  Gusmun
                </span>
                <span className="mt-0.5 text-[9.5px] font-bold tracking-[0.05em] text-[#FF7A33] uppercase whitespace-nowrap leading-tight">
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
                <FacebookIcon className="w-3.5 h-3.5 text-[#60A5FA]" />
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
                <TikTokIcon className="w-3.5 h-3.5 text-[#FF8C52]" />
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
                  className="font-semibold text-[#FF8C52] hover:text-[#FFA372] transition-colors cursor-pointer"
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
                  <CheckCircle2 className="w-4 h-4 text-[#FF7A33] shrink-0 mt-0.5" />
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
                <MapPin className="w-4 h-4 text-[#FF7A33] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white text-[13px]">
                    {footerCopy.addressLabel}
                  </p>
                  <p className="mt-0.5 leading-relaxed">{footerCopy.addressValue}</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#60A5FA] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white text-[13px]">
                    {footerCopy.hoursLabel}
                  </p>
                  <p className="mt-0.5 leading-relaxed">{footerCopy.hoursValue}</p>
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
                    {utilityCopy.phone}
                  </button>
                  <a
                    href={`mailto:${utilityCopy.email}`}
                    className="mt-0.5 inline-flex items-center gap-1.5 hover:text-white transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5 text-white/60" />
                    <span>{utilityCopy.email}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Legal Bar (padded on right so Floating WA button never overlaps text) */}
        <div className="border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pr-16 sm:pr-20 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[12px] text-white/65">
            <span>
              © {new Date().getFullYear()} Gusmun Jual Mobil &amp; Motor Second Cilacap.{' '}
              {footerCopy.rights}
            </span>
            <span>
              {footerCopy.mapsNotice}{' '}
              <a
                href="https://cloud.google.com/maps-platform/terms?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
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
        user={user}
        authLoading={authLoading}
        onLogin={handleLogin}
        onClose={() => setBookingUnit(null)}
        onBookingCreated={(created) => setMyBookings((prev) => [created, ...prev])}
        onOpenMyBookings={() => setMyBookingsOpen(true)}
        onConsultWA={handleOpenWhatsApp}
      />

      <MyBookingsModal
        lang={lang}
        open={myBookingsOpen}
        bookings={myBookings}
        loading={bookingsLoading}
        onClose={() => setMyBookingsOpen(false)}
        onBookingCancelled={(cancelledId) =>
          setMyBookings((prev) =>
            prev.map((item) =>
              item.id === cancelledId ? { ...item, status: 'dibatalkan' } : item,
            ),
          )
        }
        onConsultWA={handleOpenWhatsApp}
      />

      <SubmitTestimonialModal
        lang={lang}
        open={testimonialModalOpen}
        user={user}
        authLoading={authLoading}
        onLogin={handleLogin}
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
        onOpen={() => setWaOpen(true)}
        onClose={() => setWaOpen(false)}
      />
    </div>
  );
}
