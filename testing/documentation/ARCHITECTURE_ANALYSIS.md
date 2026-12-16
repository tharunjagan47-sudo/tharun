# DiaWell — Architecture Analysis (Phase 1)

## 1. 3-Tier Cross-Platform Architecture
```text
[Android App (Jetpack Compose + Retrofit)] ──┐
                                              ├──▶ [PHP REST API (Apache/XAMPP :8080)] ──▶ [MySQL (diawell)]
[Web PWA (React + Vite + Fetch/Axios)]     ──┘          │
                                                        ├──▶ [Native PHP Random Forest (In-Process)]
                                                        └──▶ [FastAPI :8000 / Ollama :11434 (qwen2.5:3b, qwen2.5vl:3b)]
```

## 2. End-to-End Data Flows
1. **Authentication & Onboarding:** Client submits credentials → `auth/login.php` or `auth/signup.php` → PDO MySQL query → returns `user_id` & profile → client stores session.
2. **Dashboard & Streaks:** Client calls `home/dashboard.php` → SQL `UNION` + `COUNT(DISTINCT)` across `glucose_readings` and `food_logs` for Monday–Sunday → returns daily metrics, weekly progress (`X/7 Days`), and streak count.
3. **Snap Food & Pre-Meal Spike Check:**
   - Client resizes image (`640px` JPEG) → `diet/pre_meal_scan.php` (or `ai/analyze_food.php`) → `qwen2.5vl:3b` extracts macros & checks `is_food` (returns `422` for non-food).
   - Client/Web sends macros to `diet/pre_meal_simulate.php` → reads `baseline_glucose`, `med_taken`, `bmi`, `weight_kg` from MySQL → `PreMealSpikePredictor.php` (100 trees) sweeps 0–60 min walk curve → returns `projected_peak_as_is`, `required_walk_mins`, `risk_tier`, and `walk_balance_advice`.
4. **Activity Timer (Android):** `ActivityTimerManager` persists `start_epoch_ms` & `accumulated_secs` in `SharedPreferences` and drives a live chronometer notification (`Walking • Active`).
5. **Clinical Reports & PDF:** `reports/weekly.php` & `reports/export_patient_report.php` (`config/patient_report_service.php`) aggregate MySQL telemetry + run `RandomForestPredictor.php` → Android (`ClinicalReportGenerator.kt` `PdfDocument`) & Web (`ExportRecordsPage.tsx` `window.print()` / CSV) render the full report.
