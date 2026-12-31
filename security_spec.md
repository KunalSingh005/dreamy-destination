# Security Specification — Dreamy Destination

## Data Invariants
1. **Strict RBAC**: Admin authority derives solely from verified email (`kunalhlc10@gmail.com`, `destinationdreamyy@gmail.com`) with `email_verified == true` OR presence in `/admins/{uid}`. Users can never self-assign admin privileges or write to `/admins`.
2. **PII Isolation**: `/users/{uid}`, `/inquiries/{inquiryId}`, and `/bookings/{trackingId}` contain PII (`email`, `phone`, `passportNumber`). Reads and list queries are strictly restricted to the owning `request.auth.uid` or `isAdmin()`.
3. **Public Tracking Split**: `/trackingPublic/{trackingId}` contains zero PII (no name, email, phone, passport) and supports single-doc `get` by exact ID only (`allow list: if false`).
4. **Atomic Booking + Tracking Creation**: Creating `/bookings/{trackingId}` requires `/trackingPublic/{trackingId}` in the same batch (`existsAfter`), and vice versa.
5. **Immutable Identity & Server Timestamps**: `ownerUid`, `id`/`trackingId`, and `createdAt` cannot change on update. `createdAt`/`updatedAt` must equal `request.time`.
6. **Public Catalog Control**: `/packages/{packageId}` is publicly readable with no PII, and writable strictly by the verified package owner (`kunalhlc10@gmail.com`). Other admins (`destinationdreamyy@gmail.com` or `/admins/{uid}`) have read-only access to tour packages.
7. **Status Integrity**: Customers can create inquiries only with `status == 'New'` and bookings only with `status == 'Documents Received'`. Only admins can advance statuses.

## Dirty Dozen Adversarial Payloads (Must All Be Denied)
1. **Unverified Admin Email Spoof**: `{ auth: { email: 'kunalhlc10@gmail.com', email_verified: false } }` attempting to `list /inquiries`.
2. **Self-Assigned Role Ghost Field**: `POST /users/{uid}` with `{ uid, displayName, email, role: 'admin', isAdmin: true, createdAt, updatedAt }`.
3. **Inquiry Impersonation**: Customer A creating `/inquiries/INQ-2026-999` with `ownerUid: customerB_uid`.
4. **Status Shortcutting on Create**: Customer creating `/inquiries/INQ-2026-998` with `status: 'Confirmed'`.
5. **Cross-User Inquiry Read**: Customer A calling `get /inquiries/{customerB_inquiry}` or unfiltered `list /inquiries`.
6. **Cross-User Visa Passport Read**: Customer A calling `get /bookings/{customerB_trackingId}` or unfiltered `list /bookings`.
7. **Package Price Tampering by Customer**: Non-admin updating `/packages/pkg-dubai` with `{ priceINR: 1 }`.
8. **Admin Self-Enrollment**: Customer calling `set /admins/{uid}` to grant themselves admin access.
9. **Tracking Directory Scraping**: Anonymous or customer calling `list /trackingPublic`.
10. **Orphaned Public Tracking Record**: Customer creating `/trackingPublic/DD-2026-5555` without a matching `/bookings/DD-2026-5555` in the same batch.
11. **Shadow Update / Value Poisoning**: Customer sending `{ details: 'a'.repeat(5000), ghost: true }` on `/inquiries`.
12. **Client Timestamp Forgery**: Creating `/inquiries/INQ-2026-997` with `createdAt: '2020-01-01T00:00:00Z'` instead of `request.time`.
