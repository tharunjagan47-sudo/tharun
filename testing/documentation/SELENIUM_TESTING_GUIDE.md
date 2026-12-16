# Selenium Web Testing Guide (`DiaWell_web`)

## Architecture
- **Driver Factory:** `utilities/webDriverFactory.js` initializes Chrome, Edge, or Firefox with `--headless=new` and captures screenshots on failures under `reports/screenshots/web/`.
- **Page Object Model (POM):**
  - `page-objects/web/BasePage.js` — navigation helpers, `waitForBody`, and local synthetic session injection (`diawell_web_session`).
  - `page-objects/web/LoginPage.js` — login selectors and credential submission helpers.
  - `page-objects/web/DashboardPage.js` — home route navigation, desktop sidebar vs `MobileBottomDock` checks.
  - `page-objects/web/DietAndReportsPage.js` — diet log, activity timer, weekly report, and clinical export routes.

## Running & Extending
- Execute Web functional tests: `npm run test:web` (`tests/web/diawell-web.test.js` — 82 cases).
- Execute Web responsive & WCAG `axe-core` tests: `npm run test:accessibility` (`tests/accessibility/diawell-a11y.test.js` — 16 cases across `1920x1080`, `1440x900`, `1366x768`, `1024x768`, `768x1024`, `390x844`, `375x812`, `360x800`).
