# DiaWell Centralized QA & Automated Testing Framework

A unified Node.js multi-platform Quality Assurance framework testing **DiaWell Android (`diawell123`)**, **DiaWell Web (`DiaWell_web`)**, **DiaWell PHP/MySQL Backend (`DiaWell_backend`)**, and **DiaWell AI / Native Random Forest / RAG (`Ollama + ChromaDB`)** from one centralized workspace (`testing/`).

---

## 1. Testing Framework Architecture
```text
testing/
├── config/env.js                  # Safety-guarded environment loader (aborts on prod)
├── fixtures/syntheticData.js      # Isolated synthetic patient telemetry & mock OTP
├── page-objects/
│   ├── web/                       # Selenium POM (Base, Login, Dashboard, Diet/Reports)
│   └── android/                   # Appium UiAutomator2 POM (AndroidBasePage, Screens)
├── scripts/
│   ├── preflight.js               # 9-point stack health verification
│   ├── seed-test-db.js            # Clones schema from diawell -> diawell_test safely
│   ├── cleanup-test-db.js         # Truncates all 12 tables in diawell_test
│   ├── run-all-tests.js           # Centralized sequential suite runner + JUnit XML
│   ├── run-failed-tests.js        # Re-executes only previously failed cases
│   ├── generate-html-summary.js   # Builds reports/html/index.html, Defect Register & masked evidence
│   └── generate-excel-report.js   # Builds 21-sheet MASTER_SOFTWARE_TEST_REPORT.xlsx + PNG charts
├── tests/                         # 432 unique tests across 12 category suites
├── documentation/                 # 14 academic & QA governance documents
└── reports/                       # HTML, JSON, JUnit XML, Excel, Screenshots, Masked Evidence
```

## 2. Installation Prerequisites
- **Node.js** `>= 20` & **npm** (`v26.14.0` / `npm 11.21.3` verified)
- **XAMPP** (Apache on `:80`, MariaDB/MySQL on `:3306`, PHP `8.x` CLI at `C:\xampp\php\php.exe`)
- **Google Chrome** (for headless Selenium & `axe-core` accessibility audits)
- **Java JDK 17+** & **Android SDK + ADB** (for building APK & running Appium UiAutomator2)
- **Ollama** (`127.0.0.1:11434` with `qwen2.5vl:3b`, `qwen2.5:0.5b`, `qwen2.5:3b`)

## 3. Environment Setup
1. Open terminal in `testing/` and verify `.env` (never commit secrets; `.env.example` contains safe defaults):
   - `TEST_ENV=test`
   - `TEST_DB_NAME=diawell_test` (safety check aborts if pointed at `diawell`)
   - `API_BASE_URL=http://127.0.0.1/DiaWell_backend`
   - `WEB_BASE_URL=http://localhost:5173`
   - `OLLAMA_URL=http://127.0.0.1:11434`
2. Run initial setup & preflight verification:
   ```bash
   npm run setup
   npm run preflight
   npm run seed
   ```

## 4. Starting Target Applications
- **Start Backend:** Launch **Apache** & **MySQL** in XAMPP Control Panel (`http://127.0.0.1/DiaWell_backend`).
- **Start Web Application:** From `DiaWell_web/`, run `npm run dev` (serves `http://localhost:5173`).
- **Start AI Models (optional if checking Vision/Chat):** Ensure Ollama service serves `http://127.0.0.1:11434`.

## 5. Building Android Application (`diawell123`)
From project root (`diawell123/`):
```bash
.\gradlew.bat assembleDebug
```
Outputs `app/build/outputs/apk/debug/app-debug.apk`.

## 6. Emulator / Device Configuration & Starting Appium
1. Connect a physical Android device with USB Debugging enabled (or start an AVD in Android Studio Device Manager).
2. Verify device visibility:
   ```bash
   adb devices
   ```
3. Forward backend ports over USB if running against local XAMPP:
   ```bash
   adb reverse tcp:8080 tcp:80
   adb reverse tcp:8000 tcp:8000
   ```
4. Install UiAutomator2 driver and start Appium server (`http://127.0.0.1:4723`):
   ```bash
   npx appium driver install uiautomator2
   npx appium --relaxed-security
   ```
*(Note: When `adb devices` shows 0 devices, `npm run test:android` records all 82 Android specs honestly as `BLOCKED`.)*

## 7. Executing Individual Test Suites
```bash
npm run verify:coverage   # Validates >= 400 unique cases (432 catalogued)
npm run test:smoke        # Quick sanity across Web Login + API core routes
npm run test:web          # 82 Selenium Web tests
npm run test:android      # 82 Appium Android tests (or BLOCKED report if no device)
npm run test:api          # 72 PHP REST endpoint tests
npm run test:database     # 26 MySQL2 schema, ACID & formula tests (diawell_test)
npm run test:integration  # 30 Cross-platform Web <-> API <-> ML tests
npm run test:validation   # 32 Boundary, XSS, CSV quoting & upload validation tests
npm run test:auth         # 22 Fail-closed 401 & RouteGuard ownership tests
npm run test:security     # 26 Defensive security probes & static checks
npm run test:performance  # 16 Bounded Autocannon load benchmarks
npm run test:accessibility # 16 Axe-core WCAG & multi-viewport responsive tests
npm run test:reliability  # 12 Offline fallback & crash-recovery checks
npm run test:ai           # 16 Ollama Vision, Random Forest & RAG tests
```

## 8. Executing Full Regression & Cleanup
```bash
npm run test:all          # Seeds diawell_test -> runs all suites -> builds HTML/Excel/JUnit -> re-seeds
npm run test:failed       # Re-runs only failed cases from reports/json/failed-tests.json
npm run cleanup           # Truncates all synthetic rows in diawell_test
```

## 9. Generating & Viewing Reports
- Regenerate HTML & Excel reports anytime from latest JSON results:
  ```bash
  npm run report
  ```
- **Excel Report (21 Worksheets + Charts & Formulas):** Open `testing/MASTER_SOFTWARE_TEST_REPORT.xlsx` (mirrored at `testing/reports/excel/MASTER_SOFTWARE_TEST_REPORT.xlsx`).
- **Performance Workbook:** `testing/reports/excel/PERFORMANCE_REPORT.xlsx`.
- **HTML Dashboard:** Open `testing/reports/html/index.html` and `testing/reports/html/performance-report.html` in any browser.
- **JUnit XML & Master JSON:** `testing/reports/junit/test-results.xml`, `testing/reports/json/master-results.json`.

## 10. Running GitHub Actions Workflows
Nine modular CI workflows live under `.github/workflows/` (`smoke-tests.yml`, `web-selenium-tests.yml`, `android-appium-tests.yml`, `backend-api-tests.yml`, `database-integration-tests.yml`, `security-assessment.yml`, `performance-tests.yml`, `full-regression-tests.yml`, `consolidated-report.yml`). Trigger via GitHub UI **Actions -> Run workflow** (`workflow_dispatch`) or push/PR events with repository variable `RUN_LIVE_STACK=true` when self-hosted or containerized backend services are active.

## 11. Troubleshooting Common Failures
- **`adb devices` empty:** `npm run test:android` marks 82 cases `BLOCKED`; connect phone/AVD to unlock Appium E2E.
- **`SAFETY ABORT: TEST_DB_NAME cannot point to diawell`:** Always keep `TEST_DB_NAME=diawell_test` and `TEST_ENV=test` in `.env`.
- **Vite connection refused (`localhost:5173`):** Ensure `npm run dev` is active in `DiaWell_web`.
- **Ollama timeout on cold Vision run (`AI-004`):** Allow ~45s for initial `qwen2.5vl:3b` model warmup or run `POST /diet/pre_meal_warmup.php` first.
