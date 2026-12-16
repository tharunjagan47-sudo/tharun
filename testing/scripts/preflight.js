const fs = require('fs')
const path = require('path')
const { execSync } = require('child_process')
const axios = require('axios')
const mysql = require('mysql2/promise')
const env = require('../config/env')

async function checkHttp(name, url) {
  try {
    const res = await axios.get(url, { timeout: 3000, validateStatus: () => true })
    return { name, ok: res.status > 0 && res.status < 500, detail: `HTTP ${res.status}` }
  } catch (e) {
    return { name, ok: false, detail: e.code || e.message }
  }
}

function checkBinary(cmd) {
  try {
    return execSync(cmd, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).split('\n')[0].trim()
  } catch {
    return null
  }
}

async function runPreflight() {
  env.assertSafeTestEnvironment()
  const checks = []

  checks.push({ name: 'Environment Guard (non-prod)', ok: true, detail: `TEST_ENV=${env.TEST_ENV}, DB=${env.TEST_DB_NAME}` })
  checks.push({ name: 'Node.js', ok: true, detail: process.version })

  const winAdb = process.env.LOCALAPPDATA ? `"${process.env.LOCALAPPDATA}\\Android\\Sdk\\platform-tools\\adb.exe" version` : null
  const adbVer = checkBinary('adb version') || (winAdb ? checkBinary(winAdb) : null)
  checks.push({ name: 'Android ADB', ok: Boolean(adbVer), detail: adbVer || 'adb not found on PATH' })

  const apkFullPath = path.resolve(__dirname, '..', env.ANDROID_APP_PATH)
  checks.push({ name: 'Android Debug APK', ok: fs.existsSync(apkFullPath), detail: apkFullPath })

  const chromeWin = fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
  const chromeUnix = checkBinary('google-chrome --version') || checkBinary('chromium --version')
  checks.push({ name: 'Chrome Browser', ok: chromeWin || Boolean(chromeUnix), detail: chromeUnix || (chromeWin ? 'Installed (Win)' : 'Not found') })

  try {
    const conn = await mysql.createConnection({
      host: env.TEST_DB_HOST,
      port: env.TEST_DB_PORT,
      user: env.TEST_DB_USER,
      password: env.TEST_DB_PASSWORD,
    })
    const [dbs] = await conn.query('SHOW DATABASES LIKE ?', [env.TEST_DB_NAME])
    await conn.end()
    checks.push({
      name: `MySQL (${env.TEST_DB_NAME})`,
      ok: dbs.length > 0,
      detail: dbs.length > 0 ? 'Isolated test DB ready' : 'Run npm run seed',
    })
  } catch (e) {
    checks.push({ name: `MySQL (${env.TEST_DB_NAME})`, ok: false, detail: e.message })
  }

  checks.push(await checkHttp('PHP Backend API', `${env.API_BASE_URL}/home/dashboard.php?user_id=1`))
  checks.push(await checkHttp('Web App Server', env.WEB_BASE_URL))
  checks.push(await checkHttp('Ollama Engine', `${env.OLLAMA_URL}/api/tags`))

  console.table(checks)
}

runPreflight().catch((e) => {
  console.error('Preflight failed:', e.message)
  process.exit(1)
})
