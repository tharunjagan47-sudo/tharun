# DiaWell — Requirements Traceability Matrix (Phase 1)

| Req ID | Feature | Backend / AI | Android | Web | Test Suite Target |
|---|---|---|---|---|---|
| REQ-01 | User Auth & Profile | `auth/login.php`, `auth/signup.php` | `LoginScreen`, `SignUpScreen` | `LoginPage`, `SignUpPage` | `tests/api/test_auth.py`, `tests/web/`, `tests/android/` |
| REQ-02 | Dashboard & 7-Day Streak | `home/dashboard.php` | `HomeScreen` | `PatientDashboardPage` | `tests/api/test_dashboard.py` |
| REQ-03 | Glucose Logging & History | `glucose/log.php`, `glucose/history.php` | `LogGlucoseScreen` | `LogGlucosePage` | `tests/api/test_glucose.py` |
| REQ-04 | Diet & Snap Food AI | `diet/log.php`, `ai/food_recommendations.php` | `DailyDietPlanScreen`, `SnapFoodComponents` | `DailyDietPlanPage`, `FoodLogPage` | `tests/ai/test_vision_and_diet.py` |
| REQ-05 | Pre-Meal Spike & Walk-Balance | `diet/pre_meal_scan.php`, `diet/pre_meal_simulate.php` | `SnapFoodComponents`, `ActivityTrackingScreen` | `DailyDietPlanPage`, `ActivityPage` | `tests/api/test_pre_meal_rf.py` |
| REQ-06 | Medications & Alarms | `meds/*.php` | `MedicationsScreen`, `MedAlarmActivity` | `MedicationsPage` | `tests/api/test_meds.py` |
| REQ-07 | Activity & Persistent Timer | `activity/*.php` | `ActivityTrackingScreen`, `ActivityTimerManager` | `ActivityPage` | `tests/android/test_activity_timer.py` |
| REQ-08 | Weekly & Clinical PDF Reports | `reports/weekly.php`, `RandomForestPredictor.php` | `WeeklyReportScreen`, `ClinicalReportGenerator` | `WeeklyReportPage`, `ExportRecordsPage` | `tests/api/test_reports_rf.py` |
| REQ-09 | DIVA AI Chat & RAG | `ai/chat.php`, `ai_service/main.py` | `AiChatbotScreen` | `AssistantPage` | `tests/ai/test_diva_chat.py` |
