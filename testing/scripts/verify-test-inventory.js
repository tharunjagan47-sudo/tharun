const fs = require('fs')
const path = require('path')

const MINIMUMS = {
  WEB: 80,
  AND: 80,
  API: 70,
  DB: 25,
  INT: 30,
  VAL: 30,
  AUTH: 20,
  SEC: 25,
  PERF: 15,
  ACC: 15,
  REL: 10,
}

const catalogPath = path.resolve(__dirname, '..', 'test-data', 'test-cases-catalog.json')
const data = JSON.parse(fs.readFileSync(catalogPath, 'utf8'))
const cases = data.cases || []

const seenIds = new Set()
const seenTitles = new Set()
const counts = {}

for (const tc of cases) {
  if (seenIds.has(tc.id)) {
    throw new Error(`Duplicate Test ID detected: ${tc.id}`)
  }
  const titleKey = `${tc.prefix}:${tc.title.toLowerCase().trim()}`
  if (seenTitles.has(titleKey)) {
    throw new Error(`Duplicate Test Title detected: ${titleKey}`)
  }
  seenIds.add(tc.id)
  seenTitles.add(titleKey)
  counts[tc.prefix] = (counts[tc.prefix] || 0) + 1
}

console.log('--- DiaWell Test Inventory Verification ---')
let allMet = true
for (const [prefix, minCount] of Object.entries(MINIMUMS)) {
  const actual = counts[prefix] || 0
  const ok = actual >= minCount
  if (!ok) allMet = false
  console.log(`${prefix.padEnd(6)} : ${String(actual).padStart(3)} / min ${minCount} [${ok ? 'PASS' : 'FAIL'}]`)
}
console.log(`AI     : ${String(counts.AI || 0).padStart(3)} (bonus AI/ML/RAG coverage)`)
console.log(`TOTAL  : ${cases.length} unique test cases (required >= 400)`)

if (!allMet || cases.length < 400) {
  console.error('Inventory verification FAILED.')
  process.exit(1)
}
console.log('Inventory verification PASSED.')
