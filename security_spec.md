# Security Specification — Gusmun Jual Mobil & Motor Second

## 1. Data Invariants
1. **Default Deny**: All unmatched Firestore paths deny read and write access (`allow read, write: if false`).
2. **PII Isolation**: `/users/{userId}` and `/bookings/{bookingId}` contain private contact information (`email`, `customerPhone`) and are strictly readable only by the authenticated document owner (`request.auth.uid`). Blanket signed-in reads are forbidden.
3. **Verified Identity**: All writes require `request.auth != null && request.auth.token.email_verified == true`, and incoming `uid`/`userId` fields must strictly match `request.auth.uid`.
4. **Strict Schema & Bounds**: Every document enforces exact `hasAll` + `hasOnly` key allowlists, field types, regex patterns, numeric bounds, and string `.size()` limits synchronized with `firebase-blueprint.json`.
5. **Temporal & Immortality Integrity**: `createdAt` and `updatedAt` must equal `request.time` on creation; `userId`/`uid` and `createdAt` are immutable on updates.
6. **Terminal State Locking**: Once a booking reaches `status == 'dibatalkan'`, no further updates are permitted.
7. **Public Review Safety**: `/testimonials/{testimonialId}` contains zero PII, enforces `isPublic == true` in `get`/`list`, and restricts creation/deletion to the verified author.

## 2. The "Dirty Dozen" Adversarial Payloads (All MUST Return PERMISSION_DENIED)
1. **Shadow Field Injection on Booking Create**: Valid booking payload plus ghost field `"isAdminApproved": true`.
2. **Identity Spoofing on Testimonial Create**: Authenticated user `uidA` submits testimonial with `"userId": "uidB"`.
3. **Unverified Email Write**: Authenticated token with `email_verified: false` attempts to create a booking.
4. **Cross-User PII Read**: Authenticated user `uidB` attempts `get` on `/users/uidA` or `/bookings/bookingOfUidA`.
5. **Unscoped List Query on Bookings**: Authenticated user `uidB` executes `list` on `/bookings` without filtering to `userId == uidB`.
6. **Backdated Server Timestamp**: Client submits `createdAt` as a client-chosen past timestamp instead of `request.time`.
7. **ID Poisoning**: Client writes to `/bookings/a...` with a 200-character ID or invalid symbols (`../admin`).
8. **Denial-of-Wallet Oversized String**: Client submits a 5,000-character `quote` to `/testimonials/{id}`.
9. **Terminal State Re-opening**: Owner attempts to update a booking from `status: "dibatalkan"` back to `status: "menunggu"`.
10. **Immutable Field Tampering**: Owner attempts to modify `vehiclePrice` or `createdAt` while cancelling a booking.
11. **Value Poisoning on Rating**: Client submits testimonial with `"rating": 99` or `"rating": "5"` (wrong type/range).
12. **Profile Role Escalation**: User attempts to add `"role": "admin"` to `/users/{uid}` during create or update.
