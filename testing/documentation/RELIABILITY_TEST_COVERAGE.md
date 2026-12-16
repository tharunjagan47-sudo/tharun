# Phase 15 — Reliability & Recovery Test Coverage (`REL-001`..`REL-012`)

## Resilience Patterns Verified
1. **Zero Single-Point ML Dependency (`REL-001`–`REL-002`):** Weekly & Patient Export Clinical Reports and Pre-Meal Spike Simulation execute entirely inside compiled native PHP Random Forest classes (`RandomForestPredictor.php`, `PreMealSpikePredictor.php`) with zero FastAPI runtime dependency.
2. **Client Offline/Null Fallbacks (`REL-003`–`REL-004`, `REL-012`):** Web `ExportRecordsPage.tsx` and Android `ClinicalReportGenerator.kt` compute identical 4-domain insights when `ml_insights` is absent; Vite PWA `dist/sw.js` & manifest precache critical shell routes.
3. **Process-Death Timer Recovery (`REL-005`):** Android `ActivityTimerManager.kt` persists `start_epoch_ms` & `accumulated_secs` in `SharedPreferences` and recalculates delta cleanly via `restoreIfNeeded()`.
4. **Vision / AI Graceful Degradation (`REL-006`–`REL-008`):** `pre_meal_http.php` falls back from offline FastAPI `:8000` directly to Ollama `:11434` (and emits structured JSON errors rather than fatal HTML if both are offline); `ai/food_recommendations.php` falls back cleanly from Python `:8001` to PHP CSV scoring.
5. **Empty-Data, Corrupted Input, DB Recovery & Browser Refresh (`REL-009`–`REL-011`):** Zero-telemetry patients generate reports without division-by-zero; malformed JSON triggers clean `4xx` without `500` crash; `seedTestDb()` recovers deterministically; Web preserves authenticated state across `driver.navigate().refresh()`.
