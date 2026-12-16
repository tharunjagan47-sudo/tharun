const fs = require('fs')
const path = require('path')
const ExcelJS = require('exceljs')
const env = require('../config/env')

const ROOT = path.resolve(__dirname, '..')
const SUITES_DIR = path.join(ROOT, 'reports', 'json', 'suites')

const STATUS_STYLE = {
  PASSED: { fill: 'FFDCFCE7', font: 'FF166534' },
  FAILED: { fill: 'FFFEE2E2', font: 'FF991B1B' },
  BLOCKED: { fill: 'FFFEF9C3', font: 'FF854D0E' },
  SKIPPED: { fill: 'FFFFEDD5', font: 'FF9A3412' },
}

function collectTests(node, out = []) {
  if (!node) return out
  if (Array.isArray(node.tests)) {
    for (const t of node.tests) out.push(t)
  }
  if (Array.isArray(node.suites)) {
    for (const sub of node.suites) collectTests(sub, out)
  }
  return out
}

function loadSuiteCases(suiteKey, platformLabel) {
  const f = path.join(SUITES_DIR, `${suiteKey}.json`)
  if (!fs.existsSync(f)) return []
  const data = JSON.parse(fs.readFileSync(f, 'utf8'))
  const rawTests = []
  for (const r of data.results || []) collectTests(r, rawTests)
  return rawTests.map((t, i) => {
    const m = String(t.title || '').match(/\[([A-Z]+-\d+)\]/)
    const status = t.state === 'passed' ? 'PASSED' : t.state === 'failed' ? 'FAILED' : 'SKIPPED'
    return {
      serial: i + 1,
      id: m ? m[1] : `${suiteKey.toUpperCase()}-${String(i + 1).padStart(3, '0')}`,
      suite: suiteKey,
      platform: platformLabel,
      title: String(t.title || ''),
      status,
      durationMs: Number(t.duration || 0),
      actual: status === 'PASSED' ? 'Verified cleanly' : t.err?.message || 'Failed assertion',
    }
  })
}

function addCaseSheet(wb, title, rows) {
  const ws = wb.addWorksheet(title)
  ws.columns = [
    { header: '#', key: 'serial', width: 8 },
    { header: 'Test Case ID', key: 'id', width: 16 },
    { header: 'Suite', key: 'suite', width: 16 },
    { header: 'Platform', key: 'platform', width: 20 },
    { header: 'Scenario', key: 'title', width: 54 },
    { header: 'Status', key: 'status', width: 14 },
    { header: 'Duration (ms)', key: 'durationMs', width: 14 },
    { header: 'Observed Outcome', key: 'actual', width: 42 },
  ]
  const hdr = ws.getRow(1)
  hdr.font = { bold: true, color: { argb: 'FFFFFFFF' } }
  hdr.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E293B' } }
  ws.views = [{ state: 'frozen', ySplit: 1 }]
  ws.autoFilter = { from: 'A1', to: 'H1' }

  rows.forEach((r, idx) => {
    const row = ws.addRow({ ...r, serial: idx + 1 })
    row.alignment = { vertical: 'top', wrapText: true }
    const st = STATUS_STYLE[r.status] || STATUS_STYLE.SKIPPED
    row.getCell('status').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: st.fill } }
    row.getCell('status').font = { bold: true, color: { argb: st.font } }
  })
  return ws
}

function addSummarySheet(wb, heading, sheetsMeta) {
  const ws = wb.addWorksheet('Summary')
  ws.columns = [{ width: 32 }, { width: 16 }, { width: 16 }, { width: 16 }, { width: 16 }, { width: 18 }]
  ws.mergeCells('A1:F1')
  ws.getCell('A1').value = heading
  ws.getCell('A1').font = { bold: true, size: 14, color: { argb: 'FFFFFFFF' } }
  ws.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4C1D95' } }
  ws.getRow(1).height = 28

  ws.addRow(['Worksheet / Module', 'Total', 'Passed', 'Failed', 'Blocked', 'Pass %'])
  ws.getRow(2).font = { bold: true, color: { argb: 'FFFFFFFF' } }
  ws.getRow(2).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E293B' } }

  sheetsMeta.forEach(({ sheetName, count }) => {
    const last = Math.max(2, count + 1)
    const r = ws.addRow([
      sheetName,
      { formula: `=COUNTA('${sheetName}'!B2:B${last})` },
      { formula: `=COUNTIF('${sheetName}'!F2:F${last},"PASSED")` },
      { formula: `=COUNTIF('${sheetName}'!F2:F${last},"FAILED")` },
      { formula: `=COUNTIF('${sheetName}'!F2:F${last},"BLOCKED")` },
      { formula: `=IF((C${ws.rowCount + 1}+D${ws.rowCount + 1})>0,C${ws.rowCount + 1}/(C${ws.rowCount + 1}+D${ws.rowCount + 1}),0)` },
    ])
    r.getCell(6).numFmt = '0.00%'
  })
  return ws
}

function writeHtmlFile(outPath, heading, rows) {
  const passed = rows.filter((r) => r.status === 'PASSED').length
  const failed = rows.filter((r) => r.status === 'FAILED').length
  const blocked = rows.filter((r) => r.status === 'BLOCKED').length
  const tr = rows
    .map(
      (r) =>
        `<tr><td>${r.id}</td><td>${r.suite}</td><td>${r.title}</td><td style="font-weight:700;color:${r.status === 'PASSED' ? '#34d399' : r.status === 'FAILED' ? '#f87171' : '#fbbf24'}">${r.status}</td><td>${r.durationMs}ms</td><td>${r.actual}</td></tr>`,
    )
    .join('')
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${heading}</title><style>body{font-family:system-ui,sans-serif;padding:24px;background:#0f172a;color:#e2e8f0}table{border-collapse:collapse;width:100%;margin-top:16px}th,td{border:1px solid #334155;padding:8px;text-align:left;font-size:13px}th{background:#1e293b}</style></head><body><h1>${heading}</h1><p>Generated: ${new Date().toISOString()} • Passed: <b>${passed}</b> | Failed: <b>${failed}</b> | Blocked: <b>${blocked}</b></p><table><thead><tr><th>ID</th><th>Suite</th><th>Scenario</th><th>Status</th><th>Duration</th><th>Outcome</th></tr></thead><tbody>${tr}</tbody></table></body></html>`
  fs.mkdirSync(path.dirname(outPath), { recursive: true })
  fs.writeFileSync(outPath, html)
}

async function generateWebRepoReport() {
  const webRows = loadSuiteCases('web', 'Web Selenium')
  const a11yRows = loadSuiteCases('accessibility', 'Web Axe-core')
  const all = [...webRows, ...a11yRows]
  const wb = new ExcelJS.Workbook()
  addSummarySheet(wb, 'DiaWell Web Repository — E2E & Accessibility Report', [
    { sheetName: 'Web E2E', count: webRows.length },
    { sheetName: 'Accessibility', count: a11yRows.length },
  ])
  addCaseSheet(wb, 'Web E2E', webRows)
  addCaseSheet(wb, 'Accessibility', a11yRows)

  const targets = [path.join(ROOT, 'reports', 'web')]
  if (env.WEB_DIR && fs.existsSync(env.WEB_DIR)) {
    targets.push(path.join(env.WEB_DIR, 'reports'))
  }
  for (const dir of targets) {
    fs.mkdirSync(path.join(dir, 'excel'), { recursive: true })
    fs.mkdirSync(path.join(dir, 'html'), { recursive: true })
    fs.mkdirSync(path.join(dir, 'json'), { recursive: true })
    await wb.xlsx.writeFile(path.join(dir, 'excel', 'WEB_TEST_REPORT.xlsx'))
    await wb.xlsx.writeFile(path.join(dir, 'WEB_TEST_REPORT.xlsx'))
    fs.writeFileSync(path.join(dir, 'json', 'web-results.json'), JSON.stringify({ generatedAt: new Date().toISOString(), total: all.length, passed: all.filter((x) => x.status === 'PASSED').length, failed: all.filter((x) => x.status === 'FAILED').length, cases: all }, null, 2))
    writeHtmlFile(path.join(dir, 'html', 'web-report.html'), 'DiaWell Web E2E & Accessibility Test Report', all)
  }
  console.log(`[repo-report] Web report generated (${all.length} cases) -> testing/reports/web & DiaWell_web/reports`)
}

async function generateBackendRepoReport() {
  const sections = [
    ['API Testing', loadSuiteCases('api', 'Backend PHP')],
    ['Database Testing', loadSuiteCases('database', 'MariaDB')],
    ['Integration Testing', loadSuiteCases('integration', 'Cross-Platform')],
    ['Validation Testing', loadSuiteCases('validation', 'Full Stack')],
    ['Authentication Testing', loadSuiteCases('authentication', 'Auth')],
    ['Security Assessment', loadSuiteCases('security', 'Security')],
    ['Performance Testing', loadSuiteCases('performance', 'Autocannon')],
    ['Reliability Testing', loadSuiteCases('reliability', 'Resilience')],
    ['AI & ML Testing', loadSuiteCases('ai', 'Ollama + RF + RAG')],
  ]
  const all = sections.flatMap(([, rows]) => rows)
  const wb = new ExcelJS.Workbook()
  addSummarySheet(
    wb,
    'DiaWell Backend Repository — API, DB, Security, Perf & AI Report',
    sections.map(([sheetName, rows]) => ({ sheetName, count: rows.length })),
  )
  sections.forEach(([name, rows]) => addCaseSheet(wb, name, rows))

  const targets = [path.join(ROOT, 'reports', 'backend')]
  if (env.BACKEND_DIR && fs.existsSync(env.BACKEND_DIR)) {
    targets.push(path.join(env.BACKEND_DIR, 'reports'))
  }
  for (const dir of targets) {
    fs.mkdirSync(path.join(dir, 'excel'), { recursive: true })
    fs.mkdirSync(path.join(dir, 'html'), { recursive: true })
    fs.mkdirSync(path.join(dir, 'json'), { recursive: true })
    await wb.xlsx.writeFile(path.join(dir, 'excel', 'BACKEND_TEST_REPORT.xlsx'))
    await wb.xlsx.writeFile(path.join(dir, 'BACKEND_TEST_REPORT.xlsx'))
    fs.writeFileSync(path.join(dir, 'json', 'backend-results.json'), JSON.stringify({ generatedAt: new Date().toISOString(), total: all.length, passed: all.filter((x) => x.status === 'PASSED').length, failed: all.filter((x) => x.status === 'FAILED').length, cases: all }, null, 2))
    writeHtmlFile(path.join(dir, 'html', 'backend-report.html'), 'DiaWell Backend QA & ML/Security Report', all)
  }
  console.log(`[repo-report] Backend report generated (${all.length} cases) -> testing/reports/backend & DiaWell_backend/reports`)
}

async function generateAndroidRepoReport() {
  const unitFile = path.join(ROOT, 'reports', 'json', 'android-unit-results.json')
  const uiFile = path.join(ROOT, 'reports', 'json', 'android-results.json')
  const unitData = fs.existsSync(unitFile) ? JSON.parse(fs.readFileSync(unitFile, 'utf8')) : { cases: [] }
  const uiData = fs.existsSync(uiFile) ? JSON.parse(fs.readFileSync(uiFile, 'utf8')) : { results: [] }

  const unitRows = (unitData.cases || []).map((u, i) => ({
    serial: i + 1,
    id: u.id,
    suite: u.classname || 'JUnit',
    platform: 'Android JVM',
    title: u.name,
    status: u.status,
    durationMs: u.durationMs || 0,
    actual: u.status === 'PASSED' ? 'Passed Gradle testDebugUnitTest' : u.error || 'Failed',
  }))
  const uiRows = (uiData.results || []).map((u, i) => ({
    serial: i + 1,
    id: u.id,
    suite: 'Appium UI',
    platform: 'Android Device',
    title: u.title,
    status: String(u.status || 'BLOCKED').toUpperCase(),
    durationMs: u.durationMs || 0,
    actual: u.reason || 'Appium executed',
  }))
  const all = [...unitRows, ...uiRows]

  const wb = new ExcelJS.Workbook()
  addSummarySheet(wb, 'DiaWell Android Repository — Unit + Appium Report', [
    { sheetName: 'Android JVM Unit', count: unitRows.length },
    { sheetName: 'Android Appium UI', count: uiRows.length },
  ])
  addCaseSheet(wb, 'Android JVM Unit', unitRows)
  addCaseSheet(wb, 'Android Appium UI', uiRows)

  const outDir = path.join(ROOT, 'reports', 'android')
  fs.mkdirSync(path.join(outDir, 'excel'), { recursive: true })
  fs.mkdirSync(path.join(outDir, 'html'), { recursive: true })
  fs.mkdirSync(path.join(outDir, 'json'), { recursive: true })
  await wb.xlsx.writeFile(path.join(outDir, 'excel', 'ANDROID_TEST_REPORT.xlsx'))
  await wb.xlsx.writeFile(path.join(outDir, 'ANDROID_TEST_REPORT.xlsx'))
  fs.writeFileSync(path.join(outDir, 'json', 'android-unit-results.json'), JSON.stringify(unitData, null, 2))
  fs.writeFileSync(path.join(outDir, 'json', 'android-results.json'), JSON.stringify(uiData, null, 2))
  writeHtmlFile(path.join(outDir, 'html', 'android-report.html'), 'DiaWell Android Unit & Appium Test Report', all)
  console.log(`[repo-report] Android report generated (${unitRows.length} unit + ${uiRows.length} UI) -> testing/reports/android`)
}

async function generateAllRepoReports() {
  await generateWebRepoReport()
  await generateBackendRepoReport()
  await generateAndroidRepoReport()
}

if (require.main === module) {
  generateAllRepoReports().catch((err) => {
    console.error('[repo-report] ERROR:', err)
    process.exit(1)
  })
}

module.exports = { generateAllRepoReports, generateWebRepoReport, generateBackendRepoReport, generateAndroidRepoReport }
