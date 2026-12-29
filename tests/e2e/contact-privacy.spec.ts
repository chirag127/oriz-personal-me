import { expect, test, type Page } from '@playwright/test'

// Never send test data to a server or open a mail client. Navigation after the
// initial document is intercepted, including a native form submission.
async function verifyUnavailableForm(page: Page, baseURL: string, blockScripts: boolean) {
  const url = new URL(baseURL)
  if (!['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)) throw new Error('Contact privacy tests require a loopback baseURL')
  const origin = url.origin
  const navigations: string[] = []
  await page.route('**/*', async route => {
    const request = route.request()
    const url = new URL(request.url())
    if (request.isNavigationRequest() && page.url() !== 'about:blank') {
      navigations.push(request.url())
      return route.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html>' })
    }
    if (url.origin !== origin || (blockScripts && request.resourceType() === 'script')) return route.abort()
    return route.continue()
  })

  await page.goto('/connect/contact/', { waitUntil: 'domcontentloaded' })
  const form = page.locator('#contact-form')
  const fields = form.locator('#contact-fields')
  await expect(fields).toHaveAttribute('disabled', '')
  await expect(form.getByLabel('Name')).toBeDisabled()
  await expect(form.getByLabel('Email')).toBeDisabled()
  await expect(form.getByLabel('Message')).toBeDisabled()
  await expect(form.getByRole('button', { name: 'Open in mail app' })).toBeDisabled()
  await expect(form.locator('a[href^="mailto:"]')).toBeVisible()

  // Even if values are inserted by browser restoration, the disabled controls
  // cannot be included in a native GET. Enter cannot submit the disabled form.
  await form.evaluate((node: HTMLFormElement) => {
    for (const field of node.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input, textarea')) {
      field.value = 'private-marker-219'
    }
  })
  await page.locator('body').press('Enter')
  expect(navigations).toEqual([])
  await form.evaluate((node: HTMLFormElement) => node.requestSubmit())
  await expect.poll(() => navigations.length).toBe(1)
  expect(navigations[0]).not.toContain('private-marker-219')
  expect(new URL(navigations[0]).searchParams.toString()).toBe('')
}

test.describe('contact privacy without a ready handler', () => {
  test.use({ serviceWorkers: 'block' })

  test('JavaScript disabled keeps controls inert and email fallback available', async ({ browser, baseURL }) => {
    if (!baseURL) throw new Error('A local baseURL is required')
    const context = await browser.newContext({ baseURL, javaScriptEnabled: false, serviceWorkers: 'block' })
    try {
      const page = await context.newPage()
      await verifyUnavailableForm(page, baseURL, false)
    } finally {
      await context.close()
    }
  })

  test('failed scripts leave controls inert before a handler is installed', async ({ page, baseURL }) => {
    if (!baseURL) throw new Error('A local baseURL is required')
    await verifyUnavailableForm(page, baseURL, true)
  })
})
