import {describe,expect,it} from 'vitest';
import {DB_NAME,IS_STAGING,isAllowedStagingHost} from './stagingConfig';

describe('production environment isolation',()=>{
 it('runs in production mode with the existing live database name',()=>{
  expect(IS_STAGING).toBe(false);
  expect(DB_NAME).toBe('daymark-local-v1');
 });
 it('accepts the known Cloudflare test URL only for a staging build',()=>{
  expect(isAllowedStagingHost('lifestyle-tracker.mahireharsh1.workers.dev')).toBe(true);
  expect(isAllowedStagingHost('evil.workers.dev')).toBe(false);
  expect(isAllowedStagingHost('popsicle1328.github.io')).toBe(false);
 });
});
