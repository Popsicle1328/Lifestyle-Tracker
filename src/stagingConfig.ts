/** Enforce local database isolation for the dedicated Daymark TEST origin. */
export const IS_STAGING = import.meta.env.VITE_DAYMARK_ENV === 'staging';
const host = typeof location === 'undefined' ? 'localhost' : location.hostname;
const IS_DEPLOYED_TEST_HOST =
  host === 'lifestyle-tracker.mahireharsh1.workers.dev' || host.endsWith('.pages.dev');
export const IS_ALLOWED_STAGING_HOST =
  host === 'localhost' || host === '127.0.0.1' || IS_DEPLOYED_TEST_HOST;
export const DB_NAME = IS_STAGING ? 'daymark-staging-isolated-v1' : 'daymark-local-v1';
export function assertStagingIsolation(): void {
  if (IS_STAGING && !IS_ALLOWED_STAGING_HOST) {
    throw new Error('Daymark TEST build is blocked on this origin. Use the isolated Cloudflare test site.');
  }
  if (!IS_STAGING && IS_DEPLOYED_TEST_HOST) {
    throw new Error('Daymark TEST website was built in production mode. Deployment refused to protect data isolation.');
  }
}
