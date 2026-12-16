# DiaWell Defect Register & Triage Report

Generated: 2026-12-16T04:37:26.404Z

| Defect ID | Related Cases | Module | Platform | Severity | Status | Title | Suspected Source |
|---|---|---|---|---|---|---|---|
| DEF-001 | API-059, API-061 | Reports & ML Insights | Backend PHP | High | Fixed & Verified | Weekly & Export clinical report endpoints omitted Native RF ml_insights payload | `DiaWell_backend/reports/weekly.php, config/patient_report_service.php` |
| DEF-002 | API-041, API-042 | Pre-Meal Spike Simulator | Backend PHP | Medium | Fixed & Verified | pre_meal_simulate.php returned 400 before checking non-food 422 rejection | `DiaWell_backend/diet/pre_meal_simulate.php` |
| DEF-003 | INT-010 | Telemetry & Pre-Meal Baseline | Backend PHP | High | Fixed & Verified | XAMPP PHP default timezone (Europe/Berlin) lagged MariaDB NOW() (IST +05:30) | `DiaWell_backend/config/db.php` |
| DEF-004 | VAL-020, VAL-021 | Activity Tracking | Backend PHP | Medium | Fixed & Verified | activity/log.php accepted 0 and negative (-5) workout durations | `DiaWell_backend/activity/log.php` |
| DEF-005 | AUTH-014 | Auth Helper | Backend PHP | High | Fixed & Verified | getUserId() accepted negative user_id (-1) past truthiness check | `DiaWell_backend/config/helpers.php` |
| DEF-006 | SEC-009, SEC-013 | Security Hardening | Backend PHP | Medium | Fixed & Verified | Raw CSV formula prefix exposure & missing binary image check in pre_meal_scan proxy | `DiaWell_backend/config/patient_report_service.php, diet/pre_meal_scan.php` |
| DEF-007 | AI-016 | Food Vision Service | Python FastAPI | High | Fixed & Verified | ai_service Python virtualenv missed Pillow package required by indian_food_vision.py | `DiaWell_backend/ai_service/requirements.txt` |
| DEF-008 | SEC-025 (SEC-FND-01) | Authentication | Backend PHP | High | Open (Accepted Dev Limitation) | forgotpassword.php allows direct password overwrite without OTP verification token | `DiaWell_backend/auth/forgotpassword.php` |
| DEF-009 | AND-001..AND-082 | Android Mobile UI | Android | Medium | Blocked (Environment) | Live Android Appium execution blocked by missing attached emulator/device | `testing/tests/android/diawell-android.test.js` |
| DEF-AUTO-001 | INT-003 | Integration | Cross-Platform | High | Open (Test Failure) | Automated assertion failure on Food logged via API appears in Web FoodLogPage and Dashboard Nutrition card | `Requires triage` |
| DEF-AUTO-002 | INT-005 | Integration | Cross-Platform | High | Open (Test Failure) | Automated assertion failure on Med status updated to Taken updates adherence % in Weekly Report across Web & Android | `Requires triage` |
| DEF-AUTO-003 | INT-006 | Integration | Cross-Platform | High | Open (Test Failure) | Automated assertion failure on Workout logged on Web ActivityPage increments Workouts KPI on Dashboard | `Requires triage` |
| DEF-AUTO-004 | INT-009 | Integration | Cross-Platform | High | Open (Test Failure) | Automated assertion failure on Export report JSON ml_insights matches Web ExportRecordsPage 4-card grid | `Requires triage` |
| DEF-AUTO-005 | PERF-016 | Performance | Cross-Platform | Medium | Open (Test Failure) | Automated assertion failure on Image resize utility compresses 2MB sample photo below 100KB in < 500ms | `Requires triage` |
