# Phase 13 — Backend Performance & Load Testing

## Bounded Load Governance
All benchmarks run strictly against local test services (`http://127.0.0.1/DiaWell_backend` and `http://localhost:5173`) using isolated synthetic user telemetry:
- Single-connection baseline (`connections: 1–2`, `duration: 2s`) before bounded burst (`connections: 10`, `duration: 2s`).
- Automatic safety stop threshold: any endpoint exceeding `50%` 5xx rate aborts subsequent load bursts.
- Reports generated automatically to:
  - `reports/json/performance-results.json`
  - `reports/html/performance-report.html`
  - `reports/excel/PERFORMANCE_REPORT.xlsx`
  - `reports/evidence/PERF-metrics.json` (masked)

## Threshold Matrix (`PERF-001`..`PERF-016`)
- `dashboard.php`: P95 < `500 ms`, 10-connection burst `0%` 5xx
- `reports/weekly.php` (Native RF 100 trees): P95 < `500 ms`
- `reports/export_patient_report.php`: P95 < `800 ms`
- `diet/pre_meal_simulate.php` (100-tree spike RF): P95 < `300 ms`, 10-connection burst `0%` 5xx
- `glucose/history.php`, `diet/explore.php`, `meds/list.php`, `activity/history.php`: P95 < `400 ms`
- `ai/food_recommendations.php`: P95 < `600 ms`
- Direct PHP RF CLI 100 iterations (`RandomForestPredictor`, `PreMealSpikePredictor`): < `1000 ms`
- Vite HTML response < `1000 ms`, main JS gzipped bundle < `200 KB`, image canvas resize < `500 ms`
