const fs = require('fs')
const path = require('path')
const { spawnSync } = require('child_process')

const FAILED_FILE = path.resolve(__dirname, '../reports/json/failed-tests.json')

function runFailedTests() {
  if (!fs.existsSync(FAILED_FILE)) {
    console.log('[test:failed] No failed-tests.json found. Run `npm run test:all` first.')
    return 0
  }
  const failed = JSON.parse(fs.readFileSync(FAILED_FILE, 'utf8'))
  if (!Array.isArray(failed) || failed.length === 0) {
    console.log('[test:failed] Zero failed tests recorded in last run. Nothing to rerun!')
    return 0
  }
  const pattern = failed.map((f) => f.id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')
  console.log(`[test:failed] Rerunning ${failed.length} previously failed test(s): ${failed.map((f) => f.id).join(', ')}`)
  const res = spawnSync(
    process.platform === 'win32' ? 'npx.cmd' : 'npx',
    ['mocha', '"tests/**/*.test.js"', '--grep', `"${pattern}"`],
    {
      cwd: path.resolve(__dirname, '..'),
      stdio: 'inherit',
      shell: true,
    },
  )
  return res.status ?? 1
}

if (require.main === module) {
  process.exit(runFailedTests())
}

module.exports = { runFailedTests }
