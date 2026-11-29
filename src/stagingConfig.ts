/** Staging build is intentionally unable to access the production origin or database. */
export const IS_STAGING = import.meta.env.VITE_DAYMARK_ENV === 'staging';
const host = typeof location === 'undefined' ? 'localhost' : location.hostname;
export const IS_ALLOWED_STAGING_HOST = host === 'localhost' || host === '127.0.0.1' || host.endsWith('.pages.dev');
export const DB_NAME = IS_STAGING ? 'daymark-staging-isolated-v1' : 'daymark-local-v1';
export function assertStagingIsolation(): void {
  if (IS_STAGING && !IS_ALLOWED_STAGING_HOST) {
    throw new Error('Daymark TEST build is blocked on this origin. Use the isolated Cloudflare Pages test URL.');
  }
}
