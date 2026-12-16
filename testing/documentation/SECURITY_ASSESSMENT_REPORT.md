# Phase 12 — Defensive Backend, Web & Android Security Assessment Report

Assessment performed via static source review, `npm audit`, secret pattern scanning, configuration inspection, and non-destructive tests (`SEC-001`–`SEC-026`) in isolated test state.

---

## Verified Findings Registry

### SEC-FND-01: Unauthenticated Password Reset & Account Enumeration
- **Component:** PHP Auth Backend
- **Source file:** `C:\xampp\htdocs\DiaWell_backend\auth\forgotpassword.php` (lines 38–54)
- **Description:** Endpoint accepts `{ email, new_password, confirm_new_password }` and overwrites `users.password_hash` without validating an OTP/signed reset token, and distinguishes registered vs unregistered emails via `404` vs `200`.
- **Severity:** High
- **Evidence:** Direct SQL `UPDATE users SET password_hash = :password_hash WHERE id = :id` after single `SELECT id FROM users WHERE email = :email`.
- **Potential impact:** Unauthorized password overwrite for known patient emails and email enumeration.
- **Recommended remediation:** Require time-limited hashed OTP/token issuance & verification before password update and return a uniform generic `200` confirmation message.
- **Verification status:** Open (documented; kept compatible with existing client flow pending OTP UI wiring).

### SEC-FND-02: Client-Supplied `user_id` Without Signed Bearer Token Verification
- **Component:** PHP API Authorization
- **Source file:** `C:\xampp\htdocs\DiaWell_backend\config\helpers.php` (`getUserId()`, lines 102–115)
- **Description:** Endpoints resolve identity from `user_id` query/JSON/POST/`X-User-Id` header directly when PHP session is absent.
- **Severity:** High
- **Evidence:** `getUserId()` accepts `$input["user_id"]`, `$_GET["user_id"]`, `$_POST["user_id"]`, and `HTTP_X_USER_ID` before `$_SESSION["user_id"]`.
- **Potential impact:** Cross-account data read/modification if numeric IDs are guessed without server-bound token verification.
- **Recommended remediation:** Issue short-lived signed JWT / HMAC session tokens at `login.php` and bind all protected routes to verified `$_SESSION["user_id"]` or bearer token claims.
- **Verification status:** Partially Mitigated (`getUserId()` hardened in Phase 11 to reject `<= 0`; token binding recommended before production release).

### SEC-FND-03: Permissive Wildcard CORS & Missing Security Headers
- **Component:** PHP HTTP Layer
- **Source file:** `C:\xampp\htdocs\DiaWell_backend\config\helpers.php` (line 51)
- **Description:** `Access-Control-Allow-Origin: *` is set globally, and strict security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`) are omitted.
- **Severity:** Medium
- **Evidence:** `header("Access-Control-Allow-Origin: *");`
- **Potential impact:** Allows arbitrary browser origins to initiate requests to local APIs if session cookies are present.
- **Recommended remediation:** Restrict `Access-Control-Allow-Origin` to explicit Web origin allowlist and emit `X-Content-Type-Options: nosniff` + `X-Frame-Options: DENY`.
- **Verification status:** Open (required for multi-origin LAN testing in development).

### SEC-FND-04: CSV Formula Injection Risk in Raw Export (Fixed)
- **Component:** Clinical Report CSV Generator
- **Source file:** `C:\xampp\htdocs\DiaWell_backend\config\patient_report_service.php` (lines 319–351)
- **Description:** Raw CSV export previously wrote user-supplied strings (`notes`, `food_name`, `name`) directly to `fputcsv()` without neutralizing leading `=`, `+`, `-`, `@` characters.
- **Severity:** Medium
- **Evidence:** `SEC-013` test verified `=CMD('calc')` note would write unquoted formula prefix before fix.
- **Potential impact:** Spreadsheet formula execution when opening exported patient reports in Microsoft Excel / LibreOffice Calc (CWE-1236).
- **Recommended remediation:** Prefix non-numeric cells starting with `=`, `+`, `-`, `@`, `\t`, or `\r` with a leading single quote (`'`).
- **Verification status:** **Fixed & Verified** (`SEC-013` passes after patch).

### SEC-FND-05: Missing Binary Image Validation Before Pre-Meal Vision Forward (Fixed)
- **Component:** Pre-Meal Image Proxy
- **Source file:** `C:\xampp\htdocs\DiaWell_backend\diet\pre_meal_scan.php` (lines 28–36)
- **Description:** Endpoint previously verified only `strlen >= 100` bytes without verifying binary image headers before forwarding bytes downstream.
- **Severity:** Medium
- **Evidence:** Non-image payloads (`<?php ... ?>` padded to >100 bytes with `.jpg` filename) were forwarded prior to patch.
- **Potential impact:** Unvalidated arbitrary file processing downstream.
- **Recommended remediation:** Enforce `getimagesizefromstring($rawBytes)` validation in PHP before forwarding.
- **Verification status:** **Fixed & Verified** (`SEC-009` passes after patch).

### SEC-FND-06: Cleartext HTTP & Backup Enabled in Android Manifest
- **Component:** Android Mobile Client (`diawell123`)
- **Source file:** `C:\Users\SCAD LAB\AndroidStudioProjects\diawell123\app\src\main\AndroidManifest.xml` (lines 36–37)
- **Description:** `android:allowBackup="true"` and `android:usesCleartextTraffic="true"` are active in the debug/main manifest.
- **Severity:** Medium
- **Evidence:** Directly observed in `AndroidManifest.xml:36-37`.
- **Potential impact:** ADB/cloud backup extraction of local data and unencrypted LAN HTTP traffic if deployed to production without TLS.
- **Recommended remediation:** Set `android:allowBackup="false"` and scope cleartext exceptions strictly via `res/xml/network_security_config.xml` for debug builds only.
- **Verification status:** Open (documented for release hardening).

### SEC-FND-07: Document-Root Artifacts & Privileged MySQL Default User
- **Component:** Apache / MySQL Infrastructure
- **Source file:** `C:\xampp\htdocs\DiaWell_backend\` & `C:\xampp\htdocs\DiaWell_backend\config\db_config.php`
- **Description:** Apache document root contains Postman JSON collections, `diawell .sql`, and CSV datasets without an `.htaccess` deny rule; MySQL connects as `root` with empty password in XAMPP dev mode.
- **Severity:** Low (Dev) / High (if Prod)
- **Evidence:** File listing of `DiaWell_backend/` and `db_config.php`.
- **Potential impact:** Schema/collection metadata disclosure over HTTP and excessive database privilege if exposed publicly.
- **Recommended remediation:** Move datasets/collections outside web root or block via `.htaccess`, and provision a dedicated least-privilege MySQL user (`SELECT, INSERT, UPDATE, DELETE`) with strong password.
- **Verification status:** Open (XAMPP local development baseline).

### SEC-FND-08: Dependency Audit Advisories (`npm audit`)
- **Component:** Web (`DiaWell_web`) & Testing Framework (`testing/`)
- **Source file:** `DiaWell_web/package-lock.json`, `testing/package-lock.json`
- **Description:** `DiaWell_web` reports `4 moderate` build-tool advisories (`vite-plugin-pwa` -> `workbox-build` -> `glob`/`minimatch`). `testing/` reports `66` dev-dependency advisories (`2 low, 29 moderate, 30 high, 5 critical` inside `appium`, `@appium/support`, `webdriverio`, `shell-quote`, `unzipper`, `ws`). Runtime PHP has zero Composer dependencies.
- **Severity:** Low (Web runtime unaffected; dev/build tooling only)
- **Evidence:** `npm audit` command outputs in both workspaces.
- **Potential impact:** Build/test-runner supply-chain risk only.
- **Recommended remediation:** Upgrade `vite-plugin-pwa` / `appium` on next major dependency cycle.
- **Verification status:** Verified & Catalogued.
