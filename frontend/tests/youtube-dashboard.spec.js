import { test, expect } from '@playwright/test'

test('historical YouTube dashboard filters observations and resets without changing the case study', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/projects/youtube-trending-analysis')
  const dashboard = page.getByRole('region', { name: 'Trending intelligence.' })
  await expect(page.getByRole('link', { name: 'Launch app' })).toHaveAttribute('href', 'https://youtubetrending-ten.vercel.app/')
  await expect(page.getByRole('link', { name: 'Explore dashboard' })).toHaveAttribute('href', '#youtube-demo')
  await expect(page.locator('.case-data-chart li')).toHaveCount(7)
  await expect(dashboard).toBeVisible()

  const kpis = dashboard.locator('strong[title]')
  await expect(kpis).toHaveCount(4)
  await expect(kpis.nth(0)).toHaveAttribute('title', '1,398')
  await expect(kpis.nth(1)).toHaveAttribute('title', '2,552,733,603')
  await dashboard.getByLabel('Category', { exact: true }).selectOption('10')
  await dashboard.getByLabel('Trending date').selectOption('2017-11-14')
  await expect(kpis.nth(0)).toHaveAttribute('title', '55')
  await expect(kpis.nth(1)).toHaveAttribute('title', '201,484,086')
  await expect(kpis.nth(2)).toHaveAttribute('title', '7,636,843')
  await expect(kpis.nth(3)).toHaveAttribute('title', '537,796')
  await dashboard.getByLabel('Chart metric').selectOption('3')
  await expect(dashboard.getByRole('heading', { name: 'Likes by trending date' })).toBeVisible()

  await dashboard.getByRole('button', { name: 'Reset filters' }).click()
  await expect(dashboard.getByLabel('Category', { exact: true })).toHaveValue('all')
  await expect(dashboard.getByLabel('Trending date')).toHaveValue('all')
  await expect(dashboard.getByLabel('Chart metric')).toHaveValue('2')
  await expect(kpis.nth(0)).toHaveAttribute('title', '1,398')

  await page.goto('/projects/order-matching-engine')
  await expect(page.locator('#youtube-demo')).toHaveCount(0)
})
