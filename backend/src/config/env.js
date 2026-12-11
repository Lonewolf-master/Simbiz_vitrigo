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

const parseBoolean = (value) => value === 'true';

const cloudinaryValues = [
  process.env.CLOUDINARY_CLOUD_NAME?.trim(),
  process.env.CLOUDINARY_API_KEY?.trim(),
  process.env.CLOUDINARY_API_SECRET?.trim(),
];

if (cloudinaryValues.some(Boolean) && !cloudinaryValues.every(Boolean)) {
  throw new Error('Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET together.');
}

export const runtimeConfig = Object.freeze({
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parsePort(process.env.PORT || '4001'),
  databaseUrl: process.env.DATABASE_URL || 'postgresql://simbiz_dev:local-change-me@127.0.0.1:5432/simbiz_dev',
  pgPoolMax: parsePort(process.env.PG_POOL_MAX || '10'),
  allowDemoSeed: parseBoolean(process.env.ALLOW_DEMO_SEED),
  cloudinary: {
    cloudName: cloudinaryValues[0],
    apiKey: cloudinaryValues[1],
    apiSecret: cloudinaryValues[2],
    configured: cloudinaryValues.every(Boolean),
  },
});
