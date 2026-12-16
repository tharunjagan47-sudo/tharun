const fs = require('fs')
const path = require('path')
const mysql = require('mysql2/promise')
const env = require('../config/env')
const { syntheticPatient } = require('../fixtures/syntheticData')

const SCHEMA_SQL_PATH = path.resolve(__dirname, '../fixtures/schema.sql')

async function getColumns(conn, db, table) {
  const [rows] = await conn.query(`SHOW COLUMNS FROM \`${db}\`.\`${table}\``)
  return rows.map((r) => r.Field)
}

async function seedTestDb() {
  env.assertSafeTestEnvironment()
  const conn = await mysql.createConnection({
    host: env.TEST_DB_HOST,
    port: env.TEST_DB_PORT,
    user: env.TEST_DB_USER,
    password: env.TEST_DB_PASSWORD,
    multipleStatements: true,
  })

  try {
    await conn.query(`CREATE DATABASE IF NOT EXISTS \`${env.TEST_DB_NAME}\``)

    let tableNames = []
    try {
      const [srcTables] = await conn.query('SHOW TABLES FROM `diawell`')
      tableNames = srcTables.map((r) => Object.values(r)[0])
    } catch {
      tableNames = []
    }

    if (tableNames.length > 0) {
      for (const tbl of tableNames) {
        await conn.query(`CREATE TABLE IF NOT EXISTS \`${env.TEST_DB_NAME}\`.\`${tbl}\` LIKE \`diawell\`.\`${tbl}\``)
        await conn.query(`TRUNCATE TABLE \`${env.TEST_DB_NAME}\`.\`${tbl}\``)
      }
    } else if (fs.existsSync(SCHEMA_SQL_PATH)) {
      const ddl = fs.readFileSync(SCHEMA_SQL_PATH, 'utf8')
      await conn.query(`USE \`${env.TEST_DB_NAME}\`;\n${ddl}`)
      const [dstTables] = await conn.query(`SHOW TABLES FROM \`${env.TEST_DB_NAME}\``)
      tableNames = dstTables.map((r) => Object.values(r)[0])
      for (const tbl of tableNames) {
        await conn.query(`TRUNCATE TABLE \`${env.TEST_DB_NAME}\`.\`${tbl}\``)
      }
    } else {
      throw new Error('No source `diawell` tables and missing `fixtures/schema.sql`')
    }

    const userCols = await getColumns(conn, env.TEST_DB_NAME, 'users')
    const userPayload = {}
    if (userCols.includes('id')) userPayload.id = syntheticPatient.id
    if (userCols.includes('full_name')) userPayload.full_name = syntheticPatient.full_name
    if (userCols.includes('name')) userPayload.name = syntheticPatient.full_name
    if (userCols.includes('email')) userPayload.email = syntheticPatient.email
    if (userCols.includes('password')) userPayload.password = syntheticPatient.password
    if (userCols.includes('password_hash')) userPayload.password_hash = syntheticPatient.password
    if (userCols.includes('diabetes_type')) userPayload.diabetes_type = syntheticPatient.diabetes_type
    if (userCols.includes('age')) userPayload.age = syntheticPatient.age
    if (userCols.includes('gender')) userPayload.gender = syntheticPatient.gender
    if (userCols.includes('height_cm')) userPayload.height_cm = syntheticPatient.height_cm
    if (userCols.includes('weight_kg')) userPayload.weight_kg = syntheticPatient.weight_kg
    if (userCols.includes('target_glucose_mg_dl')) userPayload.target_glucose_mg_dl = syntheticPatient.target_glucose_mg_dl

    const keys = Object.keys(userPayload)
    const placeholders = keys.map(() => '?').join(', ')
    await conn.query(
      `INSERT INTO \`${env.TEST_DB_NAME}\`.\`users\` (\`${keys.join('`, `')}\`) VALUES (${placeholders})`,
      Object.values(userPayload),
    )

    console.log(`[seed-test-db] Schema ready (${tableNames.length} tables) and synthetic patient seeded into \`${env.TEST_DB_NAME}\`.`)
  } finally {
    await conn.end()
  }
}

if (require.main === module) {
  seedTestDb().catch((err) => {
    console.error('[seed-test-db] ERROR:', err.message)
    process.exit(1)
  })
}

module.exports = { seedTestDb }
