# DiaWell — Master Test Plan (Phase 1)

1. **Objective:** Validate functional correctness, API contract integrity, ML/AI accuracy & guardrails, cross-platform parity (Android + Web + PHP + MySQL), security, and build quality across DiaWell.
2. **Scope:**
   - **Web (`DiaWell_web`):** Selenium / Playwright E2E + Vite TypeScript & ESLint build gates.
   - **Android (`diawell123`):** Appium / Compose UI + Gradle `assembleDebug` & `compileDebugKotlin` gates.
   - **Backend (`DiaWell_backend`):** `php -l` syntax, `pytest` API & DB contract tests, input boundary/security checks, and native PHP Random Forest unit tests (`RandomForestPredictor.php`, `PreMealSpikePredictor.php`).
   - **AI / Vision:** `qwen2.5vl:3b` food vs. non-food (`422`) gate, `qwen2.5:3b` DIVA chat, and `RAGService`.
3. **Exit Criteria:** Zero P0/P1 defects, 100% build/lint pass across all 3 repos, and all automated suites executed with HTML/Excel evidence reports.
