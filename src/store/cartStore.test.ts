import { beforeEach, describe, expect, it } from 'vitest'
import { useCartStore } from './cartStore'

beforeEach(() => {
  useCartStore.setState({ cartId: null, totalQuantity: null })
})

describe('useCartStore', () => {
  it('starts empty', () => {
    expect(useCartStore.getState().cartId).toBeNull()
    expect(useCartStore.getState().totalQuantity).toBeNull()
  })

  it('stores the cart id', () => {
    useCartStore.getState().setCartId('gid://shopify/Cart/1')

    expect(useCartStore.getState().cartId).toBe('gid://shopify/Cart/1')
  })

  it('stores the total quantity', () => {
    useCartStore.getState().setTotalQuantity(3)

    expect(useCartStore.getState().totalQuantity).toBe(3)
  })

  it('persists the cart in localStorage', () => {
    useCartStore.getState().setCartId('cart-1')
    useCartStore.getState().setTotalQuantity(2)

    const stored = JSON.parse(localStorage.getItem('cart-storage') ?? '{}')

    expect(stored.state).toEqual({ cartId: 'cart-1', totalQuantity: 2 })
  })
})
