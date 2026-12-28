# Security Specification — Gusmun Showroom & Admin Dashboard

## 1. Data Invariants
1. **Zero-Trust RBAC (`isAdmin()`)**: Admin privileges require `request.auth != null && request.auth.token.email_verified == true` AND either a verified bootstrapped showroom admin email (`ngajibandungan@gmail.com` or `gusmun25@gmail.com`) OR membership document in `/admins/{uid}`. Clients can NEVER self-assign admin privileges.
2. **PII Isolation**: `/users/{userId}`, `/bookings/{bookingId}`, `/sellRequests/{requestId}`, `/contactMessages/{messageId}`, and `/notifications/{notifId}` are NEVER publicly readable or blanket-readable by other users. Every `get` and `list` enforces `resource.data.userId == request.auth.uid || isAdmin()` (or `isAdmin()` only for `/notifications` and `/admins`).
3. **Catalog & Site Integrity**: Only `isAdmin()` can create, edit, or delete `/vehicles/{vehicleId}` and `/siteSettings/main`. Public visitors can only view published vehicles (`isPublished == true`) and `/siteSettings/main`.
4. **Action-Based Updates & Terminal State Locking**: Customers can only cancel their own active (`menunggu`) booking (`status -> dibatalkan`); terminal `dibatalkan` bookings cannot be reopened by non-admins. Only `isAdmin()` can transition bookings to `dikonfirmasi` or `selesai`, or update lead statuses (`sellRequests`, `contactMessages`) and `notifications.isRead`.
5. **Strict Schema & Server Timestamps**: Every create/update validates required and allowed keys (`hasAll` + `hasOnly`), string `.size()` bounds, regex patterns, and server `request.time` timestamps.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Self-Admin Escalation**: Regular user tries `setDoc('/admins/{ownUid}', { uid, email, addedBy, createdAt })`.
2. **Email Spoofing Attack**: Unverified token (`email_verified: false`) with `email: 'ngajibandungan@gmail.com'` tries to read `/notifications` or write `/vehicles`.
3. **Unauthorized Vehicle Tampering**: Regular customer tries to edit price of `/vehicles/honda-brio-rs-2019` to `1000000`.
4. **Unauthorized Site Defacement**: Regular customer tries to overwrite `/siteSettings/main` with fake WhatsApp number.
5. **Cross-User Booking Scraping**: User B queries `list /bookings` without `where('userId', '==', uidB)` or calls `get /bookings/{userABookingId}`.
6. **Customer Status Forgery**: Customer tries to update own booking `status` from `'menunggu'` to `'dikonfirmasi'` or `'selesai'`.
7. **Terminal State Bypass**: Customer tries to reopen own cancelled booking (`dibatalkan -> menunggu`).
8. **Shadow Field Injection**: User creates `/sellRequests/sr_1` with extra ghost field `isApproved: true`.
9. **Notification Eavesdropping**: Regular customer tries to `list /notifications` or mark an admin notification `isRead: true`.
10. **Forged Notification Creator**: User A creates `/notifications/nf_1` with `createdByUid: 'userB'` or `isRead: true`.
11. **Path ID Poisoning**: Attacker writes `/vehicles/${'a'.repeat(200)}` or `/bookings/bad$id!`.
12. **Client Timestamp Tampering**: Attacker submits `createdAt: Timestamp.fromMillis(1000)` instead of `serverTimestamp()`.
