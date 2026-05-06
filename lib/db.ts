import { Pool, type QueryResultRow } from "pg";

declare global {
  var messageBoardPool: Pool | undefined;
}

export function hasDatabaseUrl() {
  return Boolean(process.env.DATABASE_URL);
}

export function getPool() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not configured.");
  }

  if (!globalThis.messageBoardPool) {
    const isLocalDatabase = process.env.DATABASE_URL.includes("localhost") || process.env.DATABASE_URL.includes("127.0.0.1");

    globalThis.messageBoardPool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 5,
      keepAlive: true,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 15_000,
      ssl: isLocalDatabase ? undefined : { rejectUnauthorized: false }
    });
  }

  return globalThis.messageBoardPool;
}

async function resetPool() {
  const pool = globalThis.messageBoardPool;
  globalThis.messageBoardPool = undefined;

  if (pool) {
    await Promise.race([
      pool.end().catch(() => undefined),
      new Promise((resolve) => {
        setTimeout(resolve, 1000);
      })
    ]);
  }
}

function isTransientConnectionError(error: unknown) {
  if (!(error instanceof Error)) {
    return false;
  }

  return /timeout|terminated|unexpectedly|ECONNRESET|ECONNREFUSED|Connection terminated/i.test(error.message);
}

export async function queryWithRetry<T extends QueryResultRow>(text: string, params: unknown[] = []) {
  let lastError: unknown;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      return await getPool().query<T>(text, params);
    } catch (error) {
      lastError = error;

      if (!isTransientConnectionError(error) || attempt === 2) {
        throw error;
      }

      await resetPool();
    }
  }

  throw lastError;
}
