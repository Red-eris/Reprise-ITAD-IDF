# Security Specification — ITAD Prospection IDF

## 1. Data Invariants
- Every user profile at `/users/{userId}` can only be read or written by the authenticated, email-verified user whose `request.auth.uid == userId`.
- Every `/users/{userId}/prospectStates/{accountId}` document requires parent existence via `exists(/databases/$(database)/documents/users/$(userId))`, strict `ownerId == userId`, bounded strings/arrays, and server `request.time` timestamps.
- Every `/users/{userId}/activityLogs/{logId}` document is immutable after creation (`allow update: if false;`), requires parent existence, and validates `pointsDelta` bounds (`>= 0 && <= 2000`).
- No PII (email, phone) is stored in Firestore documents; only `uid` and `displayName` are persisted, and even those are strictly owner-only.

## 2. Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated read/write to `/users/uid1`.
2. Authenticated user `uid2` reading `/users/uid1`.
3. Creating `/users/uid1` with `uid: "uid2"` (Identity Spoofing).
4. Creating `/users/uid1` with an extra shadow field `isAdmin: true`.
5. Creating `/users/uid1` with a forged client `createdAt` not equal to `request.time`.
6. Updating `/users/uid1` attempting to mutate `createdAt` or `uid`.
7. Creating `/users/uid1/prospectStates/acc_01` with `notes` > 2000 chars (Resource Poisoning).
8. Creating `/users/uid1/prospectStates/very_long_invalid_id_$` (Path ID Poisoning).
9. Updating `/users/uid1/prospectStates/acc_01` with an invalid status `"hacked"`.
10. Creating `/users/uid1/prospectStates/acc_01` with `checkedTargets` array > 10 items.
11. Creating `/users/uid1/activityLogs/log_1` with `pointsDelta: 999999` (XP Manipulation).
12. Updating an immutable `/users/uid1/activityLogs/log_1` entry.
