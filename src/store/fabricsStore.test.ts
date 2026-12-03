import { beforeEach, describe, expect, it } from 'vitest'
import type { Fabric } from '@/components/products/FabricSelector.tsx'
import { useFabricsStore } from './fabricsStore'

const fabric = (id: string, gender: 'boy' | 'girl' = 'girl'): Fabric => ({
  id,
  gender,
  name_es: id,
  name_en: id,
  imageUrl: undefined,
})

beforeEach(() => {
  useFabricsStore.setState({ fabric: null, fabrics: [] })
})

describe('useFabricsStore', () => {
  it('starts empty', () => {
    expect(useFabricsStore.getState().fabrics).toEqual([])
    expect(useFabricsStore.getState().fabric).toBeNull()
  })

  it('setFabric replaces the whole selection', () => {
    useFabricsStore.getState().setFabric(fabric('f1'))
    useFabricsStore.getState().setFabric(fabric('f2'))

    expect(useFabricsStore.getState().fabrics.map((item) => item.id)).toEqual(['f2'])
    expect(useFabricsStore.getState().fabric?.id).toBe('f2')
  })

  it('toggleFabric adds and removes a fabric', () => {
    useFabricsStore.getState().toggleFabric(fabric('f1'), 2)
    useFabricsStore.getState().toggleFabric(fabric('f2'), 2)

    expect(useFabricsStore.getState().fabrics.map((item) => item.id)).toEqual(['f1', 'f2'])

    useFabricsStore.getState().toggleFabric(fabric('f1'), 2)

    expect(useFabricsStore.getState().fabrics.map((item) => item.id)).toEqual(['f2'])
    expect(useFabricsStore.getState().fabric?.id).toBe('f2')
  })

  it('toggleFabric respects the maximum', () => {
    useFabricsStore.getState().toggleFabric(fabric('f1'), 2)
    useFabricsStore.getState().toggleFabric(fabric('f2'), 2)
    useFabricsStore.getState().toggleFabric(fabric('f3'), 2)

    expect(useFabricsStore.getState().fabrics.map((item) => item.id)).toEqual(['f1', 'f2'])
  })

  it('removeFabric keeps the first remaining fabric as the main one', () => {
    useFabricsStore.getState().toggleFabric(fabric('f1'), 3)
    useFabricsStore.getState().toggleFabric(fabric('f2'), 3)

    useFabricsStore.getState().removeFabric('f1')

    expect(useFabricsStore.getState().fabrics.map((item) => item.id)).toEqual(['f2'])
    expect(useFabricsStore.getState().fabric?.id).toBe('f2')
  })

  it('removeFabric leaves null when nothing remains', () => {
    useFabricsStore.getState().setFabric(fabric('f1'))
    useFabricsStore.getState().removeFabric('f1')

    expect(useFabricsStore.getState().fabrics).toEqual([])
    expect(useFabricsStore.getState().fabric).toBeNull()
  })

  it('clearFabric empties the selection', () => {
    useFabricsStore.getState().setFabric(fabric('f1'))
    useFabricsStore.getState().clearFabric()

    expect(useFabricsStore.getState().fabrics).toEqual([])
    expect(useFabricsStore.getState().fabric).toBeNull()
  })

  it('persists the selection in localStorage', () => {
    useFabricsStore.getState().setFabric(fabric('f1'))

    const stored = JSON.parse(localStorage.getItem('fabric-storage') ?? '{}')

    expect(stored.state.fabrics.map((item: Fabric) => item.id)).toEqual(['f1'])
    expect(stored.version).toBe(2)
  })

  it('migrates a v1 single fabric into the fabrics array', async () => {
    localStorage.setItem(
      'fabric-storage',
      JSON.stringify({ state: { fabric: fabric('legacy') }, version: 1 })
    )

    await useFabricsStore.persist.rehydrate()

    expect(useFabricsStore.getState().fabrics.map((item) => item.id)).toEqual(['legacy'])
    expect(useFabricsStore.getState().fabric?.id).toBe('legacy')
  })
})
