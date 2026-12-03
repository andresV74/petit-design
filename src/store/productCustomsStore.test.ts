import { beforeEach, describe, expect, it } from 'vitest'
import { useProductCustomsStore } from './productCustomsStore'

beforeEach(() => {
  useProductCustomsStore.setState({ customs: null })
})

describe('useProductCustomsStore', () => {
  it('starts without customs', () => {
    expect(useProductCustomsStore.getState().customs).toBeNull()
  })

  it('setCustom creates the object on the first call', () => {
    useProductCustomsStore.getState().setCustom({ name: 'Ana' })

    expect(useProductCustomsStore.getState().customs).toEqual({ name: 'Ana' })
  })

  it('setCustom merges with the existing values', () => {
    useProductCustomsStore.getState().setCustom({ name: 'Ana' })
    useProductCustomsStore.getState().setCustom({ observations: 'Sin lazo' })

    expect(useProductCustomsStore.getState().customs).toEqual({
      name: 'Ana',
      observations: 'Sin lazo',
    })
  })

  it('removeCustom deletes only the requested property', () => {
    useProductCustomsStore.getState().setCustom({ name: 'Ana', observations: 'Sin lazo' })
    useProductCustomsStore.getState().removeCustom('name')

    expect(useProductCustomsStore.getState().customs).toEqual({ observations: 'Sin lazo' })
  })

  it('removeCustom keeps null when there are no customs', () => {
    useProductCustomsStore.getState().removeCustom('name')

    expect(useProductCustomsStore.getState().customs).toBeNull()
  })

  it('persists the customs', () => {
    useProductCustomsStore.getState().setCustom({ name: 'Ana' })

    const stored = JSON.parse(localStorage.getItem('customs-storage') ?? '{}')

    expect(stored.state.customs).toEqual({ name: 'Ana' })
  })
})
