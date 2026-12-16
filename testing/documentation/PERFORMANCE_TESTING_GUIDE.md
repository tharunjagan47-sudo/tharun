# Performance Testing Guide (Autocannon)

## Bounded Load Policy
- Executed via `npm run test:performance` (`tests/performance/diawell-perf.test.js` — `16` benchmarks).
- Starts with `connections: 1..2` (`duration: 2s`) before `10`-connection bounded bursts.
- Automatic safety listener stops `autocannon` if `> 25` HTTP `5xx` responses occur.

## Recorded Outputs
- Raw JSON metrics: `reports/json/performance-results.json`
- HTML report table: `reports/html/performance-report.html`
- Excel workbook: `reports/excel/PERFORMANCE_REPORT.xlsx`
- Masked evidence snapshot: `reports/evidence/PERF-005-results.json`
