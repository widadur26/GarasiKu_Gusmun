import { VEHICLE_UNITS, VehicleAvailability, VehicleCategory } from './vehicles';

export type DashboardMenuKey =
  | 'overview'
  | 'beranda'
  | 'mobil'
  | 'motor'
  | 'kredit'
  | 'pesanan'
  | 'pengantaran'
  | 'jual'
  | 'tentang'
  | 'lokasi'
  | 'kontak'
  | 'notifikasi'
  | 'pengguna'
  | 'role_akses'
  | 'log_aktivitas'
  | 'akun_password'
  | 'pengaturan';

export type DashRoleKey = 'super_admin' | 'admin' | 'karyawan';
export type DashRoleLabel = 'Super Admin' | 'Admin' | 'Karyawan';

export interface DashRoleMeta {
  key: DashRoleKey;
  code: string;
  label: DashRoleLabel;
  description: string;
}

export interface DashRoleModuleDef {
  key: DashboardMenuKey;
  label: string;
  group: string;
}

export type RolePermissionsMatrix = Record<DashRoleKey, Record<DashboardMenuKey, boolean>>;

export interface DashActivityLog {
  id: string;
  actorName: string;
  actorRole: DashRoleLabel;
  action: string;
  category: 'auth' | 'akses' | 'katalog' | 'operasional' | 'konten' | 'akun';
  detail: string;
  createdAtMs: number;
}

export interface DashVehicleItem {
  id: string;
  name: string;
  brand: string;
  year: number;
  category: VehicleCategory;
  bodyType: string;
  price: number;
  mileageKm: number;
  transmission: string;
  fuel: string;
  location: string;
  plateCode: string;
  taxValidUntil: string;
  highlightId: string;
  image: string;
  featuredInHero: boolean;
  isPublished: boolean;
  availability: VehicleAvailability;
  exteriorNote: string;
  engineNote: string;
  chassisNote: string;
  documentsNote: string;
}

export type DashPaymentMethod = 'cash' | 'kredit' | 'tukar_tambah';
export type DashBookingStatus = 'menunggu' | 'dikonfirmasi' | 'selesai' | 'dibatalkan';
export type DashSellStatus = 'baru' | 'ditinjau' | 'selesai' | 'ditolak';
export type DashMessageStatus = 'baru' | 'dibaca' | 'dibalas';
export type DashNotifType = 'pesanan' | 'jual' | 'kontak' | 'tentang' | 'system';

export interface DashBooking {
  id: string;
  customerName: string;
  customerPhone: string;
  vehicleId: string;
  vehicleName: string;
  vehiclePrice: number;
  paymentMethod: DashPaymentMethod;
  visitDate: string;
  notes: string;
  adminNote: string;
  status: DashBookingStatus;
  createdAtMs: number;
}

export interface DashSellRequest {
  id: string;
  vehicleType: VehicleCategory;
  brandModel: string;
  year: number;
  mileageText: string;
  city: string;
  ownerName: string;
  whatsapp: string;
  expectedPrice: number;
  status: DashSellStatus;
  createdAtMs: number;
}

export interface DashContactMessage {
  id: string;
  senderName: string;
  senderPhone: string;
  subject: string;
  message: string;
  status: DashMessageStatus;
  createdAtMs: number;
}

export interface DashTestimonial {
  id: string;
  authorName: string;
  area: string;
  vehicleBought: string;
  rating: number;
  quote: string;
  isPublic: boolean;
  createdAtMs: number;
}

export interface DashNotification {
  id: string;
  type: DashNotifType;
  title: string;
  body: string;
  targetMenu: DashboardMenuKey;
  isRead: boolean;
  createdAtMs: number;
}

export interface DashUserAccount {
  id: string;
  name: string;
  username: string;
  password: string;
  email: string;
  phone: string;
  role: DashRoleLabel;
  status: 'aktif' | 'nonaktif';
  joinedDate: string;
  totalBookings: number;
}

export interface DashHeroConfig {
  titleMain: string;
  titleAccent: string;
  subtitle: string;
  announcementBanner: string;
  announcementActive: boolean;
  trustPoints: string[];
}

export interface DashCreditConfig {
  defaultDpPercent: number;
  adminFee: number;
  insuranceRatePercent: number;
  rates: {
    m3: number;
    m6: number;
    m12: number;
  };
}

export interface DashAboutStats {
  unitsSold: string;
  ratingScore: string;
  yearsExperience: string;
  inspectionPoints: string;
  headline: string;
  description: string;
}

export interface DashLocationConfig {
  address: string;
  district: string;
  mapQuery: string;
  latitude: string;
  longitude: string;
  openHoursSummary: string;
  schedule: { day: string; hours: string; open: boolean }[];
}

export interface DashSiteSettings {
  brandName: string;
  tagline: string;
  whatsappNumber: string;
  showroomEmail: string;
  facebookHandle: string;
  tiktokHandle: string;
  defaultLang: 'ID' | 'EN';
  marqueeEnabled: boolean;
  autoSlideHero: boolean;
  showWhatsAppWidget: boolean;
}

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const now = Date.now();

export const INITIAL_DASH_VEHICLES: DashVehicleItem[] = VEHICLE_UNITS.map((u, idx) => ({
  id: u.id,
  name: u.name,
  brand: u.brand,
  year: u.year,
  category: u.category,
  bodyType: u.bodyType,
  price: u.price,
  mileageKm: u.mileageKm,
  transmission: u.transmission,
  fuel: u.fuel,
  location: u.location,
  plateCode: u.plateCode,
  taxValidUntil: u.taxValidUntil,
  highlightId: u.highlightId,
  image: u.image,
  featuredInHero: Boolean(u.featuredInHero),
  isPublished: true,
  availability: idx === 4 ? 'dipesan' : idx === 6 ? 'terjual' : 'tersedia',
  exteriorNote: u.inspectionSummary.exterior,
  engineNote: u.inspectionSummary.engine,
  chassisNote: u.inspectionSummary.chassis,
  documentsNote: u.inspectionSummary.documents,
}));

export const INITIAL_DASH_BOOKINGS: DashBooking[] = [
  {
    id: 'bk-101',
    customerName: 'Bagus Prasetyo',
    customerPhone: '081228451120',
    vehicleId: 'daihatsu-sigra-r-2019',
    vehicleName: 'Daihatsu Sigra 1.2 R 2019',
    vehiclePrice: 112000000,
    paymentMethod: 'kredit',
    visitDate: new Date(now + 1 * DAY).toISOString().slice(0, 10),
    notes: 'Rencana cek unit jam 10.00 bareng keluarga, sekalian tanya tenor 1 thn.',
    adminNote: 'Unit sudah dicuci & siap test drive di Jl. Puter.',
    status: 'dikonfirmasi',
    createdAtMs: now - 2 * HOUR,
  },
  {
    id: 'bk-102',
    customerName: 'Rina Rahmawati',
    customerPhone: '085741229088',
    vehicleId: 'yamaha-nmax-155-2020',
    vehicleName: 'Yamaha NMAX 155 2020',
    vehiclePrice: 21800000,
    paymentMethod: 'tukar_tambah',
    visitDate: new Date(now + 2 * DAY).toISOString().slice(0, 10),
    notes: 'Mau tukar tambah sama Honda Vario 125 tahun 2017.',
    adminNote: '',
    status: 'menunggu',
    createdAtMs: now - 5 * HOUR,
  },
  {
    id: 'bk-103',
    customerName: 'Hendra Wijaya',
    customerPhone: '081392004411',
    vehicleId: 'toyota-avanza-g-silver',
    vehicleName: 'Toyota Avanza 1.3 G VVT-i 2010',
    vehiclePrice: 88000000,
    paymentMethod: 'cash',
    visitDate: new Date(now + 1 * DAY).toISOString().slice(0, 10),
    notes: 'Bawa mekanik langganan dari Maos untuk cek mesin.',
    adminNote: 'Silakan datang mulai pukul 09.00 WIB.',
    status: 'menunggu',
    createdAtMs: now - 1 * DAY,
  },
  {
    id: 'bk-104',
    customerName: 'Dwi Santoso',
    customerPhone: '082136778822',
    vehicleId: 'honda-jazz-rs-2018',
    vehicleName: 'Honda Jazz RS GK5 CVT 2018',
    vehiclePrice: 78000000,
    paymentMethod: 'cash',
    visitDate: new Date(now - 2 * DAY).toISOString().slice(0, 10),
    notes: 'Pelunasan cash langsung di tempat, bantu balik nama plat R.',
    adminNote: 'Berkas STNK & BPKB sudah diserahkan.',
    status: 'selesai',
    createdAtMs: now - 2 * DAY,
  },
  {
    id: 'bk-105',
    customerName: 'Fajar Hidayat',
    customerPhone: '085291003344',
    vehicleId: 'honda-vario-150-2021',
    vehicleName: 'Honda Vario 150 eSP 2021',
    vehiclePrice: 18800000,
    paymentMethod: 'kredit',
    visitDate: new Date(now - 3 * DAY).toISOString().slice(0, 10),
    notes: 'Ingin simulasi DP 30% tenor 6 bulan.',
    adminNote: 'Deal selesai, unit dikirim ke Kroya.',
    status: 'selesai',
    createdAtMs: now - 3 * DAY,
  },
  {
    id: 'bk-106',
    customerName: 'Siti Nurhaliza',
    customerPhone: '081904412399',
    vehicleId: 'honda-scoopy-stylish-2021',
    vehicleName: 'Honda Scoopy Stylish 110 eSP 2021',
    vehiclePrice: 16800000,
    paymentMethod: 'cash',
    visitDate: new Date(now - 4 * DAY).toISOString().slice(0, 10),
    notes: 'Berhalangan hadir, menjadwalkan ulang minggu depan.',
    adminNote: 'Dibatalkan sementara atas permintaan pembeli.',
    status: 'dibatalkan',
    createdAtMs: now - 4 * DAY,
  },
  {
    id: 'bk-107',
    customerName: 'Wahyu Kurniawan',
    customerPhone: '081277551010',
    vehicleId: 'toyota-innova-g-hitam',
    vehicleName: 'Toyota Kijang Innova 2.0 G 2006',
    vehiclePrice: 96000000,
    paymentMethod: 'tukar_tambah',
    visitDate: new Date(now + 3 * DAY).toISOString().slice(0, 10),
    notes: 'Tukar tambah dengan Daihatsu Xenia 2012.',
    adminNote: 'Menunggu foto STNK Xenia.',
    status: 'dikonfirmasi',
    createdAtMs: now - 5 * DAY,
  },
];

export const INITIAL_DASH_SELL_REQUESTS: DashSellRequest[] = [
  {
    id: 'sl-201',
    vehicleType: 'car',
    brandModel: 'Honda Mobilio E CVT',
    year: 2017,
    mileageText: '72.000 km',
    city: 'Kesugihan, Cilacap',
    ownerName: 'Ahmad Fauzi',
    whatsapp: '081327889910',
    expectedPrice: 118000000,
    status: 'baru',
    createdAtMs: now - 3 * HOUR,
  },
  {
    id: 'sl-202',
    vehicleType: 'motorcycle',
    brandModel: 'Kawasaki Ninja 250SL Mono',
    year: 2019,
    mileageText: '18.500 km',
    city: 'Cilacap Kota',
    ownerName: 'Rizky Ramadhan',
    whatsapp: '085640112233',
    expectedPrice: 23500000,
    status: 'ditinjau',
    createdAtMs: now - 1 * DAY,
  },
  {
    id: 'sl-203',
    vehicleType: 'motorcycle',
    brandModel: 'Honda PCX 160 CBS',
    year: 2022,
    mileageText: '14.200 km',
    city: 'Maos, Cilacap',
    ownerName: 'Taufik Ismail',
    whatsapp: '082241005577',
    expectedPrice: 25800000,
    status: 'baru',
    createdAtMs: now - 2 * DAY,
  },
  {
    id: 'sl-204',
    vehicleType: 'car',
    brandModel: 'Suzuki Ertiga GL Manual',
    year: 2016,
    mileageText: '89.000 km',
    city: 'Kroya, Cilacap',
    ownerName: 'Slamet Riyadi',
    whatsapp: '081215998844',
    expectedPrice: 112000000,
    status: 'selesai',
    createdAtMs: now - 5 * DAY,
  },
];

export const INITIAL_DASH_MESSAGES: DashContactMessage[] = [
  {
    id: 'cm-301',
    senderName: 'Budi Hartono',
    senderPhone: '081288991122',
    subject: 'Tanya Pajak & Balik Nama Avanza',
    message:
      'Assalamualaikum Pak Gusmun, apakah Toyota Avanza 1.3 G Silver 2010 bisa dibantu sekalian proses balik nama ke wilayah Adipala? Kira-kira estimasi biayanya berapa?',
    status: 'baru',
    createdAtMs: now - 45 * 60 * 1000,
  },
  {
    id: 'cm-302',
    senderName: 'Lestari Putri',
    senderPhone: '085726334455',
    subject: 'Simulasi Kredit Honda Scoopy',
    message:
      'Halo kak, kalau saya ambil Honda Scoopy 2021 dengan DP 5 juta tenor 6 bulan, cicilan per bulannya jatuh di angka berapa ya? KTP Cilacap Barat.',
    status: 'baru',
    createdAtMs: now - 6 * HOUR,
  },
  {
    id: 'cm-303',
    senderName: 'Arif Wibowo',
    senderPhone: '081391224466',
    subject: 'Jadwal Kunjungan Minggu Sore',
    message:
      'Besok Minggu jam 4 sore showroom Rawajarit masih buka? Saya dari Purwokerto rencana mau cek unit Daihatsu Sigra sama Brio RS.',
    status: 'dibaca',
    createdAtMs: now - 1.5 * DAY,
  },
  {
    id: 'cm-304',
    senderName: 'Eka Wahyuni',
    senderPhone: '082135447788',
    subject: 'Terima Kasih Unit Honda BeAT',
    message:
      'Alhamdulillah motor BeAT sudah sampai rumah dengan selamat. Mesin enteng banget, surat lengkap. Sukses terus buat Showroom Gusmun!',
    status: 'dibalas',
    createdAtMs: now - 3 * DAY,
  },
];

export const INITIAL_DASH_TESTIMONIALS: DashTestimonial[] = [
  {
    id: 'ts-1',
    authorName: 'Rendra Pratama',
    area: 'Cilacap Kota',
    vehicleBought: 'Honda Brio RS CVT 2019',
    rating: 5,
    quote:
      'Awalnya ragu beli mobil second karena takut bekas tabrak. Di showroom Rawajarit Menganti unit dicek bareng apa adanya, boleh bawa mekanik sendiri, dan surat langsung beres.',
    isPublic: true,
    createdAtMs: now - 2 * DAY,
  },
  {
    id: 'ts-2',
    authorName: 'Nadia Kusuma',
    area: 'Kesugihan, Cilacap',
    vehicleBought: 'Yamaha NMAX 155 2020',
    rating: 5,
    quote:
      'Tukar tambah motor lama ke NMAX 2020 di sini sangat transparan. Taksiran motor lama saya fair, pajak unit baru hidup panjang, mesin halus siap pakai harian.',
    isPublic: true,
    createdAtMs: now - 4 * DAY,
  },
  {
    id: 'ts-3',
    authorName: 'Hendra Wijaya',
    area: 'Maos, Cilacap',
    vehicleBought: 'Daihatsu Sigra 1.2 R 2019',
    rating: 5,
    quote:
      'Cari mobil keluarga irit untuk kerja Cilacap–Purwokerto akhirnya dapat Sigra mulus di Gusmun. Kabin bersih, AC dingin, proses kredit juga dibantu sampai ACC.',
    isPublic: true,
    createdAtMs: now - 6 * DAY,
  },
  {
    id: 'ts-4',
    authorName: 'Siti Aminah',
    area: 'Kroya, Cilacap',
    vehicleBought: 'Honda BeAT FI eSP 2016',
    rating: 5,
    quote:
      'Beli motor BeAT plat R buat anak kuliah. Harganya masuk akal sesuai pasaran second, starter langsung greng, dan pelayanannya ramah tidak memaksa.',
    isPublic: true,
    createdAtMs: now - 9 * DAY,
  },
  {
    id: 'ts-5',
    authorName: 'Bagus Setiawan',
    area: 'Menganti, Kesugihan',
    vehicleBought: 'Toyota Avanza 1.3 G VVT-i 2010',
    rating: 5,
    quote:
      'Karena dekat rumah di Jl. Puter Rawajarit jadi bisa cek langsung bareng keluarga. Avanza silver-nya kering banget mesinnya, kaki-kaki empuk langsung dipakai mudik.',
    isPublic: true,
    createdAtMs: now - 12 * DAY,
  },
  {
    id: 'ts-6',
    authorName: 'Dwi Kartika',
    area: 'Adipala, Cilacap',
    vehicleBought: 'Honda Vario 150 eSP 2021',
    rating: 5,
    quote:
      'Unit sesuai foto asli tanpa tipu-tipu. Keyless aktif, pajak hidup panjang, plus dibantu info balik nama plat R Cilacap sampai selesai.',
    isPublic: true,
    createdAtMs: now - 16 * DAY,
  },
];

export const INITIAL_DASH_NOTIFICATIONS: DashNotification[] = [
  {
    id: 'ntf-1',
    type: 'kontak',
    title: 'Pesan Baru dari Budi Hartono',
    body: 'Menanyakan estimasi biaya balik nama Toyota Avanza 1.3 G Silver 2010 ke wilayah Adipala.',
    targetMenu: 'kontak',
    isRead: false,
    createdAtMs: now - 45 * 60 * 1000,
  },
  {
    id: 'ntf-2',
    type: 'pesanan',
    title: 'Jadwal Cek Unit: Daihatsu Sigra 1.2 R',
    body: 'Bagus Prasetyo (0812-2845-1120) mengonfirmasi kunjungan besok pukul 10.00 WIB.',
    targetMenu: 'pesanan',
    isRead: false,
    createdAtMs: now - 2 * HOUR,
  },
  {
    id: 'ntf-3',
    type: 'jual',
    title: 'Penawaran Jual: Honda Mobilio E 2017',
    body: 'Ahmad Fauzi dari Kesugihan menawarkan unit 72.000 km dengan estimasi Rp 118 Jt.',
    targetMenu: 'jual',
    isRead: false,
    createdAtMs: now - 3 * HOUR,
  },
  {
    id: 'ntf-4',
    type: 'pesanan',
    title: 'Permintaan Tukar Tambah: Yamaha NMAX',
    body: 'Rina Rahmawati ingin tukar tambah Vario 125 (2017) ke Yamaha NMAX 155 2020.',
    targetMenu: 'pesanan',
    isRead: false,
    createdAtMs: now - 5 * HOUR,
  },
  {
    id: 'ntf-5',
    type: 'tentang',
    title: 'Testimoni Baru 5★ dari Rendra Pratama',
    body: 'Pembeli Honda Brio RS CVT 2019 mengulas kepuasan inspeksi showroom Rawajarit.',
    targetMenu: 'tentang',
    isRead: true,
    createdAtMs: now - 2 * DAY,
  },
];

export const ROLE_META: DashRoleMeta[] = [
  {
    key: 'super_admin',
    code: 'ROLE-SA',
    label: 'Super Admin',
    description:
      'Akses penuh ke seluruh konten website, manajemen pengguna, hak akses modul, log aktivitas, dan pengaturan sistem.',
  },
  {
    key: 'admin',
    code: 'ROLE-ADM',
    label: 'Admin',
    description:
      'Mengelola katalog mobil & motor, hero banner, simulasi kredit, pesanan, testimoni, lokasi showroom, dan pesan pelanggan.',
  },
  {
    key: 'karyawan',
    code: 'ROLE-KRY',
    label: 'Karyawan',
    description:
      'Menangani operasional harian showroom seperti jadwal cek unit, penawaran jual/tukar tambah, pesan WhatsApp, dan notifikasi.',
  },
];

export const ROLE_MODULES: DashRoleModuleDef[] = [
  { key: 'overview', label: 'Analitik & Ringkasan', group: 'Utama' },
  { key: 'beranda', label: 'Beranda & Hero Banner', group: 'Konten' },
  { key: 'mobil', label: 'Katalog Mobil Bekas', group: 'Katalog' },
  { key: 'motor', label: 'Katalog Motor Bekas', group: 'Katalog' },
  { key: 'kredit', label: 'Simulasi Kredit', group: 'Katalog' },
  { key: 'pesanan', label: 'Pesanan & Jadwal Cek', group: 'Operasional' },
  { key: 'pengantaran', label: 'Pengantaran & Rute', group: 'Operasional' },
  { key: 'jual', label: 'Jual / Tukar Tambah', group: 'Operasional' },
  { key: 'kontak', label: 'Pesan Kontak & WA', group: 'Operasional' },
  { key: 'notifikasi', label: 'Notifikasi Live', group: 'Operasional' },
  { key: 'tentang', label: 'Tentang & Testimoni', group: 'Halaman' },
  { key: 'lokasi', label: 'Lokasi & Jam Showroom', group: 'Halaman' },
  { key: 'pengguna', label: 'Pengguna', group: 'Akses & Sistem' },
  { key: 'role_akses', label: 'Role & Hak Akses', group: 'Akses & Sistem' },
  { key: 'log_aktivitas', label: 'Log Aktivitas', group: 'Akses & Sistem' },
  { key: 'akun_password', label: 'Akun & Password', group: 'Akses & Sistem' },
  { key: 'pengaturan', label: 'Pengaturan Sistem', group: 'Akses & Sistem' },
];

export const INITIAL_ROLE_PERMISSIONS: RolePermissionsMatrix = {
  super_admin: {
    overview: true,
    beranda: true,
    mobil: true,
    motor: true,
    kredit: true,
    pesanan: true,
    pengantaran: true,
    jual: true,
    kontak: true,
    notifikasi: true,
    tentang: true,
    lokasi: true,
    pengguna: true,
    role_akses: true,
    log_aktivitas: true,
    akun_password: true,
    pengaturan: true,
  },
  admin: {
    overview: true,
    beranda: true,
    mobil: true,
    motor: true,
    kredit: true,
    pesanan: true,
    pengantaran: true,
    jual: true,
    kontak: true,
    notifikasi: true,
    tentang: true,
    lokasi: true,
    pengguna: false,
    role_akses: true,
    log_aktivitas: true,
    akun_password: true,
    pengaturan: false,
  },
  karyawan: {
    overview: true,
    beranda: false,
    mobil: true,
    motor: true,
    kredit: false,
    pesanan: true,
    pengantaran: true,
    jual: true,
    kontak: true,
    notifikasi: true,
    tentang: false,
    lokasi: false,
    pengguna: false,
    role_akses: false,
    log_aktivitas: false,
    akun_password: true,
    pengaturan: false,
  },
};

export function roleLabelToKey(label: DashRoleLabel): DashRoleKey {
  if (label === 'Super Admin') return 'super_admin';
  if (label === 'Admin') return 'admin';
  return 'karyawan';
}

export const INITIAL_DASH_USERS: DashUserAccount[] = [
  {
    id: 'usr-1',
    name: 'Gusmun Owner',
    username: 'superadmin',
    password: 'password123',
    email: 'gusmun25@gmail.com',
    phone: '08895096923',
    role: 'Super Admin',
    status: 'aktif',
    joinedDate: '12 Jan 2024',
    totalBookings: 0,
  },
  {
    id: 'usr-2',
    name: 'Admin Pengelola Web',
    username: 'admin',
    password: 'password123',
    email: 'admin@gusmun.id',
    phone: '0812-9000-4546',
    role: 'Admin',
    status: 'aktif',
    joinedDate: '04 Mar 2024',
    totalBookings: 0,
  },
  {
    id: 'usr-3',
    name: 'Rizal Mahendra',
    username: 'karyawan',
    password: 'password123',
    email: 'rizal.sales@gusmun.id',
    phone: '0813-2244-8899',
    role: 'Karyawan',
    status: 'aktif',
    joinedDate: '18 Mei 2024',
    totalBookings: 0,
  },
  {
    id: 'usr-4',
    name: 'Dian Pratama',
    username: 'dian.sales',
    password: 'password123',
    email: 'dian.sales@gusmun.id',
    phone: '0857-4122-9088',
    role: 'Karyawan',
    status: 'aktif',
    joinedDate: '02 Des 2026',
    totalBookings: 0,
  },
];

export const INITIAL_ACTIVITY_LOGS: DashActivityLog[] = [
  {
    id: 'log-1',
    actorName: 'Gusmun Owner',
    actorRole: 'Super Admin',
    action: 'Mengubah Hak Akses',
    category: 'akses',
    detail: 'Memperbarui akses modul Simulasi Kredit & Beranda untuk role Admin.',
    createdAtMs: now - 35 * 60 * 1000,
  },
  {
    id: 'log-2',
    actorName: 'Admin Pengelola Web',
    actorRole: 'Admin',
    action: 'Update Unit Katalog',
    category: 'katalog',
    detail: 'Memperbarui foto dan deskripsi Daihatsu Sigra 1.2 R 2019 di katalog mobil.',
    createdAtMs: now - 2 * HOUR,
  },
  {
    id: 'log-3',
    actorName: 'Rizal Mahendra',
    actorRole: 'Karyawan',
    action: 'Konfirmasi Jadwal',
    category: 'operasional',
    detail: 'Mengonfirmasi jadwal cek unit Bagus Prasetyo (besok pukul 10.00 WIB).',
    createdAtMs: now - 4 * HOUR,
  },
  {
    id: 'log-4',
    actorName: 'Admin Pengelola Web',
    actorRole: 'Admin',
    action: 'Ubah Banner Promo',
    category: 'konten',
    detail: 'Mengaktifkan banner promo gratis cek unit bersama mekanik & bantu balik nama.',
    createdAtMs: now - 1 * DAY,
  },
  {
    id: 'log-5',
    actorName: 'Gusmun Owner',
    actorRole: 'Super Admin',
    action: 'Login Dashboard',
    category: 'auth',
    detail: 'Masuk ke panel dashboard sebagai Super Admin.',
    createdAtMs: now - 1.5 * DAY,
  },
];

export const INITIAL_HERO_CONFIG: DashHeroConfig = {
  titleMain: 'Gusmun Jual Beli Mobil & Motor Second Cilacap, ',
  titleAccent: 'Lebih Aman & Terpercaya.',
  subtitle:
    'Pilihan mobil dan motor second berkualitas di Jl. Puter, Rawajarit, Menganti, Kesugihan, Cilacap yang terawat, surat-surat lengkap, pajak hidup, dan siap pakai dengan harga pasaran transparan.',
  announcementBanner:
    'Promo Akhir Tahun: Gratis cek unit bareng mekanik & bantu proses balik nama plat R Cilacap!',
  announcementActive: true,
  trustPoints: [
    'Unit Terawat & Bebas Tabrak',
    'Surat Lengkap & Pajak Hidup',
    'Bisa Cash, Kredit & Tukar Tambah',
  ],
};

export const INITIAL_CREDIT_CONFIG: DashCreditConfig = {
  defaultDpPercent: 25,
  adminFee: 1500000,
  insuranceRatePercent: 2.5,
  rates: {
    m3: 4.5,
    m6: 6.0,
    m12: 7.5,
  },
};

export const INITIAL_ABOUT_STATS: DashAboutStats = {
  unitsSold: '120+',
  ratingScore: '4.9/5',
  yearsExperience: '7 Thn',
  inspectionPoints: '150 Titik',
  headline: 'Kenapa Banyak Keluarga Cilacap Memilih Gusmun?',
  description:
    'Setiap unit mobil dan motor second yang masuk ke showroom kami melewati pengecekan fisik, mesin, dan keabsahan surat sebelum dipasarkan secara terbuka.',
};

export const INITIAL_LOCATION_CONFIG: DashLocationConfig = {
  address: 'Jl. Puter, Rawajarit, Menganti, Kec. Kesugihan, Kabupaten Cilacap, Jawa Tengah 53274',
  district: 'Kesugihan, Cilacap',
  mapQuery: 'Jl. Puter, Rawajarit, Menganti, Kesugihan, Cilacap, Jawa Tengah',
  latitude: '-7.6248',
  longitude: '109.1042',
  openHoursSummary: 'Buka Setiap Hari · 08.00 – 17.30 WIB',
  schedule: [
    { day: 'Senin', hours: '08.00 – 17.30 WIB', open: true },
    { day: 'Selasa', hours: '08.00 – 17.30 WIB', open: true },
    { day: 'Rabu', hours: '08.00 – 17.30 WIB', open: true },
    { day: 'Kamis', hours: '08.00 – 17.30 WIB', open: true },
    { day: 'Jumat', hours: '08.00 – 17.30 WIB', open: true },
    { day: 'Sabtu', hours: '08.00 – 17.30 WIB', open: true },
    { day: 'Minggu', hours: '09.00 – 16.30 WIB', open: true },
  ],
};

export const INITIAL_SITE_SETTINGS: DashSiteSettings = {
  brandName: 'Gusmun',
  tagline: 'Jual Mobil & Motor Second Cilacap',
  whatsappNumber: '+62 889-5096-923',
  showroomEmail: 'gusmun25@gmail.com',
  facebookHandle: 'Gusmun Showroom Cilacap',
  tiktokHandle: '@gusmun.cilacap',
  defaultLang: 'ID',
  marqueeEnabled: true,
  autoSlideHero: true,
  showWhatsAppWidget: true,
};
