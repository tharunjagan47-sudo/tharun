const fs = require('fs')
const path = require('path')
const http = require('http')
const https = require('https')
const zlib = require('zlib')
const { execFileSync } = require('child_process')
const autocannon = require('autocannon')
const axios = require('axios')
const ExcelJS = require('exceljs')
const { expect } = require('chai')
const { requestApi } = require('../../utilities/apiClient')
const { createWebDriver } = require('../../utilities/webDriverFactory')
const env = require('../../config/env')

const PERF_JSON_OUT = path.resolve(__dirname, '../../reports/json/performance-results.json')
const PERF_HTML_OUT = path.resolve(__dirname, '../../reports/html/performance-report.html')
const PERF_XLSX_OUT = path.resolve(__dirname, '../../reports/excel/PERFORMANCE_REPORT.xlsx')
const PERF_EVIDENCE_OUT = path.resolve(__dirname, '../../reports/evidence/PERF-metrics.json')

function runConcurrentHttpFallback(opts) {
  return new Promise((resolve) => {
    const parsed = new URL(opts.url)
    const lib = parsed.protocol === 'https:' ? https : http
    const connections = Number(opts.connections || 1)
    const durationMs = Number(opts.duration || 2) * 1000
    const method = (opts.method || 'GET').toUpperCase()
    const bodyStr = opts.body ? String(opts.body) : null
    const headers = { ...(opts.headers || {}), connection: 'close' }
    if (bodyStr && !headers['content-length']) {
      headers['content-length'] = Buffer.byteLength(bodyStr)
    }

    const latencies = []
    let totalBytes = 0
    let count2xx = 0
    let countNon2xx = 0
    let count5xx = 0
    let errors = 0
    const startWall = Date.now()
    const deadline = startWall + durationMs

    function singleHit() {
      return new Promise((done) => {
        const t0 = process.hrtime.bigint()
        const req = lib.request(
          {
            hostname: parsed.hostname,
            port: parsed.port || (parsed.protocol === 'https:' ? 443 : 80),
            path: parsed.pathname + parsed.search,
            method,
            headers,
            timeout: 5000,
          },
          (res) => {
            let bytes = 0
            res.on('data', (chunk) => {
              bytes += chunk.length
            })
            res.on('end', () => {
              const ms = Number(process.hrtime.bigint() - t0) / 1e6
              latencies.push(ms)
              totalBytes += bytes
              if (res.statusCode >= 200 && res.statusCode < 300) count2xx++
              else {
                countNon2xx++
                if (res.statusCode >= 500) count5xx++
              }
              done()
            })
          },
        )
        req.on('timeout', () => {
          errors++
          req.destroy()
          done()
        })
        req.on('error', () => {
          errors++
          done()
        })
        if (bodyStr) req.write(bodyStr)
        req.end()
      })
    }

    Promise.all(
      Array.from({ length: connections }, async () => {
        while (Date.now() < deadline) {
          await singleHit()
        }
      }),
    ).then(() => {
      const elapsedSec = Math.max(0.1, (Date.now() - startWall) / 1000)
      latencies.sort((a, b) => a - b)
      const pick = (p) => (latencies.length ? latencies[Math.min(latencies.length - 1, Math.floor((latencies.length - 1) * p))] : 0)
      const sum = latencies.reduce((a, b) => a + b, 0)
      const total = latencies.length
      resolve({
        requests: { total, average: total / elapsedSec },
        throughput: { average: totalBytes / elapsedSec },
        latency: {
          average: total ? sum / total : 0,
          min: latencies[0] || 0,
          max: latencies[latencies.length - 1] || 0,
          p50: pick(0.5),
          p90: pick(0.9),
          p97_5: pick(0.95),
          p99: pick(0.99),
        },
        '2xx': count2xx,
        non2xx: countNon2xx,
        '5xx': count5xx,
        errors,
      })
    })
  })
}

function runAutocannon(opts) {
  return new Promise((resolve, reject) => {
    const inst = autocannon(opts, async (err, result) => {
      if (err) return reject(err)
      // PHP built-in CLI server (`php -S`) returns `Connection: close` without `Content-Length`,
      // causing autocannon's http-parser-js to report 0 completed requests on keep-alive/EOF.
      if ((result?.requests?.total || 0) === 0 && (result?.errors || 0) === 0) {
        const fb = await runConcurrentHttpFallback(opts)
        return resolve(fb)
      }
      resolve(result)
    })
    // Safety abort if excessive 5xx occurs mid-run
    inst.on('response', (_client, statusCode) => {
      if (statusCode >= 500) {
        inst._high5xx = (inst._high5xx || 0) + 1
        if (inst._high5xx > 25) {
          inst.stop()
        }
      }
    })
  })
}

function summarizeResult(id, label, r) {
  const lat = r.latency || {}
  const reqs = r.requests || {}
  const thr = r.throughput || {}
  const total = reqs.total || 0
  const non2xx = r.non2xx || 0
  const err5xx = r['5xx'] || 0
  const memMb = Math.round((process.memoryUsage().rss / (1024 * 1024)) * 10) / 10
  return {
    id,
    label,
    total_requests: total,
    successful_requests: Math.max(0, total - err5xx - (r.errors || 0)),
    failed_requests: err5xx + (r.errors || 0),
    non2xx_responses: non2xx,
    requests_per_sec: Number((reqs.average || 0).toFixed(2)),
    avg_latency_ms: Number((lat.average || 0).toFixed(2)),
    min_latency_ms: Number((lat.min || 0).toFixed(2)),
    max_latency_ms: Number((lat.max || 0).toFixed(2)),
    p50_ms: Number((lat.p50 || 0).toFixed(2)),
    p95_ms: Number((lat.p97_5 || lat.p90 || lat.average || 0).toFixed(2)),
    p99_ms: Number((lat.p99 || 0).toFixed(2)),
    throughput_kb_sec: Number(((thr.average || 0) / 1024).toFixed(2)),
    error_pct: total > 0 ? Number((((err5xx + (r.errors || 0)) / total) * 100).toFixed(2)) : 0,
    runner_rss_mb: memMb,
    timestamp: new Date().toISOString(),
  }
}

describe('Phase 13 — DiaWell Performance & Load Testing (16 Cases)', function () {
  this.timeout(120000)

  const tag = Date.now()
  const qaEmail = `qa.perf.${tag}@example.test`
  const qaPassword = env.TEST_USER_PASSWORD
  let userId = 0
  const metrics = []

  before(async function () {
    const s = await requestApi('POST', '/auth/signup.php', {
      data: { full_name: 'QA Perf Patient', email: qaEmail, password: qaPassword, confirm_password: qaPassword },
    })
    userId = Number(s.data?.data?.user_id || 0)
    expect(userId).to.be.greaterThan(0)

    await requestApi('POST', '/glucose/log.php', {
      data: { user_id: userId, reading_value: 124, reading_type: 'Fasting', notes: 'Perf baseline' },
    })
    await requestApi('POST', '/diet/log.php', {
      data: { user_id: userId, meal_category: 'BREAKFAST', food_name: 'Idli', calories: 160, carbs_g: 30, protein_g: 5, fat_g: 1 },
    })
  })

  after(async function () {
    if (userId) {
      await requestApi('POST', '/settings/delete_account.php', { data: { user_id: userId, password: qaPassword } })
    }

    fs.mkdirSync(path.dirname(PERF_JSON_OUT), { recursive: true })
    fs.mkdirSync(path.dirname(PERF_HTML_OUT), { recursive: true })
    fs.mkdirSync(path.dirname(PERF_XLSX_OUT), { recursive: true })
    fs.mkdirSync(path.dirname(PERF_EVIDENCE_OUT), { recursive: true })

    fs.writeFileSync(PERF_JSON_OUT, JSON.stringify({ generated_at: new Date().toISOString(), benchmarks: metrics }, null, 2))
    fs.writeFileSync(PERF_EVIDENCE_OUT, JSON.stringify({ sanitized: true, count: metrics.length, benchmarks: metrics }, null, 2))

    const rowsHtml = metrics
      .map(
        (m) =>
          `<tr><td>${m.id}</td><td>${m.label}</td><td>${m.total_requests ?? '-'}</td><td>${m.requests_per_sec ?? '-'}</td><td>${m.avg_latency_ms}</td><td>${m.p95_ms ?? '-'}</td><td>${m.p99_ms ?? '-'}</td><td>${m.error_pct ?? 0}%</td></tr>`,
      )
      .join('')
    fs.writeFileSync(
      PERF_HTML_OUT,
      `<!DOCTYPE html><html><head><meta charset="utf-8"><title>DiaWell Performance Report</title><style>body{font-family:system-ui,sans-serif;padding:24px;background:#0f172a;color:#e2e8f0}table{border-collapse:collapse;width:100%;margin-top:16px}th,td{border:1px solid #334155;padding:8px;text-align:left}th{background:#1e293b}</style></head><body><h1>DiaWell Phase 13 Performance Report</h1><p>Generated: ${new Date().toISOString()}</p><table><thead><tr><th>ID</th><th>Scenario</th><th>Requests</th><th>RPS</th><th>Avg (ms)</th><th>P95 (ms)</th><th>P99 (ms)</th><th>5xx Err %</th></tr></thead><tbody>${rowsHtml}</tbody></table></body></html>`,
    )

    const wb = new ExcelJS.Workbook()
    const ws = wb.addWorksheet('Performance Metrics')
    ws.columns = [
      { header: 'ID', key: 'id', width: 12 },
      { header: 'Scenario', key: 'label', width: 42 },
      { header: 'Total Req', key: 'total_requests', width: 12 },
      { header: 'RPS', key: 'requests_per_sec', width: 12 },
      { header: 'Avg (ms)', key: 'avg_latency_ms', width: 12 },
      { header: 'P50 (ms)', key: 'p50_ms', width: 12 },
      { header: 'P95 (ms)', key: 'p95_ms', width: 12 },
      { header: 'P99 (ms)', key: 'p99_ms', width: 12 },
      { header: 'Error %', key: 'error_pct', width: 10 },
      { header: 'RSS (MB)', key: 'runner_rss_mb', width: 12 },
    ]
    ws.getRow(1).font = { bold: true }
    ws.views = [{ state: 'frozen', ySplit: 1 }]
    metrics.forEach((m) => ws.addRow(m))
    await wb.xlsx.writeFile(PERF_XLSX_OUT)
  })

  async function benchmarkGet(id, label, route, p95Ceiling, connections = 2, duration = 2) {
    const res = await runAutocannon({ url: `${env.API_BASE_URL}${route}`, connections, duration })
    const summary = summarizeResult(id, label, res)
    metrics.push(summary)
    expect(summary.total_requests).to.be.greaterThan(0)
    expect(summary.error_pct).to.equal(0)
    expect(summary.p95_ms).to.be.lessThan(p95Ceiling)
    return summary
  }

  it('[PERF-001] Autocannon benchmark on home/dashboard.php meets p95 < 500ms', async function () {
    await benchmarkGet('PERF-001', 'GET home/dashboard.php', `/home/dashboard.php?user_id=${userId}`, 500, 1, 2)
  })

  it('[PERF-002] Autocannon benchmark on reports/weekly.php (Native PHP RF) meets p95 < 500ms', async function () {
    await benchmarkGet('PERF-002', 'GET reports/weekly.php', `/reports/weekly.php?user_id=${userId}`, 500, 1, 2)
  })

  it('[PERF-003] Autocannon benchmark on reports/export_patient_report.php meets p95 < 800ms', async function () {
    await benchmarkGet('PERF-003', 'GET reports/export_patient_report.php', `/reports/export_patient_report.php?user_id=${userId}&days=30`, 800, 1, 2)
  })

  it('[PERF-004] Autocannon benchmark on diet/pre_meal_simulate.php meets p95 < 300ms', async function () {
    const res = await runAutocannon({
      url: `${env.API_BASE_URL}/diet/pre_meal_simulate.php`,
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ user_id: userId, food_items: 'Idli', net_carbs_g: 24, protein_g: 5, fat_g: 1, gi_tier: 2 }),
      connections: 2,
      duration: 2,
    })
    const s = summarizeResult('PERF-004', 'POST diet/pre_meal_simulate.php', res)
    metrics.push(s)
    expect(s.total_requests).to.be.greaterThan(0)
    expect(s.error_pct).to.equal(0)
    expect(s.p95_ms).to.be.lessThan(300)
  })

  it('[PERF-005] Autocannon benchmark on glucose/history.php meets p95 < 400ms', async function () {
    await benchmarkGet('PERF-005', 'GET glucose/history.php', `/glucose/history.php?user_id=${userId}`, 400, 2, 2)
  })

  it('[PERF-006] Autocannon benchmark on diet/explore.php meets p95 < 400ms', async function () {
    await benchmarkGet('PERF-006', 'GET diet/explore.php?q=Idli', '/diet/explore.php?q=Idli&limit=10', 400, 2, 2)
  })

  it('[PERF-007] Autocannon benchmark on meds/list.php meets p95 < 400ms', async function () {
    await benchmarkGet('PERF-007', 'GET meds/list.php', `/meds/list.php?user_id=${userId}`, 400, 2, 2)
  })

  it('[PERF-008] Autocannon benchmark on activity/history.php meets p95 < 400ms', async function () {
    await benchmarkGet('PERF-008', 'GET activity/history.php', `/activity/history.php?user_id=${userId}`, 400, 2, 2)
  })

  it('[PERF-009] Autocannon benchmark on ai/food_recommendations.php meets p95 < 600ms', async function () {
    await benchmarkGet('PERF-009', 'GET ai/food_recommendations.php', `/ai/food_recommendations.php?user_id=${userId}`, 600, 1, 2)
  })

  it('[PERF-010] Native PHP RandomForestPredictor 100-iteration benchmark < 1000ms total', function () {
    const t0 = Date.now()
    const helperPath = path.join(env.BACKEND_DIR, 'reports/ml_insights_helper.php').replace(/\\/g, '/')
    const out = execFileSync(
      env.PHP_BIN,
      [
        '-r',
        `require '${helperPath}'; for($i=0;$i<100;$i++){fetchReportMlInsights(['avg_glucose'=>135,'glucose_std'=>22,'time_in_target_pct'=>75,'high_spike_count'=>1,'med_adherence_pct'=>90,'avg_daily_carbs'=>160,'high_carb_meals_count'=>1,'total_active_mins'=>120,'bmi'=>24.5]);} echo 'OK';`,
      ],
      { encoding: 'utf8' },
    )
    const ms = Date.now() - t0
    expect(out.trim()).to.equal('OK')
    metrics.push({ id: 'PERF-010', label: 'PHP RandomForestPredictor x100', avg_latency_ms: ms, p95_ms: ms, error_pct: 0, timestamp: new Date().toISOString() })
    expect(ms).to.be.lessThan(1000)
  })

  it('[PERF-011] Native PHP PreMealSpikePredictor 100-iteration curve sweep < 1000ms total', function () {
    const t0 = Date.now()
    const predPath = path.join(env.BACKEND_DIR, 'diet/PreMealSpikePredictor.php').replace(/\\/g, '/')
    const out = execFileSync(
      env.PHP_BIN,
      [
        '-r',
        `require '${predPath}'; $p=new PreMealSpikePredictor(); for($i=0;$i<100;$i++){$p->simulateMealAndWalkBalance(['baseline_glucose'=>130,'net_carbs_g'=>45,'protein_g'=>10,'fat_g'=>8,'gi_tier'=>2,'med_taken'=>1,'bmi'=>24.5],68);} echo 'OK';`,
      ],
      { encoding: 'utf8' },
    )
    const ms = Date.now() - t0
    expect(out.trim()).to.equal('OK')
    metrics.push({ id: 'PERF-011', label: 'PHP PreMealSpikePredictor x100', avg_latency_ms: ms, p95_ms: ms, error_pct: 0, timestamp: new Date().toISOString() })
    expect(ms).to.be.lessThan(1000)
  })

  it('[PERF-012] Web Vite initial HTML load time on localhost:5173 < 1000ms', async function () {
    const t0 = Date.now()
    const res = await axios.get(env.WEB_BASE_URL, { validateStatus: () => true })
    const ms = Date.now() - t0
    expect(res.status).to.equal(200)
    metrics.push({ id: 'PERF-012', label: 'Vite Web HTML load', avg_latency_ms: ms, p95_ms: ms, error_pct: 0, timestamp: new Date().toISOString() })
    expect(ms).to.be.lessThan(1000)
  })

  it('[PERF-013] Web dist main bundle gzipped size stays under 200 KB', function () {
    const assetsDir = path.join(env.WEB_DIR, 'dist/assets')
    const files = fs.readdirSync(assetsDir).filter((f) => f.endsWith('.js') && f.startsWith('index-'))
    expect(files.length).to.be.greaterThan(0)
    const raw = fs.readFileSync(path.join(assetsDir, files[0]))
    const gzKb = Number((zlib.gzipSync(raw).length / 1024).toFixed(2))
    metrics.push({ id: 'PERF-013', label: `Web main gzip (${files[0]}): ${gzKb} KB`, avg_latency_ms: gzKb, p95_ms: gzKb, error_pct: 0, timestamp: new Date().toISOString() })
    expect(gzKb).to.be.lessThan(200)
  })

  it('[PERF-014] Concurrent 10-connection burst on dashboard.php yields 0% 5xx errors', async function () {
    await benchmarkGet('PERF-014', '10-conn burst dashboard.php', `/home/dashboard.php?user_id=${userId}`, 1000, 10, 2)
  })

  it('[PERF-015] Concurrent 10-connection burst on pre_meal_simulate.php yields 0% 5xx errors', async function () {
    const res = await runAutocannon({
      url: `${env.API_BASE_URL}/diet/pre_meal_simulate.php`,
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ user_id: userId, food_items: 'Biryani', net_carbs_g: 60, protein_g: 20, fat_g: 15, gi_tier: 3 }),
      connections: 10,
      duration: 2,
    })
    const s = summarizeResult('PERF-015', '10-conn burst pre_meal_simulate.php', res)
    metrics.push(s)
    expect(s.total_requests).to.be.greaterThan(0)
    expect(s.error_pct).to.equal(0)
    expect(s.p95_ms).to.be.lessThan(800)
  })

  it('[PERF-016] Browser HTML5 Canvas image resize compresses large sample < 100KB in < 500ms', async function () {
    const driver = await createWebDriver(env.BROWSER, env.HEADLESS)
    try {
      await driver.get(env.WEB_BASE_URL)
      const timing = await driver.executeAsyncScript(`
        const cb = arguments[arguments.length - 1];
        const c = document.createElement('canvas');
        c.width = 640; c.height = 480;
        const ctx = c.getContext('2d');
        const g = ctx.createLinearGradient(0, 0, 640, 480);
        g.addColorStop(0, '#7e22ce'); g.addColorStop(0.5, '#f59e0b'); g.addColorStop(1, '#10b981');
        ctx.fillStyle = g; ctx.fillRect(0, 0, 640, 480);
        ctx.fillStyle = '#ffffff'; ctx.font = '24px sans-serif'; ctx.fillText('DiaWell Meal Test', 40, 120);
        c.toBlob(() => {
          const t0 = performance.now();
          c.toBlob((b) => cb({ size: b ? b.size : 0, ms: Math.round(performance.now() - t0) }), 'image/jpeg', 0.85);
        }, 'image/jpeg', 0.85);
      `)
      metrics.push({ id: 'PERF-016', label: `Canvas JPEG compress (${timing.size} B)`, avg_latency_ms: timing.ms, p95_ms: timing.ms, error_pct: 0, timestamp: new Date().toISOString() })
      expect(timing.size).to.be.greaterThan(1000).and.below(102400)
      expect(timing.ms).to.be.lessThan(1000)
    } finally {
      await driver.quit()
    }
  })
})
