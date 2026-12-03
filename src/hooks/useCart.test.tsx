import { beforeEach, describe, expect, it } from 'vitest'
import { act, renderHook, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { server } from '@/test/mocks/server.ts'
import { GRAPHQL_ENDPOINT } from '@/test/mocks/handlers.ts'
import { cartFixture } from '@/test/mocks/fixtures/cart.ts'
import { useCartStore } from '@/store/cartStore.tsx'
import { useCart } from './useCart'

const CART_ID_KEY = 'shopify_cart_id'

beforeEach(() => {
  localStorage.clear()
  useCartStore.setState({ cartId: null, totalQuantity: null })
})

function servingCartWith(totalQuantity: number) {
  const cart = { ...cartFixture, totalQuantity }

  server.use(
    http.post(GRAPHQL_ENDPOINT, async ({ request }) => {
      const body = (await request.json()) as { query?: string }
      const query = body.query ?? ''

      if (query.includes('CartLinesUpdate')) {
        return HttpResponse.json({ data: { cartLinesUpdate: { cart, userErrors: [] } } })
      }

      if (query.includes('CartLinesRemove')) {
        return HttpResponse.json({ data: { cartLinesRemove: { cart, userErrors: [] } } })
      }

      return HttpResponse.json({ data: { cart } })
    })
  )
}

describe('useCart', () => {
  it('returns an empty cart when no cart id is stored', async () => {
    const { result } = renderHook(() => useCart())

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.cart).toBeNull()
    expect(result.current.error).toBeNull()
    expect(useCartStore.getState().totalQuantity).toBe(0)
  })

  it('loads the stored cart and syncs the store', async () => {
    localStorage.setItem(CART_ID_KEY, 'gid://shopify/Cart/1')

    const { result } = renderHook(() => useCart())

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.cart?.id).toBe('gid://shopify/Cart/1')
    expect(result.current.cart?.lines.edges).toHaveLength(1)
    expect(useCartStore.getState().cartId).toBe('gid://shopify/Cart/1')
    expect(useCartStore.getState().totalQuantity).toBe(2)
  })

  it('updates a line quantity and syncs the store', async () => {
    localStorage.setItem(CART_ID_KEY, 'gid://shopify/Cart/1')
    servingCartWith(3)

    const { result } = renderHook(() => useCart())

    await waitFor(() => expect(result.current.loading).toBe(false))

    await act(async () => {
      await result.current.changeQuantity('line-1', 3)
    })

    expect(result.current.cart?.totalQuantity).toBe(3)
    expect(useCartStore.getState().totalQuantity).toBe(3)
  })

  it('removes a line and syncs the store', async () => {
    localStorage.setItem(CART_ID_KEY, 'gid://shopify/Cart/1')
    servingCartWith(0)

    const { result } = renderHook(() => useCart())

    await waitFor(() => expect(result.current.loading).toBe(false))

    await act(async () => {
      await result.current.removeLine('line-1')
    })

    expect(result.current.cart?.totalQuantity).toBe(0)
    expect(useCartStore.getState().totalQuantity).toBe(0)
  })

  it('ignores line updates when there is no cart loaded', async () => {
    const { result } = renderHook(() => useCart())

    await waitFor(() => expect(result.current.loading).toBe(false))

    await act(async () => {
      await result.current.changeQuantity('line-1', 3)
      await result.current.removeLine('line-1')
    })

    expect(result.current.cart).toBeNull()
  })
})
