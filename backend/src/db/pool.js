import pg from 'pg';
import { runtimeConfig } from '../config/env.js';
import { safeErrorFields } from '../observability/safe-error.js';

const { Pool } = pg;
export const pool = new Pool({
  connectionString: runtimeConfig.databaseUrl,
  max: runtimeConfig.pgPoolMax,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
});

pool.on('error', (error) => {
  console.error(JSON.stringify({
    event: 'postgres_idle_client_error',
    ...safeErrorFields(error),
  }));
});
