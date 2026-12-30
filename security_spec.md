# CLEAN BUDDY — Firestore Security Specification

## 1. Data Invariants
1. **Verified Identity Gate**: Every read/write on user data requires `request.auth != null` and `request.auth.token.email_verified == true`.
2. **PII Isolation**: User profiles (`/users/{userId}`) containing `email` are readable only by the profile owner or a verified admin. Non-admins cannot list `/users`.
3. **No Self-Assigned Roles**: Client creation of `/users/{userId}` must set `role == "member"`. Only a verified admin can change `role`. `/admins/{adminId}` forbids all client writes.
4. **Ownership Enforcement**: Reports, pickup requests, feedback, and reminders must store `userId == request.auth.uid` on create, keep `userId` and `createdAt` immutable on update, and restrict `list` queries via `resource.data.userId == request.auth.uid` (or `isAdmin()`).
5. **Initial State & Server Timestamps**: Reports must start with `status == "Received"`, pickups with `status == "Requested"`, and all `createdAt` / `updatedAt` fields must equal `request.time`.
6. **Non-PII Hotspots**: `/hotspots/{hotspotId}` stores only `location`, `reportCount` (integer >= 1, incremented strictly by +1), and `updatedAt`. No emails, UIDs, or notes are stored.
7. **Strict Schema & ID Bounds**: All document IDs match `^[a-zA-Z0-9_\-]+$` (`<= 128` chars), and every string field has an explicit `.size()` bound.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unverified email creating a user profile**: `auth.token.email_verified == false`, `POST /users/u1` → `PERMISSION_DENIED`.
2. **Self-assigned admin role on signup**: `POST /users/u1` with `{ role: "admin", ... }` → `PERMISSION_DENIED`.
3. **Cross-user profile read (PII leak)**: User `u2` calls `GET /users/u1` → `PERMISSION_DENIED`.
4. **Ghost field injection on report**: `POST /reports/r1` with extra `{ verified: true }` → `PERMISSION_DENIED`.
5. **Identity spoofing on report**: User `u1` creates report with `{ userId: "u2" }` → `PERMISSION_DENIED`.
6. **Initial status skip on report**: User `u1` creates report with `{ status: "Resolved" }` → `PERMISSION_DENIED`.
7. **Client timestamp forgery on report**: `POST /reports/r1` with hardcoded `createdAt` != `request.time` → `PERMISSION_DENIED`.
8. **Non-admin updating report status**: User `u1` calls `UPDATE /reports/r1` with `{ status: "Resolved" }` → `PERMISSION_DENIED`.
9. **Oversized document ID poisoning**: `GET /reports/` + 200-char ID → `PERMISSION_DENIED`.
10. **Non-admin reading another user's feedback**: User `u2` calls `LIST /feedback` without owner filter → `PERMISSION_DENIED`.
11. **Hotspot counter tampering**: `UPDATE /hotspots/park` with `{ reportCount: 999 }` instead of `existing + 1` → `PERMISSION_DENIED`.
12. **Client write to admin marker collection**: `POST /admins/u1` → `PERMISSION_DENIED`.
