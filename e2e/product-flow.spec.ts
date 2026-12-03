import { expect, test } from '@playwright/test'
import { mockShopify, seedCart } from './fixtures'

test.describe('flujo de producto', () => {
  test('personaliza un producto, lo agrega al carrito y llega al checkout', async ({ page }) => {
    await mockShopify(page)
    await page.goto('/producto/conjunto-rosa')

    await expect(page.getByRole('heading', { level: 1, name: 'Conjunto Rosa' })).toBeVisible()

    await page.getByLabel('Nombre del bebé').fill('Ana')

    await page.getByRole('button', { name: /^Niña/ }).click()
    await page.getByRole('img', { name: 'Flores' }).click()
    await page.getByRole('button', { name: 'Seleccionar esta tela' }).click()

    await page.getByRole('button', { name: 'Agregar al carrito' }).click()

    await expect(page.getByRole('button', { name: 'Agregado al carrito' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Ver carrito' })).toHaveText(/2/)

    await page.getByRole('link', { name: 'Ver carrito' }).click()

    await expect(page).toHaveURL(/\/cart$/)
    await expect(page.getByRole('link', { name: 'Conjunto Rosa' })).toBeVisible()

    const checkout = page.getByRole('link', { name: 'Proceder al pago' })

    await expect(checkout).toHaveAttribute('aria-disabled', 'true')

    // Dispatch the click programmatically so Playwright does not wait for the
    // external checkout navigation that the handler prevents.
    await checkout.evaluate((element) => (element as HTMLElement).click())

    await expect(page.getByRole('alert')).toBeVisible()

    await page.getByRole('checkbox').check()

    await expect(checkout).toHaveAttribute('aria-disabled', 'false')
  })

  test('muestra el carrito existente con su personalización', async ({ page }) => {
    await mockShopify(page)
    await seedCart(page)
    await page.goto('/cart')

    await expect(page.getByRole('link', { name: 'Conjunto Rosa' })).toBeVisible()
    await expect(page.getByText(/Nombre del bebé: Ana/)).toBeVisible()
    await expect(page.getByText(/Tela: Flores/)).toBeVisible()
    await expect(page.getByRole('button', { name: 'Aumentar cantidad' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Eliminar producto' })).toBeVisible()
  })
})
