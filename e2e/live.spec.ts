import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'

/** Reads a variable from the process env, falling back to the local `.env`. */
function readEnv(name: string): string | undefined {
  if (process.env[name]) return process.env[name]

  try {
    const content = readFileSync(join(process.cwd(), '.env'), 'utf8')
    const line = content
      .split('\n')
      .map((entry) => entry.trim())
      .find((entry) => entry.startsWith(`${name}=`))

    return line?.slice(name.length + 1).replace(/^["']|["']$/g, '')
  } catch {
    return undefined
  }
}

/**
 * Opt-in suite that talks to the real Shopify Storefront API.
 *
 * Run it with:
 *   LIVE=1 pnpm test:e2e e2e/live.spec.ts
 *
 * It is skipped by default so CI never depends on the real store.
 */
test.describe('Shopify real (opt-in)', () => {
  test.skip(!process.env.LIVE, 'Set LIVE=1 to run the live Storefront API checks')

  test('responde el Storefront API con el producto de prueba', async ({ request }) => {
    const domain = readEnv('VITE_SHOPIFY_STORE_DOMAIN')
    const token = readEnv('VITE_SHOPIFY_STOREFRONT_TOKEN')
    const version = '2026-07'

    expect(domain, 'VITE_SHOPIFY_STORE_DOMAIN is required').toBeTruthy()
    expect(token, 'VITE_SHOPIFY_STOREFRONT_TOKEN is required').toBeTruthy()

    const response = await request.post(`https://${domain}/api/${version}/graphql.json`, {
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Storefront-Access-Token': token!,
      },
      data: {
        query: `query LiveProduct($handle: String!) {
          product(handle: $handle) {
            id
            title
            handle
          }
        }`,
        variables: { handle: 'conjunto-rosa' },
      },
    })

    expect(response.ok()).toBe(true)

    const body = await response.json()

    expect(body.errors).toBeUndefined()
    expect(body.data.product).toBeTruthy()
  })
})
