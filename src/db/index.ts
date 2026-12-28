import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.ts';

declare global {
  var _postgresPool: Pool | undefined;
}

export function isDatabaseConfigured(): boolean {
  const hasSqlHost = Boolean(
    process.env.SQL_HOST &&
      process.env.SQL_DB_NAME &&
      process.env.SQL_USER
  );
  const hasDatabaseUrl = Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0);
  return hasSqlHost || hasDatabaseUrl;
}

export const createPool = () => {
  if (!global._postgresPool) {
    const useSqlObject = Boolean(process.env.SQL_HOST);
    const parsedPort = process.env.SQL_PORT ? Number(process.env.SQL_PORT) : undefined;

    global._postgresPool = useSqlObject
      ? new Pool({
          host: process.env.SQL_HOST,
          port: parsedPort && Number.isFinite(parsedPort) ? parsedPort : undefined,
          user: process.env.SQL_USER,
          password: process.env.SQL_PASSWORD,
          database: process.env.SQL_DB_NAME,
          max: 10,
          connectionTimeoutMillis: 5000,
        })
      : new Pool({
          connectionString: process.env.DATABASE_URL,
          max: 10,
          connectionTimeoutMillis: 5000,
        });

    global._postgresPool.on('error', (err) => {
      console.error('Unexpected error on idle SQL pool client:', err);
    });
  }
  return global._postgresPool;
};

const pool = createPool();

export const db = drizzle(pool, { schema });
