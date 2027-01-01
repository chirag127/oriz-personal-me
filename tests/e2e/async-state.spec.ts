import { readFileSync } from 'node:fs'
import { test, type Page } from '@playwright/test'

// Run against tests/fixtures/async-state-server.mjs, never real accounts/providers.
// PLAYWRIGHT_BASE_URL=http://127.0.0.1:4355 disables the normal production preview.
test('private saves, auth transitions and first twin context stay consistent', async ({ page }) => {
  test.skip(process.env.PLAYWRIGHT_BASE_URL !== 'http://127.0.0.1:4355', 'Requires the isolated synthetic fixture server')
  const source = readFileSync(new URL('../fixtures/async-state.browser.js', import.meta.url), 'utf8')
  const verify = new Function(`return (${source})`)() as (page: Page) => Promise<void>
  await verify(page)
})
