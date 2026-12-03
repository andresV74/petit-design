import { describe, expect, it, vi } from 'vitest'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router-dom'
import { renderWithProviders } from '@/test/utils.tsx'
import { useCollectionsMenu } from '@/hooks/useCollectionsMenu.ts'
import { useCartStore } from '@/store/cartStore.tsx'
import { menuFixture } from '@/test/mocks/fixtures/menu.ts'
import { Header } from './Header'

vi.mock('@/hooks/useCollectionsMenu.ts', () => ({
  useCollectionsMenu: vi.fn(),
}))

const mockedUseCollectionsMenu = vi.mocked(useCollectionsMenu)

type MenuState = ReturnType<typeof useCollectionsMenu>

function mockMenu(state: Partial<MenuState> = {}) {
  mockedUseCollectionsMenu.mockReturnValue({
    menu: menuFixture,
    loading: false,
    error: null,
    ...state,
  } as unknown as MenuState)
}

function renderHeader() {
  return renderWithProviders(
    <>
      <Header />
      <Routes>
        <Route path="/search/:handle" element={<div>resultados de búsqueda</div>} />
      </Routes>
    </>
  )
}

describe('Header', () => {
  it('renders the desktop navigation', () => {
    mockMenu()

    const { container } = renderHeader()
    const desktopNav = container.querySelector('nav.hidden') as HTMLElement

    expect(within(desktopNav).getByRole('link', { name: 'Inicio' })).toBeInTheDocument()
    expect(within(desktopNav).getByText('Cuna')).toBeInTheDocument()
    expect(within(desktopNav).getByText('Accesorios')).toBeInTheDocument()
    expect(within(desktopNav).getByText('Telas')).toBeInTheDocument()
  })

  it('renders the mobile navigation with both fabric catalogs', () => {
    mockMenu()

    const { container } = renderHeader()
    const mobileNav = container.querySelector('nav.flex-col') as HTMLElement

    expect(within(mobileNav).getAllByText('Cuna').length).toBeGreaterThan(0)
    expect(within(mobileNav).getByText('Catálogo Telas Niño')).toBeInTheDocument()
    expect(within(mobileNav).getByText('Catálogo Telas Niña')).toBeInTheDocument()
  })

  it('shows an error message when the menu fails to load', () => {
    mockMenu({ error: new Error('boom') })

    renderHeader()

    expect(screen.getByText('No pudimos cargar el menú.')).toBeInTheDocument()
  })

  it('shows the loading state while the menu is loading', () => {
    mockMenu({ loading: true })

    renderHeader()

    expect(screen.getByText('Cargando menu')).toBeInTheDocument()
  })

  it('opens and closes the mobile menu', async () => {
    const user = userEvent.setup()
    mockMenu()

    const { container } = renderHeader()
    const header = container.querySelector('header') as HTMLElement
    const panel = header.children[1] as HTMLElement

    expect(panel.className).toContain('max-h-0')

    await user.click(screen.getByRole('button', { name: 'Abrir menú' }))

    expect(panel.className).toContain('max-h-150')
    expect(screen.getByRole('button', { name: 'Cerrar menú' })).toHaveAttribute(
      'aria-expanded',
      'true'
    )

    await user.click(screen.getByRole('button', { name: 'Cerrar menú' }))

    expect(panel.className).toContain('max-h-0')
  })

  it('navigates to the search page on submit', async () => {
    const user = userEvent.setup()
    mockMenu()

    const { container } = renderHeader()

    await user.click(screen.getByRole('button', { name: 'Buscar' }))

    const input = container.querySelector('input#search') as HTMLInputElement

    await user.type(input, 'cobija{Enter}')

    expect(screen.getByText('resultados de búsqueda')).toBeInTheDocument()
  })

  it('toggles the language', async () => {
    const user = userEvent.setup()
    mockMenu()

    renderHeader()
    const languageButton = screen.getByRole('button', { name: 'Cambiar idioma' })

    expect(within(languageButton).getByText('EN')).toBeInTheDocument()

    await user.click(languageButton)

    expect(within(languageButton).getByText('ES')).toBeInTheDocument()
  })

  it('shows the cart quantity', () => {
    mockMenu()
    useCartStore.setState({ cartId: 'cart-1', totalQuantity: 3 })

    renderHeader()

    expect(screen.getByRole('link', { name: 'Ver carrito' })).toHaveTextContent('3')
  })

  it('shows zero when the cart is empty', () => {
    mockMenu()
    useCartStore.setState({ cartId: null, totalQuantity: null })

    renderHeader()

    expect(screen.getByRole('link', { name: 'Ver carrito' })).toHaveTextContent('0')
  })
})
