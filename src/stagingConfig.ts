/**
 * The Test app is blocked outside approved test origins to protect Release data.
 * This allowlist must remain explicit: do not accept every *.workers.dev host.
 */
export const IS_STAGING = import.meta.env.VITE_DAYMARK_ENV === 'staging';

const DAYMARK_WORKERS_TEST_HOST = 'lifestyle-tracker.mahireharsh1.workers.dev';

export function isAllowedStagingHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/\.$/, '');
  return host === 'localhost'
    || host === '127.0.0.1'
    || host.endsWith('.pages.dev')
    || host === 'mahireharsh1.github.io'
    || host === DAYMARK_WORKERS_TEST_HOST;
}

const host = typeof location === 'undefined' ? 'localhost' : location.hostname;
export const IS_ALLOWED_STAGING_HOST = isAllowedStagingHost(host);
export const DB_NAME = IS_STAGING ? 'daymark-staging-isolated-v1' : 'daymark-local-v1';

export function assertStagingIsolation(): void {
  if (IS_STAGING && !IS_ALLOWED_STAGING_HOST) {
    throw new Error('Daymark TEST build is blocked on this origin. Open the approved Cloudflare Test URL.');
  }
}
