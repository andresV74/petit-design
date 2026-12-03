import { describe, expect, it, vi } from 'vitest'
import { fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router-dom'
import { http, HttpResponse } from 'msw'
import { renderWithProviders } from '@/test/utils.tsx'
import { server } from '@/test/mocks/server.ts'
import { GRAPHQL_ENDPOINT } from '@/test/mocks/handlers.ts'
import { productFixture } from '@/test/mocks/fixtures/product.ts'
import { cartFixture } from '@/test/mocks/fixtures/cart.ts'
import { useCartStore } from '@/store/cartStore.tsx'
import { useProductCustomsStore } from '@/store/productCustomsStore.tsx'
import { ProductPage } from './ProductPage'

interface GraphqlBody {
  query?: string
  variables?: {
    handle?: string
    lines?: {
      merchandiseId: string
      quantity: number
      attributes: { key: string; value: string }[]
    }[]
  }
}

function renderProductPage(route = '/producto/conjunto-rosa') {
  return renderWithProviders(
    <Routes>
      <Route path="/producto/:handle" element={<ProductPage />} />
    </Routes>,
    { route }
  )
}

/**
 * Overrides the default dispatcher with a custom product. Cart mutations are
 * still answered so add-to-cart flows keep working, and the request body is
 * exposed to the caller for assertions.
 */
function mockProduct(product: unknown, onCartRequest?: (body: GraphqlBody) => void) {
  server.use(
    http.post(GRAPHQL_ENDPOINT, async ({ request }) => {
      const body = (await request.json()) as GraphqlBody
      const query = body.query ?? ''

      if (query.includes('ProductPageQuery')) {
        return HttpResponse.json({ data: { product } })
      }

      if (query.includes('CartCreate')) {
        onCartRequest?.(body)
        return HttpResponse.json({
          data: { cartCreate: { cart: cartFixture, userErrors: [] } },
        })
      }

      return HttpResponse.json({ data: {} })
    })
  )
}

describe('ProductPage', () => {
  it('shows the loading state while the product is fetched', async () => {
    renderProductPage()

    expect(screen.getByText('Cargando productos y colecciones...')).toBeInTheDocument()

    await screen.findByRole('heading', { level: 1, name: 'Conjunto Rosa' })
  })

  it('shows the error state when the product request fails', async () => {
    server.use(http.post(GRAPHQL_ENDPOINT, () => HttpResponse.error()))

    renderProductPage()

    expect(
      await screen.findByText('Ocurrió un error al cargar el producto.')
    ).toBeInTheDocument()
  })

  it('shows the not found state when Shopify returns no product', async () => {
    mockProduct(null)

    renderProductPage()

    expect(await screen.findByText('Producto no encontrado.')).toBeInTheDocument()
  })

  it('renders the product information and trust badges', async () => {
    renderProductPage()

    expect(await screen.findByRole('heading', { level: 1, name: 'Conjunto Rosa' })).toBeInTheDocument()
    expect(screen.getByText('Conjunto suave y personalizado')).toBeInTheDocument()
    expect(screen.getAllByText(/150\.000/).length).toBeGreaterThan(0)
    expect(screen.getByText(/Tiempo de producción: 5 días/)).toBeInTheDocument()
    expect(screen.getByText('Destacado')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Cuna' })).toHaveAttribute(
      'href',
      '/collections/cuna'
    )
  })

  it('updates the price and image when a variant is selected', async () => {
    const user = userEvent.setup()

    renderProductPage()

    await screen.findByRole('heading', { level: 1, name: 'Conjunto Rosa' })

    await user.selectOptions(screen.getByLabelText('Talla'), '3-6M')

    expect(screen.getAllByText(/160\.000/).length).toBeGreaterThan(0)
    expect(screen.getByRole('img', { name: 'Conjunto Rosa' })).toHaveAttribute(
      'src',
      'https://cdn.shopify.com/variant-2.jpg'
    )
  })

  it('multiplies the price by the selected quantity', async () => {
    renderProductPage()

    await screen.findByRole('heading', { level: 1, name: 'Conjunto Rosa' })

    const quantity = screen.getByLabelText('Cantidad')
    fireEvent.change(quantity, { target: { value: '3' } })

    expect(screen.getAllByText(/450\.000/).length).toBeGreaterThan(0)
  })

  it('adds the product to the cart and stores the cart id', async () => {
    const user = userEvent.setup()

    renderProductPage()

    await screen.findByRole('heading', { level: 1, name: 'Conjunto Rosa' })

    await user.click(screen.getByRole('button', { name: /Agregar al carrito/ }))

    expect(
      await screen.findByRole('button', { name: /Agregado al carrito/ })
    ).toBeInTheDocument()
    expect(localStorage.getItem('shopify_cart_id')).toBe(cartFixture.id)
    expect(useCartStore.getState().totalQuantity).toBe(cartFixture.totalQuantity)
  })

  it('saves the personalization in the customs store', async () => {
    const user = userEvent.setup()

    renderProductPage()

    await screen.findByRole('heading', { level: 1, name: 'Conjunto Rosa' })

    await user.type(screen.getByLabelText('Nombre del bebé'), 'Ana')
    await user.selectOptions(screen.getByLabelText('Tipo de letra'), 'Barbie')
    await user.click(screen.getByTitle('Rosa claro'))

    const customs = useProductCustomsStore.getState().customs
    expect(customs?.name).toBe('Ana')
    expect(customs?.font).toBe('Barbie')
    expect(customs?.color?.name).toBe('rosa_claro')

    expect(screen.getByText(/Nombre para bordar:/)).toBeInTheDocument()
    expect(screen.getAllByText('Barbie').length).toBeGreaterThan(0)
    expect(screen.getAllByText(/Tipo de letra/).length).toBeGreaterThan(0)
    expect(screen.getAllByText('Rosa claro').length).toBeGreaterThan(0)
    expect(screen.getAllByText(/Color:/).length).toBeGreaterThan(0)
  })

  it('opens WhatsApp with the order message', async () => {
    const user = userEvent.setup()

    renderProductPage()

    await screen.findByRole('heading', { level: 1, name: 'Conjunto Rosa' })

    await user.click(screen.getByRole('button', { name: /Haz tu pedido por WhatsApp/ }))

    expect(window.open).toHaveBeenCalled()
    const openedUrl = vi.mocked(window.open).mock.calls.at(-1)?.[0]
    expect(String(openedUrl)).toContain('api.whatsapp.com/send')
    expect(String(openedUrl)).toContain('Conjunto')
  })

  it('charges per character and sends the name length as quantity', async () => {
    const user = userEvent.setup()
    let cartRequest: GraphqlBody | undefined

    const characterProduct = {
      ...productFixture,
      isCharacterPriced: { value: 'true' },
      whatsAppButton: { value: 'false' },
      priceRange: { minVariantPrice: { amount: '1000', currencyCode: 'COP' } },
      variants: {
        edges: productFixture.variants.edges.map((edge) => ({
          node: {
            ...edge.node,
            price: { amount: '1000', currencyCode: 'COP' },
          },
        })),
      },
    }

    mockProduct(characterProduct, (body) => {
      cartRequest = body
    })

    renderProductPage()

    await screen.findByRole('heading', { level: 1, name: 'Conjunto Rosa' })

    await user.type(screen.getByLabelText('Nombre del bebé'), 'Ana')

    expect(screen.getByText(/Precio por carácter:/)).toBeInTheDocument()
    expect(screen.getAllByText(/3\.000/).length).toBeGreaterThan(0)

    await user.selectOptions(screen.getByLabelText('Talla'), '0-3M')
    await user.click(screen.getByRole('button', { name: /Agregar al carrito/ }))

    await screen.findByRole('button', { name: /Agregado al carrito/ })

    const line = cartRequest?.variables?.lines?.[0]
    expect(line?.quantity).toBe(3)
    expect(line?.attributes).toContainEqual({ key: 'baby_name', value: 'Ana' })
  })
})
