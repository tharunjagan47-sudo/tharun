# Phase 11 — Authentication & Authorization Test Coverage

## Scope (`AUTH-001`..`AUTH-022` — 22 Cases)
Validates fail-closed unauthenticated access checks, parameter tampering defense, Web `RouteGuard` access-state routing, credential/hash non-disclosure, and cross-user ownership boundaries:

- **`AUTH-001`..`AUTH-013` (Unauthenticated API Rejection):** Verifies `home/dashboard.php`, `reports/weekly.php`, `reports/export_patient_report.php`, `glucose/log.php`, `diet/log.php`, `diet/pre_meal_simulate.php`, `meds/add.php`, `activity/log.php`, `ai/food_recommendations.php`, `profile/getprofile.php`, `profile/editprofile.php`, `settings/change_password.php`, and `settings/delete_account.php` all deny requests without `user_id`/session with HTTP `401`.
- **`AUTH-014`..`AUTH-015` (Tampered & SQLi Identifiers):** Verifies negative `user_id=-1` and SQL-injected `user_id="1 OR 1=1"` are rejected across protected endpoints without leaking errors.
- **`AUTH-016`..`AUTH-019` (Web `RouteGuard` Enforcement):** Verifies headless Chrome redirects guest requests to `/app/home`, `/app/reports/export`, and `/app/assistant` back to `/login`, while redirecting already authenticated sessions away from `/login` to `/app/home`.
- **`AUTH-020`..`AUTH-022` (Credential Hygiene, Session Clearing & Cross-User IDOR Prevention):** Verifies failed logins do not leak `password_hash`, logout/session clearing revokes protected Web access, and User B cannot delete User A's logged meals on `diet/log.php`.

## Security Fix Applied
- Hardened `getUserId()` in `DiaWell_backend/config/helpers.php` to require `(int) $val > 0`, closing negative/zero `user_id` bypasses (`AUTH-014`).
