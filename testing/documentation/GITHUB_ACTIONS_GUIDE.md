# GitHub Actions CI/CD Workflows Guide (3-Repo Architecture)

DiaWell spans three separate Git repositories that work together cleanly in both local XAMPP/Vite/ADB runs and remote GitHub Actions CI (`ubuntu-latest`):

| Repository Folder | GitHub Slug | Workflows Included |
|---|---|---|
| `diawell123` | `tharunjagan47-sudo/tharun` | `.github/workflows/` (`9` workflows: `smoke-tests`, `web-selenium-tests`, `android-appium-tests`, `backend-api-tests`, `database-integration-tests`, `security-assessment`, `performance-tests`, `full-regression-tests`, `consolidated-report`) |
| `DiaWell_backend` | `tharunjagan47-sudo/diawell_backend` | `.github/workflows/backend-ci.yml` (PHP 8.2 lint, Python vision syntax, MariaDB 10.4 + API/DB/Val/Auth/AI suites) |
| `DiaWell_web` | `tharunjagan47-sudo/DiaWell_web` | `.github/workflows/web-ci.yml` (`npm audit`, Vite build, MariaDB 10.4 + PHP + headless Chrome Web/A11y/Integration suites) |

## Local vs Remote Path Resolution
- `testing/config/env.js` auto-resolves `BACKEND_DIR`, `WEB_DIR`, `PHP_BIN`, and `PYTHON_BIN`:
  - **Local Windows:** Uses `C:\xampp\htdocs\DiaWell_backend`, `C:\Users\SCAD LAB\Desktop\DiaWell_web`, `C:\xampp\php\php.exe`, and local XAMPP/Vite/Ollama servers.
  - **Remote CI (`ubuntu-latest`):** Uses `external/DiaWell_backend`, `external/DiaWell_web`, Linux `php`/`python3`, MariaDB 10.4 service, and `fixtures/schema.sql` (`seed-test-db.js`) with `DB_NAME=diawell_test`.

## Required Secret for Private Cross-Repo Checkout
If any of the 3 GitHub repositories are set to **Private**, create a GitHub Personal Access Token (PAT with `Contents: Read` access across `tharun`, `diawell_backend`, and `DiaWell_web`) and add it under **Repository Settings -> Secrets and variables -> Actions -> `MULTI_REPO_TOKEN`** in each repo. (If all 3 repos are Public, the default `github.token` / public checkout works out of the box.)
