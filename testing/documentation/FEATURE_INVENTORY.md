# DiaWell — Feature Inventory (Phase 1)

| Module | Android Screen | Web Page | Backend Endpoint(s) |
|---|---|---|---|
| **Auth & Onboarding** | `LoginScreen`, `SignUpScreen`, `ForgotPasswordScreen`, `AppLockScreen` | `LoginPage`, `SignUpPage`, `ForgotPasswordPage`, `OnboardingPage`, `AppLockPage` | `auth/login.php`, `auth/signup.php`, `auth/forgotpassword.php`, `auth/logout.php` |
| **Dashboard & Streaks** | `HomeScreen` (7-day Streak Dialog, Today's Routine) | `PatientDashboardPage`, `DashboardDialogs` | `home/dashboard.php` |
| **Blood Glucose** | `LogGlucoseScreen`, `GlucoseHistoryScreen` | `LogGlucosePage`, `GlucoseHistoryPage`, `ReadingDetailsPage` | `glucose/log.php`, `glucose/history.php`, `glucose/details.php` |
| **Diet & Snap Food AI** | `DailyDietPlanScreen`, `FoodLogScreen`, `ExploreFoodScreen`, `SnapFoodComponents` | `DailyDietPlanPage`, `FoodLogPage`, `ExploreFoodPage`, `FoodDetailsPage`, `NutritionSummaryPage` | `diet/log.php`, `diet/explore.php`, `diet/summary.php`, `ai/food_recommendations.php`, `ai/analyze_food.php` |
| **Pre-Meal Spike Simulator** | `SnapFoodComponents` (`PreMealSpikeCard`), `PreMealSpikeDialog` | `DailyDietPlanPage` (inline), `PreMealSpikeModal` | `diet/pre_meal_warmup.php`, `diet/pre_meal_scan.php`, `diet/pre_meal_simulate.php` |
| **Medications & Alarms** | `MedicationsScreen`, `SetMedicationReminderScreen`, `MedAlarmActivity` | `MedicationsPage`, `AddMedicationPage`, `MedicationDetailPage`, `SearchMedicationPage` | `meds/list.php`, `meds/add.php`, `meds/update_status.php`, `meds/delete.php`, `meds/search.php` |
| **Physical Activity** | `ActivityTrackingScreen` (`ActivityTimerManager`), `ActivityHistoryScreen`, `CyclingScreen` | `ActivityPage`, `ActivityHistoryPage` | `activity/log.php`, `activity/history.php`, `activity/recommendations.php` |
| **Clinical & Weekly Reports** | `WeeklyReportScreen`, `ClinicalReportGenerator` (PDF) | `WeeklyReportPage`, `ExportRecordsPage` (Print/PDF & CSV) | `reports/weekly.php`, `reports/export_patient_report.php` |
| **DIVA AI Assistant** | `AiChatbotScreen`, `ChatScreen`, `SiriVoiceOverlay` | `AssistantPage`, `DivaVoiceOverlay` | `ai/chat.php`, `ai_service/main.py` (`:8000`) |
| **Profile & Settings** | `PatientProfileScreen`, `HealthPreferencesScreen` | `EditProfilePage`, `SettingsPage`, `NotificationPrefsPage`, `PrivacySecurityPage`, `DeleteAccountPage` | `profile/*.php`, `settings/*.php`, `notifications/*.php` |
