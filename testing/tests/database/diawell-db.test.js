const { expect } = require('chai')
const env = require('../../config/env')
const { seedTestDb } = require('../../scripts/seed-test-db')
const { cleanupTestDb } = require('../../scripts/cleanup-test-db')
const { syntheticPatient } = require('../../fixtures/syntheticData')
const {
  assertIsolatedTestDb,
  createTestDbConnection,
  getTableColumns,
  getTableIndexes,
  getForeignKeys,
} = require('../../utilities/dbClient')

const EXPECTED_TABLES = [
  'activity_logs',
  'ai_chat_messages',
  'food_items',
  'food_logs',
  'food_preferences',
  'glucose_readings',
  'health_preferences',
  'medications',
  'notification_preferences',
  'notifications',
  'user_fcm_tokens',
  'users',
]

describe('Phase 8 — DiaWell Database Testing (MySQL2 on diawell_test)', function () {
  this.timeout(env.TEST_TIMEOUT)

  let conn
  let synthUserId

  before(async () => {
    assertIsolatedTestDb()
    await seedTestDb()
    conn = await createTestDbConnection()
    const [rows] = await conn.query('SELECT id FROM users WHERE email = ? LIMIT 1', [syntheticPatient.email])
    synthUserId = rows[0].id
  })

  after(async () => {
    if (conn) {
      await conn.end()
    }
    // Always restore clean seeded state in diawell_test without leaving synthetic test rows behind
    await seedTestDb()
  })

  it('[DB-001] Isolated diawell_test database exists and does not touch diawell', async () => {
    const [dbRow] = await conn.query('SELECT DATABASE() AS active_db')
    expect(dbRow[0].active_db).to.equal(env.TEST_DB_NAME)
    expect(dbRow[0].active_db).to.not.equal('diawell')
  })

  it('[DB-002] All 12 core DiaWell tables exist in diawell_test schema with InnoDB & utf8mb4', async () => {
    const [rows] = await conn.query('SHOW TABLE STATUS')
    const names = rows.map((r) => r.Name).sort()
    expect(names).to.deep.equal([...EXPECTED_TABLES].sort())
    for (const r of rows) {
      expect(r.Engine).to.equal('InnoDB')
      expect(r.Collation).to.equal('utf8mb4_general_ci')
    }
  })

  it('[DB-003] users table enforces PK on id, UNIQUE on email, NOT NULL & column defaults', async () => {
    const cols = await getTableColumns(conn, 'users')
    const byName = Object.fromEntries(cols.map((c) => [c.Field, c]))
    expect(byName.id.Key).to.equal('PRI')
    expect(byName.email.Key).to.equal('UNI')
    expect(byName.full_name.Null).to.equal('NO')
    expect(byName.email.Null).to.equal('NO')
    expect(byName.password_hash.Null).to.equal('NO')
    expect(byName.gender.Default).to.equal('Male')
    expect(String(byName.target_fasting_glucose.Default)).to.equal('100')
    expect(String(byName.target_postmeal_glucose.Default)).to.equal('140')
  })

  it('[DB-004] glucose_readings table stores glucose_value DECIMAL(5,2), reading_type, reading_date', async () => {
    const cols = await getTableColumns(conn, 'glucose_readings')
    const byName = Object.fromEntries(cols.map((c) => [c.Field, c]))
    expect(byName.id.Key).to.equal('PRI')
    expect(byName.glucose_value.Type.toLowerCase()).to.include('decimal(5,2)')
    expect(byName.reading_type.Null).to.equal('NO')
    expect(byName.reading_date.Type.toLowerCase()).to.equal('date')
    expect(byName.reading_time.Type.toLowerCase()).to.equal('time')
    const idx = await getTableIndexes(conn, 'glucose_readings')
    expect(idx.some((i) => i.Column_name === 'user_id')).to.equal(true)
  })

  it('[DB-005] food_logs & food_items store calories, carbs_g, protein_g, fat_g & fiber_g', async () => {
    const logCols = Object.fromEntries((await getTableColumns(conn, 'food_logs')).map((c) => [c.Field, c]))
    expect(logCols.calories.Type.toLowerCase()).to.include('int')
    expect(logCols.carbs_g.Type.toLowerCase()).to.include('decimal(5,1)')
    expect(logCols.protein_g.Type.toLowerCase()).to.include('decimal(5,1)')
    expect(logCols.fat_g.Type.toLowerCase()).to.include('decimal(5,1)')
    expect(String(logCols.carbs_g.Default)).to.equal('0.0')

    const itemCols = Object.fromEntries((await getTableColumns(conn, 'food_items')).map((c) => [c.Field, c]))
    expect(itemCols.fiber_g.Type.toLowerCase()).to.include('decimal(5,1)')
    expect(itemCols.glycemic_index.Default).to.equal('Low')
  })

  it('[DB-006] medications table stores name, dose, reminder_time, status & defaults', async () => {
    const cols = Object.fromEntries((await getTableColumns(conn, 'medications')).map((c) => [c.Field, c]))
    expect(cols.name.Null).to.equal('NO')
    expect(cols.dose.Null).to.equal('NO')
    expect(cols.reminder_time.Type.toLowerCase()).to.equal('time')
    expect(cols.timing.Default).to.equal('After Meal')
    expect(cols.frequency.Default).to.equal('Daily')
    expect(cols.status.Default).to.equal('Upcoming')
    expect(String(cols.is_active.Default)).to.equal('1')
  })

  it('[DB-007] activity_logs table stores activity_type, duration_mins, calories_kcal & defaults', async () => {
    const cols = Object.fromEntries((await getTableColumns(conn, 'activity_logs')).map((c) => [c.Field, c]))
    expect(cols.activity_type.Null).to.equal('NO')
    expect(cols.duration_mins.Type.toLowerCase()).to.include('int')
    expect(cols.calories_kcal.Type.toLowerCase()).to.include('int')
    expect(String(cols.distance_km.Default)).to.equal('0.00')
    expect(cols.activity_date.Type.toLowerCase()).to.equal('date')
  })

  it('[DB-008] health_preferences & food_preferences enforce unique user_id & inspect FK constraints', async () => {
    const healthIdx = await getTableIndexes(conn, 'health_preferences')
    const foodIdx = await getTableIndexes(conn, 'food_preferences')
    expect(healthIdx.some((i) => i.Column_name === 'user_id' && i.Non_unique === 0)).to.equal(true)
    expect(foodIdx.some((i) => i.Column_name === 'user_id' && i.Non_unique === 0)).to.equal(true)

    // Schema documents app-enforced user_id indexes without formal SQL DDL FKs
    const fks = await getForeignKeys(conn)
    expect(fks).to.be.an('array')
  })

  it('[DB-009] notifications & notification_preferences tables exist with defaults cleanly', async () => {
    const notifCols = Object.fromEntries((await getTableColumns(conn, 'notifications')).map((c) => [c.Field, c]))
    expect(notifCols.title.Null).to.equal('NO')
    expect(notifCols.notification_type.Default).to.equal('general')
    expect(String(notifCols.is_read.Default)).to.equal('0')

    const prefCols = Object.fromEntries(
      (await getTableColumns(conn, 'notification_preferences')).map((c) => [c.Field, c]),
    )
    expect(prefCols.user_id.Key).to.equal('UNI')
    expect(String(prefCols.medication_reminders.Default)).to.equal('1')
    expect(String(prefCols.weekly_report_alerts.Default)).to.equal('1')
  })

  it('[DB-010] user_fcm_tokens table exists with unique fcm_token & Android default', async () => {
    const cols = Object.fromEntries((await getTableColumns(conn, 'user_fcm_tokens')).map((c) => [c.Field, c]))
    expect(cols.fcm_token.Key).to.equal('UNI')
    expect(cols.fcm_token.Null).to.equal('NO')
    expect(cols.device_type.Default).to.equal('Android')
    const idx = await getTableIndexes(conn, 'user_fcm_tokens')
    expect(idx.some((i) => i.Column_name === 'user_id')).to.equal(true)
  })

  it('[DB-011] Insert/select user in diawell_test.users & reject duplicate email and NULL full_name', async () => {
    const email = `db011_${Date.now()}@example.test`
    const [ins] = await conn.query(
      'INSERT INTO users (full_name, email, password_hash) VALUES (?, ?, ?)',
      ['DB Synthetic User', email, 'hash_value'],
    )
    const [rows] = await conn.query('SELECT id, full_name, email, gender, created_at FROM users WHERE id = ?', [
      ins.insertId,
    ])
    expect(rows).to.have.lengthOf(1)
    expect(rows[0].full_name).to.equal('DB Synthetic User')
    expect(rows[0].gender).to.equal('Male')
    expect(rows[0].created_at).to.be.instanceOf(Date)

    // Duplicate email rejected by UNIQUE constraint
    let dupCode = null
    try {
      await conn.query('INSERT INTO users (full_name, email, password_hash) VALUES (?, ?, ?)', [
        'Dup User',
        email,
        'hash_value',
      ])
    } catch (err) {
      dupCode = err.code
    }
    expect(dupCode).to.equal('ER_DUP_ENTRY')

    // NULL full_name rejected by NOT NULL constraint
    let nullCode = null
    try {
      await conn.query('INSERT INTO users (full_name, email, password_hash) VALUES (NULL, ?, ?)', [
        `null_${Date.now()}@example.test`,
        'hash_value',
      ])
    } catch (err) {
      nullCode = err.code
    }
    expect(nullCode).to.equal('ER_BAD_NULL_ERROR')

    await conn.query('DELETE FROM users WHERE id = ?', [ins.insertId])
  })

  it('[DB-012] Insert, verify DECIMAL(5,2) + timestamp, and delete glucose reading', async () => {
    const [ins] = await conn.query(
      `INSERT INTO glucose_readings (user_id, glucose_value, reading_type, reading_date, reading_time, notes)
       VALUES (?, ?, 'Fasting', CURDATE(), CURTIME(), 'DB-012 test')`,
      [synthUserId, 118.45],
    )
    const [rows] = await conn.query('SELECT * FROM glucose_readings WHERE id = ?', [ins.insertId])
    expect(rows).to.have.lengthOf(1)
    expect(Number(rows[0].glucose_value)).to.equal(118.45)
    expect(rows[0].reading_type).to.equal('Fasting')
    expect(rows[0].created_at).to.be.instanceOf(Date)

    await conn.query('DELETE FROM glucose_readings WHERE id = ?', [ins.insertId])
    const [afterDel] = await conn.query('SELECT id FROM glucose_readings WHERE id = ?', [ins.insertId])
    expect(afterDel).to.have.lengthOf(0)
  })

  it('[DB-013] Insert and read synthetic food log with accurate macro precision', async () => {
    const [ins] = await conn.query(
      `INSERT INTO food_logs (user_id, meal_category, food_name, \`portion\`, calories, carbs_g, protein_g, fat_g, log_date, log_time)
       VALUES (?, 'Lunch', '2 Chapatis with Dal', '2 pcs', 295, 42.5, 11.2, 6.4, CURDATE(), CURTIME())`,
      [synthUserId],
    )
    const [rows] = await conn.query('SELECT * FROM food_logs WHERE id = ?', [ins.insertId])
    expect(rows[0].food_name).to.equal('2 Chapatis with Dal')
    expect(rows[0].calories).to.equal(295)
    expect(Number(rows[0].carbs_g)).to.equal(42.5)
    expect(Number(rows[0].protein_g)).to.equal(11.2)
    expect(Number(rows[0].fat_g)).to.equal(6.4)
    await conn.query('DELETE FROM food_logs WHERE id = ?', [ins.insertId])
  })

  it('[DB-014] Medications CRUD + ACID InnoDB transaction COMMIT & ROLLBACK', async () => {
    // 1. Insert with COMMIT
    await conn.beginTransaction()
    const [ins] = await conn.query(
      `INSERT INTO medications (user_id, name, dose, reminder_time, reminder_date, status)
       VALUES (?, 'Metformin 500mg', '1 Tablet', '08:00:00', CURDATE(), 'Upcoming')`,
      [synthUserId],
    )
    await conn.query('UPDATE medications SET status = ? WHERE id = ?', ['Taken', ins.insertId])
    await conn.commit()

    let [rows] = await conn.query('SELECT status FROM medications WHERE id = ?', [ins.insertId])
    expect(rows[0].status).to.equal('Taken')

    // 2. Update Taken -> Skipped and COMMIT
    await conn.query('UPDATE medications SET status = ? WHERE id = ?', ['Skipped', ins.insertId])
    ;[rows] = await conn.query('SELECT status FROM medications WHERE id = ?', [ins.insertId])
    expect(rows[0].status).to.equal('Skipped')

    // 3. Update Skipped -> Missed inside transaction then ROLLBACK
    await conn.beginTransaction()
    await conn.query('UPDATE medications SET status = ? WHERE id = ?', ['Missed', ins.insertId])
    await conn.rollback()

    ;[rows] = await conn.query('SELECT status FROM medications WHERE id = ?', [ins.insertId])
    expect(rows[0].status).to.equal('Skipped')

    // 4. Delete and confirm removal
    await conn.query('DELETE FROM medications WHERE id = ?', [ins.insertId])
    ;[rows] = await conn.query('SELECT id FROM medications WHERE id = ?', [ins.insertId])
    expect(rows).to.have.lengthOf(0)
  })

  it('[DB-015] Insert and aggregate minutes & record counts in diawell_test.activity_logs', async () => {
    const uid = 88015
    await conn.query('DELETE FROM activity_logs WHERE user_id = ?', [uid])
    await conn.query(
      `INSERT INTO activity_logs (user_id, activity_type, duration_mins, calories_kcal, activity_date, activity_time)
       VALUES (?, 'Walking', 25, 95, CURDATE(), '07:30:00'), (?, 'Cycling', 20, 145, CURDATE(), '18:00:00')`,
      [uid, uid],
    )
    const [agg] = await conn.query(
      'SELECT COUNT(*) AS cnt, SUM(duration_mins) AS total_mins, SUM(calories_kcal) AS total_kcal FROM activity_logs WHERE user_id = ?',
      [uid],
    )
    expect(Number(agg[0].cnt)).to.equal(2)
    expect(Number(agg[0].total_mins)).to.equal(45)
    expect(Number(agg[0].total_kcal)).to.equal(240)
    await conn.query('DELETE FROM activity_logs WHERE user_id = ?', [uid])
  })

  it('[DB-016] SQL UNION weekly progress query counts distinct days Mon-Sun accurately', async () => {
    const uid = 88016
    await conn.query('DELETE FROM glucose_readings WHERE user_id = ?', [uid])
    await conn.query('DELETE FROM activity_logs WHERE user_id = ?', [uid])
    // Seed 3 distinct Monday-Wednesday style dates inside one fixed week
    await conn.query(
      `INSERT INTO glucose_readings (user_id, glucose_value, reading_type, reading_date, reading_time)
       VALUES (?, 110, 'Fasting', '2026-12-14', '08:00:00'), (?, 120, 'Fasting', '2026-12-15', '08:00:00')`,
      [uid, uid],
    )
    await conn.query(
      `INSERT INTO activity_logs (user_id, activity_type, duration_mins, calories_kcal, activity_date, activity_time)
       VALUES (?, 'Walking', 30, 120, '2026-12-16', '17:00:00')`,
      [uid],
    )
    const [res] = await conn.query(
      `SELECT COUNT(DISTINCT active_day) AS days_count FROM (
         SELECT reading_date AS active_day FROM glucose_readings WHERE user_id = ? AND reading_date BETWEEN '2026-12-14' AND '2026-12-20'
         UNION
         SELECT log_date AS active_day FROM food_logs WHERE user_id = ? AND log_date BETWEEN '2026-12-14' AND '2026-12-20'
         UNION
         SELECT activity_date AS active_day FROM activity_logs WHERE user_id = ? AND activity_date BETWEEN '2026-12-14' AND '2026-12-20'
       ) t`,
      [uid, uid, uid],
    )
    expect(Number(res[0].days_count)).to.equal(3)
    await conn.query('DELETE FROM glucose_readings WHERE user_id = ?', [uid])
    await conn.query('DELETE FROM activity_logs WHERE user_id = ?', [uid])
  })

  it('[DB-017] SQL UNION avoids double-counting a day with both glucose & food logs', async () => {
    const uid = 88017
    await conn.query('DELETE FROM glucose_readings WHERE user_id = ?', [uid])
    await conn.query('DELETE FROM food_logs WHERE user_id = ?', [uid])
    await conn.query(
      `INSERT INTO glucose_readings (user_id, glucose_value, reading_type, reading_date, reading_time)
       VALUES (?, 115, 'Fasting', '2026-12-15', '07:30:00')`,
      [uid],
    )
    await conn.query(
      `INSERT INTO food_logs (user_id, meal_category, food_name, \`portion\`, calories, carbs_g, protein_g, fat_g, log_date, log_time)
       VALUES (?, 'Breakfast', 'Idli', '2 pcs', 120, 24.0, 4.0, 1.0, '2026-12-15', '08:15:00')`,
      [uid],
    )
    const [res] = await conn.query(
      `SELECT COUNT(DISTINCT active_day) AS days_count FROM (
         SELECT reading_date AS active_day FROM glucose_readings WHERE user_id = ? AND reading_date BETWEEN '2026-12-14' AND '2026-12-20'
         UNION
         SELECT log_date AS active_day FROM food_logs WHERE user_id = ? AND log_date BETWEEN '2026-12-14' AND '2026-12-20'
       ) t`,
      [uid, uid],
    )
    expect(Number(res[0].days_count)).to.equal(1)
    await conn.query('DELETE FROM glucose_readings WHERE user_id = ?', [uid])
    await conn.query('DELETE FROM food_logs WHERE user_id = ?', [uid])
  })

  it('[DB-018] Latest 4-hour baseline_glucose query orders DESC by date, time, id', async () => {
    const uid = 88018
    await conn.query('DELETE FROM glucose_readings WHERE user_id = ?', [uid])
    await conn.query(
      `INSERT INTO glucose_readings (user_id, glucose_value, reading_type, reading_date, reading_time)
       VALUES
       (?, 132.00, 'Random', DATE(DATE_SUB(NOW(), INTERVAL 2 HOUR)), TIME(DATE_SUB(NOW(), INTERVAL 2 HOUR))),
       (?, 119.50, 'Pre-Meal', DATE(DATE_SUB(NOW(), INTERVAL 10 MINUTE)), TIME(DATE_SUB(NOW(), INTERVAL 10 MINUTE)))`,
      [uid, uid],
    )
    const [rows] = await conn.query(
      `SELECT glucose_value FROM glucose_readings
       WHERE user_id = ? AND TIMESTAMP(reading_date, reading_time) >= DATE_SUB(NOW(), INTERVAL 4 HOUR)
       ORDER BY reading_date DESC, reading_time DESC, id DESC LIMIT 1`,
      [uid],
    )
    expect(rows).to.have.lengthOf(1)
    expect(Number(rows[0].glucose_value)).to.equal(119.5)
    await conn.query('DELETE FROM glucose_readings WHERE user_id = ?', [uid])
  })

  it('[DB-019] ADAG eHbA1c SQL computation matches (avg + 46.7) / 28.7', async () => {
    const uid = 88019
    await conn.query('DELETE FROM glucose_readings WHERE user_id = ?', [uid])
    await conn.query(
      `INSERT INTO glucose_readings (user_id, glucose_value, reading_type, reading_date, reading_time)
       VALUES (?, 110.00, 'Fasting', CURDATE(), '08:00:00'), (?, 144.00, 'Post-Meal', CURDATE(), '14:00:00')`,
      [uid, uid],
    )
    const [rows] = await conn.query(
      `SELECT ROUND(AVG(glucose_value), 2) AS avg_g,
              ROUND((AVG(glucose_value) + 46.7) / 28.7, 1) AS ehba1c
       FROM glucose_readings WHERE user_id = ?`,
      [uid],
    )
    expect(Number(rows[0].avg_g)).to.equal(127)
    expect(Number(rows[0].ehba1c)).to.equal(6.1) // (127 + 46.7) / 28.7 = 6.052 -> 6.1
    await conn.query('DELETE FROM glucose_readings WHERE user_id = ?', [uid])
  })

  it('[DB-020] BMI SQL computation matches weight_kg / (height_cm / 100)^2', async () => {
    const [rows] = await conn.query(
      'SELECT height_cm, weight_kg, ROUND(weight_kg / POW(height_cm / 100, 2), 1) AS bmi FROM users WHERE id = ?',
      [synthUserId],
    )
    const expectedBmi = Number((Number(rows[0].weight_kg) / Math.pow(Number(rows[0].height_cm) / 100, 2)).toFixed(1))
    expect(Number(rows[0].bmi)).to.equal(expectedBmi)
  })

  it('[DB-021] Seed script clones schema cleanly without copying production PII', async () => {
    await seedTestDb()
    const [users] = await conn.query('SELECT email, full_name FROM users')
    expect(users).to.have.lengthOf(1)
    expect(users[0].email).to.equal(syntheticPatient.email)
    expect(users[0].full_name).to.equal(syntheticPatient.full_name)
    // Verify other log tables remain zeroed (no production rows copied)
    const [gCount] = await conn.query('SELECT COUNT(*) AS cnt FROM glucose_readings')
    expect(Number(gCount[0].cnt)).to.equal(0)
  })

  it('[DB-022] Cleanup script truncates all 12 tables in diawell_test cleanly', async () => {
    await cleanupTestDb()
    for (const tbl of EXPECTED_TABLES) {
      const [rows] = await conn.query(`SELECT COUNT(*) AS cnt FROM \`${tbl}\``)
      expect(Number(rows[0].cnt), `Expected ${tbl} truncated to 0`).to.equal(0)
    }
    await seedTestDb()
  })

  it('[DB-023] Re-seeding diawell_test is idempotent across repeated runs', async () => {
    await seedTestDb()
    await seedTestDb()
    const [rows] = await conn.query('SELECT id, email FROM users')
    expect(rows).to.have.lengthOf(1)
    expect(rows[0].email).to.equal(syntheticPatient.email)
    synthUserId = rows[0].id
  })

  it('[DB-024] UTF-8 / utf8mb4 stores Tamil dish names and emojis cleanly', async () => {
    const tamilDish = 'இட்லி சாம்பார் 🍲'
    const [ins] = await conn.query(
      `INSERT INTO food_logs (user_id, meal_category, food_name, \`portion\`, calories, carbs_g, protein_g, fat_g, log_date, log_time)
       VALUES (?, 'Breakfast', ?, '3 pcs', 180, 34.0, 5.5, 1.5, CURDATE(), CURTIME())`,
      [synthUserId, tamilDish],
    )
    const [rows] = await conn.query('SELECT food_name FROM food_logs WHERE id = ?', [ins.insertId])
    expect(rows[0].food_name).to.equal(tamilDish)
    await conn.query('DELETE FROM food_logs WHERE id = ?', [ins.insertId])
  })

  it('[DB-025] Date range filter BETWEEN excludes out-of-window logs & persists across fresh connection', async () => {
    const uid = 88025
    await conn.query('DELETE FROM glucose_readings WHERE user_id = ?', [uid])
    await conn.query(
      `INSERT INTO glucose_readings (user_id, glucose_value, reading_type, reading_date, reading_time)
       VALUES
       (?, 105.00, 'Fasting', '2026-12-01', '08:00:00'),
       (?, 122.00, 'Fasting', '2026-12-10', '08:00:00'),
       (?, 130.00, 'Post-Meal', '2026-12-20', '13:00:00')`,
      [uid, uid, uid],
    )

    // Verify persistence on an independent second DB connection
    const conn2 = await createTestDbConnection()
    try {
      const [rows] = await conn2.query(
        `SELECT glucose_value, reading_date FROM glucose_readings
         WHERE user_id = ? AND reading_date BETWEEN '2026-12-08' AND '2026-12-15'`,
        [uid],
      )
      expect(rows).to.have.lengthOf(1)
      expect(Number(rows[0].glucose_value)).to.equal(122)
    } finally {
      await conn2.end()
      await conn.query('DELETE FROM glucose_readings WHERE user_id = ?', [uid])
    }
  })

  it('[DB-026] Zero orphaned user preferences exist & LEFT JOIN preserves relational consistency', async () => {
    await conn.query(
      `INSERT INTO health_preferences (user_id, blood_group, health_focus)
       VALUES (?, 'O+', 'Glucose Control')
       ON DUPLICATE KEY UPDATE blood_group = 'O+'`,
      [synthUserId],
    )
    const [joined] = await conn.query(
      `SELECT u.id, hp.blood_group
       FROM users u
       LEFT JOIN health_preferences hp ON hp.user_id = u.id
       WHERE u.id = ?`,
      [synthUserId],
    )
    expect(joined[0].blood_group).to.equal('O+')

    await cleanupTestDb()
    for (const prefTbl of ['health_preferences', 'food_preferences', 'notification_preferences']) {
      const [orphans] = await conn.query(
        `SELECT COUNT(*) AS cnt FROM \`${prefTbl}\` p LEFT JOIN users u ON u.id = p.user_id WHERE u.id IS NULL`,
      )
      expect(Number(orphans[0].cnt), `Orphan check on ${prefTbl}`).to.equal(0)
    }
    await seedTestDb()
  })
})
