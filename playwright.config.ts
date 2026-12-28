import { defineConfig } from '@playwright/test'
import { randomBytes } from 'node:crypto'

process.env.INTIMAYUCARE_TEST_SETUP ??= randomBytes(32).toString('hex')
const baseURL='http://127.0.0.1:8792'
export default defineConfig({
  testDir:'tests/e2e',workers:1,timeout:90_000,retries:0,
  use:{baseURL,trace:'retain-on-failure',launchOptions:{args:['--disable-background-networking']}},
  webServer:{
    command:'node tests/e2e/worker.mjs',
    url:baseURL+'/en',timeout:120_000,reuseExistingServer:false
  }
})
