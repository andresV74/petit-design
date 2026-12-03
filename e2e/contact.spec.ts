import { expect, test } from '@playwright/test'
import { openPage } from './fixtures'

test.describe('formulario de contacto', () => {
  test('valida los campos obligatorios', async ({ page }) => {
    await openPage(page, '/contacto')

    await expect(page.getByText('Envíanos un mensaje')).toBeVisible()

    await page.getByRole('button', { name: 'Enviar mensaje' }).click()

    await expect(page.getByText('El nombre es requerido')).toBeVisible()
    await expect(page.getByText('Número inválido')).toBeVisible()
  })

  test('envía los datos a WhatsApp', async ({ page }) => {
    await page.addInitScript(() => {
      const opened: string[] = []
      ;(window as unknown as { __openedUrls: string[] }).__openedUrls = opened
      window.open = (url?: string | URL) => {
        opened.push(String(url))
        return null
      }
    })

    await openPage(page, '/contacto')

    await page.getByLabel('Nombre', { exact: true }).fill('Ana')
    await page.getByLabel('Teléfono / WhatsApp').fill('3001234567')
    await page.getByLabel('Correo electrónico').fill('ana@example.com')
    await page.getByLabel('Tu mensaje').fill('Quiero una cobija')

    await page.getByRole('button', { name: 'Enviar mensaje' }).click()

    await expect
      .poll(() =>
        page.evaluate(() => (window as unknown as { __openedUrls: string[] }).__openedUrls.length)
      )
      .toBe(1)

    const url = await page.evaluate(
      () => (window as unknown as { __openedUrls: string[] }).__openedUrls[0]
    )
    const message = new URL(url).searchParams.get('text') ?? ''

    expect(url).toContain('api.whatsapp.com/send')
    expect(message).toContain('Ana')
    expect(message).toContain('3001234567')
    expect(message).toContain('Quiero una cobija')
  })
})
