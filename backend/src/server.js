import { app } from './app.js';
import { pool } from './db/pool.js';

const port = Number(process.env.PORT || 4000);
const server = app.listen(port, '0.0.0.0', () => {
  console.log(`Simbiz API listening on 0.0.0.0:${port}`);
});

async function shutdown(signal) {
  console.log(`${signal} received; closing API server and database pool.`);
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
