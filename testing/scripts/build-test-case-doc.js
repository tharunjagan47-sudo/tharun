const fs = require('fs')
const path = require('path')
const catalog = require('../test-data/test-cases-catalog.json')
const OUT = path.resolve(__dirname, '../documentation/TEST_CASE_DOCUMENTATION.md')

const groups = {}
for (const c of catalog.cases) {
  groups[c.prefix] = groups[c.prefix] || []
  groups[c.prefix].push(c)
}

let md = `# DiaWell Master Test Case Documentation (${catalog.cases.length} Cases)\n\n`
for (const [prefix, list] of Object.entries(groups)) {
  md += `## ${prefix} Suite (${list.length} Cases)\n\n| ID | Module | Category | Priority | Scenario | Expected Result |\n|---|---|---|---|---|---|\n`
  for (const c of list) {
    md += `| ${c.id} | ${c.module} | ${c.testType || 'Functional'} | ${c.priority || 'P1'} | ${c.title} | ${c.expected || '-'} |\n`
  }
  md += '\n'
}
fs.writeFileSync(OUT, md)
console.log('Wrote TEST_CASE_DOCUMENTATION.md:', catalog.cases.length, 'cases')
