import type { Page, Route } from '@playwright/test'
import { productFixture } from '../src/test/mocks/fixtures/product'
import { cartFixture } from '../src/test/mocks/fixtures/cart'
import { bannerFixture, menuFixture } from '../src/test/mocks/fixtures/menu'

const CART_ID_KEY = 'shopify_cart_id'

function collectionsEdges() {
  return menuFixture
    .filter((item) => item.resource)
    .map((item) => ({
      node: {
        id: item.resource!.id,
        handle: item.resource!.handle,
        title: item.title,
        description: '',
        image: { url: 'https://cdn.shopify.com/collection.jpg', altText: item.title },
      },
    }))
}

/**
 * Intercepts every Shopify Storefront API call so the E2E suite never touches
 * the real store. Dispatch is done by GraphQL operation name.
 */
export async function mockShopify(page: Page) {
  // Keep the suite hermetic: no fonts, pixels or real images are fetched.
  await page.route('https://fonts.googleapis.com/**', (route) => route.abort())
  await page.route('https://fonts.gstatic.com/**', (route) => route.abort())
  await page.route('https://connect.facebook.net/**', (route) => route.abort())
  await page.route('https://www.facebook.com/**', (route) => route.abort())
  await page.route('https://cdn.shopify.com/**', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'image/png',
      body: Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
        'base64'
      ),
    })
  )

  await page.route('**/graphql.json', async (route: Route) => {
    const body = route.request().postDataJSON() as { query?: string }
    const query = body.query ?? ''

    const respond = (data: unknown) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ data }),
      })

    if (query.includes('ProductsList')) {
      return respond({ products: { edges: [{ node: productFixture }] } })
    }

    if (query.includes('SearchProducts')) {
      return respond({ products: { nodes: [productFixture] } })
    }

    if (query.includes('ProductPageQuery')) {
      return respond({ product: productFixture })
    }

    if (query.includes('CollectionsMenu')) {
      return respond({ menu: { items: menuFixture } })
    }

    if (query.includes('CollectionsList')) {
      return respond({ collections: { edges: collectionsEdges() } })
    }

    if (query.includes('ObtenerBannerPrincipal')) {
      return respond({ metaobjects: { nodes: bannerFixture } })
    }

    if (query.includes('BoyFabricsList') || query.includes('GirlFabricsList')) {
      return respond({ metaobjects: { nodes: [] } })
    }

    if (query.includes('CartQuery')) {
      return respond({ cart: cartFixture })
    }

    if (query.includes('CartCreate')) {
      return respond({ cartCreate: { cart: cartFixture, userErrors: [] } })
    }

    if (query.includes('CartLinesAddWithAttributes')) {
      return respond({ cartLinesAdd: { cart: cartFixture, userErrors: [] } })
    }

    if (query.includes('CartLinesUpdate')) {
      return respond({ cartLinesUpdate: { cart: cartFixture, userErrors: [] } })
    }

    if (query.includes('CartLinesRemove')) {
      return respond({ cartLinesRemove: { cart: cartFixture, userErrors: [] } })
    }

    return respond({})
  })
}

/** Seeds a cart id so the cart page renders the mocked cart. */
export async function seedCart(page: Page) {
  await page.addInitScript(
    ([key, value]) => window.localStorage.setItem(key, value),
    [CART_ID_KEY, cartFixture.id] as const
  )
}

/** Opens a page with Shopify mocked. */
export async function openPage(page: Page, path = '/') {
  await mockShopify(page)
  await page.goto(path)
}
