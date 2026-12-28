import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  User,
  createUserWithEmailAndPassword,
  getAuth,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  Timestamp,
  Unsubscribe,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import {
  VehicleAvailability,
  VehicleCategory,
  VehicleUnit,
} from './data/vehicles';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const BOOTSTRAP_ADMIN_EMAILS = [
  'ngajibandungan@gmail.com',
  'gusmun25@gmail.com',
] as const;

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Startup connectivity validation (per Firebase integration guidelines)
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

// ==================== Types ====================
export type PaymentMethod = 'cash' | 'kredit' | 'tukar_tambah';
export type BookingStatus = 'menunggu' | 'dikonfirmasi' | 'selesai' | 'dibatalkan';
export type SellRequestStatus = 'baru' | 'ditinjau' | 'selesai' | 'ditolak';
export type ContactMessageStatus = 'baru' | 'dibaca' | 'dibalas';
export type AdminNotificationType =
  | 'booking'
  | 'sell_request'
  | 'contact'
  | 'testimonial'
  | 'system';

export interface VehicleBookingRecord {
  id: string;
  userId: string;
  customerName: string;
  customerPhone: string;
  vehicleId: string;
  vehicleName: string;
  vehiclePrice: number;
  paymentMethod: PaymentMethod;
  visitDate: string;
  notes?: string;
  adminNote?: string;
  status: BookingStatus;
  createdAtMs: number;
}

export interface SellRequestRecord {
  id: string;
  userId: string;
  vehicleType: VehicleCategory;
  brandModel: string;
  year: number;
  mileageText?: string;
  city?: string;
  whatsapp: string;
  status: SellRequestStatus;
  createdAtMs: number;
}

export interface ContactMessageRecord {
  id: string;
  userId: string;
  senderName: string;
  senderPhone: string;
  message: string;
  status: ContactMessageStatus;
  createdAtMs: number;
}

export interface TestimonialRecord {
  id: string;
  userId: string;
  authorName: string;
  area: string;
  vehicleBought: string;
  rating: number;
  quote: string;
  isPublic: boolean;
  createdAtMs: number;
  isCommunitySubmitted?: boolean;
}

export interface VehicleListingRecord {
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
  featuredInHero: boolean;
  isPublished: boolean;
  availability: VehicleAvailability;
  exteriorNote: string;
  engineNote: string;
  chassisNote: string;
  documentsNote: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface SiteConfigRecord {
  heroTitleMain: string;
  heroTitleAccent: string;
  heroSubtitle: string;
  whatsappNumber: string;
  showroomEmail: string;
  openHours: string;
  showroomAddress: string;
  unitsSoldStat: string;
  announcementBanner: string;
  announcementActive: boolean;
  updatedAtMs?: number;
}

export interface AdminNotificationRecord {
  id: string;
  type: AdminNotificationType;
  title: string;
  body: string;
  relatedId?: string;
  createdByUid: string;
  isRead: boolean;
  createdAtMs: number;
}

export const DEFAULT_SITE_CONFIG: SiteConfigRecord = {
  heroTitleMain: 'Gusmun Jual Beli Mobil & Motor Second Cilacap, ',
  heroTitleAccent: 'Lebih Aman & Terpercaya.',
  heroSubtitle:
    'Pilihan mobil dan motor second berkualitas di Jl. Puter, Rawajarit, Menganti, Kesugihan, Cilacap yang terawat, surat-surat lengkap, pajak hidup, dan siap pakai dengan harga pasaran transparan.',
  whatsappNumber: '+62 889-5096-923',
  showroomEmail: 'gusmun25@gmail.com',
  openHours: 'Buka Setiap Hari · 08.00 – 17.30 WIB',
  showroomAddress:
    'Jl. Puter, Rawajarit, Menganti, Kec. Kesugihan, Kabupaten Cilacap, Jawa Tengah 53274',
  unitsSoldStat: '120+',
  announcementBanner:
    'Promo Bulan Ini: Gratis cek unit bareng mekanik & bantu proses balik nama plat R Cilacap!',
  announcementActive: false,
};

// ==================== Helpers ====================
function generateSafeId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
  return `${prefix}_${rand}`;
}

function sanitizeText(input: string, maxLen: number): string {
  return input.trim().replace(/\s+/g, ' ').slice(0, maxLen);
}

function sanitizePhone(input: string): string {
  return input.replace(/[^0-9+\-\s()]/g, '').trim().slice(0, 25);
}

function sanitizeSafeId(input: string, maxLen = 80): string {
  return input.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, maxLen);
}

function timestampToMs(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (
    val &&
    typeof val === 'object' &&
    'toMillis' in val &&
    typeof (val as { toMillis: () => number }).toMillis === 'function'
  ) {
    return (val as { toMillis: () => number }).toMillis();
  }
  return Date.now();
}

export function mapListingToVehicleUnit(rec: VehicleListingRecord): VehicleUnit {
  return {
    id: rec.id,
    name: rec.name,
    brand: rec.brand,
    year: rec.year,
    category: rec.category,
    bodyType: rec.bodyType,
    price: rec.price,
    mileageKm: rec.mileageKm,
    transmission: rec.transmission,
    fuel: rec.fuel,
    location: rec.location,
    plateCode: rec.plateCode,
    taxValidUntil: rec.taxValidUntil,
    highlightId: rec.highlightId,
    highlightEn: rec.highlightEn,
    captionId: rec.captionId,
    captionEn: rec.captionEn,
    image: rec.image,
    featuredInHero: rec.featuredInHero,
    availability: rec.availability,
    inspectionSummary: {
      exterior: rec.exteriorNote,
      engine: rec.engineNote,
      chassis: rec.chassisNote,
      documents: rec.documentsNote,
    },
  };
}

// ==================== Auth & Admin Role Check ====================
export function mapAuthErrorMessage(err: unknown, lang: 'ID' | 'EN' = 'ID'): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: string }).code)
      : '';

  if (lang === 'EN') {
    switch (code) {
      case 'auth/operation-not-allowed':
        return 'Email/Password login is not enabled yet in Firebase Console. Please enable Email/Password under Authentication → Sign-in method, or use Google Sign-In.';
      case 'auth/email-already-in-use':
        return 'This email is already registered. Please sign in or reset your password.';
      case 'auth/invalid-email':
        return 'Please enter a valid email address.';
      case 'auth/weak-password':
        return 'Password is too weak. Use at least 6 characters.';
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'Incorrect email or password. Please check your credentials and try again.';
      case 'auth/too-many-requests':
        return 'Too many attempts. Please wait a moment and try again.';
      case 'auth/popup-closed-by-user':
      case 'auth/cancelled-popup-request':
        return '';
      default:
        return 'Authentication failed. Please check your details and try again.';
    }
  }

  switch (code) {
    case 'auth/operation-not-allowed':
      return 'Login Email & Password belum diaktifkan di Firebase Console. Aktifkan di Authentication → Sign-in method → Email/Password, atau gunakan Masuk dengan Google.';
    case 'auth/email-already-in-use':
      return 'Email ini sudah terdaftar. Silakan masuk menggunakan password Anda atau klik Lupa Password.';
    case 'auth/invalid-email':
      return 'Format alamat email tidak valid.';
    case 'auth/weak-password':
      return 'Password terlalu lemah. Gunakan minimal 6 karakter kombinasi huruf & angka.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Email atau password salah. Pastikan ejaan benar atau daftar akun baru terlebih dahulu.';
    case 'auth/too-many-requests':
      return 'Terlalu banyak percobaan login. Mohon tunggu beberapa saat lalu coba lagi.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return '';
    default:
      return 'Gagal memproses autentikasi. Periksa koneksi internet dan data Anda lalu coba lagi.';
  }
}

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  await upsertUserProfile(result.user);
  return result.user;
}

export async function signInWithEmail(email: string, password: string): Promise<User> {
  const cleanEmail = email.trim().toLowerCase();
  const result = await signInWithEmailAndPassword(auth, cleanEmail, password);
  if (result.user.emailVerified) {
    await upsertUserProfile(result.user);
  }
  return result.user;
}

export async function registerWithEmail(
  displayName: string,
  email: string,
  password: string,
): Promise<{ user: User; verificationSent: boolean }> {
  const cleanEmail = email.trim().toLowerCase();
  const cleanName = sanitizeText(displayName, 80);
  const result = await createUserWithEmailAndPassword(auth, cleanEmail, password);

  if (cleanName) {
    await updateProfile(result.user, { displayName: cleanName });
  }

  let verificationSent = false;
  try {
    await sendEmailVerification(result.user);
    verificationSent = true;
  } catch (err) {
    console.warn('Could not send verification email automatically:', err);
  }

  return { user: result.user, verificationSent };
}

export async function resendVerificationEmail(user: User): Promise<void> {
  await sendEmailVerification(user);
}

export async function resetPasswordByEmail(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email.trim().toLowerCase());
}

export async function reloadCurrentUser(): Promise<User | null> {
  if (!auth.currentUser) return null;
  await reload(auth.currentUser);
  await auth.currentUser.getIdToken(true);
  if (auth.currentUser.emailVerified) {
    await upsertUserProfile(auth.currentUser);
  }
  return auth.currentUser;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

export async function checkIsAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  const emailLower = (user.email || '').trim().toLowerCase();
  if ((BOOTSTRAP_ADMIN_EMAILS as readonly string[]).includes(emailLower)) {
    return true;
  }
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function upsertUserProfile(user: User, phone?: string): Promise<void> {
  if (!user.uid || !user.email || !user.emailVerified) return;
  const userPath = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);

  try {
    const snap = await getDoc(ref);
    const displayName = sanitizeText(
      user.displayName || user.email.split('@')[0] || 'Pelanggan',
      80,
    );
    const email = user.email.trim().slice(0, 120);
    const photoURL = user.photoURL ? user.photoURL.slice(0, 500) : undefined;
    const cleanPhone = phone ? sanitizePhone(phone) : undefined;

    if (!snap.exists()) {
      const createPayload: Record<string, unknown> = {
        uid: user.uid,
        displayName,
        email,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (photoURL) createPayload.photoURL = photoURL;
      if (cleanPhone) createPayload.phone = cleanPhone;
      await setDoc(ref, createPayload);
    } else {
      const updatePayload: Record<string, unknown> = {
        displayName,
        email,
        updatedAt: serverTimestamp(),
      };
      if (photoURL) updatePayload.photoURL = photoURL;
      if (cleanPhone) updatePayload.phone = cleanPhone;
      await updateDoc(ref, updatePayload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

// ==================== Notifications Helper & Admin Feed ====================
export interface CreateNotificationInput {
  type: AdminNotificationType;
  title: string;
  body: string;
  relatedId?: string;
}

export async function createAdminNotification(
  user: User,
  input: CreateNotificationInput,
): Promise<void> {
  if (!user.uid || !user.emailVerified) return;
  const notifId = generateSafeId('ntf');
  const title = sanitizeText(input.title, 100);
  const body = sanitizeText(input.body, 260);
  const relatedId = input.relatedId ? sanitizeSafeId(input.relatedId, 128) : '';

  if (title.length < 2 || body.length < 2) return;

  const payload: Record<string, unknown> = {
    type: input.type,
    title,
    body,
    createdByUid: user.uid,
    isRead: false,
    createdAt: serverTimestamp(),
  };
  if (relatedId) {
    payload.relatedId = relatedId;
  }

  try {
    await setDoc(doc(db, 'notifications', notifId), payload);
  } catch (err) {
    console.warn('Notification emit skipped:', err);
  }
}

export function subscribeAdminNotifications(
  onData: (items: AdminNotificationRecord[]) => void,
  onError?: (err: unknown) => void,
): Unsubscribe {
  const q = query(collection(db, 'notifications'), limit(35));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: AdminNotificationRecord[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          type: (data.type as AdminNotificationType) || 'system',
          title: String(data.title || ''),
          body: String(data.body || ''),
          relatedId: typeof data.relatedId === 'string' ? data.relatedId : undefined,
          createdByUid: String(data.createdByUid || ''),
          isRead: Boolean(data.isRead),
          createdAtMs: timestampToMs(data.createdAt),
        };
      });
      items.sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(items);
    },
    (err) => {
      if (onError) onError(err);
      else console.error('Admin notifications listener error:', err);
    },
  );
}

export async function markNotificationReadAdmin(
  notifId: string,
  isRead: boolean,
): Promise<void> {
  const path = `notifications/${notifId}`;
  try {
    await updateDoc(doc(db, 'notifications', notifId), { isRead });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function markAllNotificationsReadAdmin(notifIds: string[]): Promise<void> {
  if (notifIds.length === 0) return;
  try {
    const batch = writeBatch(db);
    notifIds.slice(0, 40).forEach((id) => {
      batch.update(doc(db, 'notifications', id), { isRead: true });
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, 'notifications');
  }
}

export async function deleteNotificationAdmin(notifId: string): Promise<void> {
  const path = `notifications/${notifId}`;
  try {
    await deleteDoc(doc(db, 'notifications', notifId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ==================== Global Site Settings (/siteSettings/main) ====================
export async function fetchSiteConfig(): Promise<SiteConfigRecord | null> {
  try {
    const snap = await getDoc(doc(db, 'siteSettings', 'main'));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      heroTitleMain: String(data.heroTitleMain || DEFAULT_SITE_CONFIG.heroTitleMain),
      heroTitleAccent: String(data.heroTitleAccent || DEFAULT_SITE_CONFIG.heroTitleAccent),
      heroSubtitle: String(data.heroSubtitle || DEFAULT_SITE_CONFIG.heroSubtitle),
      whatsappNumber: String(data.whatsappNumber || DEFAULT_SITE_CONFIG.whatsappNumber),
      showroomEmail: String(data.showroomEmail || DEFAULT_SITE_CONFIG.showroomEmail),
      openHours: String(data.openHours || DEFAULT_SITE_CONFIG.openHours),
      showroomAddress: String(data.showroomAddress || DEFAULT_SITE_CONFIG.showroomAddress),
      unitsSoldStat: String(data.unitsSoldStat || DEFAULT_SITE_CONFIG.unitsSoldStat),
      announcementBanner: String(data.announcementBanner || ''),
      announcementActive: Boolean(data.announcementActive),
      updatedAtMs: timestampToMs(data.updatedAt),
    };
  } catch (err) {
    console.warn('Could not load siteSettings/main, using defaults:', err);
    return null;
  }
}

export async function saveSiteConfigAdmin(
  input: Omit<SiteConfigRecord, 'updatedAtMs'>,
): Promise<SiteConfigRecord> {
  const path = 'siteSettings/main';
  const clean: Omit<SiteConfigRecord, 'updatedAtMs'> = {
    heroTitleMain: sanitizeText(input.heroTitleMain, 120),
    heroTitleAccent: sanitizeText(input.heroTitleAccent, 80),
    heroSubtitle: sanitizeText(input.heroSubtitle, 360),
    whatsappNumber: sanitizePhone(input.whatsappNumber),
    showroomEmail: sanitizeText(input.showroomEmail, 120),
    openHours: sanitizeText(input.openHours, 120),
    showroomAddress: sanitizeText(input.showroomAddress, 200),
    unitsSoldStat: sanitizeText(input.unitsSoldStat, 20),
    announcementBanner: sanitizeText(input.announcementBanner, 200),
    announcementActive: Boolean(input.announcementActive),
  };

  try {
    await setDoc(doc(db, 'siteSettings', 'main'), {
      ...clean,
      updatedAt: serverTimestamp(),
    });
    return { ...clean, updatedAtMs: Date.now() };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// ==================== Dynamic Vehicles CRUD (/vehicles) ====================
export interface SaveVehicleInput {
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
  featuredInHero: boolean;
  isPublished: boolean;
  availability: VehicleAvailability;
  exteriorNote: string;
  engineNote: string;
  chassisNote: string;
  documentsNote: string;
}

function docToVehicleListing(id: string, data: Record<string, unknown>): VehicleListingRecord {
  return {
    id,
    name: String(data.name || ''),
    brand: String(data.brand || ''),
    year: Math.round(Number(data.year || 2020)),
    category: (data.category as VehicleCategory) || 'car',
    bodyType: String(data.bodyType || ''),
    price: Number(data.price || 1000000),
    mileageKm: Math.round(Number(data.mileageKm || 0)),
    transmission: String(data.transmission || ''),
    fuel: String(data.fuel || 'Bensin'),
    location: String(data.location || 'Rawajarit, Menganti'),
    plateCode: String(data.plateCode || 'R Cilacap'),
    taxValidUntil: String(data.taxValidUntil || '2027'),
    highlightId: String(data.highlightId || ''),
    highlightEn: String(data.highlightEn || ''),
    captionId: String(data.captionId || ''),
    captionEn: String(data.captionEn || ''),
    image: String(data.image || ''),
    featuredInHero: Boolean(data.featuredInHero),
    isPublished: Boolean(data.isPublished),
    availability: (data.availability as VehicleAvailability) || 'tersedia',
    exteriorNote: String(data.exteriorNote || ''),
    engineNote: String(data.engineNote || ''),
    chassisNote: String(data.chassisNote || ''),
    documentsNote: String(data.documentsNote || ''),
    createdAtMs: timestampToMs(data.createdAt),
    updatedAtMs: timestampToMs(data.updatedAt),
  };
}

export async function fetchPublishedVehicles(): Promise<VehicleListingRecord[]> {
  try {
    const q = query(
      collection(db, 'vehicles'),
      where('isPublished', '==', true),
      limit(50),
    );
    const snapshot = await getDocs(q);
    const items = snapshot.docs.map((d) =>
      docToVehicleListing(d.id, d.data() as Record<string, unknown>),
    );
    return items.sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (err) {
    console.warn('Could not load published vehicles, falling back to bundled units:', err);
    return [];
  }
}

export async function fetchAllVehiclesAdmin(): Promise<VehicleListingRecord[]> {
  const path = 'vehicles';
  try {
    const q = query(collection(db, path), limit(60));
    const snapshot = await getDocs(q);
    const items = snapshot.docs.map((d) =>
      docToVehicleListing(d.id, d.data() as Record<string, unknown>),
    );
    return items.sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveVehicleAdmin(
  input: SaveVehicleInput,
  existingId?: string,
): Promise<VehicleListingRecord> {
  const vehicleId = existingId ? sanitizeSafeId(existingId, 80) : generateSafeId('veh');
  const path = `vehicles/${vehicleId}`;

  const cleanPayload = {
    name: sanitizeText(input.name, 120),
    brand: sanitizeText(input.brand, 50),
    year: Math.min(Math.max(Math.round(Number(input.year) || 2020), 1980), 2030),
    category: input.category,
    bodyType: sanitizeText(input.bodyType, 50),
    price: Math.min(Math.max(Math.round(Number(input.price) || 10000000), 1000000), 5000000000),
    mileageKm: Math.min(Math.max(Math.round(Number(input.mileageKm) || 0), 0), 2000000),
    transmission: sanitizeText(input.transmission, 50),
    fuel: sanitizeText(input.fuel, 30),
    location: sanitizeText(input.location, 80),
    plateCode: sanitizeText(input.plateCode, 40),
    taxValidUntil: sanitizeText(input.taxValidUntil, 30),
    highlightId: sanitizeText(input.highlightId, 220),
    highlightEn: sanitizeText(input.highlightEn || input.highlightId, 220),
    captionId: sanitizeText(input.captionId || `${input.name} – Siap Pakai`, 160),
    captionEn: sanitizeText(input.captionEn || `${input.name} – Ready to Drive`, 160),
    image: input.image.trim().slice(0, 600),
    featuredInHero: Boolean(input.featuredInHero),
    isPublished: Boolean(input.isPublished),
    availability: input.availability,
    exteriorNote: sanitizeText(input.exteriorNote, 200),
    engineNote: sanitizeText(input.engineNote, 200),
    chassisNote: sanitizeText(input.chassisNote, 200),
    documentsNote: sanitizeText(input.documentsNote, 200),
  };

  try {
    if (existingId) {
      await updateDoc(doc(db, 'vehicles', vehicleId), {
        ...cleanPayload,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'vehicles', vehicleId), {
        ...cleanPayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    const now = Date.now();
    return {
      id: vehicleId,
      ...cleanPayload,
      createdAtMs: now,
      updatedAtMs: now,
    };
  } catch (error) {
    handleFirestoreError(
      error,
      existingId ? OperationType.UPDATE : OperationType.CREATE,
      path,
    );
  }
}

export async function deleteVehicleAdmin(vehicleId: string): Promise<void> {
  const path = `vehicles/${vehicleId}`;
  try {
    await deleteDoc(doc(db, 'vehicles', vehicleId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedDefaultVehiclesAdmin(
  defaultUnits: VehicleUnit[],
): Promise<VehicleListingRecord[]> {
  try {
    const batch = writeBatch(db);
    const created: VehicleListingRecord[] = [];
    const now = Date.now();

    defaultUnits.forEach((u) => {
      const safeId = sanitizeSafeId(u.id, 80);
      const docData = {
        name: sanitizeText(u.name, 120),
        brand: sanitizeText(u.brand, 50),
        year: Math.round(u.year),
        category: u.category,
        bodyType: sanitizeText(u.bodyType, 50),
        price: Math.round(u.price),
        mileageKm: Math.round(u.mileageKm),
        transmission: sanitizeText(u.transmission, 50),
        fuel: sanitizeText(u.fuel, 30),
        location: sanitizeText(u.location, 80),
        plateCode: sanitizeText(u.plateCode, 40),
        taxValidUntil: sanitizeText(u.taxValidUntil, 30),
        highlightId: sanitizeText(u.highlightId, 220),
        highlightEn: sanitizeText(u.highlightEn, 220),
        captionId: sanitizeText(u.captionId, 160),
        captionEn: sanitizeText(u.captionEn, 160),
        image: u.image.trim().slice(0, 600),
        featuredInHero: Boolean(u.featuredInHero),
        isPublished: true,
        availability: 'tersedia' as VehicleAvailability,
        exteriorNote: sanitizeText(u.inspectionSummary.exterior, 200),
        engineNote: sanitizeText(u.inspectionSummary.engine, 200),
        chassisNote: sanitizeText(u.inspectionSummary.chassis, 200),
        documentsNote: sanitizeText(u.inspectionSummary.documents, 200),
      };

      batch.set(doc(db, 'vehicles', safeId), {
        ...docData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      created.push({
        id: safeId,
        ...docData,
        createdAtMs: now,
        updatedAtMs: now,
      });
    });

    await batch.commit();
    return created;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'vehicles');
  }
}

// ==================== Bookings CRUD (/bookings) ====================
export interface CreateBookingInput {
  customerName: string;
  customerPhone: string;
  vehicleId: string;
  vehicleName: string;
  vehiclePrice: number;
  paymentMethod: PaymentMethod;
  visitDate: string;
  notes?: string;
}

function docToBooking(id: string, data: Record<string, unknown>): VehicleBookingRecord {
  return {
    id,
    userId: String(data.userId || ''),
    customerName: String(data.customerName || ''),
    customerPhone: String(data.customerPhone || ''),
    vehicleId: String(data.vehicleId || ''),
    vehicleName: String(data.vehicleName || ''),
    vehiclePrice: Number(data.vehiclePrice || 0),
    paymentMethod: (data.paymentMethod as PaymentMethod) || 'cash',
    visitDate: String(data.visitDate || ''),
    notes: typeof data.notes === 'string' ? data.notes : undefined,
    adminNote: typeof data.adminNote === 'string' ? data.adminNote : undefined,
    status: (data.status as BookingStatus) || 'menunggu',
    createdAtMs: timestampToMs(data.createdAt),
  };
}

export async function createVehicleBooking(
  user: User,
  input: CreateBookingInput,
): Promise<VehicleBookingRecord> {
  const bookingId = generateSafeId('bk');
  const bookingPath = `bookings/${bookingId}`;

  const customerName = sanitizeText(input.customerName, 80);
  const customerPhone = sanitizePhone(input.customerPhone);
  const vehicleId = sanitizeSafeId(input.vehicleId, 80);
  const vehicleName = sanitizeText(input.vehicleName, 120);
  const vehiclePrice = Math.min(Math.max(Math.round(input.vehiclePrice), 1000000), 5000000000);
  const visitDate = input.visitDate.trim().slice(0, 10);
  const notes = input.notes ? sanitizeText(input.notes, 400) : '';

  const payload: Record<string, unknown> = {
    userId: user.uid,
    customerName,
    customerPhone,
    vehicleId,
    vehicleName,
    vehiclePrice,
    paymentMethod: input.paymentMethod,
    visitDate,
    status: 'menunggu' as BookingStatus,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (notes) {
    payload.notes = notes;
  }

  try {
    await setDoc(doc(db, 'bookings', bookingId), payload);
    void upsertUserProfile(user, customerPhone).catch(() => {});
    void createAdminNotification(user, {
      type: 'booking',
      title: `Pesanan Baru: ${vehicleName}`,
      body: `${customerName} (${customerPhone}) menjadwalkan cek unit tanggal ${visitDate}.`,
      relatedId: bookingId,
    });
    return {
      id: bookingId,
      userId: user.uid,
      customerName,
      customerPhone,
      vehicleId,
      vehicleName,
      vehiclePrice,
      paymentMethod: input.paymentMethod,
      visitDate,
      notes: notes || undefined,
      status: 'menunggu',
      createdAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, bookingPath);
  }
}

export async function fetchMyBookings(uid: string): Promise<VehicleBookingRecord[]> {
  const path = 'bookings';
  try {
    const q = query(collection(db, path), where('userId', '==', uid), limit(30));
    const snapshot = await getDocs(q);
    const items = snapshot.docs.map((d) =>
      docToBooking(d.id, d.data() as Record<string, unknown>),
    );
    return items.sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllBookingsAdmin(): Promise<VehicleBookingRecord[]> {
  const path = 'bookings';
  try {
    const q = query(collection(db, path), limit(50));
    const snapshot = await getDocs(q);
    const items = snapshot.docs.map((d) =>
      docToBooking(d.id, d.data() as Record<string, unknown>),
    );
    return items.sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function cancelMyBooking(bookingId: string): Promise<void> {
  const bookingPath = `bookings/${bookingId}`;
  try {
    await updateDoc(doc(db, 'bookings', bookingId), {
      status: 'dibatalkan',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, bookingPath);
  }
}

export async function updateBookingAdmin(
  bookingId: string,
  status: BookingStatus,
  adminNote?: string,
): Promise<void> {
  const bookingPath = `bookings/${bookingId}`;
  const updateData: Record<string, unknown> = {
    status,
    updatedAt: serverTimestamp(),
  };
  if (typeof adminNote === 'string') {
    updateData.adminNote = sanitizeText(adminNote, 300);
  }
  try {
    await updateDoc(doc(db, 'bookings', bookingId), updateData);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, bookingPath);
  }
}

export async function deleteBookingAdmin(bookingId: string): Promise<void> {
  const bookingPath = `bookings/${bookingId}`;
  try {
    await deleteDoc(doc(db, 'bookings', bookingId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, bookingPath);
  }
}

// ==================== Sell / Trade-In Requests (/sellRequests) ====================
export interface CreateSellRequestInput {
  vehicleType: VehicleCategory;
  brandModel: string;
  year: number;
  mileageText?: string;
  city?: string;
  whatsapp: string;
}

export async function createSellRequest(
  user: User,
  input: CreateSellRequestInput,
): Promise<SellRequestRecord> {
  const reqId = generateSafeId('sl');
  const path = `sellRequests/${reqId}`;

  const brandModel = sanitizeText(input.brandModel, 100);
  const year = Math.min(Math.max(Math.round(Number(input.year) || 2020), 1980), 2030);
  const whatsapp = sanitizePhone(input.whatsapp);
  const mileageText = input.mileageText ? sanitizeText(input.mileageText, 40) : '';
  const city = input.city ? sanitizeText(input.city, 80) : '';

  const payload: Record<string, unknown> = {
    userId: user.uid,
    vehicleType: input.vehicleType,
    brandModel,
    year,
    whatsapp,
    status: 'baru' as SellRequestStatus,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (mileageText) payload.mileageText = mileageText;
  if (city) payload.city = city;

  try {
    await setDoc(doc(db, 'sellRequests', reqId), payload);
    void createAdminNotification(user, {
      type: 'sell_request',
      title: `Penawaran Jual: ${brandModel} (${year})`,
      body: `Pemilik menghubungi via WA ${whatsapp}${city ? ` dari ${city}` : ''}.`,
      relatedId: reqId,
    });
    return {
      id: reqId,
      userId: user.uid,
      vehicleType: input.vehicleType,
      brandModel,
      year,
      mileageText: mileageText || undefined,
      city: city || undefined,
      whatsapp,
      status: 'baru',
      createdAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchAllSellRequestsAdmin(): Promise<SellRequestRecord[]> {
  const path = 'sellRequests';
  try {
    const q = query(collection(db, path), limit(50));
    const snapshot = await getDocs(q);
    const items: SellRequestRecord[] = snapshot.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        userId: String(data.userId || ''),
        vehicleType: (data.vehicleType as VehicleCategory) || 'car',
        brandModel: String(data.brandModel || ''),
        year: Math.round(Number(data.year || 2020)),
        mileageText: typeof data.mileageText === 'string' ? data.mileageText : undefined,
        city: typeof data.city === 'string' ? data.city : undefined,
        whatsapp: String(data.whatsapp || ''),
        status: (data.status as SellRequestStatus) || 'baru',
        createdAtMs: timestampToMs(data.createdAt),
      };
    });
    return items.sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateSellRequestStatusAdmin(
  reqId: string,
  status: SellRequestStatus,
): Promise<void> {
  const path = `sellRequests/${reqId}`;
  try {
    await updateDoc(doc(db, 'sellRequests', reqId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteSellRequestAdmin(reqId: string): Promise<void> {
  const path = `sellRequests/${reqId}`;
  try {
    await deleteDoc(doc(db, 'sellRequests', reqId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ==================== Contact Messages (/contactMessages) ====================
export interface CreateContactMessageInput {
  senderName: string;
  senderPhone: string;
  message: string;
}

export async function createContactMessage(
  user: User,
  input: CreateContactMessageInput,
): Promise<ContactMessageRecord> {
  const msgId = generateSafeId('cm');
  const path = `contactMessages/${msgId}`;

  const senderName = sanitizeText(input.senderName, 80);
  const senderPhone = sanitizePhone(input.senderPhone);
  const message = sanitizeText(input.message, 600);

  const payload = {
    userId: user.uid,
    senderName,
    senderPhone,
    message,
    status: 'baru' as ContactMessageStatus,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'contactMessages', msgId), payload);
    void createAdminNotification(user, {
      type: 'contact',
      title: `Pesan Masuk dari ${senderName}`,
      body: `${message.slice(0, 140)} (WA: ${senderPhone})`,
      relatedId: msgId,
    });
    return {
      id: msgId,
      userId: user.uid,
      senderName,
      senderPhone,
      message,
      status: 'baru',
      createdAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchAllContactMessagesAdmin(): Promise<ContactMessageRecord[]> {
  const path = 'contactMessages';
  try {
    const q = query(collection(db, path), limit(50));
    const snapshot = await getDocs(q);
    const items: ContactMessageRecord[] = snapshot.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        userId: String(data.userId || ''),
        senderName: String(data.senderName || ''),
        senderPhone: String(data.senderPhone || ''),
        message: String(data.message || ''),
        status: (data.status as ContactMessageStatus) || 'baru',
        createdAtMs: timestampToMs(data.createdAt),
      };
    });
    return items.sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateContactMessageStatusAdmin(
  msgId: string,
  status: ContactMessageStatus,
): Promise<void> {
  const path = `contactMessages/${msgId}`;
  try {
    await updateDoc(doc(db, 'contactMessages', msgId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteContactMessageAdmin(msgId: string): Promise<void> {
  const path = `contactMessages/${msgId}`;
  try {
    await deleteDoc(doc(db, 'contactMessages', msgId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ==================== Testimonials CRUD (/testimonials) ====================
export interface CreateTestimonialInput {
  authorName: string;
  area: string;
  vehicleBought: string;
  rating: number;
  quote: string;
}

function docToTestimonial(id: string, data: Record<string, unknown>): TestimonialRecord {
  return {
    id,
    userId: String(data.userId || ''),
    authorName: String(data.authorName || ''),
    area: String(data.area || ''),
    vehicleBought: String(data.vehicleBought || ''),
    rating: Math.min(Math.max(Math.round(Number(data.rating || 5)), 1), 5),
    quote: String(data.quote || ''),
    isPublic: Boolean(data.isPublic),
    createdAtMs: timestampToMs(data.createdAt),
    isCommunitySubmitted: true,
  };
}

export async function fetchPublicTestimonials(): Promise<TestimonialRecord[]> {
  const path = 'testimonials';
  try {
    const q = query(collection(db, path), where('isPublic', '==', true), limit(25));
    const snapshot = await getDocs(q);
    const items = snapshot.docs.map((d) =>
      docToTestimonial(d.id, d.data() as Record<string, unknown>),
    );
    return items.sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllTestimonialsAdmin(): Promise<TestimonialRecord[]> {
  const path = 'testimonials';
  try {
    const q = query(collection(db, path), limit(50));
    const snapshot = await getDocs(q);
    const items = snapshot.docs.map((d) =>
      docToTestimonial(d.id, d.data() as Record<string, unknown>),
    );
    return items.sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createTestimonial(
  user: User,
  input: CreateTestimonialInput,
): Promise<TestimonialRecord> {
  const testimonialId = generateSafeId('ts');
  const testimonialPath = `testimonials/${testimonialId}`;

  const authorName = sanitizeText(input.authorName, 60);
  const area = sanitizeText(input.area, 60);
  const vehicleBought = sanitizeText(input.vehicleBought, 100);
  const rating = Math.min(Math.max(Math.round(input.rating), 1), 5);
  const quote = sanitizeText(input.quote, 350);

  const payload = {
    userId: user.uid,
    authorName,
    area,
    vehicleBought,
    rating,
    quote,
    isPublic: true,
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'testimonials', testimonialId), payload);
    void createAdminNotification(user, {
      type: 'testimonial',
      title: `Testimoni Baru (${rating}★) dari ${authorName}`,
      body: `${vehicleBought}: "${quote.slice(0, 120)}"`,
      relatedId: testimonialId,
    });
    return {
      id: testimonialId,
      userId: user.uid,
      authorName,
      area,
      vehicleBought,
      rating,
      quote,
      isPublic: true,
      createdAtMs: Date.now(),
      isCommunitySubmitted: true,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, testimonialPath);
  }
}

export async function toggleTestimonialVisibilityAdmin(
  testimonialId: string,
  isPublic: boolean,
): Promise<void> {
  const path = `testimonials/${testimonialId}`;
  try {
    await updateDoc(doc(db, 'testimonials', testimonialId), { isPublic });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteMyTestimonial(testimonialId: string): Promise<void> {
  const testimonialPath = `testimonials/${testimonialId}`;
  try {
    await deleteDoc(doc(db, 'testimonials', testimonialId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, testimonialPath);
  }
}
