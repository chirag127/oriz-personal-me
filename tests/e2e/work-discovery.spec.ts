import { expect, test } from '@playwright/test'
import { CONTRIBUTIONS, RESUME_PROJECTS } from '../../src/data/profile'

test.beforeEach(async ({ page }) => {
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url())
    if (url.hostname === '127.0.0.1' || url.hostname === 'localhost') return route.continue()
    return route.abort()
  })
})

test('project filters combine, preserve history, and recover from no results', async ({ page }) => {
  await page.goto('/work/projects/?source=test')
  const search = page.getByRole('searchbox', { name: 'Search projects' })
  const technology = page.getByLabel('Technology', { exact: true })
  const status = page.getByLabel('Status', { exact: true })
  const cards = page.locator('#project-results > article')
  const results = page.locator('[data-discovery-result]')

  await search.fill('  pYtHoN  ')
  await technology.selectOption('Python')
  await status.selectOption('archived')
  await expect(results).toHaveText('2 projects found.')
  await expect(cards.filter({ hasText: 'Olivia' })).toBeVisible()
  await expect(cards.filter({ hasText: 'sponsorblock-ai' })).toBeVisible()
  await expect(cards.filter({ hasText: 'ORIZ IPO' }).getByRole('link')).toBeHidden()
  expect(new URL(page.url()).searchParams.get('q')).toBe('pYtHoN')
  expect(new URL(page.url()).searchParams.get('source')).toBe('test')

  await page.getByRole('button', { name: 'Clear filters' }).focus()
  await page.keyboard.press('Tab')
  await expect(page.locator('#project-results a:focus')).toHaveAttribute('href', 'https://github.com/chirag127/olivia')
  await page.keyboard.press('Tab')
  await expect(page.locator('#project-results a:focus')).toHaveAttribute('href', 'https://github.com/chirag127/sponsorblock-ai')

  await search.fill('nothing matches this query')
  await expect(results).toHaveText('0 projects found.')
  await expect(page.getByText('No projects match. Clear filters to see all projects.')).toBeVisible()
  await page.getByRole('button', { name: 'Clear filters' }).click()
  await expect(results).toHaveText(`${RESUME_PROJECTS.length} projects found.`)
  await expect(cards.filter({ hasText: 'ORIZ IPO' })).toBeVisible()
  await expect(page.getByText('No projects match. Clear filters to see all projects.')).toBeHidden()
  await expect(search).toHaveValue('')
  await expect(technology).toHaveValue('')
  await expect(status).toHaveValue('')
  expect(new URL(page.url()).searchParams.get('source')).toBe('test')
  await page.goBack()
  await expect(search).toHaveValue('nothing matches this query')
  await expect(results).toHaveText('0 projects found.')
  await page.goForward()
  await expect(results).toHaveText(`${RESUME_PROJECTS.length} projects found.`)
})

test('contribution project and search retain separate pull requests', async ({ page }) => {
  await page.goto('/work/open-source/?project=Screenpipe')
  const search = page.getByRole('searchbox', { name: 'Search contributions' })
  const project = page.getByLabel('Project', { exact: true })
  const cards = page.locator('#contribution-results > article')
  const results = page.locator('[data-discovery-result]')

  await expect(project).toHaveValue('Screenpipe')
  await expect(results).toHaveText('2 contributions found.')
  await expect(cards.filter({ hasText: 'PR #5114' })).toBeVisible()
  await expect(cards.filter({ hasText: 'PR #4876' })).toBeVisible()
  await search.fill('  #5114  ')
  await expect(results).toHaveText('1 contribution found.')
  await expect(cards.filter({ hasText: 'PR #5114' }).getByRole('link')).toHaveAttribute('href', 'https://github.com/screenpipe/screenpipe/pull/5114')
  await expect(cards.filter({ hasText: 'PR #4876' }).getByRole('link')).toBeHidden()
  await search.fill('no such contribution')
  await expect(page.getByText('No contributions match. Clear filters to see all contributions.')).toBeVisible()
  await page.getByRole('button', { name: 'Clear filters' }).click()
  await expect(results).toHaveText(`${CONTRIBUTIONS.length} contributions found.`)
  await expect(project).toHaveValue('')
  await expect(search).toHaveValue('')
  await page.goBack()
  await expect(search).toHaveValue('no such contribution')
  await expect(project).toHaveValue('Screenpipe')
  await expect(results).toHaveText('0 contributions found.')
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('all original project and contribution links remain visible in order', async ({ page }) => {
    for (const [path, selector, expected] of [
      ['/work/projects/?q=missing', '#project-results > article', RESUME_PROJECTS],
      ['/work/open-source/?q=missing', '#contribution-results > article', CONTRIBUTIONS],
    ] as const) {
      await page.goto(path)
      const cards = page.locator(selector)
      await expect(cards).toHaveCount(expected.length)
      for (const card of await cards.all()) await expect(card).toBeVisible()
      expect(await cards.locator('a').evaluateAll((links) => links.map((link) => link.getAttribute('href')))).toEqual(expected.map((item) => item.url))
      await expect(page.getByRole('search')).toHaveCount(0)
    }
  })
})
