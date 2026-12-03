import { describe, expect, it } from 'vitest'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { renderWithProviders } from '@/test/utils.tsx'
import { server } from '@/test/mocks/server.ts'
import { GRAPHQL_ENDPOINT } from '@/test/mocks/handlers.ts'
import { useFabricsStore } from '@/store/fabricsStore.tsx'
import { FabricGallery } from './FabricGallery'

function fabricMetaobject(
  id: string,
  gender: 'boy' | 'girl',
  nameEs: string,
  nameEn: string
) {
  return {
    id,
    fields: [
      { key: 'gender', value: gender },
      { key: 'name_es', value: nameEs },
      { key: 'name_en', value: nameEn },
      {
        key: 'image',
        value: '',
        reference: {
          __typename: 'MediaImage',
          image: { url: `https://cdn.shopify.com/${id}.jpg` },
        },
      },
    ],
  }
}

const girlFabrics = [
  fabricMetaobject('g1', 'girl', 'Flores', 'Flowers'),
  fabricMetaobject('g2', 'girl', 'Corazones', 'Hearts'),
]

const boyFabrics = [fabricMetaobject('b1', 'boy', 'Nubes', 'Clouds')]

function mockFabrics(
  girls: ReturnType<typeof fabricMetaobject>[] = girlFabrics,
  boys: ReturnType<typeof fabricMetaobject>[] = boyFabrics
) {
  server.use(
    http.post(GRAPHQL_ENDPOINT, async ({ request }) => {
      const body = (await request.json()) as { query?: string }
      const query = body.query ?? ''

      if (query.includes('GirlFabricsList')) {
        return HttpResponse.json({ data: { metaobjects: { nodes: girls } } })
      }

      if (query.includes('BoyFabricsList')) {
        return HttpResponse.json({ data: { metaobjects: { nodes: boys } } })
      }

      return HttpResponse.json({ data: { metaobjects: { nodes: [] } } })
    })
  )
}

function renderGallery(gender: 'boy' | 'girl' = 'girl') {
  return renderWithProviders(<FabricGallery first={8} gender={gender} />)
}

describe('FabricGallery', () => {
  it('shows the loading state while the fabrics are fetched', async () => {
    renderGallery()

    expect(screen.getByText('Cargando telas')).toBeInTheDocument()

    await screen.findByText('Próximamente nuevas telas disponibles')
  })

  it('shows the error state when both fabric lists fail', async () => {
    server.use(http.post(GRAPHQL_ENDPOINT, () => HttpResponse.error()))

    renderGallery()

    expect(await screen.findByText('Error al cargar telas.')).toBeInTheDocument()
  })

  it('shows the coming soon notice when there are no fabrics', async () => {
    renderGallery()

    expect(
      await screen.findByText('Próximamente nuevas telas disponibles')
    ).toBeInTheDocument()
  })

  it('renders only the girls catalog when the gender is girl', async () => {
    mockFabrics()

    renderGallery('girl')

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Catálogo de Telas - Niña' })
    ).toBeInTheDocument()
    expect(screen.getByText('Haz clic en una tela para seleccionarla')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Flores' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Corazones' })).toBeInTheDocument()
    expect(screen.queryByRole('img', { name: 'Nubes' })).not.toBeInTheDocument()
  })

  it('renders only the boys catalog when the gender is boy', async () => {
    mockFabrics()

    renderGallery('boy')

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Catálogo de Telas - Niño' })
    ).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Nubes' })).toBeInTheDocument()
    expect(screen.queryByRole('img', { name: 'Flores' })).not.toBeInTheDocument()
  })

  it('selects a fabric from the zoom dialog and stores it', async () => {
    const user = userEvent.setup()

    mockFabrics()

    renderGallery('girl')

    await screen.findByRole('img', { name: 'Flores' })

    await user.click(screen.getByRole('img', { name: 'Flores' }))
    await user.click(screen.getByRole('button', { name: 'Seleccionar esta tela' }))

    expect(useFabricsStore.getState().fabric?.id).toBe('g1')
    expect(
      await screen.findByRole('heading', { level: 2, name: /Tela seleccionada: Flores/ })
    ).toBeInTheDocument()
  })

  it('navigates between fabrics inside the zoom dialog', async () => {
    const user = userEvent.setup()

    mockFabrics()

    renderGallery('girl')

    await screen.findByRole('img', { name: 'Flores' })
    await user.click(screen.getByRole('img', { name: 'Flores' }))

    const dialog = screen.getByRole('dialog')
    expect(within(dialog).getByText('1 / 2')).toBeInTheDocument()

    await user.click(within(dialog).getByRole('button', { name: 'Tela siguiente' }))

    expect(within(dialog).getByText('2 / 2')).toBeInTheDocument()
    expect(within(dialog).getByRole('heading', { name: 'Corazones' })).toBeInTheDocument()
  })
})
