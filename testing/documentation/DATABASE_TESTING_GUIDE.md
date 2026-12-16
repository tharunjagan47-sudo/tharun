# Database Testing Guide (`diawell_test`)

## Isolation Guardrails
- `config/env.js` (`assertSafeTestEnvironment()`) and `utilities/dbClient.js` (`assertIsolatedTestDb()`) abort immediately if `TEST_DB_NAME` equals `diawell` or `TEST_ENV` equals `production`.
- Production data in `diawell` is **never** queried or modified; `scripts/seed-test-db.js` runs `CREATE TABLE ... LIKE` to clone empty schemas for all 12 InnoDB tables into `diawell_test`.

## Tested Mechanics (`tests/database/diawell-db.test.js` — 26 Cases)
- Schema & engine parity (`12` `InnoDB` `utf8mb4_general_ci` tables).
- Constraint verification (`PRIMARY KEY`, `UNIQUE`, `NOT NULL` -> `ER_BAD_NULL_ERROR`, duplicate insert -> `ER_DUP_ENTRY`, MariaDB `` `portion` `` identifier quoting).
- ACID `COMMIT` and `ROLLBACK` transactions, `UNION` streak deduplication, 4-hour `baseline_glucose` ordering, ADAG eHbA1c & BMI SQL formulas, UTF-8 Tamil/emoji storage, and `cleanup-test-db.js` truncation.
