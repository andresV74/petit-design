export interface Money {
  amount: string
  currencyCode: string
}

export const MIN_QUANTITY = 1
export const MAX_QUANTITY = 5

/**
 * Clamps any user input into the allowed quantity range.
 * Empty or non numeric values fall back to the minimum.
 */
export function normalizeQuantity(raw: string | number): number {
  const parsed = typeof raw === 'number' ? raw : parseInt(raw, 10)

  if (Number.isNaN(parsed)) return MIN_QUANTITY

  return Math.min(MAX_QUANTITY, Math.max(MIN_QUANTITY, parsed))
}

/**
 * The price of a unit is the selected variant price, falling back to the
 * product's minimum price when no variant is selected.
 */
export function computeUnitPrice(
  variantPrice: Money | null | undefined,
  baseMinPrice: Money | null | undefined
): Money | null {
  return variantPrice || baseMinPrice || null
}

/** Total price for a number of units. */
export function computeProductPrice(pricePerUnit: Money | null | undefined, quantity: number): number {
  if (!pricePerUnit) return 0

  return parseInt(String(pricePerUnit.amount ?? 0), 10) * quantity
}

/**
 * Products priced per character charge once per non whitespace character
 * of the baby's name.
 */
export function computeCharacterPrice(pricePerUnit: Money | null | undefined, name: string): Money | null {
  if (!pricePerUnit) return null

  const characters = name.trim().length
  if (characters === 0) return null

  return {
    amount: (Number(pricePerUnit.amount) * characters).toFixed(2),
    currencyCode: pricePerUnit.currencyCode,
  }
}

/**
 * Quantity to add to the cart. Character priced products use the length of
 * the name and are invalid without one. Returns null when nothing can be added.
 */
export function resolveCartQuantity(input: {
  isCharacterPriced: boolean
  babyName: string
  productQuantity: number
}): number | null {
  if (input.isCharacterPriced) {
    const characters = input.babyName.trim().length

    return characters === 0 ? null : characters
  }

  return normalizeQuantity(input.productQuantity)
}
