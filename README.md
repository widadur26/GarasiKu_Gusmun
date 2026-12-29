## Fitur Utama

### 1. Website Publik (`/`)

- **Beranda Interaktif**: Hero banner dengan lengkungan ombak dua warna khas brand, slide foto kendaraan, serta animasi teks bergantian dengan gradasi bergerak mulus.
- **Katalog Mobil & Motor Second**: Filter kategori, pencarian cepat, badge tahun & harga, dan modal detail spesifikasi lengkap setiap unit.
- **Simulasi Kredit Real-Time**: Perhitungan cicilan indikatif berdasarkan harga unit, uang muka (DP), tenor, suku bunga flat, biaya admin, dan asuransi.
- **Form Tanpa Akun ke WhatsApp Owner**: Pemesanan jadwal cek unit, pengajuan jual/tukar tambah kendaraan, dan pesan kontak langsung diarahkan ke WhatsApp Owner (`08895096923`).
- **Peta Lokasi Showroom**: Integrasi Google Maps interaktif (dengan fallback Google Maps Embed apabila kuota atau API key belum aktif).
- **Multi-Bahasa & Mode Gelap/Terang**: Toggle bahasa (`ID` / `EN`) dan tema terang/gelap pada TopBar.
- **Animasi Scroll Halus**: Efek muncul teks dan kartu bertahap saat halaman digulir menggunakan Framer Motion.

### 2. Dashboard Admin Mandiri (`/masuk`)

- **Splash Intro Logo GM**: Animasi intro 3 detik sebelum menampilkan form login.
- **Kontrol Akses Berbasis Peran (RBAC)**: 3 level akun (`Super Admin`, `Admin`, `Karyawan`) dengan matriks hak akses per menu yang bisa diatur langsung.
- **16 Menu Lengkap** yang terbagi ke dalam 6 grup:
  - **Utama**: Analitik & Ringkasan (`overview`)
  - **Konten**: Beranda & Hero Banner (`beranda`)
  - **Katalog**: Katalog Mobil Bekas (`mobil`), Katalog Motor Bekas (`motor`), Simulasi Kredit (`kredit`)
  - **Operasional**: Pesanan & Jadwal Cek (`pesanan`), Jual / Tukar Tambah (`jual`), Pesan Kontak & WA (`kontak`), Notifikasi Live (`notifikasi`)
  - **Halaman**: Tentang & Testimoni (`tentang`), Lokasi & Jam Showroom (`lokasi`)
  - **Akses & Sistem**: Pengguna (`pengguna`), Role & Hak Akses (`role_akses`), Log Aktivitas (`log_aktivitas`), Akun & Password (`akun_password`), Pengaturan Sistem (`pengaturan`)

### 3. Aplikasi PWA — Dashboard Gusmun (`/unduh` atau `/download`)

- Halaman instalasi tersembunyi (tidak ditautkan di navbar, hero, maupun footer website publik).
- Nama aplikasi terpasang: **Dashboard Gusmun** (`Dash Gusmun`).
- Ketika dibuka dari layar utama HP/desktop, otomatis meluncurkan `/masuk` dalam mode layar penuh (`standalone`).
- Dilengkapi panduan instalasi Chrome/Edge/Safari dan tombol unduh pintasan `Dashboard-Gusmun.html`.

---

## Palet Warna Brand

| Peran Warna | Nama | Kode Hex |
| --- | --- | --- |
| Dasar Terang | White / Soft Mist | `#FFFFFF` / `#F6F9F9` |
| Primer | Deep Teal | `#0D5466` |
| Aksen | Warm Antique Gold | `#BC832A` |
| Dasar Gelap | Deep Teal-Slate | `#06181D` / `#082128` |

---

## Teknologi yang Digunakan

- **Frontend**: React 19, TypeScript, Vite 8
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`)
- **Animasi**: Framer Motion
- **Grafik & Visualisasi**: Recharts
- **Ikon**: Lucide React
- **Peta**: `@vis.gl/react-google-maps`
- **Database & Rules**: Firebase Firestore (`firebase` & `firestore.rules`)
- **PWA**: `vite-plugin-pwa` (Service Worker & Web App Manifest)

---

## Struktur Proyek

```text
.
├── .env.example                          # Template variabel lingkungan
├── .gitignore                            # Daftar file/folder yang diabaikan Git
├── bun.lock                              # Lockfile dependensi
├── eslint.config.mjs                     # Konfigurasi ESLint
├── firebase-applet-config.json           # Konfigurasi koneksi Firebase
├── firebase-blueprint.json               # Skema referensi koleksi Firestore
├── firestore.rules                       # Aturan keamanan Firestore
├── firestore.rules.test.ts               # Pengujian aturan keamanan Firestore
├── index.html                            # Entry point HTML, meta SEO & PWA
├── metadata.json                         # Metadata aplikasi
├── package.json                          # Script & daftar dependensi proyek
├── README.md                             # Dokumentasi proyek
├── security_spec.md                      # Spesifikasi keamanan akses data
├── tsconfig.json                         # Konfigurasi TypeScript
├── vite.config.ts                        # Konfigurasi Vite & VitePWA (Dashboard Gusmun)
├── public/                               # Aset statis publik
│   ├── apple-touch-icon.png              # Ikon iOS Home Screen (180×180)
│   ├── favicon.svg                       # Favicon logo GM
│   ├── pwa-192x192.png                   # Ikon PWA (192×192)
│   ├── pwa-512x512.png                   # Ikon PWA (512×512)
│   └── pwa-maskable-512x512.png          # Ikon maskable Android (512×512)
└── src/
    ├── main.tsx                          # Bootstrap React DOM
    ├── App.tsx                           # Router utama (/, /masuk, /unduh) & layout publik
    ├── index.css                         # Tailwind v4, font, variabel tema & animasi teks
    ├── firebase.ts                       # Inisialisasi & helper layanan Firebase Firestore
    ├── assets/
    │   └── images/                       # Foto asli unit mobil & motor showroom
    │       ├── avanza_silver_full_43_1797511186393.jpg
    │       ├── beat_biru_full_43_1797511190073.jpg
    │       ├── catalog_avanza_veloz_1797508021331.jpg
    │       ├── catalog_ninja_zx25r_1797508019087.jpg
    │       ├── hero_brio_rs_1797508018055.jpg
    │       ├── hero_hrv_rs_1797508019215.jpg
    │       ├── hero_nmax_turbo_1797508019329.jpg
    │       ├── hero_vespa_sprint_1797508020111.jpg
    │       ├── innova_hitam_full_43_1797511188917.jpg
    │       ├── sigra_r_full_43_1797511188017.jpg
    │       ├── used_avanza_cilacap_1797508959943.jpg
    │       ├── used_brio_cilacap_1797508959776.jpg
    │       ├── used_jazz_cilacap_1797508961082.jpg
    │       ├── used_nmax_cilacap_1797508960551.jpg
    │       ├── used_scoopy_cilacap_1797514327614.jpg
    │       ├── used_vario_cilacap_1797508960905.jpg
    │       └── used_vespa_cilacap_1797508961452.jpg
    ├── hooks/
    │   └── usePWAInstall.ts              # Hook deteksi install PWA, iframe & status online
    ├── data/
    │   ├── dashboardMockData.ts          # Struktur data, menu, role & data awal dashboard
    │   ├── ownerContact.ts               # Nomor WA Owner, formatter & validasi kontak
    │   ├── translations.ts               # Kamus teks multi-bahasa (ID / EN)
    │   └── vehicles.ts                   # Data katalog unit kendaraan default
    └── components/
        ├── TopBar.tsx                    # Bar atas: kontak, sosmed, toggle tema & bahasa
        ├── Navbar.tsx                    # Navigasi utama & tombol Jual Kendaraan
        ├── HeroSection.tsx               # Hero banner, lengkungan ombak & slider kendaraan
        ├── BrandMarquee.tsx              # Deretan logo merek kendaraan berjalan
        ├── CatalogSection.tsx            # Katalog mobil & motor dengan filter & pencarian
        ├── CreditSimulatorSection.tsx    # Kalkulator simulasi kredit interaktif
        ├── LocationSection.tsx           # Peta Google Maps & info alamat/jam operasional
        ├── AboutContactSection.tsx       # Profil showroom, testimoni & form kontak
        ├── ModalsAndFloatingWA.tsx       # Modal detail unit & tombol melayang WhatsApp
        ├── BookingAndAuthModals.tsx      # Modal booking jadwal cek & jual/tukar tambah
        ├── AppDownloadPage.tsx           # Halaman install PWA tersembunyi (/unduh)
        ├── ScrollReveal.tsx              # Komponen animasi muncul saat scroll
        ├── UnitBrandStamp.tsx            # Stempel/badge merek unit
        ├── Icons.tsx                     # Logo vector GM & ikon kustom
        ├── ErrorBoundary.tsx             # Penanganan error runtime React
        ├── AuthModal.tsx                 # Komponen autentikasi lama (opsional/arsip)
        ├── AdminDashboard.tsx            # Komponen dashboard lama (opsional/arsip)
        ├── AdminAnalyticsView.tsx        # Komponen analitik lama (opsional/arsip)
        └── dashboard/                    # Modul Dashboard Admin aktif (16 menu)
            ├── DashboardLoginScreen.tsx  # Splash intro GM 3 detik & form login
            ├── StandaloneDashboard.tsx   # Shell sidebar, topbar & router 16 menu
            ├── DashboardOverview.tsx     # Analitik, KPI & grafik ringkasan
            ├── DashboardVehiclesView.tsx # CRUD katalog mobil & motor bekas
            ├── DashboardOperationsViews.tsx # Pesanan, jual/tukar tambah, kontak & notifikasi
            ├── DashboardSiteViews.tsx    # Editor beranda, kredit, tentang, lokasi & pengaturan
            └── DashboardAccessViews.tsx  # Pengguna, matriks role/RBAC, log & ubah password
```

---

## Rute Aplikasi

| Rute | Keterangan | Visibilitas |
| --- | --- | --- |
| `/` | Website showroom publik | Publik |
| `/masuk` | Halaman login & panel admin 16 menu | Tersembunyi (akses langsung URL) |
| `/unduh` atau `/download` | Halaman install aplikasi PWA **Dashboard Gusmun** | Tersembunyi (tidak tampil di web) |

---

## Akun Awal Dashboard (`/masuk`)

| Role | Username | Password Default | Akses |
| --- | --- | --- | --- |
| Super Admin | `superadmin` | `password123` | Akses penuh semua 16 menu |
| Admin | `admin` | `password123` | Operasional & katalog sesuai matriks role |
| Karyawan | `karyawan` | `password123` | Akses terbatas sesuai matriks role |

> **Catatan Keamanan:** Segera ubah seluruh password default melalui menu **Akun & Password** atau **Pengguna** sebelum digunakan di lingkungan produksi.

---

## Panduan Instalasi & Menjalankan Lokal

### Prasyarat

- **Node.js** versi `20+` (disarankan LTS)
- **npm** atau **bun**

### 1. Clone Repositori

```bash
git clone https://github.com/USERNAME/NAMA-REPO.git
cd NAMA-REPO
```

### 2. Instal Dependensi

```bash
npm install
```

### 3. Konfigurasi Variabel Lingkungan

Salin file `.env.example` menjadi `.env`:

```bash
cp .env.example .env
```

Lalu isi nilainya:

```env
VITE_GOOGLE_MAPS_API_KEY="YOUR_GOOGLE_MAPS_API_KEY"
APP_URL="http://localhost:3000"
```

### 4. Jalankan Mode Pengembangan

```bash
npm run dev
```

Aplikasi berjalan di `http://localhost:3000`.

### 5. Build & Cek Tipe TypeScript

```bash
npm run lint     # Menjalankan tsc --noEmit
npm run build    # Build produksi ke folder dist/
npm run preview  # Pratinjau hasil build produksi
```

---

## Deployment (Produksi)

1. Build aplikasi menggunakan perintah:
   ```bash
   npm run build
   ```
2. Arahkan hosting statis (misalnya **Vercel**, **Netlify**, atau **Cloudflare Pages**) ke folder output `dist/`.
3. Pastikan aturan **SPA Rewrite** aktif agar semua rute (`/masuk`, `/unduh`, `/download`) diarahkan ke `index.html`.
   - **Vercel (`vercel.json`)**:
     ```json
     {
       "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
     }
     ```
   - **Netlify (`public/_redirects`)**:
     ```text
     /* /index.html 200
     ```
4. Atur variabel lingkungan `VITE_GOOGLE_MAPS_API_KEY` pada pengaturan hosting Anda.
5. Gunakan **HTTPS** agar fitur instalasi PWA (**Dashboard Gusmun**) aktif di Chrome, Edge, dan Safari.

---

## Kontak Showroom

- **Nama Showroom**: Gusmun Jual Mobil & Motor Second Cilacap
- **WhatsApp / Telepon**: `+62 889-5096-923` (`08895096923`)
- **Email**: `gusmun25@gmail.com`

---

## Lisensi

Hak cipta © Gusmun Jual Mobil & Motor Second Cilacap. Seluruh hak dilindungi.
