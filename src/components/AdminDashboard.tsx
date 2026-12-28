import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  BarChart3,
  CarFront,
  CalendarCheck,
  Tag,
  MessageSquare,
  Bell,
  Settings,
  ArrowLeft,
  RefreshCw,
  Plus,
  Pencil,
  Trash2,
  Check,
  CheckCheck,
  Eye,
  EyeOff,
  Star,
  Search,
  Loader2,
  X,
  Database,
  Send,
  AlertCircle,
  CheckCircle2,
  Menu,
  Megaphone,
  Sun,
  Moon,
} from 'lucide-react';
import {
  VEHICLE_UNITS,
  VehicleAvailability,
  VehicleCategory,
  formatIDR,
  formatNumber,
} from '../data/vehicles';
import {
  AdminNotificationRecord,
  BookingStatus,
  ContactMessageRecord,
  ContactMessageStatus,
  DEFAULT_SITE_CONFIG,
  SaveVehicleInput,
  SellRequestRecord,
  SellRequestStatus,
  SiteConfigRecord,
  TestimonialRecord,
  VehicleBookingRecord,
  VehicleListingRecord,
  createAdminNotification,
  createTestimonial,
  deleteBookingAdmin,
  deleteContactMessageAdmin,
  deleteMyTestimonial,
  deleteNotificationAdmin,
  deleteSellRequestAdmin,
  deleteVehicleAdmin,
  fetchAllBookingsAdmin,
  fetchAllContactMessagesAdmin,
  fetchAllSellRequestsAdmin,
  fetchAllTestimonialsAdmin,
  fetchAllVehiclesAdmin,
  markAllNotificationsReadAdmin,
  markNotificationReadAdmin,
  saveSiteConfigAdmin,
  saveVehicleAdmin,
  seedDefaultVehiclesAdmin,
  toggleTestimonialVisibilityAdmin,
  updateBookingAdmin,
  updateContactMessageStatusAdmin,
  updateSellRequestStatusAdmin,
} from '../firebase';
import { AdminAnalyticsView } from './AdminAnalyticsView';
import { GarasiKuMark, WhatsAppIcon } from './Icons';

export type AdminTabKey =
  | 'overview'
  | 'vehicles'
  | 'bookings'
  | 'sellRequests'
  | 'messages'
  | 'notifications'
  | 'settings';

interface AdminDashboardProps {
  user: User;
  darkMode: boolean;
  initialTab?: AdminTabKey;
  siteConfig: SiteConfigRecord;
  notifications: AdminNotificationRecord[];
  onToggleDark: () => void;
  onBackToSite: () => void;
  onSiteConfigUpdated: (config: SiteConfigRecord) => void;
  onVehiclesUpdated: (vehicles: VehicleListingRecord[]) => void;
  onTestimonialsUpdated: (publicTestimonials: TestimonialRecord[]) => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

const PRESET_GALLERY_IMAGES = VEHICLE_UNITS.map((u) => ({
  label: u.name,
  src: u.image,
}));

function formatRelativeTime(ms: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diffSec < 60) return 'Baru saja';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} mnt lalu`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} jam lalu`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay} hari lalu`;
  return new Date(ms).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function buildWhatsAppHref(phone: string, text: string): string {
  const digits = phone.replace(/\D/g, '');
  const normalized = digits.startsWith('0')
    ? `62${digits.slice(1)}`
    : digits.startsWith('62')
    ? digits
    : `62${digits}`;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}

const EMPTY_VEHICLE_FORM: SaveVehicleInput = {
  name: '',
  brand: 'Honda',
  year: 2021,
  category: 'car',
  bodyType: 'MPV 7-Seater',
  price: 115000000,
  mileageKm: 45000,
  transmission: 'Manual 5-Speed',
  fuel: 'Bensin',
  location: 'Rawajarit, Menganti',
  plateCode: 'R Cilacap',
  taxValidUntil: 'Des 2027',
  highlightId: 'Unit second terawat, surat lengkap pajak hidup, mesin kering siap pakai',
  highlightEn: 'Well-maintained used unit, complete legal documents, ready to drive',
  captionId: 'Unit Pilihan Gusmun Cilacap – Siap Pakai',
  captionEn: 'Featured Gusmun Cilacap Unit – Ready to Drive',
  image: PRESET_GALLERY_IMAGES[0]?.src || '',
  featuredInHero: true,
  isPublished: true,
  availability: 'tersedia',
  exteriorNote: 'Bodi mulus rapi, cat terawat, bebas bekas tabrak',
  engineNote: 'Mesin kering halus, servis rutin, siap perjalanan jauh',
  chassisNote: 'Kaki-kaki empuk senyap, ban masih tebal',
  documentsNote: 'BPKB, STNK & faktur lengkap asli, pajak aktif',
};

export function AdminDashboard({
  user,
  darkMode,
  initialTab = 'overview',
  siteConfig,
  notifications,
  onToggleDark,
  onBackToSite,
  onSiteConfigUpdated,
  onVehiclesUpdated,
  onTestimonialsUpdated,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTabKey>(initialTab);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Core datasets
  const [vehicles, setVehicles] = useState<VehicleListingRecord[]>([]);
  const [bookings, setBookings] = useState<VehicleBookingRecord[]>([]);
  const [sellRequests, setSellRequests] = useState<SellRequestRecord[]>([]);
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialRecord[]>([]);
  const [loadingData, setLoadingData] = useState<boolean>(true);
  const [toast, setToast] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  // Vehicle management state
  const [vehicleSearch, setVehicleSearch] = useState('');
  const [vehicleCatFilter, setVehicleCatFilter] = useState<'all' | VehicleCategory>('all');
  const [vehicleModalOpen, setVehicleModalOpen] = useState(false);
  const [editingVehicleId, setEditingVehicleId] = useState<string | null>(null);
  const [vehicleForm, setVehicleForm] = useState<SaveVehicleInput>(EMPTY_VEHICLE_FORM);
  const [savingVehicle, setSavingVehicle] = useState(false);
  const [seedingDefaults, setSeedingDefaults] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Bookings state
  const [bookingFilter, setBookingFilter] = useState<'all' | BookingStatus>('all');
  const [bookingNotesDraft, setBookingNotesDraft] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  // Messages & Testimonials state
  const [inboxSubTab, setInboxSubTab] = useState<'contact' | 'testimonials'>('contact');
  const [adminTestiAuthor, setAdminTestiAuthor] = useState('');
  const [adminTestiArea, setAdminTestiArea] = useState('Kesugihan, Cilacap');
  const [adminTestiVehicle, setAdminTestiVehicle] = useState(VEHICLE_UNITS[0].name);
  const [adminTestiRating, setAdminTestiRating] = useState(5);
  const [adminTestiQuote, setAdminTestiQuote] = useState('');
  const [savingTesti, setSavingTesti] = useState(false);

  // Notifications state
  const [notifFilter, setNotifFilter] = useState<'all' | 'unread'>('all');
  const [sendingTestNotif, setSendingTestNotif] = useState(false);

  // Site Settings state
  const [settingsForm, setSettingsForm] = useState<SiteConfigRecord>({
    ...DEFAULT_SITE_CONFIG,
    ...siteConfig,
  });
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    setSettingsForm({ ...DEFAULT_SITE_CONFIG, ...siteConfig });
  }, [siteConfig]);

  const showToast = useCallback((kind: 'success' | 'error', text: string) => {
    setToast({ kind, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3600);
  }, []);

  const loadAllAdminData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [vehRows, bkRows, sellRows, msgRows, testiRows] = await Promise.all([
        fetchAllVehiclesAdmin(),
        fetchAllBookingsAdmin(),
        fetchAllSellRequestsAdmin(),
        fetchAllContactMessagesAdmin(),
        fetchAllTestimonialsAdmin(),
      ]);
      setVehicles(vehRows);
      setBookings(bkRows);
      setSellRequests(sellRows);
      setMessages(msgRows);
      setTestimonials(testiRows);
      onVehiclesUpdated(vehRows);
      onTestimonialsUpdated(testiRows.filter((t) => t.isPublic));
    } catch (err) {
      console.error('Failed loading admin datasets:', err);
      showToast('error', 'Sebagian data gagal dimuat. Coba klik Segarkan.');
    } finally {
      setLoadingData(false);
    }
  }, [onTestimonialsUpdated, onVehiclesUpdated, showToast]);

  useEffect(() => {
    void loadAllAdminData();
  }, [loadAllAdminData]);

  const unreadNotifCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications],
  );
  const pendingBookingsCount = useMemo(
    () => bookings.filter((b) => b.status === 'menunggu').length,
    [bookings],
  );
  const newSellRequestsCount = useMemo(
    () => sellRequests.filter((s) => s.status === 'baru').length,
    [sellRequests],
  );
  const newMessagesCount = useMemo(
    () => messages.filter((m) => m.status === 'baru').length,
    [messages],
  );

  // ==================== Vehicle Actions ====================
  const openCreateVehicle = () => {
    setEditingVehicleId(null);
    setVehicleForm(EMPTY_VEHICLE_FORM);
    setVehicleModalOpen(true);
  };

  const openEditVehicle = (item: VehicleListingRecord) => {
    setEditingVehicleId(item.id);
    setVehicleForm({
      name: item.name,
      brand: item.brand,
      year: item.year,
      category: item.category,
      bodyType: item.bodyType,
      price: item.price,
      mileageKm: item.mileageKm,
      transmission: item.transmission,
      fuel: item.fuel,
      location: item.location,
      plateCode: item.plateCode,
      taxValidUntil: item.taxValidUntil,
      highlightId: item.highlightId,
      highlightEn: item.highlightEn,
      captionId: item.captionId,
      captionEn: item.captionEn,
      image: item.image,
      featuredInHero: item.featuredInHero,
      isPublished: item.isPublished,
      availability: item.availability,
      exteriorNote: item.exteriorNote,
      engineNote: item.engineNote,
      chassisNote: item.chassisNote,
      documentsNote: item.documentsNote,
    });
    setVehicleModalOpen(true);
  };

  const handleSaveVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (vehicleForm.name.trim().length < 2 || vehicleForm.brand.trim().length < 2) {
      showToast('error', 'Nama unit dan merek wajib diisi minimal 2 karakter.');
      return;
    }
    if (vehicleForm.image.trim().length < 4) {
      showToast('error', 'Pilih foto galeri atau masukkan URL gambar unit.');
      return;
    }
    if (vehicleForm.highlightId.trim().length < 5) {
      showToast('error', 'Deskripsi singkat unit minimal 5 karakter.');
      return;
    }

    setSavingVehicle(true);
    try {
      const saved = await saveVehicleAdmin(vehicleForm, editingVehicleId || undefined);
      setVehicles((prev) => {
        const next = editingVehicleId
          ? prev.map((v) => (v.id === saved.id ? saved : v))
          : [saved, ...prev];
        onVehiclesUpdated(next);
        return next;
      });
      setVehicleModalOpen(false);
      showToast(
        'success',
        editingVehicleId
          ? 'Perubahan unit berhasil disimpan.'
          : 'Unit baru berhasil ditambahkan ke katalog.',
      );
    } catch (err) {
      console.error(err);
      showToast('error', 'Gagal menyimpan unit. Periksa isian angka/teks lalu coba lagi.');
    } finally {
      setSavingVehicle(false);
    }
  };

  const handleQuickVehiclePatch = async (
    item: VehicleListingRecord,
    patch: Partial<SaveVehicleInput>,
  ) => {
    setBusyId(item.id);
    try {
      const merged: SaveVehicleInput = {
        name: item.name,
        brand: item.brand,
        year: item.year,
        category: item.category,
        bodyType: item.bodyType,
        price: item.price,
        mileageKm: item.mileageKm,
        transmission: item.transmission,
        fuel: item.fuel,
        location: item.location,
        plateCode: item.plateCode,
        taxValidUntil: item.taxValidUntil,
        highlightId: item.highlightId,
        highlightEn: item.highlightEn,
        captionId: item.captionId,
        captionEn: item.captionEn,
        image: item.image,
        featuredInHero: item.featuredInHero,
        isPublished: item.isPublished,
        availability: item.availability,
        exteriorNote: item.exteriorNote,
        engineNote: item.engineNote,
        chassisNote: item.chassisNote,
        documentsNote: item.documentsNote,
        ...patch,
      };
      const updated = await saveVehicleAdmin(merged, item.id);
      setVehicles((prev) => {
        const next = prev.map((v) => (v.id === item.id ? updated : v));
        onVehiclesUpdated(next);
        return next;
      });
      showToast('success', `Status ${item.name} diperbarui.`);
    } catch (err) {
      console.error(err);
      showToast('error', 'Gagal memperbarui status unit.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteVehicle = async (id: string) => {
    setBusyId(id);
    try {
      await deleteVehicleAdmin(id);
      setVehicles((prev) => {
        const next = prev.filter((v) => v.id !== id);
        onVehiclesUpdated(next);
        return next;
      });
      setConfirmDeleteId(null);
      showToast('success', 'Unit berhasil dihapus dari database.');
    } catch (err) {
      console.error(err);
      showToast('error', 'Gagal menghapus unit.');
    } finally {
      setBusyId(null);
    }
  };

  const handleSeedDefaultVehicles = async () => {
    setSeedingDefaults(true);
    try {
      const seeded = await seedDefaultVehiclesAdmin(VEHICLE_UNITS);
      setVehicles(seeded);
      onVehiclesUpdated(seeded);
      showToast('success', `${seeded.length} unit bawaan berhasil disinkronkan ke database.`);
    } catch (err) {
      console.error(err);
      showToast('error', 'Gagal menyinkronkan unit bawaan.');
    } finally {
      setSeedingDefaults(false);
    }
  };

  // ==================== Bookings Actions ====================
  const handleBookingUpdate = async (
    bk: VehicleBookingRecord,
    newStatus: BookingStatus,
    noteOverride?: string,
  ) => {
    setBusyId(bk.id);
    try {
      const finalNote = noteOverride !== undefined ? noteOverride : bookingNotesDraft[bk.id];
      await updateBookingAdmin(bk.id, newStatus, finalNote);
      setBookings((prev) =>
        prev.map((item) =>
          item.id === bk.id
            ? {
                ...item,
                status: newStatus,
                adminNote: finalNote !== undefined ? finalNote : item.adminNote,
              }
            : item,
        ),
      );
      showToast('success', `Pesanan ${bk.customerName} diperbarui ke "${newStatus}".`);
    } catch (err) {
      console.error(err);
      showToast('error', 'Gagal memperbarui status pesanan.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteBooking = async (id: string) => {
    setBusyId(id);
    try {
      await deleteBookingAdmin(id);
      setBookings((prev) => prev.filter((b) => b.id !== id));
      setConfirmDeleteId(null);
      showToast('success', 'Pesanan berhasil dihapus.');
    } catch (err) {
      console.error(err);
      showToast('error', 'Gagal menghapus pesanan.');
    } finally {
      setBusyId(null);
    }
  };

  // ==================== Sell Requests Actions ====================
  const handleSellStatus = async (req: SellRequestRecord, status: SellRequestStatus) => {
    setBusyId(req.id);
    try {
      await updateSellRequestStatusAdmin(req.id, status);
      setSellRequests((prev) =>
        prev.map((item) => (item.id === req.id ? { ...item, status } : item)),
      );
      showToast('success', `Penawaran ${req.brandModel} ditandai "${status}".`);
    } catch (err) {
      console.error(err);
      showToast('error', 'Gagal memperbarui status penawaran.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteSellRequest = async (id: string) => {
    setBusyId(id);
    try {
      await deleteSellRequestAdmin(id);
      setSellRequests((prev) => prev.filter((s) => s.id !== id));
      setConfirmDeleteId(null);
      showToast('success', 'Penawaran jual berhasil dihapus.');
    } catch (err) {
      console.error(err);
      showToast('error', 'Gagal menghapus penawaran.');
    } finally {
      setBusyId(null);
    }
  };

  // ==================== Messages & Testimonials Actions ====================
  const handleMessageStatus = async (msg: ContactMessageRecord, status: ContactMessageStatus) => {
    setBusyId(msg.id);
    try {
      await updateContactMessageStatusAdmin(msg.id, status);
      setMessages((prev) =>
        prev.map((item) => (item.id === msg.id ? { ...item, status } : item)),
      );
      showToast('success', `Pesan dari ${msg.senderName} ditandai "${status}".`);
    } catch (err) {
      console.error(err);
      showToast('error', 'Gagal memperbarui status pesan.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteMessage = async (id: string) => {
    setBusyId(id);
    try {
      await deleteContactMessageAdmin(id);
      setMessages((prev) => prev.filter((m) => m.id !== id));
      setConfirmDeleteId(null);
      showToast('success', 'Pesan berhasil dihapus.');
    } catch (err) {
      console.error(err);
      showToast('error', 'Gagal menghapus pesan.');
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleTestimonial = async (item: TestimonialRecord) => {
    setBusyId(item.id);
    try {
      const nextPub = !item.isPublic;
      await toggleTestimonialVisibilityAdmin(item.id, nextPub);
      setTestimonials((prev) => {
        const next = prev.map((t) => (t.id === item.id ? { ...t, isPublic: nextPub } : t));
        onTestimonialsUpdated(next.filter((t) => t.isPublic));
        return next;
      });
      showToast(
        'success',
        nextPub ? 'Testimoni ditampilkan di halaman utama.' : 'Testimoni disembunyikan.',
      );
    } catch (err) {
      console.error(err);
      showToast('error', 'Gagal mengubah visibilitas testimoni.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteTestimonial = async (id: string) => {
    setBusyId(id);
    try {
      await deleteMyTestimonial(id);
      setTestimonials((prev) => {
        const next = prev.filter((t) => t.id !== id);
        onTestimonialsUpdated(next.filter((t) => t.isPublic));
        return next;
      });
      setConfirmDeleteId(null);
      showToast('success', 'Testimoni berhasil dihapus.');
    } catch (err) {
      console.error(err);
      showToast('error', 'Gagal menghapus testimoni.');
    } finally {
      setBusyId(null);
    }
  };

  const handleCreateAdminTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (adminTestiAuthor.trim().length < 2 || adminTestiQuote.trim().length < 10) {
      showToast('error', 'Isi nama pembeli (min. 2 huruf) dan ulasan (min. 10 huruf).');
      return;
    }
    setSavingTesti(true);
    try {
      const created = await createTestimonial(user, {
        authorName: adminTestiAuthor,
        area: adminTestiArea || 'Cilacap',
        vehicleBought: adminTestiVehicle,
        rating: adminTestiRating,
        quote: adminTestiQuote,
      });
      setTestimonials((prev) => {
        const next = [created, ...prev];
        onTestimonialsUpdated(next.filter((t) => t.isPublic));
        return next;
      });
      setAdminTestiAuthor('');
      setAdminTestiQuote('');
      showToast('success', 'Testimoni baru berhasil dipublikasikan.');
    } catch (err) {
      console.error(err);
      showToast('error', 'Gagal menambahkan testimoni.');
    } finally {
      setSavingTesti(false);
    }
  };

  // ==================== Notifications Actions ====================
  const handleJumpFromNotification = (notif: AdminNotificationRecord) => {
    if (!notif.isRead) {
      void markNotificationReadAdmin(notif.id, true);
    }
    if (notif.type === 'booking') setActiveTab('bookings');
    else if (notif.type === 'sell_request') setActiveTab('sellRequests');
    else if (notif.type === 'contact') {
      setInboxSubTab('contact');
      setActiveTab('messages');
    } else if (notif.type === 'testimonial') {
      setInboxSubTab('testimonials');
      setActiveTab('messages');
    }
  };

  const handleSendTestNotification = async () => {
    setSendingTestNotif(true);
    try {
      await createAdminNotification(user, {
        type: 'system',
        title: 'Pengingat Sistem Showroom Gusmun',
        body: 'Notifikasi real-time aktif. Setiap pesanan, penawaran jual, pesan kontak, dan testimoni baru tercatat langsung di sini.',
      });
      showToast('success', 'Notifikasi uji terkirim secara real-time.');
    } catch {
      showToast('error', 'Gagal mengirim notifikasi uji.');
    } finally {
      setSendingTestNotif(false);
    }
  };

  // ==================== Settings Actions ====================
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      settingsForm.heroTitleMain.trim().length < 4 ||
      settingsForm.whatsappNumber.replace(/\D/g, '').length < 8
    ) {
      showToast('error', 'Judul utama dan nomor WhatsApp wajib diisi dengan valid.');
      return;
    }
    setSavingSettings(true);
    try {
      const saved = await saveSiteConfigAdmin(settingsForm);
      onSiteConfigUpdated(saved);
      showToast('success', 'Pengaturan website disimpan dan langsung aktif.');
    } catch (err) {
      console.error(err);
      showToast('error', 'Gagal menyimpan pengaturan website.');
    } finally {
      setSavingSettings(false);
    }
  };

  // Filtered datasets
  const filteredVehicles = useMemo(() => {
    const q = vehicleSearch.trim().toLowerCase();
    return vehicles.filter((v) => {
      const matchCat = vehicleCatFilter === 'all' || v.category === vehicleCatFilter;
      const matchQ =
        !q ||
        v.name.toLowerCase().includes(q) ||
        v.brand.toLowerCase().includes(q) ||
        v.plateCode.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [vehicles, vehicleCatFilter, vehicleSearch]);

  const filteredBookings = useMemo(
    () =>
      bookingFilter === 'all'
        ? bookings
        : bookings.filter((b) => b.status === bookingFilter),
    [bookings, bookingFilter],
  );

  const filteredNotifications = useMemo(
    () =>
      notifFilter === 'unread'
        ? notifications.filter((n) => !n.isRead)
        : notifications,
    [notifications, notifFilter],
  );

  const navItems: {
    key: AdminTabKey;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
    highlightCount?: boolean;
  }[] = [
    { key: 'overview', label: 'Analitik & Ringkasan', icon: BarChart3 },
    { key: 'vehicles', label: 'Kelola Unit', icon: CarFront, count: vehicles.length || undefined },
    {
      key: 'bookings',
      label: 'Pesanan Unit',
      icon: CalendarCheck,
      count: pendingBookingsCount || undefined,
      highlightCount: true,
    },
    {
      key: 'sellRequests',
      label: 'Penawaran Jual',
      icon: Tag,
      count: newSellRequestsCount || undefined,
    },
    {
      key: 'messages',
      label: 'Pesan & Testimoni',
      icon: MessageSquare,
      count: newMessagesCount || undefined,
    },
    {
      key: 'notifications',
      label: 'Notifikasi',
      icon: Bell,
      count: unreadNotifCount || undefined,
      highlightCount: true,
    },
    { key: 'settings', label: 'Pengaturan Web', icon: Settings },
  ];

  const statusTextClass = (status: string) => {
    if (
      status === 'dikonfirmasi' ||
      status === 'selesai' ||
      status === 'dibalas' ||
      status === 'tersedia'
    ) {
      return 'text-emerald-600 dark:text-emerald-400';
    }
    if (status === 'menunggu' || status === 'baru' || status === 'ditinjau' || status === 'dipesan') {
      return 'text-amber-600 dark:text-amber-400';
    }
    if (status === 'dibaca') {
      return 'text-[#0B4FFF] dark:text-[#6091FF]';
    }
    return 'text-slate-500 dark:text-slate-400';
  };

  const currentTabLabel = navItems.find((i) => i.key === activeTab)?.label || 'Ringkasan';

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#F7F8FA] dark:bg-[#090E1A] text-[#1A2B4C] dark:text-slate-100 flex transition-colors">
        {/* Mobile Sidebar Backdrop */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 z-40 bg-slate-950/55 lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
          )}
        </AnimatePresence>

        {/* Left Executive Sidebar */}
        <aside
          className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 shrink-0 bg-[#101C33] dark:bg-[#0B1222] text-white flex flex-col border-r border-white/10 transition-transform duration-200 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          {/* Sidebar Brand Lockup */}
          <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
            <div className="flex items-center gap-2.5 min-w-0">
              <GarasiKuMark className="w-9 h-7.5 shrink-0" inverted />
              <span className="text-[16px] font-extrabold tracking-tight text-white truncate">
                Gusmun Admin
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Tutup menu"
              className="lg:hidden p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Animated Sliding Navigation List */}
          <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.key);
                    setSidebarOpen(false);
                  }}
                  className={`relative w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg text-[13px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    active ? 'text-white font-semibold' : 'text-white/65 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="admin-sidebar-active"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-lg bg-white/12 border border-white/10"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-3 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        active ? 'text-[#60A5FA]' : 'text-white/55'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.count !== undefined && item.count > 0 && (
                    <span
                      className={`relative z-10 font-mono-num text-[11.5px] font-bold ${
                        item.highlightCount ? 'text-[#FF8C52]' : 'text-white/60'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Account & Return Footer */}
          <div className="p-4 border-t border-white/10 space-y-3">
            <div className="flex items-center gap-2.5 px-1">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'Admin'}
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 rounded-full object-cover shrink-0"
                />
              ) : (
                <span className="w-8 h-8 rounded-full bg-[#0B4FFF] text-white text-xs font-bold flex items-center justify-center shrink-0">
                  A
                </span>
              )}
              <div className="min-w-0">
                <p className="text-[12.5px] font-semibold text-white truncate">
                  {user.displayName || 'Admin Gusmun'}
                </p>
                <p className="text-[11px] text-white/55 truncate">{user.email}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={onBackToSite}
              className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg border border-white/15 hover:bg-white/10 text-white text-[12.5px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Website</span>
            </button>
          </div>
        </aside>

        {/* Main Workspace Canvas */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* Clean Top Bar with Contextual Breadcrumb */}
          <header className="sticky top-0 z-30 h-16 bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-md border-b border-slate-200/90 dark:border-slate-800 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Buka sidebar"
                className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-[#1A2B4C] dark:text-white cursor-pointer"
              >
                <Menu className="w-4.5 h-4.5" />
              </button>
              <div className="flex items-center gap-2 text-[13.5px] min-w-0">
                <span className="hidden sm:inline text-[#64748B] dark:text-slate-400 whitespace-nowrap">
                  Gusmun Showroom
                </span>
                <span className="hidden sm:inline text-slate-300 dark:text-slate-700">/</span>
                <h1 className="font-bold text-[#1A2B4C] dark:text-white truncate">
                  {currentTabLabel}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onToggleDark}
                aria-label={darkMode ? 'Mode Terang' : 'Mode Gelap'}
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F36] hover:border-[#0B4FFF] text-[#475569] dark:text-slate-300 transition-colors cursor-pointer"
              >
                {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={() => void loadAllAdminData()}
                disabled={loadingData}
                aria-label="Segarkan data"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F36] hover:border-[#0B4FFF] text-[12.5px] font-semibold text-[#1A2B4C] dark:text-slate-200 transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
                <span className="hidden md:inline">Segarkan</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('notifications')}
                aria-label="Notifikasi"
                className="relative inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131F36] hover:border-[#0B4FFF] text-[#1A2B4C] dark:text-slate-200 transition-colors cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-4.5 h-4.5 px-1 rounded-full bg-[#FF5500] text-white text-[10px] font-bold flex items-center justify-center font-mono-num">
                    {unreadNotifCount}
                  </span>
                )}
              </button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={openCreateVehicle}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0B4FFF] hover:bg-[#083ED4] text-white text-[12.5px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Tambah Unit</span>
              </motion.button>
            </div>
          </header>

          {/* Animated Floating Toast Banner */}
          <AnimatePresence>
            {toast && (
              <motion.div
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
                className="px-4 sm:px-6 lg:px-8 pt-4"
              >
                <div
                  className={`flex items-center justify-between gap-3 px-4 py-3 rounded-lg text-[13px] font-semibold border ${
                    toast.kind === 'success'
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                      : 'bg-red-50 dark:bg-red-950/60 border-red-200 dark:border-red-800 text-red-800 dark:text-red-200'
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    {toast.kind === 'success' ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 shrink-0" />
                    )}
                    <span>{toast.text}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setToast(null)}
                    className="p-0.5 hover:opacity-75 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Smooth Animated Tab Viewport */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                className="space-y-6"
              >
                {/* ==================== TAB 1: ANALYTICS & OVERVIEW ==================== */}
                {activeTab === 'overview' && (
                  <AdminAnalyticsView
                    vehicles={vehicles}
                    bookings={bookings}
                    sellRequests={sellRequests}
                    messages={messages}
                    testimonials={testimonials}
                    notifications={notifications}
                    loadingData={loadingData}
                    seedingDefaults={seedingDefaults}
                    onSeedDefaults={() => void handleSeedDefaultVehicles()}
                    onNavigateTab={(tab) => setActiveTab(tab)}
                    onJumpNotification={handleJumpFromNotification}
                  />
                )}

                {/* ==================== TAB 2: VEHICLES CRUD ==================== */}
                {activeTab === 'vehicles' && (
                  <div className="space-y-5">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2.5 flex-1">
                        <div className="relative flex-1 min-w-[220px] max-w-sm">
                          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            value={vehicleSearch}
                            onChange={(e) => setVehicleSearch(e.target.value)}
                            placeholder="Cari nama unit, merek, plat..."
                            className="w-full pl-10 pr-4 py-2 rounded-lg bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 text-[13px] focus:outline-none focus:border-[#0B4FFF]"
                          />
                        </div>

                        <div className="inline-flex p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800/90">
                          {(
                            [
                              { k: 'all', l: 'Semua' },
                              { k: 'car', l: 'Mobil' },
                              { k: 'motorcycle', l: 'Motor' },
                            ] as const
                          ).map((opt) => {
                            const active = vehicleCatFilter === opt.k;
                            return (
                              <button
                                key={opt.k}
                                type="button"
                                onClick={() => setVehicleCatFilter(opt.k)}
                                className={`relative px-3.5 py-1.5 rounded-md text-[12px] font-semibold cursor-pointer ${
                                  active
                                    ? 'text-[#1A2B4C] dark:text-white'
                                    : 'text-[#64748B] dark:text-slate-400'
                                }`}
                              >
                                {active && (
                                  <motion.span
                                    layoutId="vehicles-cat-pill"
                                    transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                                    className="absolute inset-0 rounded-md bg-white dark:bg-[#131F36] shadow-xs"
                                  />
                                )}
                                <span className="relative z-10">{opt.l}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {vehicles.length === 0 && (
                          <button
                            type="button"
                            disabled={seedingDefaults}
                            onClick={() => void handleSeedDefaultVehicles()}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1A2B4C] hover:bg-[#0B4FFF] text-white text-[12.5px] font-semibold cursor-pointer disabled:opacity-60"
                          >
                            {seedingDefaults ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Database className="w-4 h-4" />
                            )}
                            <span>Sinkronkan 9 Unit Bawaan</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={openCreateVehicle}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B4FFF] hover:bg-[#083ED4] text-white text-[12.5px] font-semibold cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Tambah Unit Baru</span>
                        </button>
                      </div>
                    </div>

                    {filteredVehicles.length === 0 ? (
                      <div className="rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 p-10 text-center space-y-2">
                        <p className="text-[15px] font-bold">
                          {vehicles.length === 0
                            ? 'Database Katalog Masih Kosong'
                            : 'Tidak ada unit yang cocok'}
                        </p>
                        <p className="text-[13px] text-[#64748B] dark:text-slate-400 max-w-md mx-auto">
                          {vehicles.length === 0
                            ? 'Klik "Sinkronkan 9 Unit Bawaan" untuk langsung mengelola stok showroom, atau tambahkan unit baru.'
                            : 'Ubah kata kunci pencarian atau filter kategori.'}
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                        {filteredVehicles.map((item, idx) => (
                          <motion.article
                            key={item.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                              duration: 0.3,
                              delay: Math.min(idx * 0.04, 0.25),
                              ease: EASE_OUT_EXPO,
                            }}
                            className="rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200/90 dark:border-slate-800 overflow-hidden flex flex-col transition-colors hover:border-slate-300 dark:hover:border-slate-700"
                          >
                            <div className="relative aspect-[16/10] bg-slate-900 overflow-hidden">
                              <img
                                src={item.image}
                                alt={item.name}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.03]"
                              />
                            </div>

                            <div className="p-4 flex-1 flex flex-col space-y-3">
                              <div>
                                {/* Clean Unboxed Metadata Line */}
                                <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-[#64748B] dark:text-slate-400">
                                  <span className="font-semibold text-[#0B4FFF] dark:text-[#6091FF]">
                                    {item.brand}
                                  </span>
                                  <span>·</span>
                                  <span>{item.year}</span>
                                  <span>·</span>
                                  <span
                                    className={`font-semibold capitalize ${statusTextClass(
                                      item.availability,
                                    )}`}
                                  >
                                    {item.availability}
                                  </span>
                                  {!item.isPublished && (
                                    <>
                                      <span>·</span>
                                      <span className="text-slate-500">Draft</span>
                                    </>
                                  )}
                                  {item.featuredInHero && (
                                    <>
                                      <span>·</span>
                                      <span className="text-[#FF5500]">Hero</span>
                                    </>
                                  )}
                                </div>

                                <h3 className="text-[15px] font-bold leading-snug mt-1">
                                  {item.name}
                                </h3>
                                <p className="text-[16px] font-extrabold text-[#1A2B4C] dark:text-white font-mono-num mt-1">
                                  {formatIDR(item.price)}
                                </p>
                                <p className="text-[12px] text-[#64748B] dark:text-slate-400 mt-0.5 tabular-nums">
                                  {formatNumber(item.mileageKm)} km · {item.plateCode} · Pajak{' '}
                                  {item.taxValidUntil}
                                </p>
                              </div>

                              {/* Interactive Availability Switcher */}
                              <div className="grid grid-cols-3 gap-1 pt-2 border-t border-slate-100 dark:border-slate-800">
                                {(['tersedia', 'dipesan', 'terjual'] as const).map((avail) => (
                                  <button
                                    key={avail}
                                    type="button"
                                    disabled={busyId === item.id}
                                    onClick={() =>
                                      void handleQuickVehiclePatch(item, { availability: avail })
                                    }
                                    className={`py-1.5 rounded-md text-[11.5px] font-semibold capitalize transition-colors cursor-pointer ${
                                      item.availability === avail
                                        ? 'bg-[#1A2B4C] dark:bg-[#0B4FFF] text-white'
                                        : 'bg-slate-100 dark:bg-slate-800/80 text-[#475569] dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                                    }`}
                                  >
                                    {avail}
                                  </button>
                                ))}
                              </div>

                              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 mt-auto">
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    disabled={busyId === item.id}
                                    onClick={() =>
                                      void handleQuickVehiclePatch(item, {
                                        isPublished: !item.isPublished,
                                      })
                                    }
                                    title={item.isPublished ? 'Sembunyikan' : 'Tayangkan'}
                                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-[#0B4FFF] cursor-pointer"
                                  >
                                    {item.isPublished ? (
                                      <Eye className="w-3.5 h-3.5 text-emerald-600" />
                                    ) : (
                                      <EyeOff className="w-3.5 h-3.5 text-slate-400" />
                                    )}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => openEditVehicle(item)}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-[#0B4FFF] text-[12px] font-semibold cursor-pointer"
                                  >
                                    <Pencil className="w-3.5 h-3.5" />
                                    <span>Edit</span>
                                  </button>
                                </div>

                                {confirmDeleteId === item.id ? (
                                  <div className="flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      disabled={busyId === item.id}
                                      onClick={() => void handleDeleteVehicle(item.id)}
                                      className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-[11.5px] font-bold cursor-pointer"
                                    >
                                      Hapus?
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteId(null)}
                                      className="px-2 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-700 text-[11.5px] font-semibold cursor-pointer"
                                    >
                                      Batal
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(item.id)}
                                    aria-label={`Hapus ${item.name}`}
                                    className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                )}
                              </div>
                            </div>
                          </motion.article>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* ==================== TAB 3: BOOKINGS ==================== */}
                {activeTab === 'bookings' && (
                  <div className="space-y-4">
                    <div className="inline-flex flex-wrap p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800/90 gap-0.5">
                      {(
                        [
                          { k: 'all', l: `Semua (${bookings.length})` },
                          { k: 'menunggu', l: 'Menunggu' },
                          { k: 'dikonfirmasi', l: 'Dikonfirmasi' },
                          { k: 'selesai', l: 'Selesai' },
                          { k: 'dibatalkan', l: 'Dibatalkan' },
                        ] as const
                      ).map((tab) => {
                        const active = bookingFilter === tab.k;
                        return (
                          <button
                            key={tab.k}
                            type="button"
                            onClick={() => setBookingFilter(tab.k)}
                            className={`relative px-3.5 py-1.5 rounded-md text-[12px] font-semibold whitespace-nowrap cursor-pointer ${
                              active
                                ? 'text-[#1A2B4C] dark:text-white'
                                : 'text-[#64748B] dark:text-slate-400'
                            }`}
                          >
                            {active && (
                              <motion.span
                                layoutId="booking-filter-pill"
                                transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                                className="absolute inset-0 rounded-md bg-white dark:bg-[#131F36] shadow-xs"
                              />
                            )}
                            <span className="relative z-10">{tab.l}</span>
                          </button>
                        );
                      })}
                    </div>

                    {filteredBookings.length === 0 ? (
                      <div className="rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 p-10 text-center text-[13.5px] text-[#64748B] dark:text-slate-400">
                        Belum ada pesanan unit pada filter ini.
                      </div>
                    ) : (
                      <div className="rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200/90 dark:border-slate-800 divide-y divide-slate-200/80 dark:divide-slate-800 overflow-hidden">
                        {filteredBookings.map((bk) => {
                          const draftNote =
                            bookingNotesDraft[bk.id] !== undefined
                              ? bookingNotesDraft[bk.id]
                              : bk.adminNote || '';
                          return (
                            <div key={bk.id} className="p-5 space-y-4">
                              <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                  <div className="flex items-center gap-2 text-[12px] text-[#64748B] dark:text-slate-400">
                                    <span
                                      className={`font-bold capitalize ${statusTextClass(
                                        bk.status,
                                      )}`}
                                    >
                                      {bk.status}
                                    </span>
                                    <span>·</span>
                                    <span>
                                      {bk.paymentMethod === 'tukar_tambah'
                                        ? 'Tukar Tambah'
                                        : bk.paymentMethod === 'kredit'
                                        ? 'Kredit'
                                        : 'Cash'}
                                    </span>
                                    <span>·</span>
                                    <span className="font-mono-num">Cek unit {bk.visitDate}</span>
                                  </div>
                                  <h3 className="text-[15.5px] font-bold mt-1">{bk.vehicleName}</h3>
                                  <p className="text-[13.5px] font-bold text-[#0B4FFF] dark:text-[#6091FF] font-mono-num">
                                    {formatIDR(bk.vehiclePrice)}
                                  </p>
                                  <p className="text-[13px] text-[#475569] dark:text-slate-300 mt-1">
                                    Pemesan: <strong>{bk.customerName}</strong> · WA{' '}
                                    <span className="font-mono-num">{bk.customerPhone}</span>
                                  </p>
                                  {bk.notes && (
                                    <p className="mt-1 text-[12.5px] text-[#64748B] dark:text-slate-400 italic">
                                      “{bk.notes}”
                                    </p>
                                  )}
                                </div>
                                <span className="text-[11.5px] font-mono-num text-[#64748B] dark:text-slate-400">
                                  {formatRelativeTime(bk.createdAtMs)}
                                </span>
                              </div>

                              <div className="flex flex-col lg:flex-row gap-3 pt-3 border-t border-slate-100 dark:border-slate-800/80">
                                <div className="flex-1 flex gap-2">
                                  <input
                                    type="text"
                                    value={draftNote}
                                    maxLength={300}
                                    onChange={(e) =>
                                      setBookingNotesDraft((prev) => ({
                                        ...prev,
                                        [bk.id]: e.target.value,
                                      }))
                                    }
                                    placeholder="Catatan internal admin showroom..."
                                    className="flex-1 px-3.5 py-2 rounded-lg bg-[#F7F8FA] dark:bg-[#090E1A] border border-slate-200 dark:border-slate-700 text-[12.5px] focus:outline-none focus:border-[#0B4FFF]"
                                  />
                                  <button
                                    type="button"
                                    disabled={busyId === bk.id}
                                    onClick={() => void handleBookingUpdate(bk, bk.status, draftNote)}
                                    className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-[#0B4FFF] text-[12px] font-semibold whitespace-nowrap cursor-pointer"
                                  >
                                    Simpan Catatan
                                  </button>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                  {bk.status !== 'dikonfirmasi' && (
                                    <button
                                      type="button"
                                      disabled={busyId === bk.id}
                                      onClick={() => void handleBookingUpdate(bk, 'dikonfirmasi')}
                                      className="px-3.5 py-2 rounded-lg bg-[#0B4FFF] hover:bg-[#083ED4] text-white text-[12px] font-semibold cursor-pointer"
                                    >
                                      Konfirmasi
                                    </button>
                                  )}
                                  {bk.status !== 'selesai' && (
                                    <button
                                      type="button"
                                      disabled={busyId === bk.id}
                                      onClick={() => void handleBookingUpdate(bk, 'selesai')}
                                      className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[12px] font-semibold cursor-pointer"
                                    >
                                      Selesai
                                    </button>
                                  )}
                                  {bk.status !== 'dibatalkan' && (
                                    <button
                                      type="button"
                                      disabled={busyId === bk.id}
                                      onClick={() => void handleBookingUpdate(bk, 'dibatalkan')}
                                      className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-[12px] font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                                    >
                                      Batalkan
                                    </button>
                                  )}
                                  <a
                                    href={buildWhatsAppHref(
                                      bk.customerPhone,
                                      `Halo ${bk.customerName}, kami dari Showroom Gusmun Cilacap mengonfirmasi jadwal cek unit ${bk.vehicleName} pada tanggal ${bk.visitDate}.`,
                                    )}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#25D366] hover:bg-[#1FB858] text-white text-[12px] font-semibold"
                                  >
                                    <WhatsAppIcon className="w-3.5 h-3.5" />
                                    <span>WA</span>
                                  </a>

                                  {confirmDeleteId === bk.id ? (
                                    <button
                                      type="button"
                                      disabled={busyId === bk.id}
                                      onClick={() => void handleDeleteBooking(bk.id)}
                                      className="px-3 py-2 rounded-lg bg-red-600 text-white text-[12px] font-bold cursor-pointer"
                                    >
                                      Yakin Hapus?
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteId(bk.id)}
                                      aria-label="Hapus pesanan"
                                      className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* ==================== TAB 4: SELL REQUESTS ==================== */}
                {activeTab === 'sellRequests' && (
                  <div>
                    {sellRequests.length === 0 ? (
                      <div className="rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 p-10 text-center text-[13.5px] text-[#64748B] dark:text-slate-400">
                        Belum ada penawaran jual / tukar tambah kendaraan dari pelanggan.
                      </div>
                    ) : (
                      <div className="rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200/90 dark:border-slate-800 divide-y divide-slate-200/80 dark:divide-slate-800 overflow-hidden">
                        {sellRequests.map((req) => (
                          <div
                            key={req.id}
                            className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 text-[12px] text-[#64748B] dark:text-slate-400">
                                <span className="font-semibold text-[#0B4FFF] dark:text-[#6091FF]">
                                  {req.vehicleType === 'car' ? 'Mobil' : 'Motor'}
                                </span>
                                <span>·</span>
                                <span
                                  className={`font-bold capitalize ${statusTextClass(req.status)}`}
                                >
                                  {req.status}
                                </span>
                                <span>·</span>
                                <span className="font-mono-num">
                                  {formatRelativeTime(req.createdAtMs)}
                                </span>
                              </div>
                              <h3 className="text-[15.5px] font-bold">
                                {req.brandModel} ({req.year})
                              </h3>
                              <p className="text-[13px] text-[#475569] dark:text-slate-300">
                                WA <strong className="font-mono-num">{req.whatsapp}</strong>
                                {req.mileageText ? ` · KM ${req.mileageText}` : ''}
                                {req.city ? ` · ${req.city}` : ''}
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5">
                              {(['baru', 'ditinjau', 'selesai', 'ditolak'] as const).map((st) => (
                                <button
                                  key={st}
                                  type="button"
                                  disabled={busyId === req.id}
                                  onClick={() => void handleSellStatus(req, st)}
                                  className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold capitalize cursor-pointer ${
                                    req.status === st
                                      ? 'bg-[#1A2B4C] dark:bg-[#0B4FFF] text-white'
                                      : 'bg-slate-100 dark:bg-slate-800 text-[#475569] dark:text-slate-300'
                                  }`}
                                >
                                  {st}
                                </button>
                              ))}
                              <a
                                href={buildWhatsAppHref(
                                  req.whatsapp,
                                  `Halo, kami dari Showroom Gusmun Cilacap menindaklanjuti penawaran jual unit ${req.brandModel} tahun ${req.year}.`,
                                )}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#25D366] text-white text-[12px] font-semibold"
                              >
                                <WhatsAppIcon className="w-3.5 h-3.5" />
                                <span>WA</span>
                              </a>
                              {confirmDeleteId === req.id ? (
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteSellRequest(req.id)}
                                  className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-[12px] font-bold cursor-pointer"
                                >
                                  Hapus?
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(req.id)}
                                  className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* ==================== TAB 5: MESSAGES & TESTIMONIALS ==================== */}
                {activeTab === 'messages' && (
                  <div className="space-y-5">
                    <div className="inline-flex p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800/90">
                      {(
                        [
                          { k: 'contact', l: `Pesan Kontak (${messages.length})` },
                          { k: 'testimonials', l: `Moderasi Testimoni (${testimonials.length})` },
                        ] as const
                      ).map((tab) => {
                        const active = inboxSubTab === tab.k;
                        return (
                          <button
                            key={tab.k}
                            type="button"
                            onClick={() => setInboxSubTab(tab.k)}
                            className={`relative px-4 py-1.5 rounded-md text-[12.5px] font-semibold cursor-pointer ${
                              active
                                ? 'text-[#1A2B4C] dark:text-white'
                                : 'text-[#64748B] dark:text-slate-400'
                            }`}
                          >
                            {active && (
                              <motion.span
                                layoutId="inbox-subtab-pill"
                                transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                                className="absolute inset-0 rounded-md bg-white dark:bg-[#131F36] shadow-xs"
                              />
                            )}
                            <span className="relative z-10">{tab.l}</span>
                          </button>
                        );
                      })}
                    </div>

                    {inboxSubTab === 'contact' ? (
                      messages.length === 0 ? (
                        <div className="rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 p-10 text-center text-[13.5px] text-[#64748B] dark:text-slate-400">
                          Belum ada pesan masuk dari form kontak website.
                        </div>
                      ) : (
                        <div className="rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200/90 dark:border-slate-800 divide-y divide-slate-200/80 dark:divide-slate-800 overflow-hidden">
                          {messages.map((msg) => (
                            <div key={msg.id} className="p-5 space-y-3">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2 text-[12.5px]">
                                  <strong className="text-[14.5px] text-[#1A2B4C] dark:text-white">
                                    {msg.senderName}
                                  </strong>
                                  <span className="text-[#64748B] font-mono-num">
                                    · {msg.senderPhone}
                                  </span>
                                  <span
                                    className={`font-semibold capitalize ${statusTextClass(
                                      msg.status,
                                    )}`}
                                  >
                                    · {msg.status}
                                  </span>
                                </div>
                                <span className="text-[11.5px] font-mono-num text-[#64748B]">
                                  {formatRelativeTime(msg.createdAtMs)}
                                </span>
                              </div>
                              <p className="text-[13.5px] text-[#334155] dark:text-slate-200 leading-relaxed">
                                {msg.message}
                              </p>
                              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                                {(['dibaca', 'dibalas'] as const).map((st) => (
                                  <button
                                    key={st}
                                    type="button"
                                    disabled={busyId === msg.id}
                                    onClick={() => void handleMessageStatus(msg, st)}
                                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-[#0B4FFF] text-[12px] font-semibold capitalize cursor-pointer"
                                  >
                                    Tandai {st}
                                  </button>
                                ))}
                                <a
                                  href={buildWhatsAppHref(
                                    msg.senderPhone,
                                    `Halo ${msg.senderName}, terima kasih telah menghubungi Showroom Gusmun Cilacap.`,
                                  )}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#25D366] text-white text-[12px] font-semibold"
                                >
                                  <WhatsAppIcon className="w-3.5 h-3.5" />
                                  <span>Balas WA</span>
                                </a>
                                {confirmDeleteId === msg.id ? (
                                  <button
                                    type="button"
                                    onClick={() => void handleDeleteMessage(msg.id)}
                                    className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-[12px] font-bold cursor-pointer"
                                  >
                                    Hapus?
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(msg.id)}
                                    className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )
                    ) : (
                      <div className="space-y-5">
                        <form
                          onSubmit={handleCreateAdminTestimonial}
                          className="rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200/90 dark:border-slate-800 p-5 space-y-4"
                        >
                          <h3 className="text-[14.5px] font-bold">
                            Tambah Testimoni Pembeli Langsung
                          </h3>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <input
                              type="text"
                              placeholder="Nama Pembeli"
                              value={adminTestiAuthor}
                              onChange={(e) => setAdminTestiAuthor(e.target.value)}
                              className="px-3.5 py-2 rounded-lg bg-[#F7F8FA] dark:bg-[#090E1A] border border-slate-200 dark:border-slate-700 text-[13px]"
                            />
                            <input
                              type="text"
                              placeholder="Domisili (mis. Kroya, Cilacap)"
                              value={adminTestiArea}
                              onChange={(e) => setAdminTestiArea(e.target.value)}
                              className="px-3.5 py-2 rounded-lg bg-[#F7F8FA] dark:bg-[#090E1A] border border-slate-200 dark:border-slate-700 text-[13px]"
                            />
                            <select
                              value={adminTestiVehicle}
                              onChange={(e) => setAdminTestiVehicle(e.target.value)}
                              className="px-3.5 py-2 rounded-lg bg-[#F7F8FA] dark:bg-[#090E1A] border border-slate-200 dark:border-slate-700 text-[13px]"
                            >
                              {(vehicles.length > 0 ? vehicles : VEHICLE_UNITS).map((v) => (
                                <option key={v.id} value={v.name}>
                                  {v.name}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="flex flex-col sm:flex-row gap-3">
                            <input
                              type="text"
                              placeholder="Tulis kutipan testimoni pembeli (min. 10 karakter)..."
                              value={adminTestiQuote}
                              onChange={(e) => setAdminTestiQuote(e.target.value)}
                              className="flex-1 px-3.5 py-2 rounded-lg bg-[#F7F8FA] dark:bg-[#090E1A] border border-slate-200 dark:border-slate-700 text-[13px]"
                            />
                            <select
                              value={adminTestiRating}
                              onChange={(e) => setAdminTestiRating(Number(e.target.value))}
                              aria-label="Rating"
                              className="px-3 py-2 rounded-lg bg-[#F7F8FA] dark:bg-[#090E1A] border border-slate-200 dark:border-slate-700 text-[13px]"
                            >
                              {[5, 4, 3, 2, 1].map((r) => (
                                <option key={r} value={r}>
                                  {r} Bintang
                                </option>
                              ))}
                            </select>
                            <button
                              type="submit"
                              disabled={savingTesti}
                              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B4FFF] hover:bg-[#083ED4] text-white text-[12.5px] font-semibold cursor-pointer disabled:opacity-60"
                            >
                              {savingTesti ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <Plus className="w-4 h-4" />
                              )}
                              <span>Publikasikan</span>
                            </button>
                          </div>
                        </form>

                        {testimonials.length === 0 ? (
                          <div className="rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 p-10 text-center text-[13.5px] text-[#64748B] dark:text-slate-400">
                            Belum ada testimoni pengguna di database.
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {testimonials.map((t) => (
                              <div
                                key={t.id}
                                className="rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200/90 dark:border-slate-800 p-5 flex flex-col justify-between gap-3"
                              >
                                <div className="space-y-2">
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-0.5">
                                      {Array.from({ length: 5 }).map((_, i) => (
                                        <Star
                                          key={i}
                                          className={`w-3.5 h-3.5 ${
                                            i < t.rating
                                              ? 'fill-[#FF5500] text-[#FF5500]'
                                              : 'text-slate-300 dark:text-slate-700'
                                          }`}
                                        />
                                      ))}
                                    </div>
                                    <span
                                      className={`text-[11.5px] font-semibold ${
                                        t.isPublic
                                          ? 'text-emerald-600 dark:text-emerald-400'
                                          : 'text-slate-500'
                                      }`}
                                    >
                                      {t.isPublic ? 'Tayang' : 'Disembunyikan'}
                                    </span>
                                  </div>
                                  <p className="text-[13.5px] leading-relaxed">“{t.quote}”</p>
                                  <p className="text-[12px] text-[#64748B] dark:text-slate-400">
                                    <strong>{t.authorName}</strong> · {t.vehicleBought} · {t.area}
                                  </p>
                                </div>

                                <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                                  <button
                                    type="button"
                                    disabled={busyId === t.id}
                                    onClick={() => void handleToggleTestimonial(t)}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[12px] font-semibold cursor-pointer"
                                  >
                                    {t.isPublic ? (
                                      <>
                                        <EyeOff className="w-3.5 h-3.5" />
                                        <span>Sembunyikan</span>
                                      </>
                                    ) : (
                                      <>
                                        <Eye className="w-3.5 h-3.5" />
                                        <span>Tampilkan</span>
                                      </>
                                    )}
                                  </button>
                                  {confirmDeleteId === t.id ? (
                                    <button
                                      type="button"
                                      onClick={() => void handleDeleteTestimonial(t.id)}
                                      className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-[12px] font-bold cursor-pointer"
                                    >
                                      Hapus?
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteId(t.id)}
                                      className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* ==================== TAB 6: NOTIFICATIONS CENTER ==================== */}
                {activeTab === 'notifications' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="inline-flex p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800/90">
                        {(
                          [
                            { k: 'all', l: `Semua (${notifications.length})` },
                            { k: 'unread', l: `Belum Dibaca (${unreadNotifCount})` },
                          ] as const
                        ).map((tab) => {
                          const active = notifFilter === tab.k;
                          return (
                            <button
                              key={tab.k}
                              type="button"
                              onClick={() => setNotifFilter(tab.k)}
                              className={`relative px-3.5 py-1.5 rounded-md text-[12px] font-semibold cursor-pointer ${
                                active
                                  ? 'text-[#1A2B4C] dark:text-white'
                                  : 'text-[#64748B] dark:text-slate-400'
                              }`}
                            >
                              {active && (
                                <motion.span
                                  layoutId="notif-filter-pill"
                                  transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                                  className="absolute inset-0 rounded-md bg-white dark:bg-[#131F36] shadow-xs"
                                />
                              )}
                              <span className="relative z-10">{tab.l}</span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={sendingTestNotif}
                          onClick={() => void handleSendTestNotification()}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A] hover:border-[#0B4FFF] text-[12px] font-semibold cursor-pointer disabled:opacity-60"
                        >
                          {sendingTestNotif ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Send className="w-3.5 h-3.5 text-[#0B4FFF]" />
                          )}
                          <span>Uji Notifikasi</span>
                        </button>

                        {unreadNotifCount > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              void markAllNotificationsReadAdmin(
                                notifications.filter((n) => !n.isRead).map((n) => n.id),
                              ).then(() =>
                                showToast('success', 'Semua notifikasi ditandai sudah dibaca.'),
                              )
                            }
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0B4FFF] hover:bg-[#083ED4] text-white text-[12px] font-semibold cursor-pointer"
                          >
                            <CheckCheck className="w-3.5 h-3.5" />
                            <span>Tandai Semua Dibaca</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {filteredNotifications.length === 0 ? (
                      <div className="rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 p-10 text-center text-[13.5px] text-[#64748B] dark:text-slate-400">
                        Tidak ada notifikasi pada filter ini.
                      </div>
                    ) : (
                      <div className="rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200/90 dark:border-slate-800 divide-y divide-slate-200/80 dark:divide-slate-800 overflow-hidden">
                        {filteredNotifications.map((n) => (
                          <div
                            key={n.id}
                            className={`px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                              n.isRead ? '' : 'bg-[#0B4FFF]/[0.03] dark:bg-[#0B4FFF]/10'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => handleJumpFromNotification(n)}
                              className="text-left flex-1 min-w-0 cursor-pointer"
                            >
                              <div className="flex items-center gap-2 text-[11.5px] text-[#64748B] dark:text-slate-400">
                                <span className="font-semibold text-[#0B4FFF] dark:text-[#6091FF]">
                                  {n.type === 'booking'
                                    ? 'Pesanan Unit'
                                    : n.type === 'sell_request'
                                    ? 'Penawaran Jual'
                                    : n.type === 'contact'
                                    ? 'Pesan Kontak'
                                    : n.type === 'testimonial'
                                    ? 'Testimoni'
                                    : 'Sistem'}
                                </span>
                                <span>·</span>
                                <span className="font-mono-num">
                                  {formatRelativeTime(n.createdAtMs)}
                                </span>
                                {!n.isRead && (
                                  <>
                                    <span>·</span>
                                    <span className="font-semibold text-[#FF5500]">Baru</span>
                                  </>
                                )}
                              </div>
                              <p className="mt-0.5 text-[14px] font-bold">{n.title}</p>
                              <p className="mt-0.5 text-[12.5px] text-[#475569] dark:text-slate-300">
                                {n.body}
                              </p>
                            </button>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => void markNotificationReadAdmin(n.id, !n.isRead)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[12px] font-semibold cursor-pointer"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>{n.isRead ? 'Belum Dibaca' : 'Dibaca'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => void deleteNotificationAdmin(n.id)}
                                aria-label="Hapus notifikasi"
                                className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* ==================== TAB 7: SITE SETTINGS ==================== */}
                {activeTab === 'settings' && (
                  <form onSubmit={handleSaveSettings} className="space-y-5">
                    <div className="rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200/90 dark:border-slate-800 p-6 space-y-4">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-2.5">
                          <Megaphone className="w-4.5 h-4.5 text-[#FF5500]" />
                          <div>
                            <h2 className="text-[15px] font-bold">Banner Promo &amp; Pengumuman</h2>
                            <p className="text-[12.5px] text-[#64748B] dark:text-slate-400">
                              Tampilkan informasi promo di bagian paling atas website
                            </p>
                          </div>
                        </div>
                        <label className="inline-flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={settingsForm.announcementActive}
                            onChange={(e) =>
                              setSettingsForm((prev) => ({
                                ...prev,
                                announcementActive: e.target.checked,
                              }))
                            }
                            className="w-4.5 h-4.5 accent-[#FF5500] cursor-pointer"
                          />
                          <span className="text-[12.5px] font-semibold">Aktifkan Banner</span>
                        </label>
                      </div>

                      <input
                        type="text"
                        maxLength={200}
                        value={settingsForm.announcementBanner}
                        onChange={(e) =>
                          setSettingsForm((prev) => ({
                            ...prev,
                            announcementBanner: e.target.value,
                          }))
                        }
                        placeholder="Contoh: Promo Bulan Ini — Gratis cek unit bareng mekanik!"
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#F7F8FA] dark:bg-[#090E1A] border border-slate-200 dark:border-slate-700 text-[13.5px]"
                      />
                    </div>

                    <div className="rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200/90 dark:border-slate-800 p-6 space-y-4">
                      <h2 className="text-[15px] font-bold">Teks Utama Beranda (Hero)</h2>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[12px] font-semibold text-[#475569] dark:text-slate-300 mb-1">
                            Judul Utama (Navy)
                          </label>
                          <input
                            type="text"
                            maxLength={120}
                            value={settingsForm.heroTitleMain}
                            onChange={(e) =>
                              setSettingsForm((prev) => ({
                                ...prev,
                                heroTitleMain: e.target.value,
                              }))
                            }
                            className="w-full px-3.5 py-2.5 rounded-lg bg-[#F7F8FA] dark:bg-[#090E1A] border border-slate-200 dark:border-slate-700 text-[13.5px]"
                          />
                        </div>
                        <div>
                          <label className="block text-[12px] font-semibold text-[#475569] dark:text-slate-300 mb-1">
                            Judul Aksen (Biru)
                          </label>
                          <input
                            type="text"
                            maxLength={80}
                            value={settingsForm.heroTitleAccent}
                            onChange={(e) =>
                              setSettingsForm((prev) => ({
                                ...prev,
                                heroTitleAccent: e.target.value,
                              }))
                            }
                            className="w-full px-3.5 py-2.5 rounded-lg bg-[#F7F8FA] dark:bg-[#090E1A] border border-slate-200 dark:border-slate-700 text-[13.5px]"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-[12px] font-semibold text-[#475569] dark:text-slate-300 mb-1">
                          Subjudul Deskripsi Beranda
                        </label>
                        <textarea
                          rows={3}
                          maxLength={360}
                          value={settingsForm.heroSubtitle}
                          onChange={(e) =>
                            setSettingsForm((prev) => ({ ...prev, heroSubtitle: e.target.value }))
                          }
                          className="w-full px-3.5 py-2.5 rounded-lg bg-[#F7F8FA] dark:bg-[#090E1A] border border-slate-200 dark:border-slate-700 text-[13.5px] resize-none"
                        />
                      </div>
                    </div>

                    <div className="rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200/90 dark:border-slate-800 p-6 space-y-4">
                      <h2 className="text-[15px] font-bold">Informasi Showroom &amp; Statistik</h2>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-[12px] font-semibold text-[#475569] dark:text-slate-300 mb-1">
                            Nomor WhatsApp Resmi
                          </label>
                          <input
                            type="text"
                            maxLength={25}
                            value={settingsForm.whatsappNumber}
                            onChange={(e) =>
                              setSettingsForm((prev) => ({
                                ...prev,
                                whatsappNumber: e.target.value,
                              }))
                            }
                            className="w-full px-3.5 py-2.5 rounded-lg bg-[#F7F8FA] dark:bg-[#090E1A] border border-slate-200 dark:border-slate-700 text-[13.5px] font-mono-num"
                          />
                        </div>
                        <div>
                          <label className="block text-[12px] font-semibold text-[#475569] dark:text-slate-300 mb-1">
                            Email Showroom
                          </label>
                          <input
                            type="email"
                            maxLength={120}
                            value={settingsForm.showroomEmail}
                            onChange={(e) =>
                              setSettingsForm((prev) => ({
                                ...prev,
                                showroomEmail: e.target.value,
                              }))
                            }
                            className="w-full px-3.5 py-2.5 rounded-lg bg-[#F7F8FA] dark:bg-[#090E1A] border border-slate-200 dark:border-slate-700 text-[13.5px]"
                          />
                        </div>
                        <div>
                          <label className="block text-[12px] font-semibold text-[#475569] dark:text-slate-300 mb-1">
                            Statistik Unit Terjual
                          </label>
                          <input
                            type="text"
                            maxLength={20}
                            value={settingsForm.unitsSoldStat}
                            onChange={(e) =>
                              setSettingsForm((prev) => ({
                                ...prev,
                                unitsSoldStat: e.target.value,
                              }))
                            }
                            className="w-full px-3.5 py-2.5 rounded-lg bg-[#F7F8FA] dark:bg-[#090E1A] border border-slate-200 dark:border-slate-700 text-[13.5px] font-mono-num"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[12px] font-semibold text-[#475569] dark:text-slate-300 mb-1">
                            Jam Operasional
                          </label>
                          <input
                            type="text"
                            maxLength={120}
                            value={settingsForm.openHours}
                            onChange={(e) =>
                              setSettingsForm((prev) => ({ ...prev, openHours: e.target.value }))
                            }
                            className="w-full px-3.5 py-2.5 rounded-lg bg-[#F7F8FA] dark:bg-[#090E1A] border border-slate-200 dark:border-slate-700 text-[13.5px]"
                          />
                        </div>
                        <div>
                          <label className="block text-[12px] font-semibold text-[#475569] dark:text-slate-300 mb-1">
                            Alamat Lengkap Showroom
                          </label>
                          <input
                            type="text"
                            maxLength={200}
                            value={settingsForm.showroomAddress}
                            onChange={(e) =>
                              setSettingsForm((prev) => ({
                                ...prev,
                                showroomAddress: e.target.value,
                              }))
                            }
                            className="w-full px-3.5 py-2.5 rounded-lg bg-[#F7F8FA] dark:bg-[#090E1A] border border-slate-200 dark:border-slate-700 text-[13.5px]"
                          />
                        </div>
                      </div>

                      <div className="pt-2 flex justify-end">
                        <motion.button
                          type="submit"
                          whileTap={{ scale: 0.98 }}
                          disabled={savingSettings}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0B4FFF] hover:bg-[#083ED4] text-white text-[13px] font-semibold transition-colors cursor-pointer disabled:opacity-60"
                        >
                          {savingSettings ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Check className="w-4 h-4" />
                          )}
                          <span>Simpan Pengaturan Website</span>
                        </motion.button>
                      </div>
                    </div>
                  </form>
                )}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>

        {/* ==================== ANIMATED ADD / EDIT VEHICLE MODAL ==================== */}
        <AnimatePresence>
          {vehicleModalOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65"
              role="dialog"
              aria-modal="true"
              onClick={() => setVehicleModalOpen(false)}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97, y: 8 }}
                transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 p-6 shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between gap-4 mb-5">
                  <h2 className="text-[18px] font-extrabold">
                    {editingVehicleId ? 'Edit Unit Kendaraan' : 'Tambah Unit Kendaraan Baru'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setVehicleModalOpen(false)}
                    className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleSaveVehicle} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    <div className="sm:col-span-2">
                      <label className="block text-[12px] font-semibold mb-1">
                        Nama Unit Lengkap *
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={120}
                        placeholder="Contoh: Toyota Avanza 1.3 G 2019"
                        value={vehicleForm.name}
                        onChange={(e) =>
                          setVehicleForm((p) => ({
                            ...p,
                            name: e.target.value,
                            captionId: editingVehicleId
                              ? p.captionId
                              : `${e.target.value} – Second Terawat & Siap Pakai`,
                            captionEn: editingVehicleId
                              ? p.captionEn
                              : `${e.target.value} – Well Maintained Used Unit`,
                          }))
                        }
                        className="w-full px-3.5 py-2 rounded-lg bg-[#F7F8FA] dark:bg-[#090E1A] border border-slate-200 dark:border-slate-700 text-[13px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-semibold mb-1">Merek *</label>
                      <input
                        type="text"
                        required
                        maxLength={50}
                        value={vehicleForm.brand}
                        onChange={(e) => setVehicleForm((p) => ({ ...p, brand: e.target.value }))}
                        className="w-full px-3.5 py-2 rounded-lg bg-[#F7F8FA] dark:bg-[#090E1A] border border-slate-200 dark:border-slate-700 text-[13px]"
                      />
                    </div>

                    <div>
                      <label className="block text-[12px] font-semibold mb-1">Kategori</label>
                      <select
                        value={vehicleForm.category}
                        onChange={(e) =>
                          setVehicleForm((p) => ({
                            ...p,
                            category: e.target.value as VehicleCategory,
                          }))
                        }
                        className="w-full px-3.5 py-2 rounded-lg bg-[#F7F8FA] dark:bg-[#090E1A] border border-slate-200 dark:border-slate-700 text-[13px]"
                      >
                        <option value="car">Mobil Bekas</option>
                        <option value="motorcycle">Motor Bekas</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[12px] font-semibold mb-1">Tipe Bodi *</label>
                      <input
                        type="text"
                        required
                        maxLength={50}
                        value={vehicleForm.bodyType}
                        onChange={(e) =>
                          setVehicleForm((p) => ({ ...p, bodyType: e.target.value }))
                        }
                        className="w-full px-3.5 py-2 rounded-lg bg-[#F7F8FA] dark:bg-[#090E1A] border border-slate-200 dark:border-slate-700 text-[13px]"
                      />
                    </div>

                    <div>
                      <label className="block text-[12px] font-semibold mb-1">Tahun *</label>
                      <input
                        type="number"
                        min={1980}
                        max={2030}
                        required
                        value={vehicleForm.year}
                        onChange={(e) =>
                          setVehicleForm((p) => ({ ...p, year: Number(e.target.value) }))
                        }
                        className="w-full px-3.5 py-2 rounded-lg bg-[#F7F8FA] dark:bg-[#090E1A] border border-slate-200 dark:border-slate-700 text-[13px] font-mono-num"
                      />
                    </div>

                    <div>
                      <label className="block text-[12px] font-semibold mb-1">Harga (Rp) *</label>
                      <input
                        type="number"
                        min={1000000}
                        max={5000000000}
                        step={500000}
                        required
                        value={vehicleForm.price}
                        onChange={(e) =>
                          setVehicleForm((p) => ({ ...p, price: Number(e.target.value) }))
                        }
                        className="w-full px-3.5 py-2 rounded-lg bg-[#F7F8FA] dark:bg-[#090E1A] border border-slate-200 dark:border-slate-700 text-[13px] font-mono-num"
                      />
                    </div>

                    <div>
                      <label className="block text-[12px] font-semibold mb-1">Kilometer *</label>
                      <input
                        type="number"
                        min={0}
                        max={2000000}
                        required
                        value={vehicleForm.mileageKm}
                        onChange={(e) =>
                          setVehicleForm((p) => ({ ...p, mileageKm: Number(e.target.value) }))
                        }
                        className="w-full px-3.5 py-2 rounded-lg bg-[#F7F8FA] dark:bg-[#090E1A] border border-slate-200 dark:border-slate-700 text-[13px] font-mono-num"
                      />
                    </div>

                    <div>
                      <label className="block text-[12px] font-semibold mb-1">Transmisi *</label>
                      <input
                        type="text"
                        required
                        maxLength={50}
                        value={vehicleForm.transmission}
                        onChange={(e) =>
                          setVehicleForm((p) => ({ ...p, transmission: e.target.value }))
                        }
                        className="w-full px-3.5 py-2 rounded-lg bg-[#F7F8FA] dark:bg-[#090E1A] border border-slate-200 dark:border-slate-700 text-[13px]"
                      />
                    </div>

                    <div>
                      <label className="block text-[12px] font-semibold mb-1">Bahan Bakar</label>
                      <input
                        type="text"
                        required
                        maxLength={30}
                        value={vehicleForm.fuel}
                        onChange={(e) => setVehicleForm((p) => ({ ...p, fuel: e.target.value }))}
                        className="w-full px-3.5 py-2 rounded-lg bg-[#F7F8FA] dark:bg-[#090E1A] border border-slate-200 dark:border-slate-700 text-[13px]"
                      />
                    </div>

                    <div>
                      <label className="block text-[12px] font-semibold mb-1">Plat Nomor</label>
                      <input
                        type="text"
                        required
                        maxLength={40}
                        value={vehicleForm.plateCode}
                        onChange={(e) =>
                          setVehicleForm((p) => ({ ...p, plateCode: e.target.value }))
                        }
                        className="w-full px-3.5 py-2 rounded-lg bg-[#F7F8FA] dark:bg-[#090E1A] border border-slate-200 dark:border-slate-700 text-[13px]"
                      />
                    </div>

                    <div>
                      <label className="block text-[12px] font-semibold mb-1">Pajak Berlaku</label>
                      <input
                        type="text"
                        required
                        maxLength={30}
                        value={vehicleForm.taxValidUntil}
                        onChange={(e) =>
                          setVehicleForm((p) => ({ ...p, taxValidUntil: e.target.value }))
                        }
                        className="w-full px-3.5 py-2 rounded-lg bg-[#F7F8FA] dark:bg-[#090E1A] border border-slate-200 dark:border-slate-700 text-[13px]"
                      />
                    </div>
                  </div>

                  {/* Photo URL + Preset Picker */}
                  <div className="space-y-2">
                    <label className="block text-[12px] font-semibold">
                      URL Foto Unit (atau pilih cepat dari galeri showroom)
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={600}
                      value={vehicleForm.image}
                      onChange={(e) => setVehicleForm((p) => ({ ...p, image: e.target.value }))}
                      className="w-full px-3.5 py-2 rounded-lg bg-[#F7F8FA] dark:bg-[#090E1A] border border-slate-200 dark:border-slate-700 text-[13px]"
                    />
                    <div className="flex items-center gap-2 overflow-x-auto pb-1">
                      {PRESET_GALLERY_IMAGES.map((img) => (
                        <button
                          key={img.src}
                          type="button"
                          onClick={() => setVehicleForm((p) => ({ ...p, image: img.src }))}
                          className={`relative w-16 h-12 rounded-lg overflow-hidden shrink-0 border-2 cursor-pointer ${
                            vehicleForm.image === img.src
                              ? 'border-[#0B4FFF]'
                              : 'border-transparent opacity-75 hover:opacity-100'
                          }`}
                          title={img.label}
                        >
                          <img
                            src={img.src}
                            alt={img.label}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Highlights & Inspection */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="sm:col-span-2">
                      <label className="block text-[12px] font-semibold mb-1">
                        Highlight Singkat *
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={220}
                        value={vehicleForm.highlightId}
                        onChange={(e) =>
                          setVehicleForm((p) => ({
                            ...p,
                            highlightId: e.target.value,
                            highlightEn: e.target.value,
                          }))
                        }
                        className="w-full px-3.5 py-2 rounded-lg bg-[#F7F8FA] dark:bg-[#090E1A] border border-slate-200 dark:border-slate-700 text-[13px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-semibold mb-1">
                        Inspeksi Eksterior
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={200}
                        value={vehicleForm.exteriorNote}
                        onChange={(e) =>
                          setVehicleForm((p) => ({ ...p, exteriorNote: e.target.value }))
                        }
                        className="w-full px-3.5 py-2 rounded-lg bg-[#F7F8FA] dark:bg-[#090E1A] border border-slate-200 dark:border-slate-700 text-[12.5px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-semibold mb-1">Inspeksi Mesin</label>
                      <input
                        type="text"
                        required
                        maxLength={200}
                        value={vehicleForm.engineNote}
                        onChange={(e) =>
                          setVehicleForm((p) => ({ ...p, engineNote: e.target.value }))
                        }
                        className="w-full px-3.5 py-2 rounded-lg bg-[#F7F8FA] dark:bg-[#090E1A] border border-slate-200 dark:border-slate-700 text-[12.5px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-semibold mb-1">
                        Inspeksi Kaki-Kaki
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={200}
                        value={vehicleForm.chassisNote}
                        onChange={(e) =>
                          setVehicleForm((p) => ({ ...p, chassisNote: e.target.value }))
                        }
                        className="w-full px-3.5 py-2 rounded-lg bg-[#F7F8FA] dark:bg-[#090E1A] border border-slate-200 dark:border-slate-700 text-[12.5px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-semibold mb-1">
                        Kelengkapan Surat
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={200}
                        value={vehicleForm.documentsNote}
                        onChange={(e) =>
                          setVehicleForm((p) => ({ ...p, documentsNote: e.target.value }))
                        }
                        className="w-full px-3.5 py-2 rounded-lg bg-[#F7F8FA] dark:bg-[#090E1A] border border-slate-200 dark:border-slate-700 text-[12.5px]"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-5 pt-2">
                    <label className="inline-flex items-center gap-2 text-[12.5px] font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={vehicleForm.isPublished}
                        onChange={(e) =>
                          setVehicleForm((p) => ({ ...p, isPublished: e.target.checked }))
                        }
                        className="w-4 h-4 accent-[#0B4FFF]"
                      />
                      <span>Tayangkan di Katalog</span>
                    </label>
                    <label className="inline-flex items-center gap-2 text-[12.5px] font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={vehicleForm.featuredInHero}
                        onChange={(e) =>
                          setVehicleForm((p) => ({ ...p, featuredInHero: e.target.checked }))
                        }
                        className="w-4 h-4 accent-[#FF5500]"
                      />
                      <span>Tampilkan di Slider Beranda</span>
                    </label>
                    <select
                      value={vehicleForm.availability}
                      onChange={(e) =>
                        setVehicleForm((p) => ({
                          ...p,
                          availability: e.target.value as VehicleAvailability,
                        }))
                      }
                      className="px-3 py-1.5 rounded-lg bg-[#F7F8FA] dark:bg-[#090E1A] border border-slate-200 dark:border-slate-700 text-[12.5px] font-semibold"
                    >
                      <option value="tersedia">Status: Tersedia</option>
                      <option value="dipesan">Status: Dipesan</option>
                      <option value="terjual">Status: Terjual</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => setVehicleModalOpen(false)}
                      className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-[13px] font-semibold cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      disabled={savingVehicle}
                      className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#0B4FFF] hover:bg-[#083ED4] text-white text-[13px] font-semibold cursor-pointer disabled:opacity-60"
                    >
                      {savingVehicle && <Loader2 className="w-4 h-4 animate-spin" />}
                      <span>{editingVehicleId ? 'Simpan Perubahan' : 'Tambahkan Unit'}</span>
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
