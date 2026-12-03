import { expect, test } from '@playwright/test'
import { openPage } from './fixtures'

const viewports = [
  { name: 'desktop-xl', width: 1440, height: 900 },
  { name: 'desktop', width: 1280, height: 800 },
  { name: 'laptop', width: 1024, height: 768 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'mobile', width: 390, height: 844 },
  { name: 'mobile-small', width: 320, height: 568 },
]

const pages = [
  { name: 'home', path: '/' },
  { name: 'producto', path: '/producto/conjunto-rosa' },
]

for (const viewport of viewports) {
  test.describe(`${viewport.name} (${viewport.width}px)`, () => {
    for (const target of pages) {
      test(`${target.name} no genera scroll horizontal`, async ({ page }) => {
        await page.setViewportSize({ width: viewport.width, height: viewport.height })
        await openPage(page, target.path)

        await expect(page.getByRole('banner')).toBeVisible()

        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth
        )

        expect(overflow).toBeLessThanOrEqual(1)
      })
    }
  })
}
