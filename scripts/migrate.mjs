import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { Pool } from "pg";

const migrationPath = fileURLToPath(new URL("../drizzle/0001_render_postgres.sql", import.meta.url));
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error("DATABASE_URL is required to initialize the Render database.");
  process.exit(1);
}

const pool = new Pool({
  connectionString,
  max: 1,
  connectionTimeoutMillis: 10_000,
});

try {
  await pool.query(await readFile(migrationPath, "utf8"));
  console.log("Render database schema is ready.");
} finally {
  await pool.end();
}
