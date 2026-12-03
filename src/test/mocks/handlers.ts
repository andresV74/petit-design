import { http, HttpResponse } from 'msw'
import { productFixture } from './fixtures/product'
import { cartFixture } from './fixtures/cart'
import { bannerFixture, menuFixture } from './fixtures/menu'

export const GRAPHQL_ENDPOINT = '*/graphql.json'

function ok(data: unknown) {
  return HttpResponse.json({ data })
}

function notFound(operation: string) {
  return HttpResponse.json(
    { errors: [{ message: `No MSW handler for GraphQL operation: ${operation}` }] },
    { status: 500 }
  )
}

/**
 * Single handler that dispatches on the operation name contained in the
 * GraphQL document sent by @shopify/storefront-api-client.
 */
export const handlers = [
  http.post(GRAPHQL_ENDPOINT, async ({ request }) => {
    const body = (await request.json()) as { query?: string }
    const query = body.query ?? ''

    if (query.includes('ProductsList')) {
      return ok({ products: { edges: [{ node: productFixture }] } })
    }

    if (query.includes('SearchProducts')) {
      return ok({ products: { nodes: [productFixture] } })
    }

    if (query.includes('ProductPageQuery')) {
      return ok({ product: productFixture })
    }

    if (query.includes('CollectionsMenu')) {
      return ok({ menu: { items: menuFixture } })
    }

    if (query.includes('CollectionsList')) {
      return ok({
        collections: {
          edges: menuFixture
            .filter((item) => item.resource)
            .map((item) => ({
              node: {
                id: item.resource!.id,
                handle: item.resource!.handle,
                title: item.title,
                description: '',
                image: { url: 'https://cdn.shopify.com/collection.jpg', altText: item.title },
              },
            })),
        },
      })
    }

    if (query.includes('ObtenerBannerPrincipal')) {
      return ok({ metaobjects: { nodes: bannerFixture } })
    }

    if (query.includes('BoyFabricsList') || query.includes('GirlFabricsList')) {
      return ok({ metaobjects: { nodes: [] } })
    }

    if (query.includes('CartQuery')) {
      return ok({ cart: cartFixture })
    }

    if (query.includes('CartCreate')) {
      return ok({ cartCreate: { cart: cartFixture, userErrors: [] } })
    }

    if (query.includes('CartLinesAddWithAttributes')) {
      return ok({ cartLinesAdd: { cart: cartFixture, userErrors: [] } })
    }

    if (query.includes('CartLinesUpdate')) {
      return ok({ cartLinesUpdate: { cart: cartFixture, userErrors: [] } })
    }

    if (query.includes('CartLinesRemove')) {
      return ok({ cartLinesRemove: { cart: cartFixture, userErrors: [] } })
    }

    return notFound(query.slice(0, 80))
  }),
]
