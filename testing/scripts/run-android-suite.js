const { execSync, spawnSync } = require('child_process')
const fs = require('fs')
const path = require('path')
const catalog = require('../test-data/test-cases-catalog.json')

const ROOT = path.resolve(__dirname, '..')
const ANDROID_REPO = path.resolve(ROOT, '..')
const ANDROID_OUT = path.join(ROOT, 'reports', 'json', 'android-results.json')
const UNIT_OUT = path.join(ROOT, 'reports', 'json', 'android-unit-results.json')

function resolveJavaHome() {
  if (process.env.JAVA_HOME && fs.existsSync(process.env.JAVA_HOME)) return process.env.JAVA_HOME
  const jbr = 'C:\\Program Files\\Android\\Android Studio\\jbr'
  if (process.platform === 'win32' && fs.existsSync(jbr)) return jbr
  return undefined
}

function runAndroidUnitTests() {
  console.log('[android-unit] Running Gradle `testDebugUnitTest`...')
  const envCopy = { ...process.env }
  const jh = resolveJavaHome()
  if (jh) envCopy.JAVA_HOME = jh

  const gradlew = process.platform === 'win32' ? 'gradlew.bat' : './gradlew'
  const res = spawnSync(gradlew, ['testDebugUnitTest'], {
    cwd: ANDROID_REPO,
    env: envCopy,
    stdio: 'inherit',
    shell: true,
  })

  const xmlDir = path.join(ANDROID_REPO, 'app', 'build', 'test-results', 'testDebugUnitTest')
  const cases = []
  if (fs.existsSync(xmlDir)) {
    const files = fs.readdirSync(xmlDir).filter((f) => f.endsWith('.xml'))
    let idx = 1
    for (const file of files) {
      const xml = fs.readFileSync(path.join(xmlDir, file), 'utf8')
      const matches = xml.matchAll(/<testcase\s+name="([^"]+)"\s+classname="([^"]+)"\s+time="([^"]+)"([^>]*)(\/>|>[\s\S]*?<\/testcase>)/g)
      for (const m of matches) {
        const body = m[5] || ''
        const failed = /<(failure|error)/.test(body)
        const skipped = /<skipped/.test(body)
        cases.push({
          id: `AND-UNIT-${String(idx++).padStart(3, '0')}`,
          name: m[1],
          classname: m[2].split('.').pop(),
          durationMs: Math.round(Number(m[3] || 0) * 1000),
          status: failed ? 'FAILED' : skipped ? 'SKIPPED' : 'PASSED',
        })
      }
    }
  }

  const payload = {
    executedAt: new Date().toISOString(),
    exitCode: res.status ?? 1,
    total: cases.length,
    passed: cases.filter((c) => c.status === 'PASSED').length,
    failed: cases.filter((c) => c.status === 'FAILED').length,
    cases,
  }
  fs.mkdirSync(path.dirname(UNIT_OUT), { recursive: true })
  fs.writeFileSync(UNIT_OUT, JSON.stringify(payload, null, 2))
  console.log(`[android-unit] Gradle JVM unit tests: Passed=${payload.passed}/${payload.total}, Failed=${payload.failed}`)
  return payload
}

function runAndroidSuite() {
  const unit = runAndroidUnitTests()

  let deviceLines = []
  try {
    const out = execSync('adb devices', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
    deviceLines = out
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith('List of devices') && /\tdevice$/.test(l))
  } catch {
    deviceLines = []
  }

  if (deviceLines.length === 0) {
    const andCases = catalog.cases.filter((c) => c.prefix === 'AND')
    const reason = 'BLOCKED: No physical Android device or emulator attached (`adb devices` returned 0 devices).'
    const payload = {
      suite: 'Phase 6 — Android Application Testing',
      executedAt: new Date().toISOString(),
      status: 'BLOCKED',
      reason,
      totalCases: andCases.length,
      passed: 0,
      failed: 0,
      blocked: andCases.length,
      results: andCases.map((c) => ({
        id: c.id,
        module: c.module,
        title: c.title,
        status: 'BLOCKED',
        durationMs: 0,
        reason,
      })),
    }
    fs.mkdirSync(path.dirname(ANDROID_OUT), { recursive: true })
    fs.writeFileSync(ANDROID_OUT, JSON.stringify(payload, null, 2))
    console.log(`[android-runner] ${reason} Recorded ${andCases.length} BLOCKED Appium UI cases cleanly.`)
    return { blocked: andCases.length, unitFailed: unit.failed, exitCode: unit.failed > 0 ? 1 : 0 }
  }

  console.log(`[android-runner] Found ${deviceLines.length} Android device(s). Launching WDIO Appium...`)
  const res = spawnSync(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['wdio', 'run', 'wdio.conf.js'], {
    cwd: ROOT,
    stdio: 'inherit',
    shell: true,
  })
  return { blocked: 0, unitFailed: unit.failed, exitCode: (res.status ?? 1) || (unit.failed > 0 ? 1 : 0) }
}

if (require.main === module) {
  const r = runAndroidSuite()
  process.exit(r.exitCode)
}

module.exports = { runAndroidSuite, runAndroidUnitTests }
