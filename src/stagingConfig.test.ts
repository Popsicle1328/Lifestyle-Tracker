import {describe, expect, it} from 'vitest';
import {DB_NAME, IS_STAGING, isAllowedStagingHost} from './stagingConfig';

describe('Staging host isolation', () => {
  it('uses the separate staging database when tested in staging mode', () => {
    expect(IS_STAGING).toBe(true);
    expect(DB_NAME).toBe('daymark-staging-isolated-v1');
  });

  it('allows the configured Cloudflare Workers test domain', () => {
    expect(isAllowedStagingHost('lifestyle-tracker.mahireharsh1.workers.dev')).toBe(true);
    expect(isAllowedStagingHost('LIFESTYLE-TRACKER.MAHIREHARSH1.WORKERS.DEV')).toBe(true);
  });

  it('allows localhost and existing Cloudflare Pages staging origins', () => {
    expect(isAllowedStagingHost('localhost')).toBe(true);
    expect(isAllowedStagingHost('127.0.0.1')).toBe(true);
    expect(isAllowedStagingHost('daymark-test.pages.dev')).toBe(true);
  });

  it('blocks GitHub production and unrelated Cloudflare Workers domains', () => {
    expect(isAllowedStagingHost('popsicle1328.github.io')).toBe(false);
    expect(isAllowedStagingHost('evil.workers.dev')).toBe(false);
    expect(isAllowedStagingHost('lifestyle-tracker.mahireharsh1.workers.dev.evil.example')).toBe(false);
  });
});
