const mysql = require('mysql2/promise')
const env = require('../config/env')

function assertIsolatedTestDb() {
  env.assertSafeTestEnvironment()
  if (!env.TEST_DB_NAME || env.TEST_DB_NAME.toLowerCase() === 'diawell') {
    throw new Error('SAFETY ABORT: Database tests may only connect to isolated `diawell_test` schema.')
  }
}

async function createTestDbConnection() {
  assertIsolatedTestDb()
  return mysql.createConnection({
    host: env.TEST_DB_HOST,
    port: env.TEST_DB_PORT,
    user: env.TEST_DB_USER,
    password: env.TEST_DB_PASSWORD,
    database: env.TEST_DB_NAME,
    charset: 'utf8mb4',
  })
}

async function getTableColumns(conn, tableName, schemaName = env.TEST_DB_NAME) {
  const [rows] = await conn.query(`SHOW FULL COLUMNS FROM \`${schemaName}\`.\`${tableName}\``)
  return rows
}

async function getTableIndexes(conn, tableName, schemaName = env.TEST_DB_NAME) {
  const [rows] = await conn.query(`SHOW INDEX FROM \`${schemaName}\`.\`${tableName}\``)
  return rows
}

async function getForeignKeys(conn, schemaName = env.TEST_DB_NAME) {
  const [rows] = await conn.query(
    `SELECT TABLE_NAME, CONSTRAINT_NAME, COLUMN_NAME, REFERENCED_TABLE_NAME, REFERENCED_COLUMN_NAME
     FROM information_schema.KEY_COLUMN_USAGE
     WHERE TABLE_SCHEMA = ? AND REFERENCED_TABLE_NAME IS NOT NULL`,
    [schemaName],
  )
  return rows
}

module.exports = {
  assertIsolatedTestDb,
  createTestDbConnection,
  getTableColumns,
  getTableIndexes,
  getForeignKeys,
}
