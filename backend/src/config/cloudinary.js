import { v2 as cloudinary } from 'cloudinary';
import { runtimeConfig } from './env.js';

export const cloudinaryConfigured = runtimeConfig.cloudinary.configured;

if (cloudinaryConfigured) {
  cloudinary.config({
    cloud_name: runtimeConfig.cloudinary.cloudName,
    api_key: runtimeConfig.cloudinary.apiKey,
    api_secret: runtimeConfig.cloudinary.apiSecret,
    secure: true,
  });
}

export { cloudinary };
