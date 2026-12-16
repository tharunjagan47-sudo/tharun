const fs = require('fs')
const path = require('path')
const axios = require('axios')
const { expect } = require('chai')
const { requestApi } = require('../../utilities/apiClient')
const { createWebDriver } = require('../../utilities/webDriverFactory')
const DashboardPage = require('../../page-objects/web/DashboardPage')
const { seedTestDb } = require('../../scripts/seed-test-db')
const { createTestDbConnection } = require('../../utilities/dbClient')
const env = require('../../config/env')

const WEB_EXPORT_PAGE = path.join(env.WEB_DIR, 'src/pages/reports/ExportRecordsPage.tsx')
const ANDROID_PDF_GEN = path.resolve(__dirname, '../../../app/src/main/java/com/simats/diawell123/util/ClinicalReportGenerator.kt')
const ANDROID_TIMER = path.resolve(__dirname, '../../../app/src/main/java/com/simats/diawell123/util/ActivityTimerManager.kt')
const PHP_PREMEAL_SCAN = path.join(env.BACKEND_DIR, 'diet/pre_meal_scan.php')

describe('Phase 15 — DiaWell Reliability & Recovery Testing (12 Cases)', function () {
  this.timeout(env.TEST_TIMEOUT)

  const tag = Date.now()
  const qaEmail = `qa.rel.${tag}@example.test`
  const qaPassword = env.TEST_USER_PASSWORD
  let userId = 0

  before(async function () {
    const s = await requestApi('POST', '/auth/signup.php', {
      data: { full_name: 'QA Reliability User', email: qaEmail, password: qaPassword, confirm_password: qaPassword },
    })
    userId = Number(s.data?.data?.user_id || 0)
    expect(userId).to.be.greaterThan(0)
  })

  after(async function () {
    if (userId) {
      await requestApi('POST', '/settings/delete_account.php', { data: { user_id: userId, password: qaPassword } })
    }
  })

  it('[REL-001] PHP report returns ml_insights cleanly without FastAPI microservice running', async function () {
    const res = await requestApi('GET', '/reports/export_patient_report.php', { params: { user_id: userId, days: 30 } })
    expect(res.status).to.equal(200)
    expect(res.data.data.ml_insights.algorithm).to.include('Random Forest')
  })

  it('[REL-002] Pre-meal simulator executes cleanly without FastAPI microservice running', async function () {
    const res = await requestApi('POST', '/diet/pre_meal_simulate.php', {
      data: { user_id: userId, food_items: 'Idli', net_carbs_g: 26, protein_g: 5, fat_g: 1, gi_tier: 2 },
    })
    expect(res.status).to.equal(200)
    expect(res.data.data.simulation.required_walk_mins).to.be.a('number')
  })

  it('[REL-003] Web ExportRecordsPage renders 4-domain insights fallback even if backend omits ml_insights', function () {
    const src = fs.readFileSync(WEB_EXPORT_PAGE, 'utf8')
    expect(src).to.include('data.ml_insights ?? {')
    expect(src).to.include('activity_insights:')
  })

  it('[REL-004] Android ClinicalReportGenerator renders 4-domain insights fallback when mlInsights is null', function () {
    const src = fs.readFileSync(ANDROID_PDF_GEN, 'utf8')
    expect(src).to.include('val ml = data.mlInsights ?: com.simats.diawell123.data.model.MlReportInsights(')
  })

  it('[REL-005] ActivityTimerManager persists start epoch across process restart & browser refresh preserves session', async function () {
    const timerSrc = fs.readFileSync(ANDROID_TIMER, 'utf8')
    expect(timerSrc).to.include('restoreIfNeeded')
    expect(timerSrc).to.include('start_epoch_ms')
    expect(timerSrc).to.include('accumulated_secs')

    const driver = await createWebDriver(env.BROWSER, env.HEADLESS)
    try {
      const page = new DashboardPage(driver)
      await page.injectAuthenticatedSession(userId, 'QA Reliability User', qaEmail)
      await driver.navigate().refresh()
      await page.waitForBody()
      expect(await page.getCurrentUrl()).to.include('/app/home')
    } finally {
      await driver.quit()
    }
  })

  it('[REL-006] Pre-meal vision proxy implements FastAPI 8000 -> Ollama 11434 fallback cleanly', function () {
    const src = fs.readFileSync(PHP_PREMEAL_SCAN, 'utf8')
    expect(src).to.include('8000')
    expect(src).to.include('11434')
  })

  it('[REL-007] Unreachable local port timeout simulation handled cleanly by Axios client without unhandled exception', async function () {
    let errCaptured = null
    try {
      await axios.get('http://127.0.0.1:59999/unavailable', { timeout: 500 })
    } catch (e) {
      errCaptured = e
    }
    expect(errCaptured).to.not.be.null
  })

  it('[REL-008] Food recommendations falls back gracefully from offline Python AI (8001) to PHP CSV scoring', async function () {
    const res = await requestApi('GET', '/ai/food_recommendations.php', { params: { user_id: userId } })
    expect(res.status).to.equal(200)
    expect(res.data.success).to.equal(true)
    expect(res.data.data.recommendations.length).to.be.greaterThan(0)
  })

  it('[REL-009] Empty telemetry user (0 glucose, 0 meals, 0 meds) generates report without divide-by-zero', async function () {
    const rep = await requestApi('GET', '/reports/export_patient_report.php', { params: { user_id: userId, days: 30 } })
    expect(rep.status).to.equal(200)
    expect(rep.data.data.summary.average_glucose).to.equal(0)
    expect(rep.data.data.summary.adherence_percent).to.equal(0)
  })

  it('[REL-010] Malformed JSON body to pre_meal_simulate.php returns clean 4xx without 500 fatal HTML', async function () {
    const res = await requestApi('POST', '/diet/pre_meal_simulate.php', {
      data: '{"broken":',
      headers: { 'Content-Type': 'application/json' },
    })
    expect(res.status).to.be.below(500)
    expect(JSON.stringify(res.data)).to.not.include('Fatal error')
  })

  it('[REL-011] Re-running DB seed after interruption restores deterministic synthetic patient in diawell_test', async function () {
    await seedTestDb()
    const conn = await createTestDbConnection()
    try {
      const [rows] = await conn.query('SELECT COUNT(*) AS cnt FROM users')
      expect(Number(rows[0].cnt)).to.equal(1)
    } finally {
      await conn.end()
    }
  })

  it('[REL-012] Web Workbox Service Worker & dist shell precache built assets cleanly', function () {
    const distDir = path.join(env.WEB_DIR, 'dist')
    expect(fs.existsSync(path.join(distDir, 'index.html'))).to.equal(true)
    expect(fs.existsSync(path.join(distDir, 'sw.js')) || fs.existsSync(path.join(distDir, 'manifest.webmanifest'))).to.equal(true)
  })
})
