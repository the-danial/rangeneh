import { getDatabase, type DatabaseConnection } from "@netlify/database";
import type { Pool as PgPool, PoolClient, QueryResult, QueryResultRow } from "pg";

export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super("پایگاه داده هنوز پیکربندی نشده است (NETLIFY_DB_URL یا DATABASE_URL یافت نشد)");
    this.name = "DatabaseNotConfiguredError";
  }
}

type GlobalWithDb = typeof globalThis & {
  __rangenehDb?: { connectionString: string; db: DatabaseConnection };
  __rangenehSchemaPromise?: Promise<void>;
};

const globalForDb = globalThis as GlobalWithDb;

function resolveConnectionString(): string {
  const value =
    process.env.NETLIFY_DB_URL ||
    process.env.NETLIFY_DATABASE_URL ||
    process.env.DATABASE_URL ||
    "";
  if (!value) {
    throw new DatabaseNotConfiguredError();
  }
  return value;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(
    process.env.NETLIFY_DB_URL ||
      process.env.NETLIFY_DATABASE_URL ||
      process.env.DATABASE_URL
  );
}

export function getDb(): DatabaseConnection {
  const connectionString = resolveConnectionString();
  if (globalForDb.__rangenehDb?.connectionString === connectionString) {
    return globalForDb.__rangenehDb.db;
  }
  const db = getDatabase({ connectionString });
  globalForDb.__rangenehDb = { connectionString, db };
  return db;
}

export function getPool(): PgPool {
  return getDb().pool as unknown as PgPool;
}

export async function ensureAuthSchema(): Promise<void> {
  if (!globalForDb.__rangenehSchemaPromise) {
    globalForDb.__rangenehSchemaPromise = (async () => {
      const pool = getPool();
      await pool.query(`
        CREATE TABLE IF NOT EXISTS users (
          id text PRIMARY KEY,
          username text UNIQUE,
          email text UNIQUE,
          email_verified boolean NOT NULL DEFAULT false,
          phone text UNIQUE,
          phone_verified boolean NOT NULL DEFAULT false,
          password_hash text,
          name text NOT NULL,
          avatar_url text,
          role text NOT NULL DEFAULT 'customer',
          status text NOT NULL DEFAULT 'active',
          last_login_at timestamptz,
          created_at timestamptz NOT NULL DEFAULT now(),
          updated_at timestamptz NOT NULL DEFAULT now()
        );
        CREATE TABLE IF NOT EXISTS oauth_accounts (
          id text PRIMARY KEY,
          user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          provider text NOT NULL,
          provider_account_id text NOT NULL,
          email text,
          created_at timestamptz NOT NULL DEFAULT now()
        );
        CREATE UNIQUE INDEX IF NOT EXISTS oauth_provider_account_uidx ON oauth_accounts (provider, provider_account_id);
        CREATE INDEX IF NOT EXISTS oauth_user_id_idx ON oauth_accounts (user_id);
        CREATE TABLE IF NOT EXISTS phone_otps (
          id text PRIMARY KEY,
          phone text NOT NULL,
          code_hash text NOT NULL,
          purpose text NOT NULL DEFAULT 'login',
          attempts integer NOT NULL DEFAULT 0,
          expires_at timestamptz NOT NULL,
          consumed_at timestamptz,
          ip text,
          created_at timestamptz NOT NULL DEFAULT now()
        );
        CREATE INDEX IF NOT EXISTS phone_otps_phone_created_idx ON phone_otps (phone, created_at);
        CREATE TABLE IF NOT EXISTS user_sessions (
          id text PRIMARY KEY,
          user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          auth_method text NOT NULL,
          user_agent text,
          ip text,
          expires_at timestamptz NOT NULL,
          revoked_at timestamptz,
          created_at timestamptz NOT NULL DEFAULT now()
        );
        CREATE INDEX IF NOT EXISTS user_sessions_user_id_idx ON user_sessions (user_id);
        CREATE TABLE IF NOT EXISTS auth_attempts (
          key text PRIMARY KEY,
          count integer NOT NULL DEFAULT 0,
          reset_at timestamptz NOT NULL,
          updated_at timestamptz NOT NULL DEFAULT now()
        );
        CREATE TABLE IF NOT EXISTS customer_orders (
          id text PRIMARY KEY,
          user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          order_number text NOT NULL UNIQUE,
          status text NOT NULL DEFAULT 'pending',
          items jsonb NOT NULL,
          total_amount integer NOT NULL,
          discount_amount integer NOT NULL DEFAULT 0,
          gift_box boolean NOT NULL DEFAULT false,
          gift_box_price integer NOT NULL DEFAULT 0,
          shipping_amount integer NOT NULL DEFAULT 0,
          final_amount integer NOT NULL,
          shipping_address jsonb NOT NULL,
          notes text,
          payment_method text NOT NULL,
          created_at timestamptz NOT NULL DEFAULT now(),
          updated_at timestamptz NOT NULL DEFAULT now()
        );
        CREATE INDEX IF NOT EXISTS customer_orders_user_created_idx ON customer_orders (user_id, created_at);
      `);
    })().catch((err) => {
      globalForDb.__rangenehSchemaPromise = undefined;
      throw err;
    });
  }
  return globalForDb.__rangenehSchemaPromise;
}

export async function dbQuery<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = []
): Promise<QueryResult<T>> {
  await ensureAuthSchema();
  const pool = getPool();
  return pool.query<T>(text, params);
}

export async function withTransaction<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
  await ensureAuthSchema();
  const pool = getPool();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch {
      // ignore rollback failure
    }
    throw error;
  } finally {
    client.release();
  }
}
