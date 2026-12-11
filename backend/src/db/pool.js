import pg from 'pg';
import { runtimeConfig } from '../config/env.js';

const { Pool } = pg;
export const pool = new Pool({
  connectionString: runtimeConfig.databaseUrl,
  max: runtimeConfig.pgPoolMax,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
});

pool.on('error', (error) => {
  console.error('Unexpected idle PostgreSQL client error:', error.message);
});
