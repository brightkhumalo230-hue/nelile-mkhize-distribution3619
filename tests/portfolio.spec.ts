import { expect, test } from '@playwright/test'

for (const width of [390, 1440]) {
  test(`the public model and account screen stay separate at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/')
    await expect(page).toHaveTitle('Nelile Investment Portfolio Tracker')
    await expect(page.getByRole('heading', { name: 'Portfolio overview' })).toBeVisible()
    await expect(page.getByText('FICTIONAL DEMO', { exact: true })).toBeVisible()
    await page.getByRole('button', { name: '1M', exact: true }).click()
    await expect(page.getByRole('button', { name: '1M', exact: true })).toHaveAttribute('aria-pressed', 'true')
    await page.getByText('View chart data').click()
    await expect(page.getByRole('table', { name: 'Fictional samples for 1M' })).toBeVisible()
    await page.getByRole('button', { name: 'View all' }).click()
    await expect(page.getByRole('heading', { name: 'Example activity ledger' })).toBeVisible()
    await page.getByRole('navigation', { name: 'Portfolio workspace' }).getByRole('button', { name: 'My records' }).click()
    await expect(page.getByRole('heading', { name: 'Sign in to Nelile' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Private ledger' })).toHaveCount(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  })
}
