# DiaWell — Database Inventory (Phase 1)

- **DBMS:** MySQL (`diawell .sql`) accessed via PHP PDO (`config/db.php`) with prepared statements.
- **Core Tables Observed:**
  - `users` — Patient credentials, `full_name`, `email`, `diabetes_type`, `age`, `gender`, `height_cm`, `weight_kg`, `current_glucose_mg_dl`, `target_glucose_mg_dl`, `fcm_token`.
  - `glucose_readings` — `id`, `user_id`, `glucose_value`, `reading_type`, `reading_date`, `reading_time`, `notes`.
  - `food_logs` — `id`, `user_id`, `food_name`, `meal_type`/`meal_category`, `calories`, `carbs_g`, `protein_g`, `fat_g`, `fiber_g`, `log_date`, `logged_at`.
  - `medications` — `id`, `user_id`, `name`, `dosage`, `schedule_time`, `frequency`, `meal_relation`, `status` (`Taken`, `Skipped`, `Upcoming`).
  - `activity_logs` — `id`, `user_id`, `activity_type`, `duration_mins`, `intensity`, `calories_burned`, `logged_at`.
  - `health_preferences` & `food_preferences` — `health_focus`, `dietary_preferences`, `allergies`, `foods_to_avoid`, `activity_level`.
  - `notifications` — In-app alerts & weekly report notifications.
- **Vector Store:** `ai/chroma_db/chroma.sqlite3` (used by `RAGService` in `ai/main.py`).
