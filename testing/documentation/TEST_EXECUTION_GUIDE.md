# Test Execution Guide (DiaWell QA Framework)

## Quick Start
1. Ensure XAMPP Apache (`127.0.0.1:80`), MariaDB (`127.0.0.1:3306`), Vite Web (`localhost:5173`), and Ollama (`127.0.0.1:11434`) are running.
2. From `testing/`, run `npm run setup` (installs dependencies and checks 9/9 preflight endpoints).
3. Run `npm run seed` to initialize the isolated `diawell_test` schema with a synthetic patient.
4. Run `npm run verify:coverage` to validate the 432 unique test cases across 12 prefixes.

## Executing Individual Suites
- Smoke check: `npm run test:smoke`
- Web UI (Selenium Chrome): `npm run test:web`
- Android UI (Appium): `npm run test:android`
- Backend API: `npm run test:api`
- Database (MySQL2): `npm run test:database`
- Cross-platform Integration: `npm run test:integration`
- Validation & Boundaries: `npm run test:validation`
- Auth & RouteGuard: `npm run test:auth`
- Defensive Security: `npm run test:security`
- Performance (Autocannon): `npm run test:performance`
- Accessibility (`axe-core`): `npm run test:accessibility`
- Reliability & Recovery: `npm run test:reliability`
- AI / SLM / RF / RAG: `npm run test:ai`

## Full Centralized Regression & Reporting
- Run all suites + consolidated reports: `npm run test:all`
- Rerun only last failed cases: `npm run test:failed`
- Regenerate Excel & HTML reports from latest JSON: `npm run report`
- Truncate all synthetic tables in `diawell_test`: `npm run cleanup`
