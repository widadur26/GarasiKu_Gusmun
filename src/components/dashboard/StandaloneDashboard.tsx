import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  ArrowLeftRight,
  BarChart3,
  Bell,
  Bike,
  Calculator,
  CalendarCheck2,
  CarFront,
  Check,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Globe,
  History,
  Home,
  Info,
  KeyRound,
  LogOut,
  Mail,
  MapPin,
  Menu,
  Moon,
  Route,
  Search,
  Settings,
  ShieldCheck,
  Sun,
  UserCog,
  X,
} from 'lucide-react';
import {
  DashAboutStats,
  DashActivityLog,
  DashBooking,
  DashContactMessage,
  DashCreditConfig,
  DashHeroConfig,
  DashLocationConfig,
  DashMessageStatus,
  DashNotification,
  DashRoleKey,
  DashSellRequest,
  DashSiteSettings,
  DashTestimonial,
  DashUserAccount,
  DashVehicleItem,
  DashboardMenuKey,
  INITIAL_ABOUT_STATS,
  INITIAL_ACTIVITY_LOGS,
  INITIAL_CREDIT_CONFIG,
  INITIAL_DASH_BOOKINGS,
  INITIAL_DASH_MESSAGES,
  INITIAL_DASH_NOTIFICATIONS,
  INITIAL_DASH_SELL_REQUESTS,
  INITIAL_DASH_TESTIMONIALS,
  INITIAL_HERO_CONFIG,
  INITIAL_LOCATION_CONFIG,
  INITIAL_ROLE_PERMISSIONS,
  INITIAL_SITE_SETTINGS,
  ROLE_META,
  ROLE_MODULES,
  RolePermissionsMatrix,
  roleLabelToKey,
} from '../../data/dashboardMockData';
import { Lang } from '../../data/translations';
import { GarasiKuMark } from '../Icons';
import { DashboardOverview, formatCompactIDR } from './DashboardOverview';
import { DashboardVehiclesView } from './DashboardVehiclesView';
import { DeliveryRouteMonitor } from './DeliveryRouteMonitor';
import {
  AboutTestimonialsView,
  CreditConfigView,
  HeroSectionView,
  LocationShowroomView,
  SettingsBrandView,
} from './DashboardSiteViews';
import {
  BookingsView,
  MessagesInboxView,
  NotificationsCenterView,
  SellRequestsView,
  UsersDirectoryView,
} from './DashboardOperationsViews';
import {
  AccountPasswordView,
  ActivityLogView,
  RolePermissionsView,
} from './DashboardAccessViews';

interface StandaloneDashboardProps {
  currentUser: DashUserAccount;
  users: DashUserAccount[];
  onUsersChange: React.Dispatch<React.SetStateAction<DashUserAccount[]>>;
  onCurrentUserChange: (next: DashUserAccount) => void;
  darkMode: boolean;
  onToggleDark: () => void;
  lang: Lang;
  onToggleLang: () => void;
  onLogout: () => void;
  onBackToSite: () => void;
}

interface MenuItemMeta {
  key: DashboardMenuKey;
  label: string;
  group: 'Utama & Katalog' | 'Operasional & Pelanggan' | 'Akses & Sistem';
  icon: React.ComponentType<{ className?: string }>;
}

const MENU_ITEMS: MenuItemMeta[] = [
  { key: 'overview', label: 'Analitik & Ringkasan', group: 'Utama & Katalog', icon: BarChart3 },
  { key: 'beranda', label: 'Beranda & Hero Banner', group: 'Utama & Katalog', icon: Home },
  { key: 'mobil', label: 'Katalog Mobil Bekas', group: 'Utama & Katalog', icon: CarFront },
  { key: 'motor', label: 'Katalog Motor Bekas', group: 'Utama & Katalog', icon: Bike },
  { key: 'kredit', label: 'Simulasi Kredit', group: 'Utama & Katalog', icon: Calculator },
  { key: 'pesanan', label: 'Pesanan & Jadwal Cek', group: 'Operasional & Pelanggan', icon: CalendarCheck2 },
  { key: 'pengantaran', label: 'Pengantaran & Rute', group: 'Operasional & Pelanggan', icon: Route },
  { key: 'jual', label: 'Jual / Tukar Tambah', group: 'Operasional & Pelanggan', icon: ArrowLeftRight },
  { key: 'kontak', label: 'Pesan Kontak & WA', group: 'Operasional & Pelanggan', icon: Mail },
  { key: 'notifikasi', label: 'Notifikasi Live', group: 'Operasional & Pelanggan', icon: Bell },
  { key: 'tentang', label: 'Tentang & Testimoni', group: 'Operasional & Pelanggan', icon: Info },
  { key: 'lokasi', label: 'Lokasi & Jam Showroom', group: 'Operasional & Pelanggan', icon: MapPin },
  { key: 'pengguna', label: 'Pengguna', group: 'Akses & Sistem', icon: UserCog },
  { key: 'role_akses', label: 'Role & Hak Akses', group: 'Akses & Sistem', icon: ShieldCheck },
  { key: 'log_aktivitas', label: 'Log Aktivitas', group: 'Akses & Sistem', icon: History },
  { key: 'akun_password', label: 'Akun & Password', group: 'Akses & Sistem', icon: KeyRound },
  { key: 'pengaturan', label: 'Pengaturan Sistem', group: 'Akses & Sistem', icon: Settings },
];

const GROUPS: MenuItemMeta['group'][] = [
  'Utama & Katalog',
  'Operasional & Pelanggan',
  'Akses & Sistem',
];

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];
const PERMISSIONS_STORAGE_KEY = 'gusmun_role_permissions_v1';

interface ToastItem {
  id: number;
  kind: 'success' | 'info';
  text: string;
}

export function StandaloneDashboard({
  currentUser,
  users,
  onUsersChange,
  onCurrentUserChange,
  darkMode,
  onToggleDark,
  lang,
  onToggleLang,
  onLogout,
  onBackToSite,
}: StandaloneDashboardProps) {
  const [activeMenu, setActiveMenu] = useState<DashboardMenuKey>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState('');
  const [notifPopoverOpen, setNotifPopoverOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  // Dashboard state
  const [vehicles, setVehicles] = useState<DashVehicleItem[]>([]);
  const [bookings, setBookings] = useState<DashBooking[]>(INITIAL_DASH_BOOKINGS);
  const [sellRequests, setSellRequests] = useState<DashSellRequest[]>(INITIAL_DASH_SELL_REQUESTS);
  const [messages, setMessages] = useState<DashContactMessage[]>(INITIAL_DASH_MESSAGES);
  const [testimonials, setTestimonials] = useState<DashTestimonial[]>(INITIAL_DASH_TESTIMONIALS);
  const [notifications, setNotifications] = useState<DashNotification[]>(INITIAL_DASH_NOTIFICATIONS);
  const [heroConfig, setHeroConfig] = useState<DashHeroConfig>(INITIAL_HERO_CONFIG);
  const [creditConfig, setCreditConfig] = useState<DashCreditConfig>(INITIAL_CREDIT_CONFIG);
  const [aboutStats, setAboutStats] = useState<DashAboutStats>(INITIAL_ABOUT_STATS);
  const [locationConfig, setLocationConfig] = useState<DashLocationConfig>(INITIAL_LOCATION_CONFIG);
  const [siteSettings, setSiteSettings] = useState<DashSiteSettings>(INITIAL_SITE_SETTINGS);
  const [activityLogs, setActivityLogs] = useState<DashActivityLog[]>(INITIAL_ACTIVITY_LOGS);
  const [rolePermissions, setRolePermissions] = useState<RolePermissionsMatrix>(() => {
    try {
      const saved = window.localStorage.getItem(PERMISSIONS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<RolePermissionsMatrix>;
        return {
          super_admin: { ...INITIAL_ROLE_PERMISSIONS.super_admin, ...(parsed.super_admin || {}) },
          admin: { ...INITIAL_ROLE_PERMISSIONS.admin, ...(parsed.admin || {}) },
          karyawan: { ...INITIAL_ROLE_PERMISSIONS.karyawan, ...(parsed.karyawan || {}) },
        };
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_ROLE_PERMISSIONS;
  });
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Lazy-load initial vehicles so module stays light
  useEffect(() => {
    let active = true;
    import('../../data/dashboardMockData').then((mod) => {
      if (active) setVehicles(mod.INITIAL_DASH_VEHICLES);
    });
    return () => {
      active = false;
    };
  }, []);

  // Persist role permissions matrix changes
  useEffect(() => {
    try {
      window.localStorage.setItem(PERMISSIONS_STORAGE_KEY, JSON.stringify(rolePermissions));
    } catch {
      // ignore storage errors
    }
  }, [rolePermissions]);

  const currentRoleKey = roleLabelToKey(currentUser.role);
  const isSuperAdmin = currentRoleKey === 'super_admin';

  // Filter allowed menus for current user role
  const allowedMenuItems = useMemo(() => {
    return MENU_ITEMS.filter((item) => {
      if (isSuperAdmin) return true;
      return Boolean(rolePermissions[currentRoleKey]?.[item.key]);
    });
  }, [isSuperAdmin, currentRoleKey, rolePermissions]);

  // If current active menu gets revoked for this role, bounce smoothly to first allowed menu
  useEffect(() => {
    if (
      allowedMenuItems.length > 0 &&
      !allowedMenuItems.some((m) => m.key === activeMenu)
    ) {
      setActiveMenu(allowedMenuItems[0].key);
    }
  }, [allowedMenuItems, activeMenu]);

  const pushToast = (kind: 'success' | 'info', text: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-2), { id, kind, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  const addLog = (
    action: string,
    category: DashActivityLog['category'],
    detail: string,
  ) => {
    const entry: DashActivityLog = {
      id: `log-${Date.now()}-${Math.floor(Math.random() * 100)}`,
      actorName: currentUser.name,
      actorRole: currentUser.role,
      action,
      category,
      detail,
      createdAtMs: Date.now(),
    };
    setActivityLogs((prev) => [entry, ...prev].slice(0, 60));
  };

  // Keyboard shortcut Cmd/Ctrl + K for Command Palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setPaletteOpen(false);
        setNotifPopoverOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Close notification dropdown on outside click
  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifPopoverOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const badgeCounts = useMemo<Partial<Record<DashboardMenuKey, number>>>(() => {
    return {
      mobil: vehicles.filter((v) => v.category === 'car').length || undefined,
      motor: vehicles.filter((v) => v.category === 'motorcycle').length || undefined,
      pesanan: bookings.filter((b) => b.status === 'menunggu').length || undefined,
      jual: sellRequests.filter((r) => r.status === 'baru').length || undefined,
      kontak: messages.filter((m) => m.status === 'baru').length || undefined,
      notifikasi: notifications.filter((n) => !n.isRead).length || undefined,
    };
  }, [vehicles, bookings, sellRequests, messages, notifications]);

  const unreadNotifCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications],
  );

  const activeMeta = useMemo(
    () => allowedMenuItems.find((m) => m.key === activeMenu) || allowedMenuItems[0] || MENU_ITEMS[0],
    [activeMenu, allowedMenuItems],
  );

  const navigateMenu = (menu: DashboardMenuKey) => {
    if (!isSuperAdmin && !rolePermissions[currentRoleKey]?.[menu]) {
      pushToast('info', `Role ${currentUser.role} tidak memiliki akses ke menu tersebut.`);
      return;
    }
    setActiveMenu(menu);
    setMobileMenuOpen(false);
    setPaletteOpen(false);
    setNotifPopoverOpen(false);
  };

  const handleJumpNotification = (notif: DashNotification) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notif.id ? { ...n, isRead: true } : n)),
    );
    navigateMenu(notif.targetMenu);
  };

  const handleTogglePermission = (roleKey: DashRoleKey, moduleKey: DashboardMenuKey) => {
    if (!isSuperAdmin) {
      pushToast('info', 'Hanya Super Admin yang dapat mengubah hak akses per modul.');
      return;
    }
    if (roleKey === 'super_admin') return;

    const currentVal = Boolean(rolePermissions[roleKey]?.[moduleKey]);
    const nextVal = !currentVal;
    const roleLabel = ROLE_META.find((r) => r.key === roleKey)?.label || roleKey;
    const modLabel = ROLE_MODULES.find((m) => m.key === moduleKey)?.label || moduleKey;

    setRolePermissions((prev) => ({
      ...prev,
      [roleKey]: {
        ...prev[roleKey],
        [moduleKey]: nextVal,
      },
    }));

    addLog(
      'Mengubah Hak Akses',
      'akses',
      `${nextVal ? 'Mengaktifkan' : 'Menonaktifkan'} akses modul ${modLabel} untuk role ${roleLabel}.`,
    );
    pushToast(
      'success',
      `Akses ${modLabel} untuk ${roleLabel} ${nextVal ? 'diaktifkan' : 'dinonaktifkan'}.`,
    );
  };

  const handleSaveVehicle = (item: DashVehicleItem, isNew: boolean) => {
    setVehicles((prev) =>
      isNew ? [item, ...prev] : prev.map((v) => (v.id === item.id ? item : v)),
    );
    addLog(
      isNew ? 'Tambah Unit' : 'Edit Unit',
      'katalog',
      `${isNew ? 'Menambahkan' : 'Memperbarui'} unit ${item.name}.`,
    );
    pushToast(
      'success',
      isNew ? `${item.name} ditambahkan ke katalog.` : `${item.name} berhasil diperbarui.`,
    );
  };

  const handlePatchVehicle = (id: string, patch: Partial<DashVehicleItem>) => {
    const target = vehicles.find((v) => v.id === id);
    setVehicles((prev) => prev.map((v) => (v.id === id ? { ...v, ...patch } : v)));
    addLog('Ubah Status Unit', 'katalog', `Memperbarui status ${target?.name || 'unit'}.`);
    pushToast('info', 'Status unit diperbarui.');
  };

  const handleDeleteVehicle = (id: string) => {
    const target = vehicles.find((v) => v.id === id);
    setVehicles((prev) => prev.filter((v) => v.id !== id));
    addLog('Hapus Unit', 'katalog', `Menghapus unit ${target?.name || id} dari katalog.`);
    pushToast('info', `${target?.name || 'Unit'} dihapus dari katalog.`);
  };

  const handleTriggerSampleNotif = () => {
    const sample: DashNotification = {
      id: `ntf-${Date.now()}`,
      type: 'pesanan',
      title: 'Jadwal Baru: Test Drive Honda Brio RS',
      body: 'Pengunjung dari Kroya menjadwalkan cek unit besok pukul 13.00 WIB.',
      targetMenu: 'pesanan',
      isRead: false,
      createdAtMs: Date.now(),
    };
    setNotifications((prev) => [sample, ...prev]);
    addLog('Notifikasi Baru', 'operasional', sample.title);
    pushToast('success', 'Notifikasi baru masuk.');
  };

  // Command palette matches (only allowed menus)
  const paletteMatches = useMemo(() => {
    const q = paletteQuery.trim().toLowerCase();
    const menus = allowedMenuItems.filter(
      (m) => !q || m.label.toLowerCase().includes(q) || m.group.toLowerCase().includes(q),
    );
    const matchedVehicles = q
      ? vehicles
          .filter((v) => `${v.name} ${v.brand} ${v.year}`.toLowerCase().includes(q))
          .slice(0, 4)
      : [];
    return { menus, matchedVehicles };
  }, [paletteQuery, vehicles, allowedMenuItems]);

  const renderSidebarContent = (isMobile: boolean) => (
    <div className="flex flex-col h-full bg-[#0D5466] dark:bg-[#08242C] text-white/90 select-none">
      {/* Brand Lockup */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-white/[0.08] shrink-0">
        <button
          type="button"
          onClick={() => navigateMenu('overview')}
          className="flex items-center gap-2.5 min-w-0 cursor-pointer"
        >
          <GarasiKuMark className="w-9 h-8 shrink-0" inverted />
          {(!sidebarCollapsed || isMobile) && (
            <div className="flex flex-col leading-none text-left min-w-0">
              <span className="text-[16px] font-extrabold tracking-tight text-white truncate">
                {siteSettings.brandName}
              </span>
              <span className="text-[9.5px] font-semibold uppercase tracking-[0.08em] text-[#BC832A] mt-0.5 truncate">
                Dashboard Showroom
              </span>
            </div>
          )}
        </button>
        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        ) : (
          <button
            type="button"
            aria-label={sidebarCollapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
            onClick={() => setSidebarCollapsed((c) => !c)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        )}
      </div>

      {/* Scrollable Navigation Groups with Sleek Custom Scrollbar */}
      <nav className="flex-1 overflow-y-auto sidebar-scroll px-3 py-4 space-y-5">
        {GROUPS.map((group) => {
          const items = allowedMenuItems.filter((m) => m.group === group);
          if (items.length === 0) return null;
          return (
            <div key={group} className="space-y-1">
              {(!sidebarCollapsed || isMobile) && (
                <p className="px-2.5 pb-1 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-slate-400/75">
                  {group}
                </p>
              )}
              {items.map((item) => {
                const Icon = item.icon;
                const active = activeMenu === item.key;
                const badge = badgeCounts[item.key];
                const isKeyHighlight = item.key === 'akun_password';
                return (
                  <motion.button
                    key={item.key}
                    type="button"
                    whileHover={{ x: active ? 0 : 2 }}
                    whileTap={{ scale: 0.98 }}
                    title={sidebarCollapsed && !isMobile ? item.label : undefined}
                    onClick={() => navigateMenu(item.key)}
                    className={`relative w-full flex items-center justify-between gap-2.5 px-2.5 py-2.5 rounded-xl text-[13px] font-medium transition-colors cursor-pointer z-10 ${
                      active ? 'text-white font-bold' : 'text-white/80 hover:text-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId={isMobile ? 'dash-sidebar-active-mobile' : 'dash-sidebar-active'}
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="absolute inset-0 rounded-xl bg-[#BC832A] shadow-md shadow-black/20 -z-10"
                      />
                    )}
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          active
                            ? 'text-white'
                            : isKeyHighlight
                              ? 'text-[#E2B25D]'
                              : 'text-white/65'
                        }`}
                      />
                      {(!sidebarCollapsed || isMobile) && (
                        <span className="truncate">{item.label}</span>
                      )}
                    </span>
                    {(!sidebarCollapsed || isMobile) && badge !== undefined && badge > 0 && (
                      <span
                        className={`text-[11px] font-mono-num px-1.5 py-0.5 rounded-md shrink-0 font-bold ${
                          active
                            ? 'bg-white/20 text-white'
                            : item.key === 'notifikasi' ||
                                item.key === 'pesanan' ||
                                item.key === 'jual' ||
                                item.key === 'kontak'
                              ? 'bg-[#BC832A] text-white'
                              : 'text-white/70'
                        }`}
                      >
                        {badge}
                      </span>
                    )}
                  </motion.button>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* Clean Footer: Logged-in Account + Lihat Website + Keluar */}
      <div className="p-3 border-t border-white/[0.08] space-y-2 shrink-0">
        {(!sidebarCollapsed || isMobile) && (
          <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl bg-white/[0.05]">
            <span className="w-8 h-8 rounded-lg bg-[#BC832A] text-white text-[12px] font-extrabold flex items-center justify-center shrink-0">
              {currentUser.name.slice(0, 1).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="text-[12.5px] font-bold text-white truncate">{currentUser.name}</p>
              <p className="text-[10.5px] font-semibold text-[#BC832A] truncate">
                {currentUser.role}
              </p>
            </div>
          </div>
        )}

        <div className={`grid ${!sidebarCollapsed || isMobile ? 'grid-cols-2 gap-2' : 'grid-cols-1 gap-1.5'}`}>
          <button
            type="button"
            title="Lihat Website"
            onClick={onBackToSite}
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl bg-white/10 hover:bg-white/16 text-white text-[12px] font-semibold transition-colors cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-[#BC832A] shrink-0" />
            {(!sidebarCollapsed || isMobile) && <span>Website</span>}
          </button>
          <button
            type="button"
            title="Keluar"
            onClick={onLogout}
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl bg-red-500/15 hover:bg-red-500/25 text-red-200 text-[12px] font-semibold transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            {(!sidebarCollapsed || isMobile) && <span>Keluar</span>}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex bg-[#F6F9F9] dark:bg-[#06181D] text-[#0D5466] dark:text-slate-100 transition-colors">
        {/* Desktop Persistent Sidebar */}
        <motion.aside
          animate={{ width: sidebarCollapsed ? 74 : 268 }}
          transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
          className="hidden lg:block shrink-0 sticky top-0 h-screen z-30 border-r border-white/[0.06]"
        >
          {renderSidebarContent(false)}
        </motion.aside>

        {/* Mobile Drawer Sidebar */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 lg:hidden bg-slate-950/60 backdrop-blur-xs flex"
              onClick={() => setMobileMenuOpen(false)}
            >
              <motion.aside
                initial={{ x: -280 }}
                animate={{ x: 0 }}
                exit={{ x: -280 }}
                transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                onClick={(e) => e.stopPropagation()}
                className="w-72 h-full shadow-2xl"
              >
                {renderSidebarContent(true)}
              </motion.aside>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Workspace */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* Sticky Top Bar */}
          <header className="sticky top-0 z-20 h-16 bg-white/95 dark:bg-[#082229]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-[#0D5466]/60 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                aria-label="Buka menu dashboard"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 -ml-1 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                <Menu className="w-5 h-5" />
              </button>

              <div className="min-w-0">
                <p className="text-[11px] font-medium text-slate-400 truncate hidden sm:block">
                  {activeMeta.group}
                </p>
                <motion.h1
                  key={activeMeta.key}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
                  className="text-[15px] sm:text-[16px] font-bold tracking-tight text-[#0A242B] dark:text-white truncate"
                >
                  {activeMeta.label}
                </motion.h1>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {/* Command Palette Trigger */}
              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                className="hidden md:inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100/90 dark:bg-[#05161B] border border-slate-200/80 dark:border-slate-700/80 text-[12.5px] text-slate-500 dark:text-slate-400 hover:border-[#0D5466] transition-colors cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Cari menu / unit...</span>
                <kbd className="font-mono-num text-[10.5px] px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500">
                  ⌘K
                </kbd>
              </button>

              <button
                type="button"
                aria-label="Cari cepat"
                onClick={() => setPaletteOpen(true)}
                className="md:hidden w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                <Search className="w-4 h-4" />
              </button>

              {/* Language Toggle */}
              <button
                type="button"
                onClick={onToggleLang}
                className="h-9 px-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-[12px] font-mono-num font-bold text-[#0A242B] dark:text-white hover:border-[#0D5466] transition-colors cursor-pointer"
              >
                {lang}
              </button>

              {/* Dark Mode Toggle */}
              <button
                type="button"
                aria-label="Ganti tema gelap/terang"
                onClick={onToggleDark}
                className="w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:border-[#0D5466] transition-colors cursor-pointer"
              >
                {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-[#0D5466]" />}
              </button>

              {/* Notifications Popover */}
              <div className="relative" ref={notifRef}>
                <button
                  type="button"
                  aria-label="Notifikasi"
                  onClick={() => setNotifPopoverOpen((o) => !o)}
                  className="relative w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:border-[#0D5466] transition-colors cursor-pointer"
                >
                  <Bell className="w-4 h-4" />
                  {unreadNotifCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-4.5 h-4.5 px-1 rounded-full bg-[#BC832A] text-white text-[10px] font-mono-num font-bold flex items-center justify-center">
                      {unreadNotifCount > 9 ? '9+' : unreadNotifCount}
                    </span>
                  )}
                </button>

                <AnimatePresence>
                  {notifPopoverOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.97 }}
                      transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
                      className="absolute right-0 mt-2 w-80 rounded-2xl bg-white dark:bg-[#0B2A33] border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden z-40"
                    >
                      <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                        <span className="text-[13px] font-bold text-[#0A242B] dark:text-white">
                          Notifikasi ({unreadNotifCount})
                        </span>
                        {unreadNotifCount > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })))
                            }
                            className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#0D5466] dark:text-[#BC832A] hover:underline cursor-pointer"
                          >
                            <CheckCheck className="w-3.5 h-3.5" />
                            Dibaca
                          </button>
                        )}
                      </div>
                      <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                        {notifications.slice(0, 5).map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => handleJumpNotification(n)}
                            className={`w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer ${
                              n.isRead ? '' : 'bg-[#0D5466]/[0.04]'
                            }`}
                          >
                            <p className="text-[12.5px] font-semibold text-[#0A242B] dark:text-white flex items-center gap-2">
                              {!n.isRead && <span className="w-1.5 h-1.5 rounded-full bg-[#BC832A] shrink-0" />}
                              <span className="truncate">{n.title}</span>
                            </p>
                            <p className="text-[11.5px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                              {n.body}
                            </p>
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => navigateMenu('notifikasi')}
                        className="w-full py-2.5 text-[12px] font-semibold text-[#0D5466] dark:text-[#BC832A] bg-slate-50 dark:bg-[#05161B] border-t border-slate-100 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
                      >
                        Lihat Semua Notifikasi
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <button
                type="button"
                onClick={onBackToSite}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0D5466] hover:bg-[#093E4B] text-white text-[12.5px] font-semibold transition-colors cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>Lihat Website</span>
              </button>
            </div>
          </header>

          {/* Animated Active View Area */}
          <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1480px] w-full mx-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeMenu}
                initial={{ opacity: 0, y: 14, scale: 0.992 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.995 }}
                transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
              >
                {activeMenu === 'overview' && (
                  <DashboardOverview
                    vehicles={vehicles}
                    bookings={bookings}
                    sellRequests={sellRequests}
                    messages={messages}
                    testimonials={testimonials}
                    notifications={notifications}
                    onNavigate={navigateMenu}
                    onJumpNotification={handleJumpNotification}
                    onToast={pushToast}
                  />
                )}
                {activeMenu === 'beranda' && (
                  <HeroSectionView
                    heroConfig={heroConfig}
                    vehicles={vehicles}
                    onSaveHero={(cfg) => {
                      setHeroConfig(cfg);
                      addLog('Update Hero Banner', 'konten', 'Memperbarui judul & banner promo beranda.');
                    }}
                    onToggleHeroVehicle={(id) => {
                      const target = vehicles.find((v) => v.id === id);
                      setVehicles((prev) =>
                        prev.map((v) =>
                          v.id === id ? { ...v, featuredInHero: !v.featuredInHero } : v,
                        ),
                      );
                      addLog('Update Slider Hero', 'konten', `Mengubah status slider untuk ${target?.name || 'unit'}.`);
                    }}
                    onToast={pushToast}
                  />
                )}
                {activeMenu === 'mobil' && (
                  <DashboardVehiclesView
                    category="car"
                    vehicles={vehicles}
                    onSaveVehicle={handleSaveVehicle}
                    onPatchVehicle={handlePatchVehicle}
                    onDeleteVehicle={handleDeleteVehicle}
                  />
                )}
                {activeMenu === 'motor' && (
                  <DashboardVehiclesView
                    category="motorcycle"
                    vehicles={vehicles}
                    onSaveVehicle={handleSaveVehicle}
                    onPatchVehicle={handlePatchVehicle}
                    onDeleteVehicle={handleDeleteVehicle}
                  />
                )}
                {activeMenu === 'kredit' && (
                  <CreditConfigView
                    creditConfig={creditConfig}
                    vehicles={vehicles}
                    onSaveCredit={(cfg) => {
                      setCreditConfig(cfg);
                      addLog('Update Skema Kredit', 'katalog', 'Memperbarui suku bunga & biaya simulasi kredit.');
                    }}
                    onToast={pushToast}
                  />
                )}
                {activeMenu === 'pesanan' && (
                  <BookingsView
                    bookings={bookings}
                    vehicles={vehicles}
                    onAddBooking={(item) => {
                      setBookings((prev) => [item, ...prev]);
                      addLog('Tambah Jadwal Cek', 'operasional', `Menambahkan jadwal cek unit untuk ${item.customerName}.`);
                      pushToast('success', `Jadwal cek untuk ${item.customerName} ditambahkan.`);
                    }}
                    onUpdateBooking={(id, patch) => {
                      const target = bookings.find((b) => b.id === id);
                      setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));
                      addLog('Update Pesanan', 'operasional', `Memperbarui jadwal ${target?.customerName || 'pembeli'}.`);
                      pushToast('info', 'Status jadwal diperbarui.');
                    }}
                    onToast={pushToast}
                  />
                )}
                {activeMenu === 'pengantaran' && <DeliveryRouteMonitor />}
                {activeMenu === 'jual' && (
                  <SellRequestsView
                    sellRequests={sellRequests}
                    onAddSellRequest={(item) => {
                      setSellRequests((prev) => [item, ...prev]);
                      addLog('Catat Penawaran', 'operasional', `Mencatat penawaran ${item.brandModel} dari ${item.ownerName}.`);
                      pushToast('success', `Penawaran ${item.brandModel} berhasil dicatat.`);
                    }}
                    onUpdateSellRequest={(id, patch) => {
                      const target = sellRequests.find((r) => r.id === id);
                      setSellRequests((prev) =>
                        prev.map((r) => (r.id === id ? { ...r, ...patch } : r)),
                      );
                      addLog('Update Penawaran', 'operasional', `Memperbarui status penawaran ${target?.brandModel || 'unit'}.`);
                      pushToast('info', 'Status penawaran diperbarui.');
                    }}
                    onToast={pushToast}
                  />
                )}
                {activeMenu === 'kontak' && (
                  <MessagesInboxView
                    messages={messages}
                    onUpdateStatus={(id: string, status: DashMessageStatus) =>
                      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)))
                    }
                    onMarkAllRead={() => {
                      setMessages((prev) =>
                        prev.map((m) => (m.status === 'baru' ? { ...m, status: 'dibaca' } : m)),
                      );
                      pushToast('info', 'Semua pesan ditandai sudah dibaca.');
                    }}
                    onDeleteMessage={(id) => {
                      setMessages((prev) => prev.filter((m) => m.id !== id));
                      pushToast('info', 'Pesan dihapus dari kotak masuk.');
                    }}
                    onToast={pushToast}
                  />
                )}
                {activeMenu === 'notifikasi' && (
                  <NotificationsCenterView
                    notifications={notifications}
                    onToggleRead={(id) =>
                      setNotifications((prev) =>
                        prev.map((n) => (n.id === id ? { ...n, isRead: !n.isRead } : n)),
                      )
                    }
                    onMarkAllRead={() => {
                      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
                      pushToast('info', 'Semua notifikasi ditandai sudah dibaca.');
                    }}
                    onDelete={(id) => setNotifications((prev) => prev.filter((n) => n.id !== id))}
                    onTriggerSample={handleTriggerSampleNotif}
                    onJump={handleJumpNotification}
                  />
                )}
                {activeMenu === 'tentang' && (
                  <AboutTestimonialsView
                    aboutStats={aboutStats}
                    testimonials={testimonials}
                    onSaveAbout={(next) => {
                      setAboutStats(next);
                      addLog('Update Halaman Tentang', 'konten', 'Memperbarui statistik showroom.');
                    }}
                    onAddTestimonial={(item) => {
                      setTestimonials((prev) => [item, ...prev]);
                      addLog('Tambah Testimoni', 'konten', `Menambahkan testimoni dari ${item.authorName}.`);
                      pushToast('success', `Testimoni dari ${item.authorName} ditambahkan.`);
                    }}
                    onToggleTestimonialPublic={(id) =>
                      setTestimonials((prev) =>
                        prev.map((t) => (t.id === id ? { ...t, isPublic: !t.isPublic } : t)),
                      )
                    }
                    onDeleteTestimonial={(id) => {
                      setTestimonials((prev) => prev.filter((t) => t.id !== id));
                      pushToast('info', 'Testimoni dihapus.');
                    }}
                    onToast={pushToast}
                  />
                )}
                {activeMenu === 'lokasi' && (
                  <LocationShowroomView
                    locationConfig={locationConfig}
                    onSaveLocation={(next) => {
                      setLocationConfig(next);
                      addLog('Update Lokasi', 'konten', 'Memperbarui alamat dan jadwal showroom.');
                    }}
                    onToast={pushToast}
                  />
                )}
                {activeMenu === 'pengguna' && (
                  <UsersDirectoryView
                    users={users}
                    canManage={isSuperAdmin}
                    onAddUser={(u) => {
                      onUsersChange((prev) => [u, ...prev]);
                      addLog('Tambah Pengguna', 'akses', `Menambahkan akun ${u.name} (@${u.username}) sebagai ${u.role}.`);
                      pushToast('success', `Pengguna ${u.name} ditambahkan.`);
                    }}
                    onChangeUserRole={(id, newRole) => {
                      const target = users.find((u) => u.id === id);
                      onUsersChange((prev) =>
                        prev.map((u) => (u.id === id ? { ...u, role: newRole } : u)),
                      );
                      addLog('Ubah Role', 'akses', `Mengubah role ${target?.name || 'pengguna'} menjadi ${newRole}.`);
                      pushToast('info', `Role ${target?.name || 'pengguna'} diubah menjadi ${newRole}.`);
                    }}
                    onToggleUserStatus={(id) => {
                      const target = users.find((u) => u.id === id);
                      onUsersChange((prev) =>
                        prev.map((u) =>
                          u.id === id
                            ? { ...u, status: u.status === 'aktif' ? 'nonaktif' : 'aktif' }
                            : u,
                        ),
                      );
                      addLog(
                        'Ubah Status Akun',
                        'akses',
                        `${target?.status === 'aktif' ? 'Menonaktifkan' : 'Mengaktifkan'} akun ${target?.name || 'pengguna'}.`,
                      );
                    }}
                  />
                )}
                {activeMenu === 'role_akses' && (
                  <RolePermissionsView
                    currentUserRole={currentRoleKey}
                    permissions={rolePermissions}
                    onTogglePermission={handleTogglePermission}
                    onResetPermissions={() => {
                      setRolePermissions(INITIAL_ROLE_PERMISSIONS);
                      addLog('Reset Hak Akses', 'akses', 'Mengembalikan matriks hak akses ke pengaturan default.');
                    }}
                    onToast={pushToast}
                  />
                )}
                {activeMenu === 'log_aktivitas' && (
                  <ActivityLogView
                    logs={activityLogs}
                    canClear={isSuperAdmin}
                    onClearLogs={() => {
                      setActivityLogs([]);
                      pushToast('info', 'Log aktivitas dibersihkan.');
                    }}
                  />
                )}
                {activeMenu === 'akun_password' && (
                  <AccountPasswordView
                    currentUser={currentUser}
                    onUpdateProfile={(patch) => {
                      const updated = { ...currentUser, ...patch };
                      onCurrentUserChange(updated);
                      onUsersChange((prev) =>
                        prev.map((u) => (u.id === currentUser.id ? updated : u)),
                      );
                      addLog(
                        patch.password ? 'Ganti Password' : 'Update Profil',
                        'akun',
                        patch.password
                          ? 'Memperbarui password akun sendiri.'
                          : `Memperbarui profil akun @${updated.username}.`,
                      );
                    }}
                    onToast={pushToast}
                  />
                )}
                {activeMenu === 'pengaturan' && (
                  <SettingsBrandView
                    settings={siteSettings}
                    darkMode={darkMode}
                    lang={lang}
                    onToggleDark={onToggleDark}
                    onToggleLang={onToggleLang}
                    onSaveSettings={(next) => {
                      setSiteSettings(next);
                      addLog('Update Pengaturan', 'konten', 'Memperbarui pengaturan sistem & identitas merek.');
                    }}
                    onToast={pushToast}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>

        {/* Command Palette (⌘K) */}
        <AnimatePresence>
          {paletteOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-start justify-center pt-[12vh] p-4"
              onClick={() => setPaletteOpen(false)}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: -10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: -10 }}
                transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#0B2A33] border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden"
              >
                <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-100 dark:border-slate-800">
                  <Search className="w-4 h-4 text-slate-400 shrink-0" />
                  <input
                    autoFocus
                    type="text"
                    value={paletteQuery}
                    onChange={(e) => setPaletteQuery(e.target.value)}
                    placeholder="Lompat ke menu atau cari mobil & motor..."
                    className="w-full bg-transparent text-[14px] text-[#0A242B] dark:text-white placeholder:text-slate-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setPaletteOpen(false)}
                    className="text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="max-h-80 overflow-y-auto p-2 space-y-2">
                  <div>
                    <p className="px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                      Menu Dashboard
                    </p>
                    {paletteMatches.menus.map((m) => {
                      const Icon = m.icon;
                      return (
                        <button
                          key={m.key}
                          type="button"
                          onClick={() => navigateMenu(m.key)}
                          className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/70 text-[13px] font-medium text-[#0A242B] dark:text-slate-100 transition-colors cursor-pointer"
                        >
                          <span className="flex items-center gap-2.5">
                            <Icon className="w-4 h-4 text-[#0D5466]" />
                            {m.label}
                          </span>
                          <span className="text-[11px] text-slate-400">{m.group}</span>
                        </button>
                      );
                    })}
                  </div>

                  {paletteMatches.matchedVehicles.length > 0 && (
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                      <p className="px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                        Unit Kendaraan
                      </p>
                      {paletteMatches.matchedVehicles.map((v) => (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => navigateMenu(v.category === 'car' ? 'mobil' : 'motor')}
                          className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/70 text-[13px] text-[#0A242B] dark:text-slate-100 cursor-pointer"
                        >
                          <span className="truncate font-medium">{v.name}</span>
                          <span className="font-mono-num text-[12px] text-[#0D5466] shrink-0 ml-2">
                            {formatCompactIDR(v.price)}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 px-1 pb-1">
                    <button
                      type="button"
                      onClick={() => {
                        onToggleDark();
                        setPaletteOpen(false);
                      }}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-[12px] font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                      <span>Mode {darkMode ? 'Terang' : 'Gelap'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPaletteOpen(false);
                        onBackToSite();
                      }}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-[#0D5466] text-white text-[12px] font-semibold cursor-pointer"
                    >
                      <Globe className="w-3.5 h-3.5" />
                      <span>Lihat Website</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating Toast Stack */}
        <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none">
          <AnimatePresence>
            {toasts.map((t) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 16, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.95 }}
                transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
                className="pointer-events-auto flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-[#0D5466] dark:bg-[#093E4B] border border-white/10 text-white text-[13px] font-medium shadow-xl"
              >
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                    t.kind === 'success' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-[#0D5466]/30 text-[#BC832A]'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                </span>
                <span>{t.text}</span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}
