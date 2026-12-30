import AxeBuilder from '@axe-core/playwright'
import { execFileSync } from 'node:child_process'
import { expect, test } from '@playwright/test'

const PAGES = ['/', '/work/', '/library/', '/profile/', '/now/', '/account/', '/networth/']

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

for (const preference of [null, 'invalid', 'light', 'dark', 'system'] as const) {
  test(`theme respects ${preference ?? 'missing'} preference`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.addInitScript((value) => {
      if (sessionStorage.getItem('__themeTestSetup') !== 'done') {
        if (value !== null) localStorage.setItem('theme', value)
        sessionStorage.setItem('__themeTestSetup', 'done')
      }
      const writes: string[] = []
      ;(window as Window & { __themeWrites: string[] }).__themeWrites = writes
      const setItem = Storage.prototype.setItem
      const removeItem = Storage.prototype.removeItem
      const clear = Storage.prototype.clear
      Storage.prototype.setItem = function (key, item) {
        if (this === localStorage && key === 'theme') writes.push(`set:${item}`)
        return setItem.call(this, key, item)
      }
      Storage.prototype.removeItem = function (key) {
        if (this === localStorage && key === 'theme') writes.push('remove')
        return removeItem.call(this, key)
      }
      Storage.prototype.clear = function () {
        if (this === localStorage) writes.push('clear')
        return clear.call(this)
      }
    }, preference)
    await page.goto('/')
    const html = page.locator('html')
    if (preference === 'dark' || preference === 'system') {
      await expect(html).toHaveClass(/\bdark\b/)
    } else {
      await expect(html).not.toHaveClass(/\bdark\b/)
    }
    expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe(preference)
    expect(await page.evaluate(() => (window as Window & { __themeWrites: string[] }).__themeWrites)).toEqual([])

    await page.emulateMedia({ colorScheme: 'light' })
    if (preference === 'dark') {
      await expect(html).toHaveClass(/\bdark\b/)
    } else {
      await expect(html).not.toHaveClass(/\bdark\b/)
    }
    await page.emulateMedia({ colorScheme: 'dark' })
    if (preference === 'dark' || preference === 'system') {
      await expect(html).toHaveClass(/\bdark\b/)
    } else {
      await expect(html).not.toHaveClass(/\bdark\b/)
    }
    expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe(preference)
    expect(await page.evaluate(() => (window as Window & { __themeWrites: string[] }).__themeWrites)).toEqual([])
    await page.reload()
    if (preference === 'dark' || preference === 'system') {
      await expect(html).toHaveClass(/\bdark\b/)
    } else {
      await expect(html).not.toHaveClass(/\bdark\b/)
    }
    expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe(preference)
    expect(await page.evaluate(() => (window as Window & { __themeWrites: string[] }).__themeWrites)).toEqual([])
  })
}

test('theme defaults to light when storage is unavailable', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() { throw new DOMException('Storage unavailable', 'SecurityError') },
    })
  })
  await page.goto('/')
  await expect(page.locator('html')).not.toHaveClass(/\bdark\b/)
})

test('theme menu persists system and follows the operating system', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/')
  await page.getByRole('button', { name: 'Theme' }).or(page.locator('summary[aria-label="Theme"]')).first().click()
  await page.locator('[data-theme-choice="system"]').click()
  await expect(page.locator('html')).toHaveClass(/\bdark\b/)
  expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('system')
  await page.emulateMedia({ colorScheme: 'light' })
  await expect(page.locator('html')).not.toHaveClass(/\bdark\b/)
  await page.reload()
  await expect(page.locator('html')).not.toHaveClass(/\bdark\b/)
  expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('system')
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

// Owner decision 2026-12-20: no cookie or consent banner and no Google tag. Only the Cloudflare beacon, which
// needs no consent. Login cookies (Cloudflare Access) are fine.
const PUBLIC_PAGES = ['/', '/work/', '/library/', '/profile/', '/now/', '/writing/']
test('public pages render no banner and no Google tag', async ({ page }) => {
  const google: string[] = []
  page.on('request', (r) => {
    if (/googletagmanager|google-analytics|gtag\/js|doubleclick/.test(r.url())) google.push(r.url())
  })
  for (const path of PUBLIC_PAGES) {
    await page.goto(path)
    await page.waitForLoadState('networkidle')
    const html = await page.content()
    expect(html, path).not.toMatch(/googletagmanager|google-analytics|gtag\(|dataLayer|G-[A-Z0-9]{6,}/)
    await expect(page.locator('[data-consent], [data-consent-accept], [data-oriz-consent], [data-consent-open]'), path).toHaveCount(0)
    await expect(page.getByRole('region', { name: /privacy|cookie|consent/i }), path).toHaveCount(0)
    await expect(page.getByRole('dialog', { name: /privacy|cookie|consent/i }), path).toHaveCount(0)
    await expect(page.getByRole('button', { name: /^(accept|reject)/i }), path).toHaveCount(0)
  }
  expect(google).toEqual([])
})

// Owner decision 2026-12-20: one Oriz shell. Plain ghost header buttons (no pills), nothing sticky, the kit
// sidebar down the left edge, and the kit footer with the MIT line and a "Cookies" legal link.
test('pages use the kit shell: plain header, kit sidebar, MIT footer', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  for (const path of ['/', '/library/movies/']) {
    await page.goto(path)
    const header = page.locator('header[data-oriz-header]')
    expect(await header.innerHTML(), path).not.toMatch(/rounded-full/)
    expect(await header.evaluate((h) => getComputedStyle(h).position), path).not.toBe('sticky')
    const side = page.locator('nav[aria-label="All pages"]')
    await expect(side, path).toHaveClass(/\bw-56\b/)
    await expect(side.locator('a[aria-current="page"]'), path).toHaveClass(/\bbg-muted\b/)
    const footer = page.locator('footer').last()
    await expect(footer, path).toContainText('MIT')
    await expect(footer.getByRole('link', { name: 'Cookies', exact: true }), path).toHaveCount(1)
    expect(await footer.innerText(), path).not.toMatch(/Cookie policy/)
    await expect(page.getByText('Browse all pages'), path).toHaveCount(0)
  }
})

test('the Cloudflare beacon never loads on owner pages', async ({ request }) => {
  for (const path of ['/account/', '/networth/']) {
    const html = await (await request.get(path)).text()
    expect(html, path).not.toMatch(/cloudflareinsights|data-cf-beacon/)
  }
})

test('net worth page ships no figures', async ({ request }) => {
  const html = await (await request.get('/networth/')).text()
  expect(html).not.toMatch(/₹\s?\d/)
  const data = await request.get('/data/networth.json')
  expect(data.status()).toBe(404)
})

test('the Me site has no Firebase sign-in left', async ({ request }) => {
  for (const path of ['/', '/account/', '/networth/']) {
    const html = await (await request.get(path)).text()
    expect(html, path).not.toMatch(/firebase|identitytoolkit|securetoken|Sign in to Oriz/i)
  }
  const old = await request.get('/sign-in/')
  expect(old.status()).toBe(404)
})

// Access answers /account/ and /networth/ with a cross-origin login redirect for visitors. If the service worker
// precached them, its install would fail for every visitor.
test('the service worker does not precache owner pages', async ({ request }) => {
  const sw = await (await request.get('/sw.js')).text()
  expect(sw).not.toMatch(/url:\s*[`"'](account|networth)(\/|[`"'])/)
})

// /api/me/* is behind Cloudflare Access. A visitor gets 401 (or an Access redirect); only the owner gets 200.
test('the home bookmarks widget stays hidden on a 401', async ({ page }) => {
  let asked = 0
  await page.route('**/api/me/bookmarks', (r) => {
    asked++
    return r.fulfill({ status: 401, contentType: 'application/json', body: '{"error":"unauthorized"}' })
  })
  await page.goto('/')
  await expect.poll(() => asked).toBeGreaterThan(0)
  await page.waitForLoadState('networkidle')
  await expect(page.locator('[data-me-bookmarks]')).toHaveCount(0)
  await expect(page.getByText('Your channel')).toHaveCount(0)
})

test('the home bookmarks widget shows for the owner (API 200) and saves pins with PUT', async ({ page }) => {
  const puts: unknown[] = []
  await page.route('**/api/me/bookmarks', (r) => {
    if (r.request().method() === 'PUT') {
      puts.push(r.request().postDataJSON())
      return r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' })
    }
    return r.fulfill({ status: 200, contentType: 'application/json', body: '{"pins":["/now/"],"updatedAt":""}' })
  })
  await page.goto('/')
  const box = page.locator('[data-me-bookmarks]')
  await expect(box).toBeVisible()
  await expect(box.getByLabel('Now')).toBeChecked()
  await box.getByLabel('Music').check()
  await expect.poll(() => puts.length).toBe(1)
  expect(puts[0]).toEqual({ pins: ['/now/', '/library/music/'] })
})

test('net worth shows a private notice on 401 and the dashboard on 200', async ({ page }) => {
  await page.route('**/api/me/networth', (r) => r.fulfill({ status: 401, contentType: 'application/json', body: '{}' }))
  await page.goto('/networth/')
  await expect(page.getByText('Owner access only')).toBeVisible()
  await expect(page.locator('.nw-total-val')).toHaveCount(0)

  await page.unroute('**/api/me/networth')
  const data = {
    generated: 'dummy',
    total: 3,
    i2i: { totalAmountInvested: 1, totalCredit: 0, fundAvailable: 0, currentValue: 1, totalReceivedTillDate: 0, activeLoans: 0, closedLoans: 0, totalLoans: 0, totalInvestmentActiveOnLoan: 0, avgIntRate: '0' },
    indmoney: { total_networth: 2, mf: 0, savings_account: 0, gold: 0, silver: 0, liabilities: 0 },
  }
  await page.route('**/api/me/networth', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ data, updatedAt: '' }) }))
  await page.reload()
  await expect(page.locator('.nw-total-val')).toHaveText('₹3')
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

/** Waits for islands to settle and for every finite CSS animation (fade-ins) to end, so axe measures final colours. */
async function settle(page: import('@playwright/test').Page) {
  await page.waitForLoadState('networkidle')
  await page.evaluate(() =>
    Promise.all(
      document.getAnimations().filter((a) => a.effect?.getComputedTiming().endTime !== Infinity).map((a) => a.finished.catch(() => undefined)),
    ),
  )
}

const AXE_PAGES = ['/', '/account/', '/networth/', '/profile/', '/resume/', '/resume/print/', '/writing/', '/library/movies/']
for (const width of [390, 1280]) {
  for (const scheme of ['light', 'dark'] as const) {
    test(`no serious accessibility violations at ${width}px ${scheme}`, async ({ page }) => {
      // Eight pages, each settled and scanned: more than the default 30 s under parallel load.
      test.setTimeout(150_000)
      await page.setViewportSize({ width, height: 900 })
      await page.emulateMedia({ colorScheme: scheme })
      await page.addInitScript((value) => localStorage.setItem('theme', value), scheme)
      const bad: string[] = []
      for (const path of AXE_PAGES) {
        await page.goto(path)
        await settle(page)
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
    await page.addInitScript((value) => localStorage.setItem('theme', value), scheme)
    await page.goto('/')
    await settle(page)
    await page.screenshot({ path: info.outputPath(`home-${scheme}.png`), fullPage: false })
    const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
    const bad = result.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
    expect(bad.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([])
  })
}
