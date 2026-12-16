const { execSync, spawnSync } = require('child_process')
const fs = require('fs')
const path = require('path')
const catalog = require('../test-data/test-cases-catalog.json')

const ANDROID_OUT = path.resolve(__dirname, '../reports/json/android-results.json')

function runAndroidSuite() {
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
    console.log(`[android-runner] ${reason} Recorded ${andCases.length} BLOCKED cases cleanly.`)
    return { blocked: andCases.length, exitCode: 0 }
  }

  console.log(`[android-runner] Found ${deviceLines.length} Android device(s). Launching WDIO Appium...`)
  const res = spawnSync(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['wdio', 'run', 'wdio.conf.js'], {
    cwd: path.resolve(__dirname, '..'),
    stdio: 'inherit',
    shell: true,
  })
  return { blocked: 0, exitCode: res.status ?? 1 }
}

if (require.main === module) {
  const r = runAndroidSuite()
  process.exit(r.exitCode)
}

module.exports = { runAndroidSuite }
