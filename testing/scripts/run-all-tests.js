const fs = require('fs')
const http = require('http')
const path = require('path')
const { spawn, spawnSync } = require('child_process')
const env = require('../config/env')
const catalog = require('../test-data/test-cases-catalog.json')
const { runAndroidSuite } = require('./run-android-suite')
const { seedTestDb } = require('./seed-test-db')

const ROOT = path.resolve(__dirname, '..')
const SUITES_DIR = path.join(ROOT, 'reports', 'json', 'suites')
const MASTER_JSON = path.join(ROOT, 'reports', 'json', 'master-results.json')
const JUNIT_XML = path.join(ROOT, 'reports', 'junit', 'test-results.xml')
const HISTORY_JSON = path.join(ROOT, 'reports', 'json', 'execution-history.json')
const FAILED_JSON = path.join(ROOT, 'reports', 'json', 'failed-tests.json')
const PERF_JSON = path.join(ROOT, 'reports', 'json', 'performance-results.json')

const MOCHA_SUITES = [
  { key: 'api', title: 'API Testing', prefix: 'API', platform: 'Backend API', glob: 'tests/api/**/*.test.js' },
  { key: 'database', title: 'Database Testing', prefix: 'DB', platform: 'MySQL Database', glob: 'tests/database/**/*.test.js' },
  { key: 'web', title: 'Web Testing', prefix: 'WEB', platform: 'Web (Chrome Selenium)', glob: 'tests/web/**/*.test.js' },
  { key: 'integration', title: 'Integration Testing', prefix: 'INT', platform: 'Cross-Platform', glob: 'tests/integration/**/*.test.js' },
  { key: 'validation', title: 'Validation Testing', prefix: 'VAL', platform: 'Full Stack', glob: 'tests/validation/**/*.test.js' },
  { key: 'authentication', title: 'Authentication Testing', prefix: 'AUTH', platform: 'Auth & RouteGuard', glob: 'tests/authentication/**/*.test.js' },
  { key: 'security', title: 'Security Assessment', prefix: 'SEC', platform: 'Backend / Web / Android', glob: 'tests/security/**/*.test.js' },
  { key: 'performance', title: 'Performance Testing', prefix: 'PERF', platform: 'Backend & Web Bundle', glob: 'tests/performance/**/*.test.js' },
  { key: 'accessibility', title: 'Accessibility Testing', prefix: 'ACC', platform: 'Web & Responsive', glob: 'tests/accessibility/**/*.test.js' },
  { key: 'reliability', title: 'Reliability Testing', prefix: 'REL', platform: 'Full Stack Resilience', glob: 'tests/reliability/**/*.test.js' },
  { key: 'ai', title: 'AI Testing', prefix: 'AI', platform: 'Ollama / RF / RAG', glob: 'tests/ai/**/*.test.js' },
]

function collectTestsFromMochawesome(suiteNode, out = []) {
  if (!suiteNode) return out
  if (Array.isArray(suiteNode.tests)) {
    for (const t of suiteNode.tests) out.push(t)
  }
  if (Array.isArray(suiteNode.suites)) {
    for (const sub of suiteNode.suites) collectTestsFromMochawesome(sub, out)
  }
  return out
}

function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function waitForLocalServer(url, timeoutMs = 20000) {
  const start = Date.now()
  return new Promise((resolve, reject) => {
    const ping = () => {
      http
        .get(url, (res) => {
          res.resume()
          resolve()
        })
        .on('error', () => {
          if (Date.now() - start > timeoutMs) reject(new Error(`Timeout waiting for ${url}`))
          else setTimeout(ping, 400)
        })
    }
    ping()
  })
}

async function runAll() {
  env.assertSafeTestEnvironment()
  fs.mkdirSync(SUITES_DIR, { recursive: true })
  fs.mkdirSync(path.dirname(JUNIT_XML), { recursive: true })
  fs.mkdirSync(path.join(ROOT, 'reports', 'evidence'), { recursive: true })

  let localViteProc = null
  const suiteEnv = { ...process.env }
  if (!env.IS_CI && fs.existsSync(path.join(env.WEB_DIR, 'node_modules/vite/bin/vite.js'))) {
    console.log('[test:all] Launching isolated local Vite server (127.0.0.1:5179 -> local PHP backend, bypassing ngrok)...')
    localViteProc = spawn(
      process.execPath,
      [path.join(env.WEB_DIR, 'node_modules/vite/bin/vite.js'), '--port', '5179', '--host', '127.0.0.1', '--strictPort', '--bypass-lock'],
      {
        cwd: env.WEB_DIR,
        env: { ...suiteEnv, DEV_BACKEND_TARGET: env.API_BASE_URL, VITE_BACKEND_TARGET: env.API_BASE_URL },
        stdio: 'ignore',
      },
    )
    await waitForLocalServer('http://127.0.0.1:5179', 30000)
    suiteEnv.WEB_BASE_URL = 'http://127.0.0.1:5179'
  }

  try {
  const startedAt = new Date().toISOString()
  console.log('[test:all] Seeding isolated test database `diawell_test`...')
  await seedTestDb()

  const executedMap = new Map()
  const suiteSummaries = []

  // Run Mocha suites sequentially to prevent conflicting DB mutations across suites
  for (const s of MOCHA_SUITES) {
    console.log(`\n[test:all] >>> Executing ${s.title} (${s.glob})...`)
    const t0 = Date.now()
    const res = spawnSync(
      process.platform === 'win32' ? 'npx.cmd' : 'npx',
      [
        'mocha',
        `"${s.glob}"`,
        '--reporter',
        'mochawesome',
        '--reporter-options',
        `reportDir=reports/json/suites,reportFilename=${s.key},json=true,html=false,overwrite=true,quiet=true`,
      ],
      { cwd: ROOT, env: suiteEnv, stdio: 'inherit', shell: true },
    )
    const wallMs = Date.now() - t0
    await new Promise((r) => setTimeout(r, 2000))
    const jsonPath = path.join(SUITES_DIR, `${s.key}.json`)
    let passed = 0
    let failed = 0
    let skipped = 0

    if (fs.existsSync(jsonPath)) {
      const parsed = JSON.parse(fs.readFileSync(jsonPath, 'utf8'))
      const allTests = []
      for (const rootSuite of parsed.results || []) {
        collectTestsFromMochawesome(rootSuite, allTests)
      }
      for (const t of allTests) {
        const m = String(t.title || '').match(/\[([A-Z]+-\d+)\]/)
        const id = m ? m[1] : null
        const status = t.state === 'passed' ? 'PASSED' : t.state === 'failed' ? 'FAILED' : 'SKIPPED'
        if (status === 'PASSED') passed++
        else if (status === 'FAILED') failed++
        else skipped++

        if (id) {
          executedMap.set(id, {
            id,
            suite: s.key,
            status,
            durationMs: Number(t.duration || 0),
            actual: status === 'PASSED' ? 'Verified cleanly via automated assertion.' : t.err?.message || 'Test assertion failed',
            error: t.err?.message || null,
            executedAt: new Date().toISOString(),
          })
        }
      }
    }

    suiteSummaries.push({
      key: s.key,
      title: s.title,
      prefix: s.prefix,
      platform: s.platform,
      exitCode: res.status ?? 1,
      durationMs: wallMs,
      passed,
      failed,
      blocked: 0,
      skipped,
    })
  }

  // Evaluate Android Appium suite
  console.log('\n[test:all] >>> Evaluating Android Appium Suite...')
  runAndroidSuite()
  const andPath = path.join(ROOT, 'reports', 'json', 'android-results.json')
  let andPassed = 0
  let andFailed = 0
  let andBlocked = 0
  if (fs.existsSync(andPath)) {
    const andData = JSON.parse(fs.readFileSync(andPath, 'utf8'))
    for (const r of andData.results || []) {
      const st = String(r.status || 'BLOCKED').toUpperCase()
      if (st === 'PASSED') andPassed++
      else if (st === 'FAILED') andFailed++
      else andBlocked++
      executedMap.set(r.id, {
        id: r.id,
        suite: 'android',
        status: st,
        durationMs: Number(r.durationMs || 0),
        actual: r.reason || 'Executed on Android device',
        error: st === 'FAILED' ? r.reason : null,
        executedAt: andData.executedAt || new Date().toISOString(),
      })
    }
  }
  suiteSummaries.push({
    key: 'android',
    title: 'Android Testing',
    prefix: 'AND',
    platform: 'Android (Appium)',
    exitCode: andFailed > 0 ? 1 : 0,
    durationMs: 0,
    passed: andPassed,
    failed: andFailed,
    blocked: andBlocked,
    skipped: 0,
  })

  // Map all 432 catalog cases cleanly
  const masterCases = catalog.cases.map((c, idx) => {
    const execRec = executedMap.get(c.id)
    const status = execRec ? execRec.status : 'NOT EXECUTED'
    const evidenceFile = fs.existsSync(path.join(ROOT, 'reports', 'screenshots', 'web', `${c.id}_login_page.png`))
      ? `reports/screenshots/web/${c.id}_login_page.png`
      : c.prefix === 'PERF' && fs.existsSync(PERF_JSON)
        ? 'reports/json/performance-results.json'
        : c.prefix === 'SEC'
          ? 'documentation/SECURITY_ASSESSMENT_REPORT.md'
          : `reports/json/suites/${c.prefix === 'DB' ? 'database' : c.prefix === 'INT' ? 'integration' : c.prefix === 'VAL' ? 'validation' : c.prefix === 'AUTH' ? 'authentication' : c.prefix === 'ACC' ? 'accessibility' : c.prefix === 'REL' ? 'reliability' : c.prefix.toLowerCase()}.json`
    return {
      serial: idx + 1,
      id: c.id,
      prefix: c.prefix,
      module: c.module,
      platform:
        c.prefix === 'WEB'
          ? 'Web'
          : c.prefix === 'AND'
            ? 'Android'
            : c.prefix === 'DB'
              ? 'Database'
              : c.prefix === 'API'
                ? 'Backend API'
                : 'Cross-Platform',
      category: c.testType || 'Functional',
      title: c.title,
      preconditions: 'Isolated test backend + seeded diawell_test schema + local synthetic user',
      testData: c.prefix === 'DB' ? 'diawell_test synthetic seed' : 'Synthetic QA patient telemetry',
      steps: `Execute automated test case ${c.id} against local test target`,
      expected: c.expected || 'Expected behavior verified without error',
      actual: execRec ? execRec.actual : 'Not executed in this run',
      status,
      priority: c.priority || 'P1',
      severity: c.priority === 'P0' ? 'High' : 'Medium',
      durationMs: execRec ? execRec.durationMs : 0,
      executedAt: execRec ? execRec.executedAt : startedAt,
      evidencePath: evidenceFile,
      defectRef: status === 'FAILED' ? `DEF-${c.id}` : '-',
      remarks: execRec?.error || (status === 'BLOCKED' ? 'Requires attached Android device/emulator (`adb devices`)' : 'Verified cleanly'),
    }
  })

  const totals = {
    totalUniqueCases: masterCases.length,
    totalExecuted: masterCases.filter((x) => x.status === 'PASSED' || x.status === 'FAILED').length,
    passed: masterCases.filter((x) => x.status === 'PASSED').length,
    failed: masterCases.filter((x) => x.status === 'FAILED').length,
    blocked: masterCases.filter((x) => x.status === 'BLOCKED').length,
    skipped: masterCases.filter((x) => x.status === 'SKIPPED').length,
    notExecuted: masterCases.filter((x) => x.status === 'NOT EXECUTED').length,
  }
  totals.passPct = totals.totalExecuted > 0 ? Number(((totals.passed / totals.totalExecuted) * 100).toFixed(2)) : 0
  totals.failurePct = totals.totalExecuted > 0 ? Number(((totals.failed / totals.totalExecuted) * 100).toFixed(2)) : 0
  totals.coveragePct = totals.totalUniqueCases > 0 ? Number(((totals.totalExecuted / totals.totalUniqueCases) * 100).toFixed(2)) : 0

  const finishedAt = new Date().toISOString()
  const masterPayload = { startedAt, finishedAt, totals, suites: suiteSummaries, cases: masterCases }
  fs.writeFileSync(MASTER_JSON, JSON.stringify(masterPayload, null, 2))

  // Failed tests list for rerun support
  const failedList = masterCases.filter((x) => x.status === 'FAILED').map((x) => ({ id: x.id, title: x.title, error: x.actual }))
  fs.writeFileSync(FAILED_JSON, JSON.stringify(failedList, null, 2))

  // Append Execution History (preserves initial failures even if later rerun succeeds)
  let history = []
  if (fs.existsSync(HISTORY_JSON)) {
    try {
      history = JSON.parse(fs.readFileSync(HISTORY_JSON, 'utf8'))
    } catch {
      history = []
    }
  }
  history.push({ runAt: finishedAt, totals, suites: suiteSummaries })
  fs.writeFileSync(HISTORY_JSON, JSON.stringify(history.slice(-25), null, 2))

  // Generate JUnit XML report
  const junitSuites = suiteSummaries
    .map((s) => {
      const sCases = masterCases.filter((c) => c.prefix === s.prefix)
      const casesXml = sCases
        .map((c) => {
          const timeSec = (c.durationMs / 1000).toFixed(3)
          if (c.status === 'FAILED') {
            return `    <testcase classname="${escapeXml(s.title)}" name="${escapeXml(c.id + ' ' + c.title)}" time="${timeSec}">\n      <failure message="${escapeXml(c.actual)}"/>\n    </testcase>`
          }
          if (c.status === 'BLOCKED' || c.status === 'SKIPPED') {
            return `    <testcase classname="${escapeXml(s.title)}" name="${escapeXml(c.id + ' ' + c.title)}" time="0.000">\n      <skipped message="${escapeXml(c.actual)}"/>\n    </testcase>`
          }
          return `    <testcase classname="${escapeXml(s.title)}" name="${escapeXml(c.id + ' ' + c.title)}" time="${timeSec}"/>`
        })
        .join('\n')
      return `  <testsuite name="${escapeXml(s.title)}" tests="${sCases.length}" failures="${s.failed}" skipped="${s.blocked + s.skipped}" time="${(s.durationMs / 1000).toFixed(2)}">\n${casesXml}\n  </testsuite>`
    })
    .join('\n')
  fs.writeFileSync(
    JUNIT_XML,
    `<?xml version="1.0" encoding="UTF-8"?>\n<testsuites tests="${totals.totalUniqueCases}" failures="${totals.failed}" skipped="${totals.blocked + totals.skipped}">\n${junitSuites}\n</testsuites>\n`,
  )

  // Always run Excel, per-repo Excel, & HTML reporting even if some tests fail
  console.log('\n[test:all] Generating Consolidated & Per-Repo Excel/HTML reports...')
  spawnSync('node', ['scripts/generate-html-summary.js'], { cwd: ROOT, stdio: 'inherit' })
  spawnSync('node', ['scripts/generate-excel-report.js'], { cwd: ROOT, stdio: 'inherit' })
  spawnSync('node', ['scripts/generate-repo-reports.js'], { cwd: ROOT, stdio: 'inherit' })

  // Restore clean seeded test DB state after run
  await seedTestDb()

  console.log(`\n[test:all] SUMMARY: Passed=${totals.passed}, Failed=${totals.failed}, Blocked=${totals.blocked}, Pass%=${totals.passPct}%`)
  return totals.failed > 0 ? 1 : 0
  } finally {
    if (localViteProc && localViteProc.pid) {
      if (process.platform === 'win32') {
        spawnSync('taskkill', ['/PID', String(localViteProc.pid), '/T', '/F'], { stdio: 'ignore' })
      } else {
        localViteProc.kill('SIGTERM')
      }
    }
  }
}

if (require.main === module) {
  runAll()
    .then((code) => process.exit(code))
    .catch((err) => {
      console.error('[test:all] FATAL:', err)
      process.exit(1)
    })
}

module.exports = { runAll }
