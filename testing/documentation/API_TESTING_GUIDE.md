# Backend API Testing Guide (`DiaWell_backend`)

## Target & Safety
- **Base URL:** `http://127.0.0.1/DiaWell_backend` configured via `testing/.env` (`utilities/apiClient.js`).
- **Synthetic Lifecycle:** Every API suite signs up an isolated timestamped user via `POST /auth/signup.php` in `before()` and removes all associated records via `POST /settings/delete_account.php` in `after()`.

## Suites Covering PHP Endpoints
- `tests/api/diawell-api.test.js` (`72` cases: Auth, Profile, Home Dashboard, Glucose, Diet, Recommendations, Pre-Meal RF, Meds, Activity, Weekly/Export Reports, Notifications, Settings).
- `tests/validation/diawell-validation.test.js` (`32` boundary/XSS/CSV/upload checks).
- `tests/authentication/diawell-auth.test.js` (`22` fail-closed `401` and IDOR ownership checks).
- `tests/security/diawell-security.test.js` (`26` SQLi, XSS, CSV formula injection, and error masking checks).
