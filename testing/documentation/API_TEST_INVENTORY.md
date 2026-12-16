# DiaWell Backend API Test Inventory (Phase 7)

| Endpoint | Method | Auth | Required Params | Optional Params | Response Format | Expected Codes | Feature |
|---|---|---|---|---|---|---|---|
| `auth/signup.php` | POST | Public | `full_name`, `email`, `password` | `confirm_password` | JSON | 200/201, 400, 409 | Registration |
| `auth/login.php` | POST | Public | `email`, `password` | — | JSON | 200, 400, 401 | Login |
| `auth/forgotpassword.php` | POST | Public | `email` | — | JSON | 200, 400, 404 | Password Reset |
| `auth/logout.php` | POST | `user_id` | — | `user_id` | JSON | 200 | Logout |
| `auth/myprofile.php` | GET | `user_id` | `user_id` | — | JSON | 200, 401 | Profile |
| `auth/patientdetails.php` | POST | `user_id` | `user_id` | `age`, `gender`, `height_cm`, `weight_kg`, `diabetes_type` | JSON | 200, 400, 401 | Onboarding |
| `profile/editprofile.php` | POST | `user_id` | `user_id` | `full_name`, `target_glucose_mg_dl`, `weight_kg` | JSON | 200, 401 | Edit Profile |
| `profile/getprofile.php` | GET | `user_id` | `user_id` | — | JSON | 200, 401 | Get Profile |
| `profile/healthpreferences.php` | POST | `user_id` | `user_id` | `health_focus`, `allergies`, `activity_level` | JSON | 200, 401 | Health Prefs |
| `profile/foodpreferences.php` | POST | `user_id` | `user_id` | `preferred_diet`, `foods_to_avoid` | JSON | 200, 401 | Food Prefs |
| `home/dashboard.php` | GET | `user_id` | `user_id` | — | JSON | 200, 401 | Dashboard & Mon-Sun Streak |
| `glucose/log.php` | POST | `user_id` | `user_id`, `reading_value` | `reading_type`, `reading_date`, `reading_time`, `notes` | JSON | 200/201, 400, 401, 405 | Log Glucose |
| `glucose/history.php` | GET | `user_id` | `user_id` | `days`, `limit` | JSON | 200, 401 | Glucose History |
| `glucose/details.php` | GET | `user_id` | `user_id`, `id` | — | JSON | 200, 401, 404 | Glucose Details |
| `diet/log.php` | POST/DELETE | `user_id` | `user_id`, `food_name` (POST) / `log_id` (DELETE) | `meal_category`, `calories`, `carbs_g`, `protein_g`, `fat_g` | JSON | 200/201, 400, 401 | Food Logging |
| `diet/summary.php` | GET | `user_id` | `user_id` | `date` | JSON | 200, 401 | Nutrition Summary |
| `diet/explore.php` | GET | `user_id` | — | `q`, `category`, `limit` | JSON | 200 | Food Catalog |
| `ai/food_recommendations.php` | GET/POST | `user_id` | `user_id` | `current_glucose`, `diet_type`, `health_focus` | JSON | 200, 401 | AI Diet Planner |
| `diet/pre_meal_warmup.php` | POST | Public | — | — | JSON | 200 | Vision Warmup |
| `diet/pre_meal_scan.php` | POST | Public | `image` (multipart) | — | JSON | 200, 400, 405, 422, 502 | Pre-Meal Vision |
| `diet/pre_meal_simulate.php` | POST/GET | `user_id` | `user_id`, `net_carbs_g` | `protein_g`, `fat_g`, `gi_tier`, `is_food` | JSON | 200, 400, 401, 422 | Pre-Meal Spike RF |
| `meds/list.php` | GET | `user_id` | `user_id` | — | JSON | 200, 401 | Medication List |
| `meds/add.php` | POST | `user_id` | `user_id`, `name` | `dose`, `reminder_time`, `timing`, `frequency` | JSON | 200/201, 400, 401 | Add Medication |
| `meds/update_status.php` | POST | `user_id` | `user_id`, `med_id`, `status` | — | JSON | 200, 400, 401 | Med Adherence |
| `meds/delete.php` | POST/DELETE | `user_id` | `user_id`, `med_id` | — | JSON | 200, 401 | Delete Medication |
| `meds/search.php` | GET | `user_id` | — | `q` | JSON | 200 | Search Medications |
| `activity/log.php` | POST | `user_id` | `user_id`, `activity_type` | `duration_mins`, `distance_km`, `calories_kcal` | JSON | 200/201, 401 | Log Activity |
| `activity/history.php` | GET | `user_id` | `user_id` | `days` | JSON | 200, 401 | Activity History |
| `activity/recommendations.php` | GET | `user_id` | `user_id` | — | JSON | 200, 401 | Activity Plan |
| `reports/weekly.php` | GET | `user_id` | `user_id` | `end_date` | JSON | 200, 401, 405 | Weekly Report & RF |
| `reports/export_patient_report.php` | GET | `user_id` | `user_id` | `days`, `format` (`json`/`csv`) | JSON/CSV | 200, 401 | Clinical Export & RF |
| `notifications/list.php` | GET | `user_id` | `user_id` | — | JSON | 200, 401 | Notifications |
| `notifications/save_fcm_token.php` | POST | `user_id` | `user_id`, `fcm_token` | — | JSON | 200, 400, 401 | FCM Push |
| `settings/notification_preferences.php` | GET/POST | `user_id` | `user_id` | toggle flags | JSON | 200, 401 | Notification Prefs |
| `settings/change_password.php` | POST | `user_id` | `user_id`, `current_password`, `new_password` | — | JSON | 200, 400, 401 | Security |
| `settings/delete_account.php` | POST | `user_id` | `user_id`, `password` | — | JSON | 200, 401 | Account Deletion |
