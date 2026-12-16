# Phase 9 — Cross-Platform Integration Test Coverage

## Integration Architecture Tested
DiaWell shares a unified PHP REST + MySQL backend (`http://127.0.0.1/DiaWell_backend`) and compiled native Random Forest engines (`RandomForestPredictor.php`, `PreMealSpikePredictor.php`) across both:
1. **React Web Client** (`http://localhost:5173`, automated live via headless Chrome + Selenium WebDriver)
2. **Android Jetpack Compose Client** (`diawell123`, Retrofit/Gson payload contract + `ClinicalReportGenerator.kt` verified statically & via shared REST payloads while hardware Appium remains offline)

## Test Case Scope (`INT-001`..`INT-030` — 30 Tests)
- `INT-001`–`INT-006`: Live Auth, Glucose Log, Food/Snap Log, Medication Adherence, and Activity Workout sync between Web UI (`PatientDashboardPage`, `GlucoseHistoryPage`, `FoodLogPage`, `ActivityPage`) and PHP API endpoints.
- `INT-007`–`INT-009`: `reports/weekly.php` & `reports/export_patient_report.php` schema & `ml_insights` alignment with Android `WeeklyReportResponse`/`ExportRecordsData` models and Web `ExportRecordsPage`.
- `INT-010`–`INT-014`: Dynamic Pre-Meal Spike telemetry pipeline pulling live 4-hour `baseline_glucose`, today's `med_taken`, updated `bmi`, shared macro schema, and Web `/app/activity?activity=Walking&duration=35&autostart=1` deep-link timer sync.
- `INT-015`–`INT-020`: Cross-module business rules (target glucose update propagation, Food Preferences allergy exclusion & low-carb prioritization in `ai/food_recommendations.php`, hypo `<70 mg/dL` alert consistency, notification read sync, FCM token persistence).
- `INT-021`–`INT-025`: Multi-window reporting parity (`7`/`30`/`90` days), JSON-vs-CSV row parity, monotonic `walk_curve` (`0..60` mins), heavy-carb `needs_portion_swap_also`, and multi-source streak persistence (`glucose_readings` + `food_logs`).
- `INT-026`–`INT-030`: Deterministic ML model reproducibility (`RandomForestPredictor.php` & `PreMealSpikePredictor.php`), client fallback risk-tier threshold parity (`ExportRecordsPage.tsx` vs `ClinicalReportGenerator.kt`), and account deletion cleanup across endpoints.
