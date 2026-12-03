import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import { Route, Routes } from 'react-router-dom'
import { http, HttpResponse } from 'msw'
import { renderWithProviders } from '@/test/utils.tsx'
import { server } from '@/test/mocks/server.ts'
import { GRAPHQL_ENDPOINT } from '@/test/mocks/handlers.ts'
import { SearchPage } from './SearchPage'

function renderSearch(route = '/search/conjunto') {
  return renderWithProviders(
    <Routes>
      <Route path="/search/:handle" element={<SearchPage />} />
    </Routes>,
    { route }
  )
}

describe('SearchPage', () => {
  it('renders the matching products with the result count and term', async () => {
    renderSearch()

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: /1 resultados de búsqueda para "conjunto"/,
      })
    ).toBeInTheDocument()
    expect(await screen.findByRole('link', { name: /Conjunto Rosa/ })).toHaveAttribute(
      'href',
      '/producto/conjunto-rosa'
    )
  })

  it('shows the no results state and a link back to the catalog', async () => {
    server.use(
      http.post(GRAPHQL_ENDPOINT, () =>
        HttpResponse.json({ data: { products: { nodes: [] } } })
      )
    )

    renderSearch('/search/inexistente')

    expect(
      await screen.findByText('No se encontraron resultados para tu búsqueda.')
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver todos los productos' })).toHaveAttribute(
      'href',
      '/collections'
    )
  })

  it('shows the error state when the search fails', async () => {
    server.use(http.post(GRAPHQL_ENDPOINT, () => HttpResponse.error()))

    renderSearch()

    expect(
      await screen.findByText('Ocurrió un error al cargar productos o colecciones.')
    ).toBeInTheDocument()
  })
})
