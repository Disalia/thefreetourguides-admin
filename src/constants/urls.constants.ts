// Environment variables are prefixed with VITE_ to be available in the client-side code
const isDev = import.meta.env.VITE_ENV_MODE === 'dev';

export const apiUrl = isDev 
  ? import.meta.env.VITE_API_URL_DEV 
  : import.meta.env.VITE_API_URL_PROD;

export const webUrl = isDev 
  ? import.meta.env.VITE_WEB_URL_DEV 
  : import.meta.env.VITE_WEB_URL_PROD;

export const cleanUrl = import.meta.env.VITE_CLEAN_URL || "thefreetourguides.com";

// Fallback values in case environment variables are not defined
if (!apiUrl) {
  throw new Error('VITE_API_URL_DEV or VITE_API_URL_PROD environment variable is required');
}

if (!webUrl) {
  throw new Error('VITE_WEB_URL_DEV or VITE_WEB_URL_PROD environment variable is required');
}