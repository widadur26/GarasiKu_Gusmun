export type VehicleCategory = 'car' | 'motorcycle';
export type VehicleAvailability = 'tersedia' | 'dipesan' | 'terjual';

export interface VehicleUnit {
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
  highlightEn: string;
  captionId: string;
  captionEn: string;
  image: string;
  featuredInHero?: boolean;
  availability?: VehicleAvailability;
  inspectionSummary: {
    exterior: string;
    engine: string;
    chassis: string;
    documents: string;
  };
}

export const VEHICLE_UNITS: VehicleUnit[] = [
  {
    id: 'daihatsu-sigra-r-2019',
    name: 'Daihatsu Sigra 1.2 R 2019',
    brand: 'Daihatsu',
    year: 2019,
    category: 'car',
    bodyType: 'MPV 7-Seater',
    price: 112000000,
    mileageKm: 58400,
    transmission: 'Manual 5-Speed',
    fuel: 'Bensin',
    location: 'Rawajarit, Menganti',
    plateCode: 'R Cilacap',
    taxValidUntil: 'Jun 2029',
    highlightId: 'Warna abu-abu metalik mulus, velg two-tone, kabin 3 baris irit BBM',
    highlightEn: 'Clean metallic grey MPV, two-tone alloy rims, economical 7-seater',
    captionId: 'Daihatsu Sigra 1.2 R 2019 – Abu-Abu Metalik Mulus & Siap Pakai',
    captionEn: 'Daihatsu Sigra 1.2 R 2019 – Clean Metallic Grey 7-Seater',
    image: '/src/assets/images/sigra_r_full_43_1797511188017.jpg',
    featuredInHero: true,
    inspectionSummary: {
      exterior: 'Cat abu-abu metalik mulus, fog lamp chrome rapi, bebas tabrak',
      engine: 'Mesin 1.2 Dual VVT-i kering halus, irit bahan bakar',
      chassis: 'Kaki-kaki senyap, velg two-tone rapi & ban masih tebal',
      documents: 'BPKB, STNK & faktur lengkap asli, pajak hidup',
    },
  },
  {
    id: 'toyota-avanza-g-silver',
    name: 'Toyota Avanza 1.3 G VVT-i 2010',
    brand: 'Toyota',
    year: 2010,
    category: 'car',
    bodyType: 'MPV 7-Seater',
    price: 88000000,
    mileageKm: 118500,
    transmission: 'Manual 5-Speed',
    fuel: 'Bensin',
    location: 'Rawajarit, Menganti',
    plateCode: 'R 1343 BW',
    taxValidUntil: 'Sep 2027',
    highlightId: 'Plat R lokal, warna silver kinclong, AC double blower dingin & terawat',
    highlightEn: 'Local R plate, crisp silver finish, cold double-blower AC',
    captionId: 'Toyota Avanza 1.3 G Silver 2010 – Plat R Lokal & Terawat',
    captionEn: 'Toyota Avanza 1.3 G Silver 2010 – Local R Plate & Well Kept',
    image: '/src/assets/images/avanza_silver_full_43_1797511186393.jpg',
    featuredInHero: true,
    inspectionSummary: {
      exterior: 'Bodi silver rapi, lampu depan jernih, spion & handle chrome utuh',
      engine: 'Mesin 1.3 VVT-i bandel & kering, kopling empuk siap luar kota',
      chassis: 'Kaki-kaki empuk tidak glodakan, ban tebal siap pakai',
      documents: 'Plat R 1343 BW, BPKB & STNK lengkap, pajak aktif 09·27',
    },
  },
  {
    id: 'toyota-innova-g-hitam',
    name: 'Toyota Kijang Innova 2.0 G 2006',
    brand: 'Toyota',
    year: 2006,
    category: 'car',
    bodyType: 'MPV 7-Seater',
    price: 96000000,
    mileageKm: 142000,
    transmission: 'Manual 5-Speed',
    fuel: 'Bensin',
    location: 'Rawajarit, Menganti',
    plateCode: 'R 1588 KT',
    taxValidUntil: 'Jan 2028',
    highlightId: 'Plat R Cilacap, kabin lega nyaman untuk keluarga besar, mesin halus',
    highlightEn: 'Local R Cilacap plate, spacious family cabin, smooth reliable engine',
    captionId: 'Toyota Kijang Innova G Hitam 2006 – Plat R Cilacap & Kabin Lega',
    captionEn: 'Toyota Kijang Innova G Black 2006 – Local Cilacap Plate & Spacious',
    image: '/src/assets/images/innova_hitam_full_43_1797511188917.jpg',
    featuredInHero: true,
    inspectionSummary: {
      exterior: 'Cat hitam elegan rapi, talang air & spion chrome lengkap',
      engine: 'Mesin 2.0 VVT-i bertenaga & halus, radiator sehat anti overheat',
      chassis: 'Suspensi empuk khas Innova, sasis utuh bebas karat',
      documents: 'Plat R 1588 KT, surat lengkap asli siap balik nama',
    },
  },
  {
    id: 'honda-beat-fi-biru',
    name: 'Honda BeAT FI eSP 2016',
    brand: 'Honda',
    year: 2016,
    category: 'motorcycle',
    bodyType: 'Matic Harian',
    price: 10500000,
    mileageKm: 34600,
    transmission: 'Automatic V-Matic',
    fuel: 'Bensin',
    location: 'Rawajarit, Menganti',
    plateCode: 'R 6191 NG',
    taxValidUntil: 'Feb 2030',
    highlightId: 'Plat R Cilacap pajak panjang 02·30, mesin irit halus & siap pakai',
    highlightEn: 'Local R Cilacap plate with long tax 02·30, super fuel-efficient commuter',
    captionId: 'Honda BeAT FI Biru Putih 2016 – Plat R Cilacap & Pajak Panjang',
    captionEn: 'Honda BeAT FI Blue White 2016 – Local R Plate & Long Tax',
    image: '/src/assets/images/beat_biru_full_43_1797511190073.jpg',
    featuredInHero: true,
    inspectionSummary: {
      exterior: 'Bodi biru putih mulus, striping rapi, lampu & sein terang normal',
      engine: 'Mesin 110cc eSP injeksi halus, irit bensin, starter langsung hidup',
      chassis: 'Shock nyaman, rem pakem, ban depan belakang masih layak pakai',
      documents: 'Plat R 6191 NG, BPKB & STNK lengkap, kaleng panjang 02·30',
    },
  },
  {
    id: 'honda-brio-rs-2019',
    name: 'Honda Brio RS CVT 2019',
    brand: 'Honda',
    year: 2019,
    category: 'car',
    bodyType: 'Hatchback',
    price: 89000000,
    mileageKm: 52400,
    transmission: 'CVT Automatic',
    fuel: 'Bensin',
    location: 'Kesugihan, Cilacap',
    plateCode: 'R Cilacap',
    taxValidUntil: 'Okt 2027',
    highlightId: 'Pemakaian pribadi terawat, AC dingin & mesin kering siap pakai',
    highlightEn: 'Well-kept personal daily driver, cold AC & dry engine ready to drive',
    captionId: 'Honda Brio RS 2019 – Second Terawat & Siap Pakai',
    captionEn: 'Honda Brio RS 2019 – Well Maintained Used Unit',
    image: '/src/assets/images/used_brio_cilacap_1797508959776.jpg',
    featuredInHero: false,
    inspectionSummary: {
      exterior: 'Bodi kaleng mulus pemakaian wajar, bebas bekas tabrak',
      engine: 'Mesin 1.2 i-VTEC halus kering, oli & CVT baru servis',
      chassis: 'Kaki-kaki senyap, ban masih tebal 80%, bebas banjir',
      documents: 'BPKB, STNK & faktur lengkap asli, pajak hidup panjang',
    },
  },
  {
    id: 'yamaha-nmax-155-2020',
    name: 'Yamaha NMAX 155 2020',
    brand: 'Yamaha',
    year: 2020,
    category: 'motorcycle',
    bodyType: 'Maxi Scooter',
    price: 21800000,
    mileageKm: 24800,
    transmission: 'Automatic CVT',
    fuel: 'Bensin',
    location: 'Rawajarit, Menganti',
    plateCode: 'R Cilacap',
    taxValidUntil: 'Agu 2027',
    highlightId: 'Mesin Blue Core 155 halus, CVT nyaman, bodi orisinil',
    highlightEn: 'Smooth Blue Core 155 engine, comfortable CVT, original body panels',
    captionId: 'Yamaha NMAX 155 2020 – Mesin Halus & Pajak Hidup',
    captionEn: 'Yamaha NMAX 155 2020 – Smooth Engine & Active Tax',
    image: '/src/assets/images/used_nmax_cilacap_1797508960551.jpg',
    featuredInHero: false,
    inspectionSummary: {
      exterior: 'Bodi matte black pemakaian normal wajar, rangka lurus',
      engine: 'Mesin kering standar pabrik, tarikan responsif bebas gredeg',
      chassis: 'Shock belakang empuk, disc brake & kampas rem masih tebal',
      documents: 'STNK, BPKB & faktur lengkap tangan pertama, pajak aktif',
    },
  },
  {
    id: 'honda-jazz-rs-2018',
    name: 'Honda Jazz RS GK5 CVT 2018',
    brand: 'Honda',
    year: 2018,
    category: 'car',
    bodyType: 'Hatchback',
    price: 78000000,
    mileageKm: 61500,
    transmission: 'CVT Paddle Shift',
    fuel: 'Bensin',
    location: 'Kesugihan, Cilacap',
    plateCode: 'R Cilacap',
    taxValidUntil: 'Sep 2027',
    highlightId: 'Unit favorit anak muda, velg rapi, interior bersih wangi',
    highlightEn: 'Popular sporty hatchback, tidy alloy wheels, clean cabin',
    captionId: 'Honda Jazz RS 2018 – Mulus, Kaki-Kaki Senyap',
    captionEn: 'Honda Jazz RS 2018 – Clean Condition & Tight Suspension',
    image: '/src/assets/images/used_jazz_cilacap_1797508961082.jpg',
    featuredInHero: false,
    inspectionSummary: {
      exterior: 'Cat merah Rallye kilap merata, bebas bekas tabrak depan/belakang',
      engine: 'Mesin 1.5 i-VTEC bertenaga, paddle shift bekerja normal',
      chassis: 'Rack steer normal, ban depan belakang masih layak jauh',
      documents: 'Surat-surat lengkap asli, kunci serep ada',
    },
  },
  {
    id: 'honda-vario-150-2021',
    name: 'Honda Vario 150 eSP 2021',
    brand: 'Honda',
    year: 2021,
    category: 'motorcycle',
    bodyType: 'Matic Harian',
    price: 18800000,
    mileageKm: 19400,
    transmission: 'Automatic V-Matic',
    fuel: 'Bensin',
    location: 'Kesugihan, Cilacap',
    plateCode: 'R Cilacap',
    taxValidUntil: 'Jul 2027',
    highlightId: 'Keyless aktif, irit bahan bakar, sangat cocok untuk harian',
    highlightEn: 'Smart key active, fuel-efficient, ideal everyday commuter',
    captionId: 'Honda Vario 150 2021 – Irit & Siap Pakai Harian',
    captionEn: 'Honda Vario 150 2021 – Economical Daily Scooter',
    image: '/src/assets/images/used_vario_cilacap_1797508960905.jpg',
    featuredInHero: false,
    inspectionSummary: {
      exterior: 'Bodi merah doff terawat, lampu full LED terang',
      engine: 'Mesin 150cc halus irit, starter ACG senyap',
      chassis: 'Suspensi depan kering, ban tubeless masih tebal',
      documents: 'BPKB & STNK lengkap, pajak hidup atas nama pribadi',
    },
  },
  {
    id: 'honda-scoopy-stylish-2021',
    name: 'Honda Scoopy Stylish 110 eSP 2021',
    brand: 'Honda',
    year: 2021,
    category: 'motorcycle',
    bodyType: 'Matic Retro',
    price: 16800000,
    mileageKm: 21400,
    transmission: 'Automatic V-Matic',
    fuel: 'Bensin',
    location: 'Rawajarit, Menganti',
    plateCode: 'Jateng · Siap Balik Nama',
    taxValidUntil: 'Des 2027',
    highlightId: 'Warna krem stylish jok coklat, mesin 110cc eSP irit halus & siap pakai harian',
    highlightEn: 'Stylish matte cream with brown seat, fuel-efficient 110cc eSP engine ready daily',
    captionId: 'Honda Scoopy Stylish 2021 – Second Terawat & Irit BBM',
    captionEn: 'Honda Scoopy Stylish 2021 – Well Kept Used Scooter',
    image: '/src/assets/images/used_scoopy_cilacap_1797514327614.jpg',
    featuredInHero: false,
    inspectionSummary: {
      exterior: 'Bodi krem doff pemakaian wajar terawat, jok coklat utuh, lampu LED terang',
      engine: 'Mesin 110cc eSP halus kering, starter ACG senyap, sangat irit BBM',
      chassis: 'Kaki-kaki empuk, rem depan cakram pakem, ban depan belakang masih tebal',
      documents: 'BPKB, STNK & faktur lengkap asli, pajak aktif siap bantu balik nama',
    },
  },
];

export function formatIDR(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat('id-ID').format(num);
}
