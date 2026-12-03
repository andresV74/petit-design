import { describe, expect, it } from 'vitest'
import {
  MAX_QUANTITY,
  MIN_QUANTITY,
  computeCharacterPrice,
  computeProductPrice,
  computeUnitPrice,
  normalizeQuantity,
  resolveCartQuantity,
} from './pricing'

const money = (amount: string, currencyCode = 'COP') => ({ amount, currencyCode })

describe('normalizeQuantity', () => {
  it('keeps values inside the allowed range', () => {
    expect(normalizeQuantity('1')).toBe(1)
    expect(normalizeQuantity('3')).toBe(3)
    expect(normalizeQuantity(4)).toBe(4)
  })

  it('clamps below the minimum', () => {
    expect(normalizeQuantity('0')).toBe(MIN_QUANTITY)
    expect(normalizeQuantity('-5')).toBe(MIN_QUANTITY)
  })

  it('clamps above the maximum', () => {
    expect(normalizeQuantity('9')).toBe(MAX_QUANTITY)
    expect(normalizeQuantity(100)).toBe(MAX_QUANTITY)
  })

  it('falls back to the minimum for empty or invalid input', () => {
    expect(normalizeQuantity('')).toBe(MIN_QUANTITY)
    expect(normalizeQuantity('abc')).toBe(MIN_QUANTITY)
  })
})

describe('computeUnitPrice', () => {
  it('prefers the variant price', () => {
    expect(computeUnitPrice(money('160000'), money('150000'))).toEqual(money('160000'))
  })

  it('falls back to the base price', () => {
    expect(computeUnitPrice(null, money('150000'))).toEqual(money('150000'))
  })

  it('returns null when there is no price at all', () => {
    expect(computeUnitPrice(null, undefined)).toBeNull()
  })
})

describe('computeProductPrice', () => {
  it('multiplies the unit price by the quantity', () => {
    expect(computeProductPrice(money('150000'), 3)).toBe(450000)
  })

  it('returns 0 without a price', () => {
    expect(computeProductPrice(null, 3)).toBe(0)
  })
})

describe('computeCharacterPrice', () => {
  it('charges once per character of the trimmed name', () => {
    expect(computeCharacterPrice(money('1000'), 'Ana')).toEqual(money('3000.00'))
  })

  it('ignores leading and trailing whitespace', () => {
    expect(computeCharacterPrice(money('1000'), '  Ana  ')).toEqual(money('3000.00'))
  })

  it('returns null for an empty name', () => {
    expect(computeCharacterPrice(money('1000'), '   ')).toBeNull()
  })

  it('returns null without a price', () => {
    expect(computeCharacterPrice(null, 'Ana')).toBeNull()
  })
})

describe('resolveCartQuantity', () => {
  it('uses the name length for character priced products', () => {
    expect(
      resolveCartQuantity({ isCharacterPriced: true, babyName: '  Ana ', productQuantity: 4 })
    ).toBe(3)
  })

  it('returns null for character priced products without a name', () => {
    expect(
      resolveCartQuantity({ isCharacterPriced: true, babyName: '   ', productQuantity: 1 })
    ).toBeNull()
  })

  it('uses the normalized quantity for regular products', () => {
    expect(
      resolveCartQuantity({ isCharacterPriced: false, babyName: '', productQuantity: 9 })
    ).toBe(MAX_QUANTITY)
  })
})
