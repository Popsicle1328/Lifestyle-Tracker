import {describe,expect,it} from 'vitest';
import {DB_NAME,IS_STAGING,isAllowedStagingHost} from './stagingConfig';

describe('environment isolation',()=>{
 it('selects the correct isolated database for this build mode',()=>{
  const staging=import.meta.env.VITE_DAYMARK_ENV==='staging';
  expect(IS_STAGING).toBe(staging);
  expect(DB_NAME).toBe(staging?'daymark-staging-isolated-v1':'daymark-local-v1');
 });
 it('accepts the known Cloudflare test URL only for a staging build',()=>{
  expect(isAllowedStagingHost('lifestyle-tracker.mahireharsh1.workers.dev')).toBe(true);
  expect(isAllowedStagingHost('evil.workers.dev')).toBe(false);
  expect(isAllowedStagingHost('popsicle1328.github.io')).toBe(false);
  expect(isAllowedStagingHost('mahireharsh1.github.io')).toBe(true);
 });
});
