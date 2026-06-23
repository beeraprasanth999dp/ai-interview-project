/**
 * Central API configuration.
 * Set NEXT_PUBLIC_API_URL in your .env.local (dev) or Vercel environment variables (prod).
 * Falls back to localhost:5000 for local development.
 */
export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000';
