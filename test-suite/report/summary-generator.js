import fs from "fs";
import path from "path";

function statusBadge(passed, failed) {
  return failed === 0 ? "🟢 PASSED" : "🔴 FAILED";
}

function pct(passed, total) {
  return total > 0 ? `${((passed / total) * 100).toFixed(1)}%` : "0.0%";
}

function escMd(value) {
  return String(value ?? "").replace(/\|/g, "\\|").replace(/\r?\n/g, " ").trim();
}

function buildDetailsSection(label, suite, showColHeader, mapRowFn) {
  const badge = statusBadge(suite.passed, suite.failed);
  const lines = [
    `<details>`,
    `<summary>🔍 View All ${suite.total} ${label} Test Cases (Status: ${badge} | ${suite.passed}/${suite.total} — ${pct(suite.passed, suite.total)})</summary>`,
    ``,
    `| ${showColHeader.join(" | ")} |`,
    `| ${showColHeader.map(() => "---").join(" | ")} |`
  ];

  for (const tc of suite.testCases) {
    lines.push(`| ${mapRowFn(tc).map(escMd).join(" | ")} |`);
  }

  lines.push(``, `</details>`, ``);
  return lines.join("\n");
}

/**
 * Builds and writes the GitHub Actions Step Summary Markdown dashboard
 * matching the requested format, and saves a local copy under test-results/.
 */
export function generateStepSummary({ outputMdPath, selenium, api, load, vulnerability, excelRelPath }) {
  const lm = load.summaryMetrics;
  const loadPassed = lm.successRate >= 99 && lm.avgLatency < 1500 && load.failed === 0;

  const lines = [
    `# AI Digital Tutor Test Execution Dashboard`,
    ``,
    `### 📈 Overall Metrics`,
    ``,
    `| Test Suite | Total | Passed | Failed | Success Rate | Status |`,
    `| --- | :---: | :---: | :---: | :---: | :---: |`,
    `| Selenium E2E | ${selenium.total} | ${selenium.passed} | ${selenium.failed} | ${pct(selenium.passed, selenium.total)} | ${statusBadge(selenium.passed, selenium.failed)} |`,
    `| API Integration | ${api.total} | ${api.passed} | ${api.failed} | ${pct(api.passed, api.total)} | ${statusBadge(api.passed, api.failed)} |`,
    `| Load & Performance | ${load.total} | ${load.passed} | ${load.failed} | ${pct(load.passed, load.total)} | ${statusBadge(load.passed, load.failed)} |`,
    `| Vulnerability Testing | ${vulnerability.total} | ${vulnerability.passed} | ${vulnerability.failed} | ${pct(vulnerability.passed, vulnerability.total)} | ${statusBadge(vulnerability.passed, vulnerability.failed)} |`,
    ``,
    `### ⚡ Load & Performance Testing`,
    ``,
    `| Performance Metric | Value |`,
    `| --- | --- |`,
    `| Target Endpoint | \`${lm.targetEndpoint}\` |`,
    `| Total Requests | ${lm.totalRequests} |`,
    `| Successful Requests | ${lm.successfulRequests} (${lm.successRate.toFixed(1)}% success) |`,
    `| Throughput (Req/Sec) | ${lm.rps} req/s |`,
    `| Average Latency | ${lm.avgLatency} ms |`,
    `| Min / Max Latency | ${lm.minLatency} ms / ${lm.maxLatency} ms |`,
    `| P50 / P90 / P99 Latency | ${lm.p50Latency} ms / ${lm.p90Latency} ms / ${lm.p99Latency} ms |`,
    `| Aggregate (20 Endpoints) | ${lm.aggregateSuccess} / ${lm.aggregateRequests} reqs (avg ${lm.aggregateRps} req/s, ${lm.aggregateAvgLatency} ms avg latency) |`,
    `| Status | ${loadPassed ? "🟢 PASSED" : "🔴 FAILED"} |`,
    ``,
    `### 🛡️ Vulnerability Testing Category Summary`,
    ``,
    `| Security Category | Total | Passed | Failed | Status |`,
    `| --- | :---: | :---: | :---: | :---: |`
  ];

  const vulnCats = Array.from(new Set(vulnerability.testCases.map((t) => t.category)));
  for (const cat of vulnCats) {
    const items = vulnerability.testCases.filter((t) => t.category === cat);
    const p = items.filter((t) => t.status === "PASSED").length;
    const f = items.length - p;
    lines.push(`| ${cat} | ${items.length} | ${p} | ${f} | ${statusBadge(p, f)} |`);
  }

  lines.push(``);
  lines.push(
    buildDetailsSection(
      "Selenium E2E",
      selenium,
      ["ID", "Category", "Page / Route", "Detailed Test Case Title", "Duration", "Status"],
      (t) => [t.id, t.category, `${t.module} (${t.route})`, t.title, `${t.durationMs} ms`, t.status === "PASSED" ? "🟢 PASSED" : "🔴 FAILED"]
    )
  );

  lines.push(
    buildDetailsSection(
      "API Integration",
      api,
      ["ID", "Category", "Endpoint", "Detailed Test Case Title", "Latency", "Status"],
      (t) => [t.id, t.category, `${t.method} ${t.module}`, t.title, `${t.durationMs} ms`, t.status === "PASSED" ? "🟢 PASSED" : "🔴 FAILED"]
    )
  );

  lines.push(
    buildDetailsSection(
      "Load & Performance",
      load,
      ["ID", "Metric", "Endpoint", "Detailed Load Test Case Title", "Result", "Status"],
      (t) => [t.id, t.category, `${t.method} ${t.module}`, t.title, t.actual, t.status === "PASSED" ? "🟢 PASSED" : "🔴 FAILED"]
    )
  );

  lines.push(
    buildDetailsSection(
      "Vulnerability",
      vulnerability,
      ["ID", "Category", "CWE / Sev", "Detailed Vulnerability Test Title", "Observed", "Status"],
      (t) => [t.id, t.category, `${t.cwe} (${t.severity})`, t.title, t.actual, t.status === "PASSED" ? "🟢 PASSED" : "🔴 FAILED"]
    )
  );

  lines.push(`---`);
  lines.push(`📊 Multi-Tab Excel Workbook Artifact: \`${excelRelPath}\``);
  lines.push(``);
  lines.push(`_Job summary generated at run-time_`);

  const markdown = lines.join("\n");
  fs.mkdirSync(path.dirname(outputMdPath), { recursive: true });
  fs.writeFileSync(outputMdPath, markdown, "utf8");

  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, markdown + "\n", "utf8");
  }

  return markdown;
}
