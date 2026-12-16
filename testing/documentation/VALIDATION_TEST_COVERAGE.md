# Phase 10 — Input Validation & Boundary Testing Coverage

## Scope (`VAL-001`..`VAL-032` — 32 Cases)
Covers server-side PHP validation, Random Forest domain clamping, image resizing & upload guards, Web XSS escaping, and CSV RFC-4180 quoting:

- **`VAL-001`..`VAL-011` (Blood Glucose Boundaries):** `40..600 mg/dL` validation gate (`glucose/log.php`) rejecting `<40`, `0`, `-10`, `>600`, and non-numeric strings; plus clinical threshold boundaries (`69`, `70`, `130`, `140`, `141`, `180`, `181`) in `patient_report_service.php`.
- **`VAL-012`..`VAL-016` (Pre-Meal RF Predictor Boundaries):** Zero-macro HTTP `422`/`400` rejection, `0.1g` minimum carbs, `300g` upper carb ceiling (`no NaN`), `gi_tier` clamping `[1..3]`, and negative macro sanitization.
- **`VAL-017`..`VAL-018` & `VAL-032` (Image Resize & File Upload Guards):** Client-side `640px` proportional canvas scaling math (`4000x3000 -> 640x480` and `100x100 -> 100x100`), empty multipart rejection (`400`), and invalid non-image payload checks.
- **`VAL-019`..`VAL-023` (Activity & Anthropometric Fallbacks):** `1 min` workout acceptance, `0` and `-5` minute rejection (`400`), `height_cm = 0` safe BMI fallback, and `weight_kg = 0` safe calorie-estimator fallback.
- **`VAL-024`..`VAL-031` (Auth, Text Length, Unicode, XSS, CSV & Date Fallbacks):** Empty/malformed email rejection, `<8`-char password policy rejection, `1000`-char & Tamil/Unicode notes persistence, React DOM XSS escaping, CSV comma/quote escaping, invalid `end_date` fallback in `weekly.php`, and non-numeric `user_id` rejection.

## Backend Validation Fix Applied
- Added server-side bounds check (`1 <= duration_mins <= 1440`) to `DiaWell_backend/activity/log.php` so `0` and negative workout durations are rejected with HTTP `400`.
