import { describe, expect, it } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { server } from '@/test/mocks/server.ts'
import { GRAPHQL_ENDPOINT } from '@/test/mocks/handlers.ts'
import { useProducts } from './useProducts'

describe('useProducts', () => {
  it('loads the products from Shopify', async () => {
    const { result } = renderHook(() => useProducts())

    expect(result.current.loading).toBe(true)
    expect(result.current.products).toBeNull()

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.error).toBeNull()
    expect(result.current.products).toHaveLength(1)
    expect(result.current.products?.[0].handle).toBe('conjunto-rosa')
  })

  it('exposes the error when the request fails', async () => {
    server.use(http.post(GRAPHQL_ENDPOINT, () => HttpResponse.error()))

    const { result } = renderHook(() => useProducts())

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.error).toBeTruthy()
    expect(result.current.products).toBeNull()
  })

  it('returns an empty list when Shopify has no products', async () => {
    server.use(
      http.post(GRAPHQL_ENDPOINT, () =>
        HttpResponse.json({ data: { products: { edges: [] } } })
      )
    )

    const { result } = renderHook(() => useProducts())

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.products).toEqual([])
  })
})
