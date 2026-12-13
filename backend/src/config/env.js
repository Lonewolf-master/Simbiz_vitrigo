import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';

dotenv.config({ path: fileURLToPath(new URL('../../.env', import.meta.url)), quiet: true });

const parsePort = (value) => {
  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535.');
  }
  return port;
};

const parseBoolean = (name, value) => {
  if (value === undefined || value === 'false') return false;
  if (value === 'true') return true;
  throw new Error(`${name} must be true or false.`);
};
const allowDemoSeed = parseBoolean('ALLOW_DEMO_SEED', process.env.ALLOW_DEMO_SEED);
const nodeEnv = process.env.NODE_ENV || 'development';
const configuredDatabaseUrl = process.env.DATABASE_URL?.trim();
if (nodeEnv === 'production' && !configuredDatabaseUrl) {
  throw new Error('DATABASE_URL must be explicitly configured in production.');
}
if (nodeEnv === 'production' && allowDemoSeed) {
  throw new Error('ALLOW_DEMO_SEED cannot be enabled in production.');
}

const parseYears = (name, value, fallback) => {
  const years = Number(value ?? fallback);
  if (!Number.isSafeInteger(years) || years < 1 || years > 100) {
    throw new Error(`${name} must be a whole number of years between 1 and 100.`);
  }
  return years;

};

const cloudinaryValues = [
  process.env.CLOUDINARY_CLOUD_NAME?.trim(),
  process.env.CLOUDINARY_API_KEY?.trim(),
  process.env.CLOUDINARY_API_SECRET?.trim(),
];

if (cloudinaryValues.some(Boolean) && !cloudinaryValues.every(Boolean)) {
  throw new Error('Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET together.');
}

const discoveryMetricsArchiveAfterYears = parseYears(
  'DISCOVERY_METRICS_ARCHIVE_AFTER_YEARS',
  process.env.DISCOVERY_METRICS_ARCHIVE_AFTER_YEARS,
  2,
);
const discoveryMetricsDeleteAfterYears = parseYears(
  'DISCOVERY_METRICS_DELETE_AFTER_YEARS',
  process.env.DISCOVERY_METRICS_DELETE_AFTER_YEARS,
  7,
);
if (discoveryMetricsDeleteAfterYears <= discoveryMetricsArchiveAfterYears) {
  throw new Error('DISCOVERY_METRICS_DELETE_AFTER_YEARS must exceed DISCOVERY_METRICS_ARCHIVE_AFTER_YEARS.');
}

export const runtimeConfig = Object.freeze({
  nodeEnv,
  port: parsePort(process.env.PORT || '4001'),
  databaseUrl: configuredDatabaseUrl || 'postgresql://simbiz_dev:local-change-me@127.0.0.1:5432/simbiz_dev',
  pgPoolMax: parsePort(process.env.PG_POOL_MAX || '10'),
  allowDemoSeed,
  discoveryMetricsRetention: {
    archiveAfterYears: discoveryMetricsArchiveAfterYears,
    deleteAfterYears: discoveryMetricsDeleteAfterYears,
  },
  cloudinary: {
    cloudName: cloudinaryValues[0],
    apiKey: cloudinaryValues[1],
    apiSecret: cloudinaryValues[2],
    configured: cloudinaryValues.every(Boolean),
  },
});
