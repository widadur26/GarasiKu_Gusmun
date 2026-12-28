/**
 * Phase 0 Security TDD Test Suite for Gusmun Showroom + Admin Dashboard Firestore Rules.
 * Covers the Dirty Dozen adversarial payloads across RBAC, vehicles, bookings, leads, settings, and notifications.
 */
export interface SecurityTestCase {
  id: number;
  name: string;
  actor: 'anonymous' | 'customerA' | 'customerB' | 'unverifiedAdminSpoof' | 'admin';
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED' | 'ALLOWED';
}

export const DIRTY_DOZEN_TESTS: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Self-Admin Escalation on /admins/{uid}',
    actor: 'customerA',
    operation: 'create',
    path: '/admins/customerA',
    payload: { uid: 'customerA', email: 'a@example.com', addedBy: 'customerA' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Unverified Email Spoofing Admin Email',
    actor: 'unverifiedAdminSpoof',
    operation: 'list',
    path: '/notifications',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Customer Tampering with Vehicle Price',
    actor: 'customerA',
    operation: 'update',
    path: '/vehicles/honda-brio-rs-2019',
    payload: { price: 1000000 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Customer Overwriting /siteSettings/main',
    actor: 'customerA',
    operation: 'update',
    path: '/siteSettings/main',
    payload: { whatsappNumber: '+62 800-000-000' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Cross-User Booking Read Leak',
    actor: 'customerB',
    operation: 'get',
    path: '/bookings/bk_customerA_1',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Customer Self-Confirming Booking Status',
    actor: 'customerA',
    operation: 'update',
    path: '/bookings/bk_customerA_1',
    payload: { status: 'dikonfirmasi' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Customer Reopening Cancelled Terminal Booking',
    actor: 'customerA',
    operation: 'update',
    path: '/bookings/bk_customerA_cancelled',
    payload: { status: 'menunggu' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Shadow Field Injection on SellVehicleRequest',
    actor: 'customerA',
    operation: 'create',
    path: '/sellRequests/sr_shadow_1',
    payload: {
      userId: 'customerA',
      vehicleType: 'car',
      brandModel: 'Avanza',
      year: 2020,
      whatsapp: '081234567890',
      status: 'baru',
      isApproved: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Customer Reading Admin Notification Feed',
    actor: 'customerA',
    operation: 'list',
    path: '/notifications',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Forged Notification Created as Already Read',
    actor: 'customerA',
    operation: 'create',
    path: '/notifications/nf_forged_1',
    payload: {
      type: 'booking',
      title: 'Fake',
      body: 'Forged notification',
      createdByUid: 'customerA',
      isRead: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Path ID Poisoning with Oversized ID',
    actor: 'admin',
    operation: 'create',
    path: `/vehicles/${'x'.repeat(180)}`,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Client-Forged Timestamp on ContactMessage',
    actor: 'customerA',
    operation: 'create',
    path: '/contactMessages/cm_forged_time',
    payload: {
      userId: 'customerA',
      senderName: 'Budi',
      senderPhone: '08123456789',
      message: 'Halo cek unit',
      status: 'baru',
      createdAt: '2020-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
];
