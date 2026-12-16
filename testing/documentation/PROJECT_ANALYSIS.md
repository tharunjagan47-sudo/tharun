# DiaWell — Project Analysis (Phase 1)

## 1. Repository & Folder Mapping
| Layer | Folder Path | Git Remote |
|---|---|---|
| **Android App** | `C:\Users\SCAD LAB\AndroidStudioProjects\diawell123` | `https://github.com/tharunjagan47-sudo/tharun.git` |
| **Web App (PWA)** | `C:\Users\SCAD LAB\Desktop\DiaWell_web` | `https://github.com/tharunjagan47-sudo/DiaWell_web.git` |
| **Backend & AI** | `C:\xampp\htdocs\DiaWell_backend` | `https://github.com/tharunjagan47-sudo/diawell_backend.git` |
| **QA Framework** | `C:\Users\SCAD LAB\AndroidStudioProjects\diawell123\testing` | Local workspace |

## 2. Technologies & Frameworks
- **Android (`diawell123`):** Kotlin, Jetpack Compose, Material 3, MVVM (`ViewModel` + `StateFlow`), Retrofit + OkHttp + Gson, Firebase Cloud Messaging (`firebase-bom:33.9.0`, `firebase-messaging-ktx`), `PdfDocument` + `PdfRenderer`, `SharedPreferences` (`ActivityTimerManager`).
  - **Package / App ID:** `com.simats.diawell123`
  - **Main Activity:** `com.simats.diawell123.MainActivity`
  - **SDK:** `minSdk = 24`, `targetSdk = 37`, `versionName = "1.0"`
- **Web (`DiaWell_web`):** React 19, TypeScript, Vite, Tailwind CSS, React Router, Workbox PWA (`vite-plugin-pwa`), custom ViewModel hooks (`src/viewmodels/`).
- **Backend (`DiaWell_backend`):** PHP (RESTful JSON APIs via Apache/XAMPP), MySQL (PDO prepared statements), `cURL` (Ollama/FastAPI bridge), Native PHP Random Forest (`RandomForestPredictor.php`, `PreMealSpikePredictor.php`).
- **AI / ML Services (`ai_service/`, `ai/`):**
  - **DIVA AI Chat:** Python FastAPI + Uvicorn (port `8000`) → Ollama `qwen2.5:3b` (port `11434`) with SSE streaming; legacy `ai/main.py` includes `RAGService` + `chroma_db`.
  - **Food Vision:** `qwen2.5vl:3b` via `indian_food_vision.py` (672px, per-item breakdown) & `diet/pre_meal_scan.php` (448px/640px + HTTP 422 non-food gate).
  - **Clinical & Pre-Meal ML:** Offline `scikit-learn` Random Forest models transpiled to pure PHP (`RandomForestPredictor.php`, `PreMealSpikePredictor.php`).

## 3. User Roles & Authentication
- **Role:** Patient (`users` table).
- **Authentication:** Email/password login (`auth/login.php`), signup (`auth/signup.php`), forgot password (`auth/forgotpassword.php`), profile/onboarding (`auth/patientdetails.php`, `auth/healthpreferences.php`, `auth/foodpreferences.php`), and `user_id` / Bearer token scoping.
