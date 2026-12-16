# DiaWell — API Inventory (Phase 1)

## 1. PHP Backend Endpoints (`C:\xampp\htdocs\DiaWell_backend`)
- **Auth:** `POST auth/login.php`, `POST auth/signup.php`, `POST auth/register.php`, `POST auth/forgotpassword.php`, `POST auth/logout.php`, `GET auth/myprofile.php`
- **Home:** `GET home/dashboard.php`
- **Glucose:** `POST glucose/log.php`, `GET glucose/history.php`, `GET glucose/details.php`
- **Diet & Vision:** `POST diet/log.php`, `GET diet/explore.php`, `GET diet/details.php`, `GET diet/summary.php`, `GET/POST ai/food_recommendations.php`, `POST ai/analyze_food.php`, `POST diet/pre_meal_warmup.php`, `POST diet/pre_meal_scan.php`, `GET/POST diet/pre_meal_simulate.php`
- **Medications:** `GET meds/list.php`, `POST meds/add.php`, `POST meds/update_status.php`, `DELETE meds/delete.php`, `GET meds/search.php`
- **Activity:** `POST activity/log.php`, `GET activity/history.php`, `GET activity/recommendations.php`
- **Reports:** `GET reports/weekly.php`, `GET reports/export_patient_report.php`
- **Notifications:** `GET notifications/list.php`, `POST notifications/mark_read.php`, `POST notifications/clear_all.php`, `POST notifications/save_fcm_token.php`, `POST notifications/send_med_notification.php`
- **Profile & Settings:** `POST profile/editprofile.php`, `GET profile/getprofile.php`, `POST profile/healthpreferences.php`, `POST profile/foodpreferences.php`, `POST settings/change_password.php`, `POST settings/delete_account.php`, `GET settings/export_records.php`, `GET/POST settings/notification_preferences.php`, `POST settings/reset_logs.php`

## 2. FastAPI AI & Vision Endpoints (`ai_service/main.py` on `:8000`)
- `POST /api/vision/warmup` — Preloads `qwen2.5vl:3b` (`keep_alive: 30m`)
- `POST /api/vision/pre-meal-scan` — Multipart image → `qwen2.5vl:3b` → strict JSON (`422` on non-food)
- `POST /api/report/ml-insights` — 9-feature clinical telemetry → Random Forest JSON
- `GET /stats` — Dataset statistics
- Chat / SSE streaming endpoints (`ai/chat.php` / `ai_service/main.py`)
