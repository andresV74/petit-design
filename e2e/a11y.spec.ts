import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { mockShopify, openPage, seedCart } from './fixtures'

async function analyze(page: Page) {
  // Freeze entrance animations so axe measures final colors, not intermediate
  // opacity values from fade-in transforms.
  await page.addStyleTag({
    content: `*, *::before, *::after {
      animation-duration: 0s !important;
      animation-delay: 0s !important;
      transition-duration: 0s !important;
      transition-delay: 0s !important;
    }`,
  })

  return new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
}

function summarize(violations: Awaited<ReturnType<typeof analyze>>['violations']) {
  return violations.map(
    (violation) =>
      `${violation.id} (${violation.impact}): ${violation.nodes
        .map(
          (node) =>
            `${node.target.join(' ')} => ${node.html.replace(/\s+/g, ' ').slice(0, 120)} :: ${
              node.failureSummary?.replace(/\s+/g, ' ') ?? ''
            }`
        )
        .join(' | ')}`
  )
}

test.describe('accesibilidad', () => {
  test('home sin violaciones WCAG A/AA', async ({ page }) => {
    await openPage(page, '/')

    const results = await analyze(page)

    expect(summarize(results.violations)).toEqual([])
  })

  test('producto sin violaciones WCAG A/AA', async ({ page }) => {
    await openPage(page, '/producto/conjunto-rosa')
    await expect(page.getByRole('heading', { level: 1, name: 'Conjunto Rosa' })).toBeVisible()

    const results = await analyze(page)

    expect(summarize(results.violations)).toEqual([])
  })

  test('contacto sin violaciones WCAG A/AA', async ({ page }) => {
    await openPage(page, '/contacto')
    await expect(page.getByText('Envíanos un mensaje')).toBeVisible()

    const results = await analyze(page)

    expect(summarize(results.violations)).toEqual([])
  })

  test('carrito sin violaciones WCAG A/AA', async ({ page }) => {
    await mockShopify(page)
    await seedCart(page)
    await page.goto('/cart')
    await expect(page.getByRole('heading', { name: 'Tu Carrito' })).toBeVisible()

    const results = await analyze(page)

    expect(summarize(results.violations)).toEqual([])
  })
})
