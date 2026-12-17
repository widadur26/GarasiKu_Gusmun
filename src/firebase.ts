import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  User,
  getAuth,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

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
export type BookingStatus = 'menunggu' | 'dibatalkan';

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
  status: BookingStatus;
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

function timestampToMs(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (val && typeof val === 'object' && 'toMillis' in val && typeof (val as { toMillis: () => number }).toMillis === 'function') {
    return (val as { toMillis: () => number }).toMillis();
  }
  return Date.now();
}

// ==================== Auth Actions ====================
export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  await upsertUserProfile(result.user);
  return result.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

export async function upsertUserProfile(user: User, phone?: string): Promise<void> {
  if (!user.uid || !user.email || !user.emailVerified) return;
  const userPath = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);

  try {
    const snap = await getDoc(ref);
    const displayName = sanitizeText(user.displayName || user.email.split('@')[0] || 'Pelanggan', 80);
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

// ==================== Bookings CRUD ====================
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

export async function createVehicleBooking(
  user: User,
  input: CreateBookingInput,
): Promise<VehicleBookingRecord> {
  const bookingId = generateSafeId('bk');
  const bookingPath = `bookings/${bookingId}`;

  const customerName = sanitizeText(input.customerName, 80);
  const customerPhone = sanitizePhone(input.customerPhone);
  const vehicleId = input.vehicleId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80);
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
    // Persist user phone for future convenience (non-blocking)
    void upsertUserProfile(user, customerPhone).catch(() => {});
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
    const q = query(
      collection(db, path),
      where('userId', '==', uid),
      limit(30),
    );
    const snapshot = await getDocs(q);
    const items: VehicleBookingRecord[] = snapshot.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        userId: String(data.userId || ''),
        customerName: String(data.customerName || ''),
        customerPhone: String(data.customerPhone || ''),
        vehicleId: String(data.vehicleId || ''),
        vehicleName: String(data.vehicleName || ''),
        vehiclePrice: Number(data.vehiclePrice || 0),
        paymentMethod: (data.paymentMethod as PaymentMethod) || 'cash',
        visitDate: String(data.visitDate || ''),
        notes: typeof data.notes === 'string' ? data.notes : undefined,
        status: (data.status as BookingStatus) || 'menunggu',
        createdAtMs: timestampToMs(data.createdAt),
      };
    });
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

// ==================== Testimonials CRUD ====================
export interface CreateTestimonialInput {
  authorName: string;
  area: string;
  vehicleBought: string;
  rating: number;
  quote: string;
}

export async function fetchPublicTestimonials(): Promise<TestimonialRecord[]> {
  const path = 'testimonials';
  try {
    const q = query(
      collection(db, path),
      where('isPublic', '==', true),
      limit(25),
    );
    const snapshot = await getDocs(q);
    const items: TestimonialRecord[] = snapshot.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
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
    });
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

export async function deleteMyTestimonial(testimonialId: string): Promise<void> {
  const testimonialPath = `testimonials/${testimonialId}`;
  try {
    await deleteDoc(doc(db, 'testimonials', testimonialId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, testimonialPath);
  }
}
