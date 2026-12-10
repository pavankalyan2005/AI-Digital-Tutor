import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { pool, testConnection, withTransaction } from "../config/database.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function sanitizeParams(params = []) {
  if (!Array.isArray(params)) return [];
  return params.map((p) => {
    if (p === undefined) return null;
    if (typeof p === "boolean") return p ? 1 : 0;
    return p;
  });
}

/**
 * Execute INSERT, UPDATE, DELETE statements against MySQL connection pool.
 */
export async function dbRun(sql, params = []) {
  const safeParams = sanitizeParams(params);
  try {
    const [result] = await pool.query(sql, safeParams);
    return {
      lastID: result?.insertId || null,
      changes: result?.affectedRows || 0
    };
  } catch (err) {
    console.error("❌ MySQL dbRun error:", err.message, "| SQL:", sql);
    throw err;
  }
}

/**
 * Query a single row from MySQL.
 */
export async function dbGet(sql, params = []) {
  const safeParams = sanitizeParams(params);
  try {
    const [rows] = await pool.query(sql, safeParams);
    return Array.isArray(rows) && rows.length > 0 ? rows[0] : null;
  } catch (err) {
    console.error("❌ MySQL dbGet error:", err.message, "| SQL:", sql);
    throw err;
  }
}

/**
 * Query multiple rows from MySQL.
 */
export async function dbAll(sql, params = []) {
  const safeParams = sanitizeParams(params);
  try {
    const [rows] = await pool.query(sql, safeParams);
    return Array.isArray(rows) ? rows : [];
  } catch (err) {
    console.error("❌ MySQL dbAll error:", err.message, "| SQL:", sql);
    throw err;
  }
}

/**
 * Applies the MySQL DDL migration if tables are not yet initialized.
 */
export async function initDatabase() {
  await testConnection();
  const migrationsDir = path.resolve(__dirname, "../database/migrations");
  const migrationFiles = ["001_mysql_schema.sql", "002_study_tracking_schema.sql"];
  for (const file of migrationFiles) {
    const schemaPath = path.join(migrationsDir, file);
    if (fs.existsSync(schemaPath)) {
      const rawSql = fs.readFileSync(schemaPath, "utf8");
      const statements = rawSql
        .split(/;\s*\r?\n/)
        .map((s) => s.replace(/--.*$/gm, "").trim())
        .filter((s) => s.length > 0);

      for (const stmt of statements) {
        await pool.query(stmt);
      }
    }
  }
  console.log("⚡ MySQL 8.4 database connected & schema verified (ai_digital_tutor).");
}

export { pool, testConnection, withTransaction };

export default {
  run: dbRun,
  get: dbGet,
  all: dbAll,
  pool,
  withTransaction,
  initDatabase
};
