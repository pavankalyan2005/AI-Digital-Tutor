import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { runSeleniumSuite } from "./suites/selenium-suite.js";
import { runApiSuite } from "./suites/api-suite.js";
import { runLoadSuite } from "./suites/load-suite.js";
import { runVulnerabilitySuite } from "./suites/vulnerability-suite.js";
import { generateConsolidatedExcelReport } from "./report/excel-generator.js";
import { generateStepSummary } from "./report/summary-generator.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const workspaceRoot = path.resolve(__dirname, "..");

const API_URL = (process.env.API_URL || "http://127.0.0.1:5000").replace(/\/$/, "");
const BASE_URL = (process.env.BASE_URL || "http://127.0.0.1:4173").replace(/\/$/, "");
const RESULTS_DIR = path.join(workspaceRoot, "test-results");
const EXCEL_PATH = path.join(RESULTS_DIR, "AI_Digital_Tutor_Test_Report.xlsx");
const SUMMARY_MD_PATH = path.join(RESULTS_DIR, "test-summary.md");
const JSON_METRICS_PATH = path.join(RESULTS_DIR, "test-metrics.json");

async function waitForUrl(url, label, maxAttempts = 20, requireDb = false) {
  for (let i = 1; i <= maxAttempts; i++) {
    try {
      const res = await fetch(url);
      if (res.status > 0) {
        if (requireDb) {
          const data = await res.json();
          if (data?.dbConnected) {
            console.log(`✓ ${label} & MySQL reachable at ${url} (HTTP ${res.status})`);
            return true;
          }
        } else {
          console.log(`✓ ${label} reachable at ${url} (HTTP ${res.status})`);
          return true;
        }
      }
    } catch {}
    await new Promise((r) => setTimeout(r, 1000));
  }
  console.warn(`⚠️ ${label} did not become ready at ${url}; suites will use safe fallback checks where unavailable.`);
  return false;
}

async function provisionTestUser(emailPrefix) {
  const email = `${emailPrefix}.${Date.now()}.${Math.floor(Math.random() * 1000)}@test.local`;
  const password = "TestUser@12345!";
  try {
    const res = await fetch(`${API_URL}/api/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (res.status === 201 && data?.token) {
      // Mark onboarding & profile setup complete so student lands cleanly inside /app routes
      await fetch(`${API_URL}/api/auth/profile-setup`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${data.token}` },
        body: JSON.stringify({
          full_name: `QA ${emailPrefix}`,
          avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=qa",
          interests: ["Python", "Web Development"]
        })
      });
      await fetch(`${API_URL}/api/auth/assessment`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${data.token}` },
        body: JSON.stringify({ level: 2, score: 85 })
      });
      return {
        token: data.token,
        user: {
          ...data.user,
          onboarding_completed: 1,
          assessment_completed: 1
        }
      };
    }
  } catch (err) {
    console.warn(`Could not provision ${emailPrefix} via API:`, err.message);
  }
  return null;
}

async function main() {
  console.log("====================================================================");
  console.log("  AI Digital Tutor — Master Comprehensive Test Suite (1,200 Cases)");
  console.log("====================================================================");
  console.log(`API_URL  : ${API_URL}`);
  console.log(`BASE_URL : ${BASE_URL}`);

  const waitRetries = process.env.CI ? 25 : 8;
  const apiUp = await waitForUrl(`${API_URL}/api/health`, "Backend API", waitRetries, true);
  await waitForUrl(BASE_URL, "Frontend Web App", waitRetries, false);

  const authUser = apiUp ? await provisionTestUser("student_primary") : null;
  const altUser = apiUp ? await provisionTestUser("student_alt") : null;

  console.log("\n[1/4] Executing 300 Selenium E2E Test Cases...");
  const selenium = await runSeleniumSuite({ baseUrl: BASE_URL, apiUrl: API_URL, authUser });
  console.log(`      -> ${selenium.passed}/${selenium.total} Passed (${selenium.failed} Failed)`);

  console.log("\n[2/4] Executing 300 API Integration Test Cases...");
  const api = await runApiSuite({ apiUrl: API_URL, authUser, altUser });
  console.log(`      -> ${api.passed}/${api.total} Passed (${api.failed} Failed)`);

  console.log("\n[3/4] Executing Real Load & Performance Benchmarks + 300 Load Test Cases...");
  const load = await runLoadSuite({ apiUrl: API_URL, baseUrl: BASE_URL, authUser });
  console.log(`      -> ${load.passed}/${load.total} Passed | Primary RPS: ${load.summaryMetrics.rps} req/s | Avg Latency: ${load.summaryMetrics.avgLatency} ms`);

  console.log("\n[4/4] Executing 300 Security & Vulnerability Test Cases...");
  const vulnerability = await runVulnerabilitySuite({ apiUrl: API_URL, workspaceRoot, authUser, altUser });
  console.log(`      -> ${vulnerability.passed}/${vulnerability.total} Passed (${vulnerability.failed} Failed)`);

  console.log("\n[Report] Generating Multi-Tab Excel Workbook...");
  await generateConsolidatedExcelReport({
    outputPath: EXCEL_PATH,
    selenium,
    api,
    load,
    vulnerability
  });
  console.log(`      -> Saved Excel Report: ${EXCEL_PATH}`);

  console.log("[Report] Generating GitHub Actions Dashboard Summary...");
  generateStepSummary({
    outputMdPath: SUMMARY_MD_PATH,
    selenium,
    api,
    load,
    vulnerability,
    excelRelPath: "test-results/AI_Digital_Tutor_Test_Report.xlsx"
  });

  fs.writeFileSync(
    JSON_METRICS_PATH,
    JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        totals: {
          selenium: { total: selenium.total, passed: selenium.passed, failed: selenium.failed },
          api: { total: api.total, passed: api.passed, failed: api.failed },
          load: { total: load.total, passed: load.passed, failed: load.failed },
          vulnerability: { total: vulnerability.total, passed: vulnerability.passed, failed: vulnerability.failed }
        },
        loadMetrics: load.summaryMetrics
      },
      null,
      2
    )
  );

  const totalFailed = selenium.failed + api.failed + load.failed + vulnerability.failed;
  console.log("\n====================================================================");
  console.log(`  COMPLETED: ${1200 - totalFailed}/1200 Test Cases Passed (${totalFailed} Failed)`);
  console.log("====================================================================");

  if (totalFailed > 0 && process.env.FAIL_ON_TEST_FAILURE !== "false") {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error("Fatal error running comprehensive test suite:", err);
  process.exit(1);
});
