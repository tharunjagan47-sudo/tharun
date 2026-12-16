# Phase 8 — Database Test Coverage (`diawell_test`)

## Isolation Guard
All Phase 8 tests execute exclusively against the isolated **`diawell_test`** schema via `utilities/dbClient.js` and `env.assertSafeTestEnvironment()`. Primary database `diawell` is strictly untouched and read-only schema-cloned (`CREATE TABLE ... LIKE`).

## Inspected Tables (`12 / 12` InnoDB, `utf8mb4_general_ci`)
| Table | Primary Key | Unique Constraints | Key Defaults / Types |
|---|---|---|---|
| `users` | `id` | `email` | `full_name`, `email`, `password_hash` NOT NULL; `gender='Male'`, `target_fasting_glucose=100`, `target_postmeal_glucose=140` |
| `glucose_readings` | `id` | — | `glucose_value DECIMAL(5,2)`, `reading_type`, `reading_date`, `reading_time`, `idx_glucose_user_date` |
| `food_logs` | `id` | — | `calories INT`, `carbs_g/protein_g/fat_g DECIMAL(5,1)` default `0.0`, `idx_food_log_user_date` |
| `food_items` | `id` | — | `calories`, `carbs_g/protein_g/fat_g/fiber_g DECIMAL(5,1)`, `glycemic_index` default `'Low'` |
| `medications` | `id` | — | `timing='After Meal'`, `frequency='Daily'`, `status='Upcoming'`, `is_active=1` |
| `activity_logs` | `id` | — | `duration_mins INT`, `distance_km DECIMAL(5,2)='0.00'`, `calories_kcal INT` |
| `health_preferences` | `id` | `user_id` | `blood_group`, `health_focus`, `dietary_preferences`, `allergies`, `activity_level` |
| `food_preferences` | `id` | `user_id` | `preferred_diet`, `allergies`, `preferred_styles`, `foods_to_avoid` |
| `notifications` | `id` | — | `notification_type='general'`, `is_read=0` |
| `notification_preferences` | `id` | `user_id` | All 4 reminder toggles default `1` |
| `user_fcm_tokens` | `id` | `fcm_token` | `device_type='Android'`, `idx_user_id` |
| `ai_chat_messages` | `id` | — | `sender`, `message`, `idx_chat_user` |

### Architectural Observation
All 12 tables run on `InnoDB` (supporting ACID `BEGIN`/`COMMIT`/`ROLLBACK` transactions) with `utf8mb4_general_ci`. Foreign keys are not enforced at the SQL DDL layer (`KEY_COLUMN_USAGE` has 0 `REFERENCED_TABLE_NAME` rows); relationships via `user_id` are enforced at the PHP application layer and validated via `LEFT JOIN` orphan checks in `DB-026`.

## Test Case Mapping (`DB-001`..`DB-026`)
- `DB-001`–`DB-010`: Connectivity, schema inventory, PK/Unique/NOT NULL/Default/Data-type inspection, FK inspection.
- `DB-011`–`DB-015`: CRUD lifecycle (`INSERT`, `SELECT`, `UPDATE`, `DELETE`), duplicate-key rejection (`ER_DUP_ENTRY`), `NULL` violation rejection (`ER_BAD_NULL_ERROR`), InnoDB `COMMIT` & `ROLLBACK`, `created_at` timestamps, and `SUM` aggregates.
- `DB-016`–`DB-020`: SQL `UNION` distinct-day weekly progress deduplication, 4-hour `baseline_glucose` ordering, ADAG eHbA1c formula, and BMI formula verification.
- `DB-021`–`DB-026`: Seed isolation, table truncation cleanup, idempotent re-seeding, `utf8mb4` Tamil + emoji persistence, `BETWEEN` date-window filtering, and orphan-record integrity verification.
