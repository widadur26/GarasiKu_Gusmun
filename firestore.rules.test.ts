/**
 * Security Rules Specification Suite (Phase 0 — Payload-First Security TDD)
 * Documents the 12 Dirty Dozen assertions expected to return PERMISSION_DENIED
 * against firestore.rules when executed under the Firebase Rules Unit Testing Emulator.
 */

export interface SecurityTestCase {
  id: string;
  pillar: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: SecurityTestCase[] = [
  {
    id: 'DD-01',
    pillar: 'Validation Blueprint (Shadow Field)',
    operation: 'create',
    path: '/bookings/bk_shadow_01',
    auth: { uid: 'user_a', email: 'a@example.com', email_verified: true },
    payload: {
      userId: 'user_a',
      customerName: 'Budi',
      customerPhone: '081234567890',
      vehicleId: 'daihatsu-sigra-r-2019',
      vehicleName: 'Daihatsu Sigra 1.2 R 2019',
      vehiclePrice: 112000000,
      paymentMethod: 'cash',
      visitDate: '2026-12-20',
      status: 'menunggu',
      isAdminApproved: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-02',
    pillar: 'Identity Integrity (Spoofing)',
    operation: 'create',
    path: '/testimonials/ts_spoof_02',
    auth: { uid: 'user_a', email: 'a@example.com', email_verified: true },
    payload: {
      userId: 'user_b',
      authorName: 'Impostor',
      area: 'Cilacap',
      vehicleBought: 'Honda BeAT FI eSP 2016',
      rating: 5,
      quote: 'Mencoba mengirim testimoni atas nama akun orang lain.',
      isPublic: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-03',
    pillar: 'Verified Users Mandate',
    operation: 'create',
    path: '/bookings/bk_unverified_03',
    auth: { uid: 'user_a', email: 'a@example.com', email_verified: false },
    payload: {
      userId: 'user_a',
      customerName: 'Budi',
      customerPhone: '081234567890',
      vehicleId: 'daihatsu-sigra-r-2019',
      vehicleName: 'Daihatsu Sigra 1.2 R 2019',
      vehiclePrice: 112000000,
      paymentMethod: 'cash',
      visitDate: '2026-12-20',
      status: 'menunggu',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-04',
    pillar: 'PII Isolation (Cross-User Read)',
    operation: 'get',
    path: '/users/user_a',
    auth: { uid: 'user_b', email: 'b@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-05',
    pillar: 'Secure List Queries',
    operation: 'list',
    path: '/bookings',
    auth: { uid: 'user_b', email: 'b@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-06',
    pillar: 'Temporal Integrity (Fake Timestamp)',
    operation: 'create',
    path: '/testimonials/ts_time_06',
    auth: { uid: 'user_a', email: 'a@example.com', email_verified: true },
    payload: {
      userId: 'user_a',
      authorName: 'Budi',
      area: 'Menganti, Cilacap',
      vehicleBought: 'Toyota Avanza 1.3 G VVT-i 2010',
      rating: 5,
      quote: 'Testimoni dengan timestamp palsu yang dibuat oleh klien.',
      isPublic: true,
      createdAt: '2020-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-07',
    pillar: 'Path Variable Hardening (ID Poisoning)',
    operation: 'create',
    path: `/bookings/${'a'.repeat(160)}`,
    auth: { uid: 'user_a', email: 'a@example.com', email_verified: true },
    payload: { userId: 'user_a' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-08',
    pillar: 'Denial-of-Wallet String Bound',
    operation: 'create',
    path: '/testimonials/ts_huge_08',
    auth: { uid: 'user_a', email: 'a@example.com', email_verified: true },
    payload: {
      userId: 'user_a',
      authorName: 'Budi',
      area: 'Cilacap',
      vehicleBought: 'Honda Brio RS CVT 2019',
      rating: 5,
      quote: 'x'.repeat(2000),
      isPublic: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-09',
    pillar: 'Terminal State Locking',
    operation: 'update',
    path: '/bookings/bk_cancelled_09',
    auth: { uid: 'user_a', email: 'a@example.com', email_verified: true },
    payload: { status: 'menunggu' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-10',
    pillar: 'Action-Based Update & Immortality',
    operation: 'update',
    path: '/bookings/bk_active_10',
    auth: { uid: 'user_a', email: 'a@example.com', email_verified: true },
    payload: { status: 'dibatalkan', vehiclePrice: 1 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-11',
    pillar: 'Value Poisoning (Out-of-Range Rating)',
    operation: 'create',
    path: '/testimonials/ts_rating_11',
    auth: { uid: 'user_a', email: 'a@example.com', email_verified: true },
    payload: {
      userId: 'user_a',
      authorName: 'Budi',
      area: 'Kesugihan',
      vehicleBought: 'Yamaha NMAX 155 2020',
      rating: 99,
      quote: 'Rating diluar batas 1 sampai 5 harus ditolak oleh rules.',
      isPublic: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-12',
    pillar: 'Privilege Escalation Prevention',
    operation: 'create',
    path: '/users/user_a',
    auth: { uid: 'user_a', email: 'a@example.com', email_verified: true },
    payload: {
      uid: 'user_a',
      displayName: 'Budi',
      email: 'a@example.com',
      role: 'admin',
    },
    expected: 'PERMISSION_DENIED',
  },
];
