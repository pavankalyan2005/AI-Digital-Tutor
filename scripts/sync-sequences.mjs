import { pgPool } from "../server/db.js";

async function syncAllSequences() {
  console.log("🔍 Checking all PostgreSQL tables and sequences...");

  // Query all tables with SERIAL or integer primary keys that have a sequence
  const query = `
    SELECT 
      t.table_name,
      c.column_name,
      pg_get_serial_sequence(t.table_schema || '.' || t.table_name, c.column_name) as seq_name
    FROM information_schema.tables t
    JOIN information_schema.columns c 
      ON c.table_name = t.table_name AND c.table_schema = t.table_schema
    WHERE t.table_schema = 'public'
      AND c.data_type IN ('integer', 'bigint', 'smallint')
      AND pg_get_serial_sequence(t.table_schema || '.' || t.table_name, c.column_name) IS NOT NULL;
  `;

  const res = await pgPool.query(query);
  console.log(`Found ${res.rows.length} sequence-backed columns.`);

  for (const row of res.rows) {
    const { table_name, column_name, seq_name } = row;
    try {
      const maxRes = await pgPool.query(`SELECT COALESCE(MAX("${column_name}"), 0) as max_id FROM "${table_name}"`);
      const maxId = parseInt(maxRes.rows[0].max_id, 10);
      const nextId = maxId + 1;

      // Set sequence to maxId (is_called = true)
      await pgPool.query(`SELECT setval($1, $2, true)`, [seq_name, Math.max(maxId, 1)]);
      console.log(`✅ Synced [${table_name}.${column_name}] -> sequence '${seq_name}' set to ${maxId} (Next insert ID: ${nextId})`);
    } catch (err) {
      console.error(`❌ Error syncing sequence for ${table_name}.${column_name}:`, err.message);
    }
  }

  // Also check users table specifically
  const userMax = await pgPool.query('SELECT MAX(id) FROM users');
  console.log(`\nVerified users table: MAX(id) = ${userMax.rows[0].max}`);

  process.exit(0);
}

syncAllSequences().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
