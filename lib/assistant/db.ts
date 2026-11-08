// Postgres connection for AI-mode accounting (DATABASE_URL, e.g. Neon from the Vercel
// Marketplace). One small pool per server instance.

import { Pool, type PoolClient } from "pg";
import type { Db } from "@/lib/assistant/store";

function wrap(client: Pool | PoolClient): Db["query"] {
  return async (sql, params = []) => (await client.query(sql, params as unknown[])).rows;
}

export function createPgDb(connectionString: string): Db {
  const pool = new Pool({
    connectionString,
    max: 3,
    connectionTimeoutMillis: 5000,
    idleTimeoutMillis: 10_000,
    // Neon and most hosted Postgres require TLS; local URLs can opt out with sslmode=disable.
    ssl: /sslmode=disable/.test(connectionString) ? undefined : { rejectUnauthorized: true },
  });
  // An idle connection dropped by the server must not crash the instance.
  pool.on("error", () => undefined);
  return {
    query: wrap(pool),
    async transaction(fn) {
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const result = await fn({ query: wrap(client), transaction: () => Promise.reject(new Error("nested transaction")) });
        await client.query("COMMIT");
        return result;
      } catch (error) {
        await client.query("ROLLBACK").catch(() => undefined);
        throw error;
      } finally {
        client.release();
      }
    },
  };
}
