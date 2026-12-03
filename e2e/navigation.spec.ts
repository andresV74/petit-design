import { expect, test } from '@playwright/test'
import { openPage } from './fixtures'

test.describe('navegación', () => {
  test('carga la home con el header, la navegación y productos', async ({ page }) => {
    await openPage(page, '/')

    await expect(page.getByRole('banner')).toBeVisible()
    await expect(page.getByRole('banner').getByRole('img', { name: 'Petit Design' })).toBeVisible()
    await expect(page.getByText('Conjunto Rosa').first()).toBeVisible()
  })

  test('navega al catálogo desde el menú', async ({ page }, testInfo) => {
    await openPage(page, '/')

    if (testInfo.project.name === 'mobile') {
      await page.getByRole('button', { name: 'Abrir menú' }).click()
    }

    await page
      .getByRole('link', { name: 'Cuna' })
      .filter({ visible: true })
      .first()
      .click()

    await expect(page).toHaveURL(/\/collections\/cuna$/)
    await expect(page.getByRole('heading', { name: 'Cuna' })).toBeVisible()
  })

  test('busca productos desde el header', async ({ page }) => {
    await openPage(page, '/')

    await page.getByRole('button', { name: 'Buscar', exact: true }).click()

    const search = page.locator('#search')
    await search.fill('cobija')
    await search.press('Enter')

    await expect(page).toHaveURL(/\/search\/cobija$/)
    await expect(page.getByRole('heading', { name: /resultados de búsqueda/i })).toBeVisible()
  })

  test('abre el carrito vacío', async ({ page }) => {
    await openPage(page, '/')

    await page.getByRole('link', { name: 'Ver carrito' }).click()

    await expect(page).toHaveURL(/\/cart$/)
    await expect(page.getByText('Tu carrito está vacío')).toBeVisible()
  })
})
