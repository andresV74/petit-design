import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import { Route, Routes } from 'react-router-dom'
import { http, HttpResponse } from 'msw'
import { renderWithProviders } from '@/test/utils.tsx'
import { server } from '@/test/mocks/server.ts'
import { GRAPHQL_ENDPOINT } from '@/test/mocks/handlers.ts'
import { CatalogPage } from './CatalogPage'

function renderCatalog(route = '/collections') {
  return renderWithProviders(
    <Routes>
      <Route path="/collections" element={<CatalogPage />} />
      <Route path="/collections/:category" element={<CatalogPage />} />
    </Routes>,
    { route }
  )
}

describe('CatalogPage', () => {
  it('shows the loading state while products and collections are fetched', async () => {
    renderCatalog()

    expect(screen.getByText('Cargando productos y colecciones...')).toBeInTheDocument()

    await screen.findByRole('heading', { level: 1, name: 'Catálogo' })
  })

  it('renders the catalog title, filters and product grid', async () => {
    renderCatalog()

    expect(await screen.findByRole('heading', { level: 1, name: 'Catálogo' })).toBeInTheDocument()

    expect(screen.getByRole('link', { name: 'Todos los Productos' })).toHaveAttribute(
      'href',
      '/collections'
    )
    expect(screen.getByRole('link', { name: 'Cuna' })).toHaveAttribute('href', '/collections/cuna')

    const productLink = await screen.findByRole('link', { name: /Conjunto Rosa/ })
    expect(productLink).toHaveAttribute('href', '/producto/conjunto-rosa')
    expect(screen.getByText(/Desde/)).toBeInTheDocument()
  })

  it('filters the grid and shows the collection header for the category route', async () => {
    renderCatalog('/collections/cuna')

    expect(await screen.findByRole('heading', { level: 1, name: 'Cuna' })).toBeInTheDocument()
    expect(await screen.findByRole('link', { name: /Conjunto Rosa/ })).toHaveAttribute(
      'href',
      '/producto/conjunto-rosa'
    )
  })

  it('shows the empty state when the category has no products', async () => {
    renderCatalog('/collections/cobijas')

    expect(
      await screen.findByText('Aún no hay productos disponibles en esta categoría.')
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver todos los productos' })).toHaveAttribute(
      'href',
      '/collections'
    )
  })

  it('shows the error state when products or collections fail', async () => {
    server.use(
      http.post(GRAPHQL_ENDPOINT, () =>
        HttpResponse.json({ errors: [{ message: 'boom' }] })
      )
    )

    renderCatalog()

    expect(
      await screen.findByText('Ocurrió un error al cargar productos o colecciones.')
    ).toBeInTheDocument()
  })
})
