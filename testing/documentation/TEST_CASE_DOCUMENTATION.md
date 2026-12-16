# DiaWell Master Test Case Documentation (432 Cases)

## WEB Suite (82 Cases)

| ID | Module | Category | Priority | Scenario | Expected Result |
|---|---|---|---|---|---|
| WEB-001 | Auth | Smoke | P0 | Login page renders email and password fields | Login inputs visible |
| WEB-002 | Auth | E2E | P0 | Valid patient login navigates to /app/home | Redirects to dashboard |
| WEB-003 | Auth | Negative | P0 | Invalid login shows error alert without redirect | Error banner displayed |
| WEB-004 | Auth | Validation | P1 | SignUp page validates matching password fields | Mismatch blocks submit |
| WEB-005 | Auth | Functional | P1 | Forgot Password page submits email reset request | Feedback message shown |
| WEB-006 | Auth | Functional | P1 | Onboarding page loads diabetes type & baseline inputs | Onboarding form renders |
| WEB-007 | Auth | State Transition | P1 | App Lock PIN page unlocks on valid 4-digit PIN | Session unlocks |
| WEB-008 | Auth | Regression | P0 | Logout action clears session and redirects to Login | LocalStorage cleared |
| WEB-009 | Navigation | Smoke | P0 | Desktop sidebar renders all primary clinical links | Sidebar links clickable |
| WEB-010 | Navigation | Functional | P1 | Navbar Snap Food pill navigates to /app/diet | Route changes to Diet |
| WEB-011 | Navigation | Functional | P1 | Navbar Log Glucose pill navigates to /app/glucose/log | Route changes to Log Glucose |
| WEB-012 | Navigation | Functional | P2 | Theme toggle switches light and dark CSS tokens | data-theme toggles |
| WEB-013 | Navigation | Functional | P0 | MobileBottomDock renders 5 tabs with center DIVA AI FAB | Center purple FAB visible |
| WEB-014 | Navigation | Regression | P1 | MobileBottomDock highlights active route tab accurately | Active color applied |
| WEB-015 | Navigation | State Transition | P2 | MobileBottomDock hides smoothly when virtual keyboard opens | Nav translates down |
| WEB-016 | Navigation | Non-Functional | P3 | Route change triggers dw-page-enter transition animation | Page wrapper animates |
| WEB-017 | Dashboard | Smoke | P0 | Home KPI grid displays Glucose, Nutrition, Meds, Weekly | 4 KPI cards rendered |
| WEB-018 | Dashboard | Functional | P1 | Clicking Weekly Progress card shows Monday-Sunday range | Week dates Mon-Sun shown |
| WEB-019 | Dashboard | Functional | P1 | Streak badge opens Streak modal dialog | Streak modal opens |
| WEB-020 | Dashboard | Functional | P1 | Today Routine timeline shows meal/glucose/med status icons | Timeline items displayed |
| WEB-021 | Dashboard | Sanity | P2 | Dashboard AI tip card displays personalized glucose guidance | Non-empty clinical tip |
| WEB-022 | Dashboard | Functional | P2 | Quick-access Activity strip links to Walking/Running/Cycling | Navigates with preset |
| WEB-023 | Glucose | Positive | P0 | Log Glucose form accepts fasting value in mg/dL | Saves reading and toasts |
| WEB-024 | Glucose | Equivalence | P1 | Log Glucose supports Before Meal and Post-Meal contexts | Context saved |
| WEB-025 | Glucose | Negative | P1 | Log Glucose rejects empty value with inline error | Submit prevented |
| WEB-026 | Glucose | Functional | P1 | Glucose History page renders paginated table of readings | Rows render cleanly |
| WEB-027 | Glucose | Functional | P1 | Glucose Trend Chart plots SVG trend line across dates | Chart curve visible |
| WEB-028 | Glucose | Decision Table | P1 | Glucose status badge shows In Target for 70-130 mg/dL | Emerald badge shown |
| WEB-029 | Glucose | Decision Table | P1 | Glucose status badge shows Elevated for 131-180 mg/dL | Amber badge shown |
| WEB-030 | Glucose | Decision Table | P1 | Glucose status badge shows High for > 180 mg/dL | Rose badge shown |
| WEB-031 | Glucose | Functional | P2 | Reading Details page displays single reading metadata & notes | Detail card renders |
| WEB-032 | Diet | Functional | P0 | Daily Diet Plan page displays personalized meal recommendations | Meals list populated |
| WEB-033 | Diet | Functional | P1 | Health focus selector updates diet recommendations list | Recommendations refresh |
| WEB-034 | Diet | Positive | P1 | One-tap Log Recommended Meal posts to diet log | Meal logged toast |
| WEB-035 | Diet | E2E | P0 | Snap Food Vision AI uploads compressed photo and shows macros | Dish & macros displayed |
| WEB-036 | Diet | Integration | P0 | Snap Food displays Pre-Meal Spike & Walk-Balance card automatically | As-Is vs After Walk shown |
| WEB-037 | Diet | Functional | P1 | Pre-Meal Spike card displays Smart Pairing insight box | Pairing advice rendered |
| WEB-038 | Diet | E2E | P0 | Start Walk button in Snap Food auto-logs meal & opens Activity | Meal logged + timer starts |
| WEB-039 | Diet | Functional | P1 | Food Log page lists daily meals filterable by date | Meal entries shown |
| WEB-040 | Diet | State Transition | P2 | Food Log empty state shows Explore Foods & Snap Food buttons | EmptyState CTA works |
| WEB-041 | Diet | Functional | P1 | Explore Food catalog filters dishes by search keyword | Matching dishes render |
| WEB-042 | Diet | Functional | P2 | Food Details page displays full carbs, fiber, protein, fat | Nutrition breakdown shown |
| WEB-043 | Diet | Functional | P1 | Nutrition Summary page computes daily calorie and macro totals | Macro totals accurate |
| WEB-044 | Diet | Performance | P2 | PreMealSpikeModal warms up vision model when opened | Warmup call dispatched |
| WEB-045 | Diet | Negative | P0 | PreMealSpikeModal shows Food Not Found card on HTTP 422 | Warning card + retry button |
| WEB-046 | Meds | Smoke | P0 | Medications page lists Taken, Skipped, and Upcoming regimens | Med list renders |
| WEB-047 | Meds | Positive | P0 | Add Medication page creates a new scheduled dose | Med saved to list |
| WEB-048 | Meds | State Transition | P1 | Mark Medication as Taken updates adherence percentage | Status badge changes |
| WEB-049 | Meds | State Transition | P1 | Mark Medication as Skipped updates status badge to Skipped | Rose badge shown |
| WEB-050 | Meds | Functional | P2 | Medication Detail page shows dosage, timing, and meal relation | Detail card accurate |
| WEB-051 | Meds | Functional | P1 | Search Medication page filters catalog drugs by name | Filtered items shown |
| WEB-052 | Activity | Smoke | P0 | Activity page initializes timer and preloads Walking | Timer card visible |
| WEB-053 | Activity | Integration | P0 | URL params ?activity=Walking&duration=25&autostart=1 start timer | Duration=25 & timer ticking |
| WEB-054 | Activity | State Transition | P1 | Start/Pause button toggles live elapsed seconds counter | Counter increments/pauses |
| WEB-055 | Activity | Positive | P0 | Log Workout form submits duration, distance, calories burned | Activity saved |
| WEB-056 | Activity | Functional | P1 | Activity History page renders past workout sessions | Workout rows listed |
| WEB-057 | Reports | Functional | P0 | Weekly Report page renders Monday-Sunday period header | Mon-Sun date label |
| WEB-058 | Reports | Functional | P1 | Weekly Report displays glucose, nutrition, meds, activity summaries | 4 summary sections render |
| WEB-059 | Reports | Smoke | P0 | Export Medical Report opens Patient Clinical Health Report | Report renders cleanly |
| WEB-060 | Reports | Functional | P1 | Range selector switches between 7, 30, and 90 days | Report data updates |
| WEB-061 | Reports | Positive | P1 | Download CSV button exports valid diawell-report CSV file | CSV blob downloaded |
| WEB-062 | Reports | Functional | P1 | Print / PDF button invokes window.print with print:hidden nav | Nav & dock hidden in print |
| WEB-063 | Reports | Functional | P1 | Patient Vitals card calculates BMI from height_cm & weight_kg | Accurate BMI kg/m2 |
| WEB-064 | Reports | Regression | P1 | Glucose Log table formats status badges accurately | Badges match thresholds |
| WEB-065 | Reports | Regression | P0 | Diet Log table maps Calories to kcal and Carbs to grams | Columns aligned properly |
| WEB-066 | Reports | Integration | P0 | Clinical Assessment & ML Insights renders Risk & 7-day forecast | RF confidence & eHbA1c shown |
| WEB-067 | Reports | Functional | P0 | ML Insights renders all 4 feature summary cards with 2 points each | 4 cards with 2 bullets |
| WEB-068 | Reports | Reliability | P1 | ML Insights fallback renders even when backend omits ml_insights | Fallback 4 cards shown |
| WEB-069 | AI Chat | Smoke | P0 | Assistant page renders conversation thread and input box | Chat UI ready |
| WEB-070 | AI Chat | Regression | P0 | Message thread scrolls naturally without 60vh container trap | Full page scrolls smoothly |
| WEB-071 | AI Chat | Functional | P0 | Submitting prompt displays streamed DIVA AI response | Markdown bold formatted |
| WEB-072 | AI Chat | Functional | P2 | Quick prompt chip populates input and sends query | Assistant responds |
| WEB-073 | AI Chat | State Transition | P2 | Reset chat clears conversation history cleanly | Initial greeting restored |
| WEB-074 | Profile | Positive | P1 | Edit Profile updates age, height, weight, and target glucose | Profile persisted |
| WEB-075 | Profile | Positive | P1 | Food Preferences saves dietary style and allergy exclusions | Preferences saved |
| WEB-076 | Profile | Positive | P1 | Health Preferences setup saves health focus and activity level | Setup saved |
| WEB-077 | Settings | Positive | P2 | Notification Prefs toggles weekly report and med alerts | Toggles persisted |
| WEB-078 | Settings | Positive | P1 | Change Password validates current and new passwords | Password updated |
| WEB-079 | Settings | Sanity | P3 | Privacy & Security page loads clinical data policy details | Content readable |
| WEB-080 | Settings | Negative | P1 | Delete Account modal requires confirmation before submission | Accidental delete blocked |
| WEB-081 | Settings | Functional | P2 | Notifications page lists unread alerts and marks them read | Badge count clears |
| WEB-082 | Settings | Functional | P2 | Quick Jump Ctrl+K search modal navigates to selected route | Route jumps cleanly |

## AND Suite (82 Cases)

| ID | Module | Category | Priority | Scenario | Expected Result |
|---|---|---|---|---|---|
| AND-001 | Auth | Smoke | P0 | SplashScreen checks saved session and routes appropriately | Navigates to Home or Login |
| AND-002 | Auth | E2E | P0 | LoginScreen authenticates valid patient credentials via Retrofit | Opens HomeScreen |
| AND-003 | Auth | Negative | P0 | LoginScreen shows error Snackbar on wrong password | Stays on LoginScreen |
| AND-004 | Auth | E2E | P1 | SignUpScreen registers new synthetic patient and starts onboarding | Account created |
| AND-005 | Auth | Functional | P1 | ForgotPasswordScreen dispatches reset code for valid email | Confirmation state shown |
| AND-006 | Auth | State Transition | P1 | AppLockScreen verifies biometric/PIN before revealing dashboard | Unlocks on valid PIN |
| AND-007 | UI Theme | Regression | P0 | DiaWellAmbientBackground renders smooth light/dark gradient without shimmer flicker | Zero diagonal brightness sweep |
| AND-008 | Home | Smoke | P0 | HomeScreen displays personalized greeting and patient target badge | Name & target rendered |
| AND-009 | Home | Regression | P0 | Streak badge opens 7-day Streak Dialog (Day 1 through Day 7) | 7 circles Day 1..Day 7 |
| AND-010 | Home | Smoke | P0 | Health Metrics grid shows Glucose, Nutrition, Meds, Weekly Report | 4 cards visible |
| AND-011 | Home | Regression | P0 | Weekly Report metric displays Mon-Sun logged days (X/7 Days) | Accurate ISO week count |
| AND-012 | Home | Functional | P1 | Today Routine card highlights completed vs pending daily items | Checkmarks accurate |
| AND-013 | Home | Functional | P1 | Pull-to-refresh reloads HomeViewModel from dashboard.php | Fresh data populated |
| AND-014 | Home | Smoke | P0 | Bottom navigation bar switches Home, Diet, AI, Meds, Reports | All 5 tabs navigate |
| AND-015 | Glucose | Positive | P0 | LogGlucoseScreen logs fasting mg/dL reading to backend | Reading saved |
| AND-016 | Glucose | Equivalence | P1 | LogGlucoseScreen logs pre-meal and post-meal glucose readings | Type saved accurately |
| AND-017 | Glucose | Functional | P1 | GlucoseHistoryScreen lists chronological readings with status color | Sorted newest first |
| AND-018 | Glucose | Decision Table | P1 | GlucoseHistoryScreen triggers alert tip when reading > 180 mg/dL | High glucose warning shown |
| AND-019 | Glucose | Decision Table | P0 | GlucoseHistoryScreen triggers hypo guidance when reading < 70 mg/dL | 15g fast-carbs prompt shown |
| AND-020 | Diet | Functional | P0 | DailyDietPlanScreen loads AI food recommendations from backend | Meals rendered |
| AND-021 | Diet | Functional | P1 | Diet filter chips switch between Diabetic Balanced and Low Carb | List updates cleanly |
| AND-022 | Diet | E2E | P0 | SnapFoodCameraOverlay captures plate photo and invokes analyzer | Opens MealNutritionBreakdownSheet |
| AND-023 | Diet | Performance | P0 | Pre-Meal image resizer compresses photo below Ollama token limit | Zero 4096-token HTTP 400 |
| AND-024 | Diet | Regression | P0 | MealNutritionBreakdownSheet renders Pre-Meal Spike card above Calories card | Prominent top placement |
| AND-025 | Diet | Functional | P0 | Pre-Meal Spike card shows Eat As-Is Peak vs After Walk Peak | Two peak boxes displayed |
| AND-026 | Diet | Decision Table | P1 | Pre-Meal Spike card displays Risk Tier badge (Controlled/Moderate/High) | Color badge matches peak |
| AND-027 | Diet | Functional | P0 | Pre-Meal Spike card renders Smart Pairing suggestion box | Indian pairing advice shown |
| AND-028 | Diet | Functional | P0 | Pre-Meal Spike card shows Start X min Walk button when walk > 0 | Button label matches RF mins |
| AND-029 | Diet | E2E | P0 | Clicking Start X min Walk auto-logs meal & opens ActivityTrackingScreen | Meal logged + navigated |
| AND-030 | Diet | Negative | P0 | PreMealSpikeDialog warms up model and shows Food Not Found on 422 | Amber warning card displayed |
| AND-031 | Diet | State Transition | P1 | Serving stepper recalculates calories, carbs, and spike projection | Values scale dynamically |
| AND-032 | Diet | Positive | P0 | FoodLogScreen Add Food dialog adds manual meal entry cleanly | Meal added to daily log |
| AND-033 | Diet | Functional | P1 | ExploreFoodScreen searches Indian nutrition items and opens details | Details screen shows macros |
| AND-034 | Diet | Positive | P1 | FoodDetailsScreen logs selected item to active meal category | Logged toast shown |
| AND-035 | Meds | Smoke | P0 | MedicationsScreen displays scheduled doses grouped by status | Medications listed |
| AND-036 | Meds | Positive | P0 | SetMedicationReminderScreen creates medication + AlarmManager schedule | Saved & alarm scheduled |
| AND-037 | Meds | State Transition | P0 | Tapping Taken updates med status via meds/update_status.php | Adherence % updates |
| AND-038 | Meds | State Transition | P1 | Tapping Skipped marks dose Skipped in database | Status badge changes |
| AND-039 | Meds | System | P1 | MedAlarmActivity wakes screen with Snooze and Taken actions | Alarm ring & action work |
| AND-040 | Meds | Positive | P2 | Deleting a medication removes it cleanly from the list | List updates without crash |
| AND-041 | Activity | Regression | P0 | ActivityTrackingScreen initializes Goal from WalkPresetBridge preset | Shows Goal: 45 mins if 45m |
| AND-042 | Activity | Integration | P0 | ActivityTrackingScreen starts timer automatically from Snap Food | isTrackingActive = true |
| AND-043 | Activity | State Transition | P0 | ActivityTimerManager continues ticking when user leaves screen | Elapsed time preserved |
| AND-044 | Activity | Reliability | P0 | ActivityTimerManager survives full app kill via SharedPreferences | Resumes exact elapsed secs |
| AND-045 | Activity | Regression | P0 | Live notification displays Walking • Active (never Walking • Running) | Correct activity title |
| AND-046 | Activity | Functional | P0 | Notification uses Android Chronometer to tick live every second | Chronometer ticks live |
| AND-047 | Activity | State Transition | P1 | Pause button pauses both screen timer and notification chronometer | Shows Walking • Paused |
| AND-048 | Activity | E2E | P0 | Stop/Complete logs workout to activity/log.php and clears notification | Workout saved + notif cleared |
| AND-049 | Activity | Functional | P2 | Step sensor counter increments liveSteps on accelerometer step | Steps counter updates |
| AND-050 | Activity | Functional | P2 | CyclingScreen tracks cycling speed/calories independently | Cycling metrics saved |
| AND-051 | Activity | Functional | P1 | ActivityHistoryScreen lists logged workouts with MET and kcal | History rows match DB |
| AND-052 | Reports | Smoke | P1 | WeeklyReportScreen top bar and calendar bar align evenly | Zero text clipping |
| AND-053 | Reports | Regression | P0 | WeeklyReportScreen displays Monday-Sunday week label from API | Mon-Sun date label |
| AND-054 | Reports | Functional | P0 | WeeklyReportScreen PDF icon opens Clinical Export preview | Navigates to report preview |
| AND-055 | Reports | E2E | P0 | ClinicalReportGenerator generates multi-page A4 PdfDocument | Valid PDF created |
| AND-056 | Reports | Functional | P1 | Generated PDF renders Patient Identification & BMI accurately | Vitals block complete |
| AND-057 | Reports | Functional | P1 | Generated PDF renders 4 KPI summary boxes on page 1 | Avg, eHbA1c, Adherence, Diet |
| AND-058 | Reports | Functional | P0 | Generated PDF renders 4 log tables across paginated pages | Headers & rows do not clip |
| AND-059 | Reports | Integration | P0 | Generated PDF renders Clinical Assessment & ML Insights with 4 domains | Glucose/Meds/Diet/Activity points |
| AND-060 | Reports | Regression | P0 | Generated PDF excludes Signed by DIVA text line | Signed by DIVA removed |
| AND-061 | Reports | Functional | P1 | PdfRenderer generates crisp bitmap preview in-app | Pages scrollable in preview |
| AND-062 | Reports | Positive | P1 | Save PDF writes file to Downloads via MediaStore | File saved toast shown |
| AND-063 | Reports | System | P2 | Share PDF launches FileProvider system share sheet cleanly | Share intent opens |
| AND-064 | Reports | System | P2 | Print PDF launches Android PrintManager PrintDocumentAdapter | Print spooler opens |
| AND-065 | AI Chat | Functional | P0 | AiChatbotScreen opens streaming SSE connection to DIVA AI | Tokens stream progressively |
| AND-066 | AI Chat | Integration | P1 | SiriVoiceOverlay recognizes voice command and logs reading hands-free | Voice note logged |
| AND-067 | AI Chat | Functional | P2 | Suggested quick chips send prefilled diabetes care prompts | Relevant answer returned |
| AND-068 | Profile | Smoke | P0 | PatientProfileScreen loads vitals, diabetes type, and target range | Profile fields populated |
| AND-069 | Profile | Positive | P1 | HealthPreferencesScreen updates allergies and dietary preference | Preferences persisted |
| AND-070 | Profile | Positive | P2 | Profile picture upload sends multipart image to update_profile_pic.php | Avatar updates |
| AND-071 | Settings | Functional | P2 | NotificationsScreen lists alerts and marks all read | Unread indicators cleared |
| AND-072 | Settings | Integration | P1 | FirebaseMessagingService stores device token via save_fcm_token.php | Token registered |
| AND-073 | Settings | Regression | P0 | LogoutConfirmationDialog clears token/prefs and returns to Login | Session wiped cleanly |
| AND-074 | Onboarding | Regression | P1 | FoodOnboardingScreen animates smoothly without background shimmer flicker | Stable contrast |
| AND-075 | Onboarding | Functional | P2 | MedicationOnboardingScreen persists onboarding flags | Progresses cleanly |
| AND-076 | Onboarding | E2E | P1 | ProgressOnboardingScreen completes onboarding to HomeScreen | Reaches dashboard |
| AND-077 | Resilience | Negative | P0 | Nullable Gson fields prevent crash when ml_insights is null | Fallback insights render |
| AND-078 | Resilience | Negative | P0 | Network timeout displays friendly retry banner instead of crash | App stays responsive |
| AND-079 | Resilience | Non-Functional | P2 | Rotating screen keeps ViewModel StateFlow state intact | No data loss on rotation |
| AND-080 | Resilience | Reliability | P0 | Cold start app restore restores active workout timer accurately | Timer matches wall clock |
| AND-081 | Resilience | Functional | P1 | Dark/Light theme switch updates AppTheme.colors across all cards | Zero unreadable contrast |
| AND-082 | Resilience | Reliability | P1 | Offline PDF export fallback generates 4-domain insights safely | Never blank insights |

## API Suite (72 Cases)

| ID | Module | Category | Priority | Scenario | Expected Result |
|---|---|---|---|---|---|
| API-001 | Auth | Positive | P0 | POST auth/login.php returns 200 and user payload for valid credentials | Valid JSON & expected HTTP code |
| API-002 | Auth | Negative | P0 | POST auth/login.php returns 401/false for wrong password | Valid JSON & expected HTTP code |
| API-003 | Auth | Validation | P1 | POST auth/login.php returns 400 when email or password is missing | Valid JSON & expected HTTP code |
| API-004 | Auth | Positive | P0 | POST auth/signup.php creates synthetic account with unique email | Valid JSON & expected HTTP code |
| API-005 | Auth | Negative | P0 | POST auth/signup.php rejects duplicate email registration | Valid JSON & expected HTTP code |
| API-006 | Auth | Functional | P1 | POST auth/forgotpassword.php handles registered email gracefully | Valid JSON & expected HTTP code |
| API-007 | Auth | Functional | P1 | POST auth/logout.php invalidates active session cleanly | Valid JSON & expected HTTP code |
| API-008 | Auth | Positive | P1 | GET auth/myprofile.php returns profile JSON for valid user_id | Valid JSON & expected HTTP code |
| API-009 | Profile | Positive | P1 | POST auth/patientdetails.php saves age, height_cm, weight_kg, diabetes_type | Valid JSON & expected HTTP code |
| API-010 | Profile | Positive | P1 | POST profile/editprofile.php updates target_glucose_mg_dl | Valid JSON & expected HTTP code |
| API-011 | Profile | Positive | P1 | POST profile/healthpreferences.php saves allergies and activity_level | Valid JSON & expected HTTP code |
| API-012 | Profile | Positive | P1 | POST profile/foodpreferences.php saves preferred_diet and foods_to_avoid | Valid JSON & expected HTTP code |
| API-013 | Profile | Negative | P1 | GET profile/getprofile.php returns 401 when user_id omitted | Valid JSON & expected HTTP code |
| API-014 | Home | Smoke | P0 | GET home/dashboard.php returns glucose, nutrition, meds, and weekly progress | Valid JSON & expected HTTP code |
| API-015 | Home | Regression | P0 | GET home/dashboard.php calculates weekly_progress strictly within Mon-Sun | Valid JSON & expected HTTP code |
| API-016 | Home | Negative | P0 | GET home/dashboard.php returns 401 when unauthenticated | Valid JSON & expected HTTP code |
| API-017 | Home | Decision Table | P1 | GET home/dashboard.php generates hypo AI tip when glucose < 70 | Valid JSON & expected HTTP code |
| API-018 | Home | Decision Table | P1 | GET home/dashboard.php generates elevated AI tip when glucose > 180 | Valid JSON & expected HTTP code |
| API-019 | Glucose | Positive | P0 | POST glucose/log.php inserts valid reading and returns 200/201 | Valid JSON & expected HTTP code |
| API-020 | Glucose | Equivalence | P1 | POST glucose/log.php accepts Fasting, Before Meal, Post-Meal, Random | Valid JSON & expected HTTP code |
| API-021 | Glucose | Positive | P0 | GET glucose/history.php returns chronological readings for user_id | Valid JSON & expected HTTP code |
| API-022 | Glucose | Functional | P2 | GET glucose/details.php returns single reading record by reading_id | Valid JSON & expected HTTP code |
| API-023 | Glucose | Negative | P2 | POST glucose/log.php returns 405 on unsupported DELETE method | Valid JSON & expected HTTP code |
| API-024 | Diet | Positive | P0 | POST diet/log.php inserts meal calories, carbs_g, protein_g, fat_g, fiber_g | Valid JSON & expected HTTP code |
| API-025 | Diet | Functional | P1 | GET diet/summary.php aggregates daily calories and macro totals | Valid JSON & expected HTTP code |
| API-026 | Diet | Functional | P1 | GET diet/explore.php searches Indian food catalog accurately | Valid JSON & expected HTTP code |
| API-027 | Diet | Functional | P2 | GET diet/details.php returns macro detail for food_id | Valid JSON & expected HTTP code |
| API-028 | Diet | Positive | P1 | DELETE diet/log.php deletes specified log_id owned by user | Valid JSON & expected HTTP code |
| API-029 | Diet AI | Functional | P0 | GET/POST ai/food_recommendations.php scores CSV dishes by glucose | Valid JSON & expected HTTP code |
| API-030 | Diet AI | Decision Table | P0 | ai/food_recommendations.php returns hypoAlert when glucose < 70 mg/dL | Valid JSON & expected HTTP code |
| API-031 | Diet AI | Functional | P0 | ai/food_recommendations.php excludes foods matching user allergies | Valid JSON & expected HTTP code |
| API-032 | Diet AI | Negative | P1 | ai/food_recommendations.php returns 401 without user_id | Valid JSON & expected HTTP code |
| API-033 | PreMeal | Smoke | P1 | POST diet/pre_meal_warmup.php returns 200 JSON status | Valid JSON & expected HTTP code |
| API-034 | PreMeal | Negative | P0 | POST diet/pre_meal_scan.php returns 400 when image upload is missing | Valid JSON & expected HTTP code |
| API-035 | PreMeal | Negative | P2 | POST diet/pre_meal_scan.php returns 405 for GET requests | Valid JSON & expected HTTP code |
| API-036 | PreMeal | Positive | P0 | POST diet/pre_meal_simulate.php merges JSON body and POST fields | Valid JSON & expected HTTP code |
| API-037 | PreMeal | Decision Table | P0 | POST diet/pre_meal_simulate.php returns 422 when is_food is false | Valid JSON & expected HTTP code |
| API-038 | PreMeal | Decision Table | P0 | POST diet/pre_meal_simulate.php returns 422 when food_items is Not Found | Valid JSON & expected HTTP code |
| API-039 | PreMeal | Boundary | P0 | POST diet/pre_meal_simulate.php returns 422 when all macros are 0 | Valid JSON & expected HTTP code |
| API-040 | PreMeal | Functional | P0 | POST diet/pre_meal_simulate.php returns debug_rf_inputs and walk_curve | Valid JSON & expected HTTP code |
| API-041 | PreMeal | Decision Table | P1 | PreMealSpikePredictor returns 0 walk mins for balanced low-carb meal | Valid JSON & expected HTTP code |
| API-042 | PreMeal | Decision Table | P1 | PreMealSpikePredictor sets needs_portion_swap_also for >90g carb meal | Valid JSON & expected HTTP code |
| API-043 | Meds | Smoke | P0 | GET meds/list.php returns patient prescribed regimens | Valid JSON & expected HTTP code |
| API-044 | Meds | Positive | P0 | POST meds/add.php inserts medication schedule and meal_relation | Valid JSON & expected HTTP code |
| API-045 | Meds | State Transition | P0 | POST meds/update_status.php toggles status Taken/Skipped/Upcoming | Valid JSON & expected HTTP code |
| API-046 | Meds | Positive | P1 | DELETE meds/delete.php removes prescription cleanly | Valid JSON & expected HTTP code |
| API-047 | Meds | Functional | P2 | GET meds/search.php returns matching medication entries | Valid JSON & expected HTTP code |
| API-048 | Activity | Positive | P0 | POST activity/log.php saves activity_type, duration_mins, calories_burned | Valid JSON & expected HTTP code |
| API-049 | Activity | Positive | P0 | GET activity/history.php returns chronological workout records | Valid JSON & expected HTTP code |
| API-050 | Activity | Functional | P1 | GET activity/recommendations.php returns duration & MET recommendations | Valid JSON & expected HTTP code |
| API-051 | Reports | Regression | P0 | GET reports/weekly.php enforces Monday-to-Sunday start_date/end_date | Valid JSON & expected HTTP code |
| API-052 | Reports | Integration | P0 | GET reports/weekly.php returns ml_insights alongside chart_data | Valid JSON & expected HTTP code |
| API-053 | Reports | Negative | P2 | GET reports/weekly.php returns 405 on POST method | Valid JSON & expected HTTP code |
| API-054 | Reports | Positive | P0 | GET reports/export_patient_report.php returns 7/30/90 day JSON payload | Valid JSON & expected HTTP code |
| API-055 | Reports | Integration | P0 | GET reports/export_patient_report.php includes ml_insights.activity_insights (4 domains) | Valid JSON & expected HTTP code |
| API-056 | Reports | Functional | P1 | GET reports/export_patient_report.php returns CSV when format=csv | Valid JSON & expected HTTP code |
| API-057 | Reports | Performance | P1 | RandomForestPredictor.php executes 100 classifier + 100 regressor trees < 100ms | Valid JSON & expected HTTP code |
| API-058 | Reports | Functional | P0 | RandomForestPredictor returns 2 bullet points per activity domain | Valid JSON & expected HTTP code |
| API-059 | Notifications | Positive | P1 | GET notifications/list.php returns notifications array for user | Valid JSON & expected HTTP code |
| API-060 | Notifications | State Transition | P2 | POST notifications/mark_read.php marks notification as read | Valid JSON & expected HTTP code |
| API-061 | Notifications | Positive | P2 | POST notifications/clear_all.php clears user notifications | Valid JSON & expected HTTP code |
| API-062 | Notifications | Positive | P1 | POST notifications/save_fcm_token.php persists Android FCM token | Valid JSON & expected HTTP code |
| API-063 | Settings | Positive | P1 | GET/POST settings/notification_preferences.php reads & updates alert flags | Valid JSON & expected HTTP code |
| API-064 | Settings | Negative | P0 | POST settings/change_password.php verifies old password before updating | Valid JSON & expected HTTP code |
| API-065 | Settings | Functional | P1 | GET settings/export_records.php forwards unified export structure | Valid JSON & expected HTTP code |
| API-066 | Settings | Reliability | P2 | POST settings/reset_logs.php clears synthetic logs without dropping schema | Valid JSON & expected HTTP code |
| API-067 | Settings | Negative | P0 | POST settings/delete_account.php requires valid password confirmation | Valid JSON & expected HTTP code |
| API-068 | CORS | Functional | P0 | diet/pre_meal_simulate.php returns HTTP 200 and Access-Control headers on OPTIONS | Valid JSON & expected HTTP code |
| API-069 | CORS | Functional | P1 | diet/pre_meal_scan.php returns HTTP 200 on OPTIONS preflight | Valid JSON & expected HTTP code |
| API-070 | CORS | Functional | P1 | diet/pre_meal_warmup.php returns HTTP 200 on OPTIONS preflight | Valid JSON & expected HTTP code |
| API-071 | Errors | Sanity | P1 | All JSON endpoints return Content-Type application/json on 4xx errors | Valid JSON & expected HTTP code |
| API-072 | Errors | Security | P0 | No endpoint emits raw PHP fatal HTML stack traces to client JSON | Valid JSON & expected HTTP code |

## DB Suite (26 Cases)

| ID | Module | Category | Priority | Scenario | Expected Result |
|---|---|---|---|---|---|
| DB-001 | Schema | Smoke | P0 | Isolated diawell_test database exists and does not touch diawell | DB state verified |
| DB-002 | Schema | Smoke | P0 | All 12 core DiaWell tables exist in diawell_test schema | DB state verified |
| DB-003 | Schema | Functional | P0 | users table enforces primary key on id and required email column | DB state verified |
| DB-004 | Schema | Functional | P1 | glucose_readings table stores glucose_value, reading_type, reading_date | DB state verified |
| DB-005 | Schema | Functional | P1 | food_logs table stores calories, carbs_g, protein_g, fat_g, fiber_g | DB state verified |
| DB-006 | Schema | Functional | P1 | medications table stores name, dosage, schedule_time, status | DB state verified |
| DB-007 | Schema | Functional | P1 | activity_logs table stores activity_type, duration_mins, calories_burned | DB state verified |
| DB-008 | Schema | Functional | P1 | health_preferences & food_preferences tables exist with user_id link | DB state verified |
| DB-009 | Schema | Functional | P2 | notifications & notification_preferences tables exist cleanly | DB state verified |
| DB-010 | Schema | Functional | P2 | user_fcm_tokens table exists for push notification registration | DB state verified |
| DB-011 | CRUD | Positive | P0 | Insert and select synthetic user record in diawell_test.users | DB state verified |
| DB-012 | CRUD | Positive | P0 | Insert and read synthetic glucose reading in diawell_test.glucose_readings | DB state verified |
| DB-013 | CRUD | Positive | P0 | Insert and read synthetic food log in diawell_test.food_logs | DB state verified |
| DB-014 | CRUD | State Transition | P0 | Insert, update Taken->Skipped, and delete in diawell_test.medications | DB state verified |
| DB-015 | CRUD | Positive | P1 | Insert and aggregate minutes in diawell_test.activity_logs | DB state verified |
| DB-016 | Queries | Regression | P0 | SQL UNION weekly progress query counts distinct days Mon-Sun accurately | DB state verified |
| DB-017 | Queries | Boundary | P0 | SQL UNION avoids double-counting day with both glucose & food logs | DB state verified |
| DB-018 | Queries | Functional | P1 | Latest 4-hour baseline_glucose query orders DESC by date, time, id | DB state verified |
| DB-019 | Queries | Functional | P1 | ADAG eHbA1c SQL/PHP computation matches (avg + 46.7) / 28.7 | DB state verified |
| DB-020 | Queries | Functional | P1 | BMI computation matches weight_kg / (height_cm / 100)^2 | DB state verified |
| DB-021 | Integrity | Security | P0 | Seed script clones schema cleanly without copying production PII | DB state verified |
| DB-022 | Integrity | Reliability | P0 | Cleanup script truncates all 12 tables in diawell_test cleanly | DB state verified |
| DB-023 | Integrity | Regression | P0 | Re-seeding diawell_test is idempotent across repeated runs | DB state verified |
| DB-024 | Integrity | Functional | P2 | UTF-8 / utf8mb4 stores special characters and emoji dish names cleanly | DB state verified |
| DB-025 | Integrity | Boundary | P1 | Date range filter BETWEEN start AND end excludes out-of-window logs | DB state verified |
| DB-026 | Integrity | Sanity | P2 | Zero orphaned user preferences exist after cleanup script runs | DB state verified |

## INT Suite (30 Cases)

| ID | Module | Category | Priority | Scenario | Expected Result |
|---|---|---|---|---|---|
| INT-001 | Integration | Integration | P0 | Android login profile matches Web profile for same synthetic user | Consistent across Web/Android/PHP/DB |
| INT-002 | Integration | Integration | P0 | Glucose logged via API appears on Web LogGlucose history & Android History | Consistent across Web/Android/PHP/DB |
| INT-003 | Integration | Integration | P0 | Food logged via API appears in Web FoodLogPage and Dashboard Nutrition card | Consistent across Web/Android/PHP/DB |
| INT-004 | Integration | Integration | P0 | Meal logged via Android Snap Food updates Dashboard total calories immediately | Consistent across Web/Android/PHP/DB |
| INT-005 | Integration | Integration | P0 | Med status updated to Taken updates adherence % in Weekly Report across Web & Android | Consistent across Web/Android/PHP/DB |
| INT-006 | Integration | Integration | P0 | Workout logged on Web ActivityPage increments Workouts KPI on Dashboard | Consistent across Web/Android/PHP/DB |
| INT-007 | Integration | Integration | P0 | Weekly Report API Mon-Sun range matches Android WeeklyReportScreen header | Consistent across Web/Android/PHP/DB |
| INT-008 | Integration | Integration | P0 | Export report JSON ml_insights matches Android PDF Clinical Assessment block | Consistent across Web/Android/PHP/DB |
| INT-009 | Integration | Integration | P0 | Export report JSON ml_insights matches Web ExportRecordsPage 4-card grid | Consistent across Web/Android/PHP/DB |
| INT-010 | Integration | Integration | P0 | Pre-Meal Simulator baseline_glucose pulls latest 4h reading logged via glucose/log.php | Consistent across Web/Android/PHP/DB |
| INT-011 | Integration | Integration | P0 | Pre-Meal Simulator med_taken flips to 1 when medication marked Taken | Consistent across Web/Android/PHP/DB |
| INT-012 | Integration | Integration | P0 | Pre-Meal Simulator bmi pulls updated height/weight from profile/editprofile.php | Consistent across Web/Android/PHP/DB |
| INT-013 | Integration | Integration | P0 | Web Snap Food & Spike Check submits exact same payload shape as Android | Consistent across Web/Android/PHP/DB |
| INT-014 | Integration | Integration | P0 | Web Start Walk button URL params synchronize with ActivityPage timer & duration | Consistent across Web/Android/PHP/DB |
| INT-015 | Integration | Integration | P0 | Target glucose change in Profile updates In-Target % across Weekly & Export reports | Consistent across Web/Android/PHP/DB |
| INT-016 | Integration | Integration | P1 | Allergy added in Food Preferences filters dish out of ai/food_recommendations.php | Consistent across Web/Android/PHP/DB |
| INT-017 | Integration | Integration | P1 | Low-carb preference boosts low-carb dishes in recommendations for both clients | Consistent across Web/Android/PHP/DB |
| INT-018 | Integration | Integration | P1 | Hypo reading (<70) triggers Hypo Rescue alert in both Dashboard and Diet AI | Consistent across Web/Android/PHP/DB |
| INT-019 | Integration | Integration | P1 | Notification marked read in Web disappears from unread badge count | Consistent across Web/Android/PHP/DB |
| INT-020 | Integration | Integration | P1 | FCM token saved via API persists in user_fcm_tokens table | Consistent across Web/Android/PHP/DB |
| INT-021 | Integration | Integration | P1 | 7/30/90 day report filter updates record counts consistently across summary & tables | Consistent across Web/Android/PHP/DB |
| INT-022 | Integration | Integration | P1 | CSV export endpoint row count matches JSON glucose_readings array length | Consistent across Web/Android/PHP/DB |
| INT-023 | Integration | Integration | P1 | Pre-meal simulator walk_curve decreases monotonically from 0 to 60 mins | Consistent across Web/Android/PHP/DB |
| INT-024 | Integration | Integration | P1 | Pre-meal heavy carb meal triggers needs_portion_swap_also + swap peak consistently | Consistent across Web/Android/PHP/DB |
| INT-025 | Integration | Integration | P1 | Dashboard streak query includes both glucose_readings and food_logs sources | Consistent across Web/Android/PHP/DB |
| INT-026 | Integration | Integration | P1 | RandomForestPredictor produces identical output for identical 9-feature input | Consistent across Web/Android/PHP/DB |
| INT-027 | Integration | Integration | P1 | PreMealSpikePredictor produces identical output for identical 8-feature input | Consistent across Web/Android/PHP/DB |
| INT-028 | Integration | Integration | P1 | Web ExportRecordsPage client fallback matches PHP RF risk tier classification | Consistent across Web/Android/PHP/DB |
| INT-029 | Integration | Integration | P1 | Android ClinicalReportGenerator fallback matches PHP RF risk tier classification | Consistent across Web/Android/PHP/DB |
| INT-030 | Integration | Integration | P1 | Account deletion or reset_logs clears telemetry consistently across all views | Consistent across Web/Android/PHP/DB |

## VAL Suite (32 Cases)

| ID | Module | Category | Priority | Scenario | Expected Result |
|---|---|---|---|---|---|
| VAL-001 | Validation | Boundary | P0 | Glucose minimum boundary 20 mg/dL accepted or bounded safely | Safe validation / boundary handling |
| VAL-002 | Validation | Boundary | P0 | Glucose low threshold boundary 69 mg/dL classified Low | Safe validation / boundary handling |
| VAL-003 | Validation | Boundary | P0 | Glucose low-normal boundary 70 mg/dL classified In Target | Safe validation / boundary handling |
| VAL-004 | Validation | Boundary | P0 | Glucose upper-normal boundary 130 mg/dL classified In Target | Safe validation / boundary handling |
| VAL-005 | Validation | Boundary | P0 | Glucose elevated lower boundary 131 mg/dL classified Elevated | Safe validation / boundary handling |
| VAL-006 | Validation | Boundary | P0 | Glucose elevated upper boundary 180 mg/dL classified Elevated | Safe validation / boundary handling |
| VAL-007 | Validation | Boundary | P0 | Glucose high spike boundary 181 mg/dL classified High | Safe validation / boundary handling |
| VAL-008 | Validation | Boundary | P0 | Glucose extreme upper input (999 mg/dL) rejected or safely clamped | Safe validation / boundary handling |
| VAL-009 | Validation | Boundary | P0 | Negative glucose (-10 mg/dL) rejected with validation error | Safe validation / boundary handling |
| VAL-010 | Validation | Boundary | P0 | Zero glucose (0 mg/dL) rejected cleanly | Safe validation / boundary handling |
| VAL-011 | Validation | Boundary | P0 | Non-numeric glucose string ("abc") rejected with 400 error | Safe validation / boundary handling |
| VAL-012 | Validation | Boundary | P0 | Pre-meal net_carbs_g = 0 with empty protein/fat rejected with HTTP 422 | Safe validation / boundary handling |
| VAL-013 | Validation | Boundary | P0 | Pre-meal net_carbs_g = 0.1g minimum accepted by Random Forest | Safe validation / boundary handling |
| VAL-014 | Validation | Boundary | P0 | Pre-meal net_carbs_g = 300g upper carb boundary handled without NaN | Safe validation / boundary handling |
| VAL-015 | Validation | Boundary | P0 | Pre-meal gi_tier clamped strictly within [1, 3] for out-of-range 0 or 9 | Safe validation / boundary handling |
| VAL-016 | Validation | Boundary | P1 | Pre-meal negative protein_g or fat_g handled without server crash | Safe validation / boundary handling |
| VAL-017 | Validation | Boundary | P1 | Image resize boundary: 4000x3000px image scaled cleanly <= 640px | Safe validation / boundary handling |
| VAL-018 | Validation | Boundary | P1 | Image resize boundary: tiny 100x100px image preserved without distortion | Safe validation / boundary handling |
| VAL-019 | Validation | Validation | P1 | Workout duration boundary: 1 minute accepted | Safe validation / boundary handling |
| VAL-020 | Validation | Validation | P1 | Workout duration boundary: 0 minutes rejected | Safe validation / boundary handling |
| VAL-021 | Validation | Validation | P1 | Workout duration negative (-5 mins) rejected | Safe validation / boundary handling |
| VAL-022 | Validation | Validation | P1 | BMI edge case: height_cm = 0 falls back safely to 24.0 without div-by-zero | Safe validation / boundary handling |
| VAL-023 | Validation | Validation | P1 | Weight_kg = 0 falls back safely to 65.0 in walk calorie estimator | Safe validation / boundary handling |
| VAL-024 | Validation | Validation | P1 | Empty email string on Login returns 400 validation message | Safe validation / boundary handling |
| VAL-025 | Validation | Validation | P1 | Malformed email ("invalid-at-sign") blocked on SignUp | Safe validation / boundary handling |
| VAL-026 | Validation | Validation | P1 | Short password (<6 chars) rejected on SignUp/ChangePassword | Safe validation / boundary handling |
| VAL-027 | Validation | Validation | P1 | Maximum length notes field (1000 chars) truncated/stored safely | Safe validation / boundary handling |
| VAL-028 | Validation | Validation | P1 | XSS script payload in food_name escaped safely on Web report | Safe validation / boundary handling |
| VAL-029 | Validation | Validation | P1 | Quotes & commas in glucose notes escaped properly in CSV export | Safe validation / boundary handling |
| VAL-030 | Validation | Validation | P1 | Invalid date format in weekly.php end_date falls back safely | Safe validation / boundary handling |
| VAL-031 | Validation | Validation | P1 | Non-integer user_id ("abc") rejected cleanly with 401/400 | Safe validation / boundary handling |
| VAL-032 | Validation | Validation | P1 | Empty multipart image file rejected cleanly with 400 | Safe validation / boundary handling |

## AUTH Suite (22 Cases)

| ID | Module | Category | Priority | Scenario | Expected Result |
|---|---|---|---|---|---|
| AUTH-001 | Authentication | Security/Auth | P0 | Unauthenticated GET home/dashboard.php denied with 401 | Access control enforced |
| AUTH-002 | Authentication | Security/Auth | P0 | Unauthenticated GET reports/weekly.php denied with 401 | Access control enforced |
| AUTH-003 | Authentication | Security/Auth | P0 | Unauthenticated GET reports/export_patient_report.php denied with 401 | Access control enforced |
| AUTH-004 | Authentication | Security/Auth | P0 | Unauthenticated POST glucose/log.php denied with 401 | Access control enforced |
| AUTH-005 | Authentication | Security/Auth | P0 | Unauthenticated POST diet/log.php denied with 401 | Access control enforced |
| AUTH-006 | Authentication | Security/Auth | P0 | Unauthenticated POST diet/pre_meal_simulate.php denied with 401 | Access control enforced |
| AUTH-007 | Authentication | Security/Auth | P0 | Unauthenticated POST meds/add.php denied with 401 | Access control enforced |
| AUTH-008 | Authentication | Security/Auth | P0 | Unauthenticated POST activity/log.php denied with 401 | Access control enforced |
| AUTH-009 | Authentication | Security/Auth | P0 | Unauthenticated GET/POST ai/food_recommendations.php denied with 401 | Access control enforced |
| AUTH-010 | Authentication | Security/Auth | P0 | Unauthenticated GET profile/getprofile.php denied with 401 | Access control enforced |
| AUTH-011 | Authentication | Security/Auth | P0 | Unauthenticated POST profile/editprofile.php denied with 401 | Access control enforced |
| AUTH-012 | Authentication | Security/Auth | P0 | Unauthenticated POST settings/change_password.php denied with 401 | Access control enforced |
| AUTH-013 | Authentication | Security/Auth | P0 | Unauthenticated POST settings/delete_account.php denied with 401 | Access control enforced |
| AUTH-014 | Authentication | Security/Auth | P0 | Invalid user_id (-1) denied across protected endpoints | Access control enforced |
| AUTH-015 | Authentication | Security/Auth | P0 | SQL-injected user_id ("1 OR 1=1") rejected cleanly | Access control enforced |
| AUTH-016 | Authentication | Security/Auth | P0 | Web ProtectedRoute redirects unauthenticated /app/home to /login | Access control enforced |
| AUTH-017 | Authentication | Security/Auth | P0 | Web ProtectedRoute redirects unauthenticated /app/reports/export to /login | Access control enforced |
| AUTH-018 | Authentication | Security/Auth | P0 | Web ProtectedRoute redirects unauthenticated /app/assistant to /login | Access control enforced |
| AUTH-019 | Authentication | Security/Auth | P0 | Web AuthRoute redirects already-logged-in user away from /login | Access control enforced |
| AUTH-020 | Authentication | Security/Auth | P0 | Wrong password login does not leak database/user hash in response | Access control enforced |
| AUTH-021 | Authentication | Security/Auth | P0 | Expired or cleared session forces re-authentication on Web & Android | Access control enforced |
| AUTH-022 | Authentication | Security/Auth | P0 | Cross-user deletion attempt on diet/log.php?log_id=other does not delete other user data | Access control enforced |

## SEC Suite (26 Cases)

| ID | Module | Category | Priority | Scenario | Expected Result |
|---|---|---|---|---|---|
| SEC-001 | Security | Security | P0 | SQL injection probe in login email blocked by PDO prepared statements | Defensive check passes |
| SEC-002 | Security | Security | P0 | SQL injection probe in glucose notes stored literally without execution | Defensive check passes |
| SEC-003 | Security | Security | P0 | SQL injection probe in food search (?q=test' OR '1'='1) blocked | Defensive check passes |
| SEC-004 | Security | Security | P0 | SQL injection probe in meds search blocked safely | Defensive check passes |
| SEC-005 | Security | Security | P0 | SQL injection probe in weekly.php end_date rejected safely | Defensive check passes |
| SEC-006 | Security | Security | P0 | Reflected XSS probe in Web dashboard URL query does not execute JS | Defensive check passes |
| SEC-007 | Security | Security | P0 | Stored XSS probe in patient notes rendered as safe text in ExportRecordsPage | Defensive check passes |
| SEC-008 | Security | Security | P0 | Path traversal probe (../../etc/passwd) in profile pic upload rejected | Defensive check passes |
| SEC-009 | Security | Security | P0 | Non-image PHP payload disguised as .jpg rejected by image validator | Defensive check passes |
| SEC-010 | Security | Security | P0 | Oversized payload DOS check handled gracefully without memory exhaustion | Defensive check passes |
| SEC-011 | Security | Security | P0 | API does not expose database credentials or PDO DSN in error responses | Defensive check passes |
| SEC-012 | Security | Security | P0 | API does not expose PHP file paths or stack traces on malformed JSON | Defensive check passes |
| SEC-013 | Security | Security | P0 | CSV export prefixes or quotes formulas against CSV formula injection | Defensive check passes |
| SEC-014 | Security | Security | P0 | No hardcoded production API keys or secrets exist in Web src/ bundle | Defensive check passes |
| SEC-015 | Security | Security | P0 | No hardcoded production passwords committed inside testing/.env.example | Defensive check passes |
| SEC-016 | Security | Security | P1 | Production environment guard aborts if TEST_ENV=production | Defensive check passes |
| SEC-017 | Security | Security | P1 | Production DB guard aborts if TEST_DB_NAME=diawell | Defensive check passes |
| SEC-018 | Security | Security | P1 | HTTP TRACE/PUT disabled on read-only endpoints (returns 405) | Defensive check passes |
| SEC-019 | Security | Security | P1 | CORS preflight OPTIONS handled without leaking credentials | Defensive check passes |
| SEC-020 | Security | Security | P1 | Auth password change rejects weak/matching-old or wrong-current password | Defensive check passes |
| SEC-021 | Security | Security | P1 | Delete account endpoint refuses empty password confirmation | Defensive check passes |
| SEC-022 | Security | Security | P1 | AI prompt injection attempt inside food_items JSON safely escaped in PHP | Defensive check passes |
| SEC-023 | Security | Security | P1 | Pre-meal simulator clamps arbitrary negative/extreme numeric probes | Defensive check passes |
| SEC-024 | Security | Security | P1 | Clinical PDF generator sanitizes null/control characters before Canvas draw | Defensive check passes |
| SEC-025 | Security | Security | P1 | Unauthenticated requests cannot enumerate patient emails via forgotpassword | Defensive check passes |
| SEC-026 | Security | Security | P1 | Local test endpoints do not leak server phpinfo() or directory indexes | Defensive check passes |

## PERF Suite (16 Cases)

| ID | Module | Category | Priority | Scenario | Expected Result |
|---|---|---|---|---|---|
| PERF-001 | Performance | Performance | P1 | Autocannon benchmark on home/dashboard.php meets p95 < 500ms | Latency/throughput within SLA |
| PERF-002 | Performance | Performance | P1 | Autocannon benchmark on reports/weekly.php (Native PHP RF) meets p95 < 500ms | Latency/throughput within SLA |
| PERF-003 | Performance | Performance | P1 | Autocannon benchmark on reports/export_patient_report.php meets p95 < 800ms | Latency/throughput within SLA |
| PERF-004 | Performance | Performance | P1 | Autocannon benchmark on diet/pre_meal_simulate.php (100 trees) meets p95 < 300ms | Latency/throughput within SLA |
| PERF-005 | Performance | Performance | P1 | Autocannon benchmark on glucose/history.php meets p95 < 400ms | Latency/throughput within SLA |
| PERF-006 | Performance | Performance | P1 | Autocannon benchmark on diet/explore.php meets p95 < 400ms | Latency/throughput within SLA |
| PERF-007 | Performance | Performance | P1 | Autocannon benchmark on meds/list.php meets p95 < 400ms | Latency/throughput within SLA |
| PERF-008 | Performance | Performance | P1 | Autocannon benchmark on activity/history.php meets p95 < 400ms | Latency/throughput within SLA |
| PERF-009 | Performance | Performance | P1 | Autocannon benchmark on ai/food_recommendations.php meets p95 < 600ms | Latency/throughput within SLA |
| PERF-010 | Performance | Performance | P1 | Native PHP RandomForestPredictor 100-iteration benchmark < 1000ms total | Latency/throughput within SLA |
| PERF-011 | Performance | Performance | P1 | Native PHP PreMealSpikePredictor 100-iteration curve sweep < 1000ms total | Latency/throughput within SLA |
| PERF-012 | Performance | Performance | P1 | Web Vite initial HTML load time on localhost:5173 < 1000ms | Latency/throughput within SLA |
| PERF-013 | Performance | Performance | P1 | Web bundle main chunk gzipped size stays under 200 KB | Latency/throughput within SLA |
| PERF-014 | Performance | Performance | P1 | Concurrent 10-connection burst on dashboard.php yields 0% 5xx errors | Latency/throughput within SLA |
| PERF-015 | Performance | Performance | P1 | Concurrent 10-connection burst on pre_meal_simulate.php yields 0% 5xx errors | Latency/throughput within SLA |
| PERF-016 | Performance | Performance | P1 | Image resize utility compresses 2MB sample photo below 100KB in < 500ms | Latency/throughput within SLA |

## ACC Suite (16 Cases)

| ID | Module | Category | Priority | Scenario | Expected Result |
|---|---|---|---|---|---|
| ACC-001 | Accessibility & Responsive | Non-Functional | P1 | Axe-core audit on Web LoginPage reports zero critical WCAG violations | Zero critical violations & zero overflow |
| ACC-002 | Accessibility & Responsive | Non-Functional | P1 | Axe-core audit on Web PatientDashboardPage reports zero critical WCAG violations | Zero critical violations & zero overflow |
| ACC-003 | Accessibility & Responsive | Non-Functional | P1 | Axe-core audit on Web DailyDietPlanPage reports zero critical WCAG violations | Zero critical violations & zero overflow |
| ACC-004 | Accessibility & Responsive | Non-Functional | P1 | Axe-core audit on Web ExportRecordsPage reports zero critical WCAG violations | Zero critical violations & zero overflow |
| ACC-005 | Accessibility & Responsive | Non-Functional | P1 | Axe-core audit on Web AssistantPage reports zero critical WCAG violations | Zero critical violations & zero overflow |
| ACC-006 | Accessibility & Responsive | Non-Functional | P1 | Mobile viewport 375x812 displays MobileBottomDock and hides Desktop Sidebar | Zero critical violations & zero overflow |
| ACC-007 | Accessibility & Responsive | Non-Functional | P1 | Tablet viewport 768x1024 renders responsive 2-column KPI grid without horizontal overflow | Zero critical violations & zero overflow |
| ACC-008 | Accessibility & Responsive | Non-Functional | P1 | Desktop viewport 1440x900 renders Desktop Sidebar & hides MobileBottomDock | Zero critical violations & zero overflow |
| ACC-009 | Accessibility & Responsive | Non-Functional | P1 | Dark theme maintains accessible text contrast across dashboard KPIs | Zero critical violations & zero overflow |
| ACC-010 | Accessibility & Responsive | Non-Functional | P1 | Light theme maintains accessible text contrast across MobileBottomDock | Zero critical violations & zero overflow |
| ACC-011 | Accessibility & Responsive | Non-Functional | P1 | Print media CSS hides Sidebar, Navbar, and MobileBottomDock cleanly | Zero critical violations & zero overflow |
| ACC-012 | Accessibility & Responsive | Non-Functional | P1 | Keyboard Tab navigation reaches all MobileBottomDock tabs with aria-current | Zero critical violations & zero overflow |
| ACC-013 | Accessibility & Responsive | Non-Functional | P1 | All icon-only buttons expose accessible aria-label attributes | Zero critical violations & zero overflow |
| ACC-014 | Accessibility & Responsive | Non-Functional | P1 | Form inputs expose associated labels or aria-label attributes | Zero critical violations & zero overflow |
| ACC-015 | Accessibility & Responsive | Non-Functional | P1 | Reduced-motion media query disables CSS keyframe animations cleanly | Zero critical violations & zero overflow |
| ACC-016 | Accessibility & Responsive | Non-Functional | P1 | PDF Export report tables wrap cleanly inside 375px mobile viewports via overflow-x-auto | Zero critical violations & zero overflow |

## REL Suite (12 Cases)

| ID | Module | Category | Priority | Scenario | Expected Result |
|---|---|---|---|---|---|
| REL-001 | Reliability | Reliability | P0 | PHP report returns ml_insights cleanly without FastAPI microservice running | Graceful recovery & zero crashes |
| REL-002 | Reliability | Reliability | P0 | Pre-meal simulator executes cleanly without FastAPI microservice running | Graceful recovery & zero crashes |
| REL-003 | Reliability | Reliability | P0 | Web ExportRecordsPage renders 4-domain insights even if backend omits ml_insights | Graceful recovery & zero crashes |
| REL-004 | Reliability | Reliability | P0 | Android ClinicalReportGenerator renders 4-domain insights if mlInsights is null | Graceful recovery & zero crashes |
| REL-005 | Reliability | Reliability | P0 | ActivityTimerManager recovers exact elapsed seconds after simulated process restart | Graceful recovery & zero crashes |
| REL-006 | Reliability | Reliability | P0 | Pre-meal vision proxy handles FastAPI port 8000 refusal via Ollama 11434 fallback | Graceful recovery & zero crashes |
| REL-007 | Reliability | Reliability | P0 | Pre-meal vision returns graceful JSON error if both FastAPI and Ollama are unreachable | Graceful recovery & zero crashes |
| REL-008 | Reliability | Reliability | P0 | Offline food recommendation endpoint gracefully falls back from Python AI to PHP CSV | Graceful recovery & zero crashes |
| REL-009 | Reliability | Reliability | P0 | Empty telemetry user (0 glucose, 0 meals, 0 meds) generates report without divide-by-zero | Graceful recovery & zero crashes |
| REL-010 | Reliability | Reliability | P0 | Malformed JSON body to pre_meal_simulate.php returns clean 4xx JSON without 500 crash | Graceful recovery & zero crashes |
| REL-011 | Reliability | Reliability | P0 | Re-running DB seed after unexpected termination restores clean deterministic test state | Graceful recovery & zero crashes |
| REL-012 | Reliability | Reliability | P0 | Workbox Service Worker precaches critical Web shell assets cleanly | Graceful recovery & zero crashes |

## AI Suite (16 Cases)

| ID | Module | Category | Priority | Scenario | Expected Result |
|---|---|---|---|---|---|
| AI-001 | AI/ML/RAG | AI/ML | P0 | Ollama qwen2.5:3b model tag present in local /api/tags | Accurate & safe AI/ML behavior |
| AI-002 | AI/ML/RAG | AI/ML | P0 | Ollama qwen2.5vl:3b vision model tag present in local /api/tags | Accurate & safe AI/ML behavior |
| AI-003 | AI/ML/RAG | AI/ML | P0 | Pre-meal vision warmup endpoint preloads qwen2.5vl:3b cleanly | Accurate & safe AI/ML behavior |
| AI-004 | AI/ML/RAG | AI/ML | P0 | Food vision rejects non-food image (solid/blank/object test image) with HTTP 422 | Accurate & safe AI/ML behavior |
| AI-005 | AI/ML/RAG | AI/ML | P0 | Food vision returns strict JSON schema (is_food, food_items, macros, gi_tier, desi_plate_swap) | Accurate & safe AI/ML behavior |
| AI-006 | AI/ML/RAG | AI/ML | P0 | Pre-meal RF simulator predicts higher 90-min peak for High-GI 80g carbs vs 20g carbs | Accurate & safe AI/ML behavior |
| AI-007 | AI/ML/RAG | AI/ML | P0 | Pre-meal RF simulator requires >= walk minutes when baseline glucose is elevated (170 mg/dL) | Accurate & safe AI/ML behavior |
| AI-008 | AI/ML/RAG | AI/ML | P0 | Clinical Report RF classifier assigns High Glycemic Risk for 200 mg/dL & 30% TIR | Accurate & safe AI/ML behavior |
| AI-009 | AI/ML/RAG | AI/ML | P0 | Clinical Report RF classifier assigns Low Glycemic Risk for 112 mg/dL & 85% TIR | Accurate & safe AI/ML behavior |
| AI-010 | AI/ML/RAG | AI/ML | P0 | Clinical Report RF regressor forecasts lower 7d glucose when med adherence improves | Accurate & safe AI/ML behavior |
| AI-011 | AI/ML/RAG | AI/ML | P0 | Clinical Report RF outputs 2 distinct domain bullet points for each of 4 activities | Accurate & safe AI/ML behavior |
| AI-012 | AI/ML/RAG | AI/ML | P0 | Diet recommendation engine ranks high-fiber low-sugar Indian dishes higher for elevated glucose | Accurate & safe AI/ML behavior |
| AI-013 | AI/ML/RAG | AI/ML | P0 | Diet recommendation engine triggers Hypo Rescue warning when user glucose < 70 mg/dL | Accurate & safe AI/ML behavior |
| AI-014 | AI/ML/RAG | AI/ML | P0 | DIVA AI chat endpoint returns diabetes-domain guidance in safe clinical tone | Accurate & safe AI/ML behavior |
| AI-015 | AI/ML/RAG | AI/ML | P0 | ChromaDB RAG vector store directory & sqlite index exist for ai/rag_service.py | Accurate & safe AI/ML behavior |
| AI-016 | AI/ML/RAG | AI/ML | P0 | indian_food_vision.py passes Python syntax compilation and 672px preprocessing check | Accurate & safe AI/ML behavior |

