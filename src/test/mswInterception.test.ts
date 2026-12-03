import { describe, expect, it } from 'vitest'
import { shopifyClient } from '@/api/shopifyClient.ts'
import { PRODUCTS_LIST_QUERY } from '@/api/queries/products.ts'

describe('shopify client + msw', () => {
  it('intercepts the storefront client request', async () => {
    const response = await shopifyClient.request(PRODUCTS_LIST_QUERY, { variables: { first: 5 } })

    expect(response.data.products.edges).toHaveLength(1)
    expect(response.data.products.edges[0].node.handle).toBe('conjunto-rosa')
  })
})
