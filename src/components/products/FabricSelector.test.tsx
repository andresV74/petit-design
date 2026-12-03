import { beforeEach, describe, expect, it } from 'vitest'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '@/test/utils.tsx'
import { useFabricsStore } from '@/store/fabricsStore.tsx'
import { FabricSelector, type Fabric } from './FabricSelector'

const fabric = (id: string, gender: 'boy' | 'girl', nameEs: string, nameEn: string): Fabric => ({
  id,
  gender,
  name_es: nameEs,
  name_en: nameEn,
  imageUrl: `https://cdn.shopify.com/${id}.jpg`,
})

const girlFabrics = [
  fabric('g1', 'girl', 'Flores', 'Flowers'),
  fabric('g2', 'girl', 'Corazones', 'Hearts'),
]

const boyFabrics = [fabric('b1', 'boy', 'Nubes', 'Clouds')]

beforeEach(() => {
  useFabricsStore.setState({ fabric: null, fabrics: [] })
})

describe('FabricSelector', () => {
  it('asks to pick a gender before showing fabrics', () => {
    renderWithProviders(
      <FabricSelector girlFabrics={girlFabrics} boyFabrics={boyFabrics} />
    )

    expect(
      screen.getByText('👆 Selecciona niño o niña para ver las telas disponibles')
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Niño/ })).toHaveTextContent('(1)')
    expect(screen.getByRole('button', { name: /Niña/ })).toHaveTextContent('(2)')
  })

  it('lists the fabrics of the selected gender', async () => {
    const user = userEvent.setup()

    renderWithProviders(
      <FabricSelector girlFabrics={girlFabrics} boyFabrics={boyFabrics} />
    )

    await user.click(screen.getByRole('button', { name: /Niña/ }))

    expect(screen.getByRole('img', { name: 'Flores' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Corazones' })).toBeInTheDocument()
    expect(screen.queryByRole('img', { name: 'Nubes' })).not.toBeInTheDocument()
  })

  it('selects a single fabric through the zoom dialog', async () => {
    const user = userEvent.setup()

    renderWithProviders(
      <FabricSelector girlFabrics={girlFabrics} boyFabrics={boyFabrics} />
    )

    await user.click(screen.getByRole('button', { name: /Niña/ }))
    await user.click(screen.getByRole('img', { name: 'Flores' }))
    await user.click(screen.getByRole('button', { name: 'Seleccionar esta tela' }))

    expect(useFabricsStore.getState().fabrics.map((item) => item.id)).toEqual(['g1'])
    expect(screen.getByRole('button', { name: 'Quitar tela: Flores' })).toBeInTheDocument()
  })

  it('replaces the selection in single fabric mode', async () => {
    const user = userEvent.setup()

    renderWithProviders(
      <FabricSelector girlFabrics={girlFabrics} boyFabrics={boyFabrics} />
    )

    await user.click(screen.getByRole('button', { name: /Niña/ }))
    await user.click(screen.getByRole('img', { name: 'Flores' }))
    await user.click(screen.getByRole('button', { name: 'Seleccionar esta tela' }))

    await user.click(screen.getByRole('img', { name: 'Corazones' }))
    await user.click(screen.getByRole('button', { name: 'Seleccionar esta tela' }))

    expect(useFabricsStore.getState().fabrics.map((item) => item.id)).toEqual(['g2'])
  })

  it('accumulates fabrics up to the maximum in multi fabric mode', async () => {
    const user = userEvent.setup()

    renderWithProviders(
      <FabricSelector girlFabrics={girlFabrics} boyFabrics={boyFabrics} maxFabrics={2} />
    )

    expect(screen.getByText('0 / 2')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Niña/ }))
    await user.click(screen.getByRole('img', { name: 'Flores' }))
    await user.click(screen.getByRole('button', { name: 'Seleccionar esta tela' }))
    await user.click(screen.getByRole('img', { name: 'Corazones' }))
    await user.click(screen.getByRole('button', { name: 'Seleccionar esta tela' }))

    expect(useFabricsStore.getState().fabrics.map((item) => item.id)).toEqual(['g1', 'g2'])
    expect(screen.getAllByText('2 / 2').length).toBeGreaterThan(0)
    expect(screen.getByText('Puedes seleccionar hasta 2 telas')).toBeInTheDocument()
  })

  it('removes a selected fabric', async () => {
    const user = userEvent.setup()

    renderWithProviders(
      <FabricSelector girlFabrics={girlFabrics} boyFabrics={boyFabrics} maxFabrics={2} />
    )

    await user.click(screen.getByRole('button', { name: /Niña/ }))
    await user.click(screen.getByRole('img', { name: 'Flores' }))
    await user.click(screen.getByRole('button', { name: 'Seleccionar esta tela' }))

    await user.click(screen.getByRole('button', { name: 'Quitar tela: Flores' }))

    expect(useFabricsStore.getState().fabrics).toEqual([])
  })

  it('navigates between fabrics inside the zoom dialog', async () => {
    const user = userEvent.setup()

    renderWithProviders(
      <FabricSelector girlFabrics={girlFabrics} boyFabrics={boyFabrics} />
    )

    await user.click(screen.getByRole('button', { name: /Niña/ }))
    await user.click(screen.getByRole('img', { name: 'Flores' }))

    expect(screen.getByText('1 / 2')).toBeInTheDocument()

    const dialog = screen.getByRole('dialog')

    await user.click(within(dialog).getByRole('button', { name: 'Tela siguiente' }))

    expect(screen.getByText('2 / 2')).toBeInTheDocument()
    expect(within(dialog).getByRole('heading', { name: 'Corazones' })).toBeInTheDocument()
  })
})
