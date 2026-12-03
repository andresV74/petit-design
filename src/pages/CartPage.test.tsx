import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '@/test/utils.tsx'
import { emptyCartFixture } from '@/test/mocks/fixtures/cart.ts'
import { useCart } from '../hooks/useCart'
import { CartPage } from './CartPage'

vi.mock('../hooks/useCart', () => ({
  useCart: vi.fn(),
}))

const mockedUseCart = vi.mocked(useCart)

const changeQuantity = vi.fn()
const removeLine = vi.fn()

const cart = {
  id: 'gid://shopify/Cart/1',
  checkoutUrl: 'https://checkout.shopify.com/1',
  totalQuantity: 2,
  cost: {
    subtotalAmount: { amount: '300000', currencyCode: 'COP' },
    totalAmount: { amount: '300000', currencyCode: 'COP' },
  },
  lines: {
    edges: [
      {
        node: {
          id: 'line-1',
          quantity: 2,
          attributes: [
            { key: 'baby_name', value: 'Ana' },
            { key: 'selected_color', value: 'rosa_claro' },
            { key: 'selected_font', value: 'Clásica' },
            { key: 'selected_fabric', value: 'Flores' },
            { key: 'observations', value: 'Sin lazo' },
          ],
          cost: { subtotalAmount: { amount: '300000', currencyCode: 'COP' } },
          merchandise: {
            __typename: 'ProductVariant',
            id: 'variant-1',
            title: '0-3M',
            price: { amount: '150000', currencyCode: 'COP' },
            product: {
              handle: 'conjunto-rosa',
              title: 'Conjunto Rosa',
              featuredImage: {
                url: 'https://cdn.shopify.com/featured.jpg',
                altText: 'Conjunto Rosa',
              },
            },
          },
        },
      },
    ],
  },
} as unknown as ReturnType<typeof useCart>['cart']

function mockCart(overrides: Partial<ReturnType<typeof useCart>> = {}) {
  mockedUseCart.mockReturnValue({
    cart,
    loading: false,
    error: null,
    changeQuantity,
    removeLine,
    ...overrides,
  } as ReturnType<typeof useCart>)
}

beforeEach(() => {
  changeQuantity.mockReset()
  removeLine.mockReset()
})

describe('CartPage', () => {
  it('shows the loading state', () => {
    mockCart({ cart: null, loading: true })

    renderWithProviders(<CartPage />, { route: '/cart' })

    expect(screen.getByText('Cargando carrito')).toBeInTheDocument()
  })

  it('shows the error state', () => {
    mockCart({ cart: null, error: new Error('boom') })

    renderWithProviders(<CartPage />, { route: '/cart' })

    expect(screen.getByText('Ocurrió un error al cargar el carrito.')).toBeInTheDocument()
  })

  it('shows the empty state with a link back to the catalog', () => {
    mockCart({ cart: emptyCartFixture as unknown as typeof cart })

    renderWithProviders(<CartPage />, { route: '/cart' })

    expect(screen.getByText('Tu carrito está vacío')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Volver a la tienda' })).toHaveAttribute(
      'href',
      '/collections'
    )
  })

  it('renders the cart line with its personalization', () => {
    mockCart()

    renderWithProviders(<CartPage />, { route: '/cart' })

    expect(screen.getByRole('link', { name: 'Conjunto Rosa' })).toHaveAttribute(
      'href',
      '/producto/conjunto-rosa'
    )
    expect(screen.getByText(/Variación: 0-3M/)).toBeInTheDocument()
    expect(screen.getByText(/Nombre del bebé: Ana/)).toBeInTheDocument()
    expect(screen.getByText(/Color: Rosa claro/)).toBeInTheDocument()
    expect(screen.getByText(/Fuente: Clásica/)).toBeInTheDocument()
    expect(screen.getByText(/Tela: Flores/)).toBeInTheDocument()
    expect(screen.getByText(/Observaciones: Sin lazo/)).toBeInTheDocument()
    expect(screen.getAllByText(/300/).length).toBeGreaterThan(0)
  })

  it('increases and decreases the line quantity', async () => {
    const user = userEvent.setup()

    mockCart()

    renderWithProviders(<CartPage />, { route: '/cart' })

    await user.click(screen.getByRole('button', { name: 'Aumentar cantidad' }))
    expect(changeQuantity).toHaveBeenCalledWith('line-1', 3)

    await user.click(screen.getByRole('button', { name: 'Disminuir cantidad' }))
    expect(changeQuantity).toHaveBeenCalledWith('line-1', 1)
  })

  it('disables the decrement button when there is a single unit', () => {
    mockCart({
      cart: {
        ...cart,
        lines: {
          edges: [{ node: { ...cart!.lines.edges[0].node, quantity: 1 } }],
        },
      } as typeof cart,
    })

    renderWithProviders(<CartPage />, { route: '/cart' })

    expect(screen.getByRole('button', { name: 'Disminuir cantidad' })).toBeDisabled()
  })

  it('removes the line', async () => {
    const user = userEvent.setup()

    mockCart()

    renderWithProviders(<CartPage />, { route: '/cart' })

    await user.click(screen.getByRole('button', { name: 'Eliminar producto' }))

    expect(removeLine).toHaveBeenCalledWith('line-1')
  })

  it('blocks the checkout until the terms are accepted', async () => {
    const user = userEvent.setup()
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})

    mockCart()

    renderWithProviders(<CartPage />, { route: '/cart' })

    const checkout = screen.getByRole('link', { name: 'Proceder al pago' })

    expect(checkout).toHaveAttribute('aria-disabled', 'true')

    fireEvent.click(checkout)

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Debes aceptar los Términos y Condiciones y la Política de Tratamiento de Datos Personales para continuar.'
    )

    await user.click(screen.getByRole('checkbox'))

    expect(checkout).toHaveAttribute('aria-disabled', 'false')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()

    consoleError.mockRestore()
  })
})
