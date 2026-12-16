const fs = require('fs')
const path = require('path')
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') })

const BLOCKED_PROD_PATTERNS = [/prod/i, /production/i, /live\./i]
const ROOT_REPO = path.resolve(__dirname, '../..')

function resolveFirstExisting(candidates, fallback) {
  for (const c of candidates) {
    if (c && fs.existsSync(c)) return path.resolve(c)
  }
  return fallback
}

function assertSafeTestEnvironment() {
  const testEnv = (process.env.TEST_ENV || 'test').trim().toLowerCase()
  const dbName = (process.env.TEST_DB_NAME || 'diawell_test').trim().toLowerCase()
  const apiUrl = (process.env.API_BASE_URL || '').trim()
  const webUrl = (process.env.WEB_BASE_URL || '').trim()

  if (testEnv === 'production' || testEnv === 'prod') {
    throw new Error('SAFETY ABORT: TEST_ENV cannot be production.')
  }
  if (dbName === 'diawell') {
    throw new Error('SAFETY ABORT: TEST_DB_NAME cannot point to primary schema `diawell`. Use `diawell_test`.')
  }
  for (const pat of BLOCKED_PROD_PATTERNS) {
    if (pat.test(apiUrl) || pat.test(webUrl)) {
      throw new Error(`SAFETY ABORT: Target URL appears to be production (${apiUrl} / ${webUrl}).`)
    }
  }
}

assertSafeTestEnvironment()

const BACKEND_DIR = resolveFirstExisting(
  [
    process.env.BACKEND_DIR,
    path.join(ROOT_REPO, 'external', 'DiaWell_backend'),
    path.resolve(ROOT_REPO, '..', 'DiaWell_backend'),
    path.resolve(ROOT_REPO, '..', 'diawell_backend'),
    'C:\\xampp\\htdocs\\DiaWell_backend',
  ],
  path.join(ROOT_REPO, 'external', 'DiaWell_backend'),
)

const WEB_DIR = resolveFirstExisting(
  [
    process.env.WEB_DIR,
    path.join(ROOT_REPO, 'external', 'DiaWell_web'),
    path.resolve(ROOT_REPO, '..', 'DiaWell_web'),
    'C:\\Users\\SCAD LAB\\Desktop\\DiaWell_web',
  ],
  path.join(ROOT_REPO, 'external', 'DiaWell_web'),
)

const PHP_BIN =
  process.env.PHP_BIN ||
  (process.platform === 'win32' && fs.existsSync('C:\\xampp\\php\\php.exe') ? 'C:\\xampp\\php\\php.exe' : 'php')

const PYTHON_BIN =
  process.env.PYTHON_BIN ||
  resolveFirstExisting(
    [
      path.join(BACKEND_DIR, 'ai_service', 'venv', 'Scripts', 'python.exe'),
      path.join(BACKEND_DIR, 'ai_service', 'venv', 'bin', 'python'),
    ],
    process.platform === 'win32' ? 'python' : 'python3',
  )

module.exports = {
  IS_CI: process.env.CI === 'true',
  TEST_ENV: process.env.TEST_ENV || 'test',
  WEB_BASE_URL: process.env.WEB_BASE_URL || 'http://localhost:5173',
  BROWSER: process.env.BROWSER || 'chrome',
  HEADLESS: (process.env.HEADLESS || 'true') === 'true',
  API_BASE_URL: process.env.API_BASE_URL || 'http://127.0.0.1/DiaWell_backend',
  AI_SERVICE_URL: process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000',
  OLLAMA_URL: process.env.OLLAMA_URL || 'http://127.0.0.1:11434',
  ANDROID_APP_PATH: process.env.ANDROID_APP_PATH || '../app/build/outputs/apk/debug/app-debug.apk',
  ANDROID_PACKAGE: process.env.ANDROID_PACKAGE || 'com.simats.diawell123',
  ANDROID_ACTIVITY: process.env.ANDROID_ACTIVITY || 'com.simats.diawell123.MainActivity',
  APPIUM_SERVER_URL: process.env.APPIUM_SERVER_URL || 'http://127.0.0.1:4723',
  ANDROID_DEVICE_NAME: process.env.ANDROID_DEVICE_NAME || 'AndroidDevice',
  ANDROID_PLATFORM_VERSION: process.env.ANDROID_PLATFORM_VERSION || '14',
  BACKEND_DIR,
  WEB_DIR,
  PHP_BIN,
  PYTHON_BIN,
  TEST_DB_HOST: process.env.TEST_DB_HOST || '127.0.0.1',
  TEST_DB_PORT: Number(process.env.TEST_DB_PORT || 3306),
  TEST_DB_NAME: process.env.TEST_DB_NAME || 'diawell_test',
  TEST_DB_USER: process.env.TEST_DB_USER || 'root',
  TEST_DB_PASSWORD: process.env.TEST_DB_PASSWORD || '',
  TEST_USER_EMAIL: process.env.TEST_USER_EMAIL || 'qa.synthetic.patient@example.test',
  TEST_USER_PASSWORD: process.env.TEST_USER_PASSWORD || 'QaSyntheticPass#2026',
  TEST_ADMIN_EMAIL: process.env.TEST_ADMIN_EMAIL || 'qa.synthetic.admin@example.test',
  TEST_ADMIN_PASSWORD: process.env.TEST_ADMIN_PASSWORD || 'QaAdminPass#2026',
  TEST_TIMEOUT: Number(process.env.TEST_TIMEOUT || 60000),
  USE_MOCK_EXTERNAL_SERVICES: (process.env.USE_MOCK_EXTERNAL_SERVICES || 'true') === 'true',
  assertSafeTestEnvironment,
}
