import AxeBuilder from '@axe-core/playwright'
import { execFileSync } from 'node:child_process'
import { expect, test } from '@playwright/test'

const PAGES = ['/', '/work/', '/library/', '/profile/', '/now/', '/sign-in/', '/networth/']

for (const path of PAGES) {
  test(`${path} loads without page errors`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    const response = await page.goto(path)
    expect(response?.ok()).toBe(true)
    await expect(page.locator('main#main')).toBeVisible()
    expect(errors).toEqual([])
  })
}

test('theme follows the stored choice before paint, and the system setting by default', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/')
  await expect(page.locator('html')).toHaveClass(/\bdark\b/)

  await page.addInitScript(() => localStorage.setItem('theme', 'light'))
  await page.goto('/')
  await expect(page.locator('html')).not.toHaveClass(/\bdark\b/)
})

test('theme menu switches to dark and remembers it', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/')
  await page.getByRole('button', { name: 'Theme' }).or(page.locator('summary[aria-label="Theme"]')).first().click()
  await page.locator('[data-theme-choice="dark"]').click()
  await expect(page.locator('html')).toHaveClass(/\bdark\b/)
  await page.reload()
  await expect(page.locator('html')).toHaveClass(/\bdark\b/)
})

test('no ads and no trackers in the static HTML', async ({ request }) => {
  const html = await (await request.get('/')).text()
  expect(html).not.toMatch(/adsbygoogle|pagead2|clarity\.ms|googletagmanager/)
})

test('net worth page ships no figures', async ({ request }) => {
  const html = await (await request.get('/networth/')).text()
  expect(html).not.toMatch(/₹\s?\d/)
  const data = await request.get('/data/networth.json')
  expect(data.status()).toBe(404)
})

test('the build has no old /me/ base and canonical URLs point at chirag127.com', async ({ request }) => {
  const out = execFileSync(process.execPath, ['scripts/check-base.mjs', 'dist'], { encoding: 'utf8' })
  expect(out).toMatch(/check-base OK/)
  const html = await (await request.get('/writing/')).text()
  expect(html).toContain('<link rel="canonical" href="https://chirag127.com/writing/"')
  const manifest = await (await request.get('/manifest.webmanifest')).json()
  expect(manifest.scope).toBe('/')
  expect(manifest.start_url).toBe('/')
})

test('home Ask box answers through oz-ai when the old keyless endpoints are down', async ({ page }) => {
  await page.route(/api\.llm7\.io|kepler\.ai\.cloud\.ovh\.net|api\.g4f\.dev/, (r) => r.fulfill({ status: 429, body: '{}' }))
  await page.route(/g4f\.space|pollinations\.ai|grexlabs\.in|aihorde\.net|puter\.com/, (r) =>
    r.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ id: `t-${Date.now()}-${Math.random()}`, created: Math.floor(Date.now() / 1000), choices: [{ message: { role: 'assistant', content: 'Stubbed answer from a free provider.' } }] }),
    }),
  )
  await page.goto('/')
  // The box is a client:visible island: scroll to it and wait until Astro has hydrated it.
  await page.locator('.ask-pf').scrollIntoViewIfNeeded()
  await page.locator('astro-island:has(.ask-pf):not([ssr])').waitFor({ state: 'attached', timeout: 15_000 })
  await page.locator('.ask-pf-chip').first().click()
  await expect(page.locator('.ask-pf-out')).toContainText('Stubbed answer', { timeout: 30_000 })
})

const AXE_PAGES = ['/', '/profile/', '/resume/', '/resume/print/', '/writing/', '/library/movies/']
for (const width of [390, 1280]) {
  for (const scheme of ['light', 'dark'] as const) {
    test(`no serious accessibility violations at ${width}px ${scheme}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.emulateMedia({ colorScheme: scheme })
      const bad: string[] = []
      for (const path of AXE_PAGES) {
        await page.goto(path)
        const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
        for (const v of result.violations) if (v.impact === 'serious' || v.impact === 'critical') bad.push(`${path} ${v.id}: ${v.nodes.length}`)
      }
      expect(bad).toEqual([])
    })
  }
}

for (const scheme of ['light', 'dark'] as const) {
  test(`home has no serious accessibility violations (${scheme})`, async ({ page }, info) => {
    await page.emulateMedia({ colorScheme: scheme })
    await page.goto('/')
    await page.screenshot({ path: info.outputPath(`home-${scheme}.png`), fullPage: false })
    const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
    const bad = result.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
    expect(bad.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([])
  })
}
