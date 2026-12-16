const mysql = require('mysql2/promise')
const env = require('../config/env')

async function cleanupTestDb() {
  env.assertSafeTestEnvironment()
  const conn = await mysql.createConnection({
    host: env.TEST_DB_HOST,
    port: env.TEST_DB_PORT,
    user: env.TEST_DB_USER,
    password: env.TEST_DB_PASSWORD,
  })

  try {
    const [dbs] = await conn.query('SHOW DATABASES LIKE ?', [env.TEST_DB_NAME])
    if (dbs.length === 0) {
      console.log(`[cleanup-test-db] Database \`${env.TEST_DB_NAME}\` does not exist yet.`)
      return
    }
    const [tbls] = await conn.query(`SHOW TABLES FROM \`${env.TEST_DB_NAME}\``)
    for (const r of tbls) {
      const tbl = Object.values(r)[0]
      await conn.query(`TRUNCATE TABLE \`${env.TEST_DB_NAME}\`.\`${tbl}\``)
    }
    console.log(`[cleanup-test-db] Cleared ${tbls.length} tables in \`${env.TEST_DB_NAME}\`.`)
  } finally {
    await conn.end()
  }
}

if (require.main === module) {
  cleanupTestDb().catch((err) => {
    console.error('[cleanup-test-db] ERROR:', err.message)
    process.exit(1)
  })
}

module.exports = { cleanupTestDb }
