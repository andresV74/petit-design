import { describe, expect, it } from 'vitest'
import type { Product } from '@/types/generalTypes.ts'
import type { Fabric } from '@/components/products/FabricSelector.tsx'
import {
  areAllOptionsSelected,
  getProductColors,
  getProductFabricIds,
  getProductFabrics,
  getVariantImageUrl,
  getVariants,
  hasMultipleVariants,
  isColorAllowed,
  resolveSelectedVariant,
  validateFabricsSelection,
} from './selection'

function makeProduct(overrides: Record<string, unknown> = {}): Product {
  return {
    id: 'product-1',
    title: 'Conjunto',
    description: '',
    descriptionHtml: '',
    handle: 'conjunto',
    collections: { edges: [] },
    options: [{ id: 'opt-size', name: 'Talla', values: ['0-3M', '3-6M'] }],
    variants: {
      edges: [
        {
          node: {
            id: 'variant-1',
            title: '0-3M',
            image: { url: 'https://cdn/1.jpg' },
            selectedOptions: [{ name: 'Talla', value: '0-3M' }],
            price: { amount: '100', currencyCode: 'COP' },
          },
        },
        {
          node: {
            id: 'variant-2',
            title: '3-6M',
            image: { url: 'https://cdn/2.jpg' },
            selectedOptions: [{ name: 'Talla', value: '3-6M' }],
            price: { amount: '200', currencyCode: 'COP' },
          },
        },
      ],
    },
    priceRange: { minVariantPrice: { amount: '100', currencyCode: 'COP' } },
    ...overrides,
  } as unknown as Product
}

const fabric = (id: string): Fabric => ({
  id,
  gender: 'girl',
  name_es: id,
  name_en: id,
  imageUrl: undefined,
})

describe('getVariants / hasMultipleVariants', () => {
  it('maps variant edges to nodes', () => {
    expect(getVariants(makeProduct()).map((variant) => variant.id)).toEqual([
      'variant-1',
      'variant-2',
    ])
  })

  it('detects multiple variants', () => {
    expect(hasMultipleVariants(getVariants(makeProduct()))).toBe(true)
    expect(
      hasMultipleVariants(getVariants(makeProduct({ variants: { edges: [] } })))
    ).toBe(false)
  })

  it('handles a null product', () => {
    expect(getVariants(null)).toEqual([])
  })
})

describe('resolveSelectedVariant', () => {
  it('returns the only variant when there is no choice', () => {
    const single = makeProduct({
      options: [],
      variants: {
        edges: [
          {
            node: {
              id: 'only',
              title: 'Default Title',
              selectedOptions: [],
              price: { amount: '100', currencyCode: 'COP' },
            },
          },
        ],
      },
    })

    expect(resolveSelectedVariant(single, {})?.id).toBe('only')
  })

  it('returns the first variant when nothing is selected yet', () => {
    expect(resolveSelectedVariant(makeProduct(), {})?.id).toBe('variant-1')
  })

  it('matches the selected option', () => {
    expect(resolveSelectedVariant(makeProduct(), { talla: '3-6M' })?.id).toBe('variant-2')
  })

  it('returns null when no variant matches', () => {
    expect(resolveSelectedVariant(makeProduct(), { talla: '9-12M' })).toBeNull()
  })
})

describe('areAllOptionsSelected', () => {
  it('is false without a selection', () => {
    expect(areAllOptionsSelected(makeProduct(), {})).toBe(false)
  })

  it('is true when every option has a value', () => {
    expect(areAllOptionsSelected(makeProduct(), { talla: '0-3M' })).toBe(true)
  })

  it('is false when the product has no options', () => {
    expect(areAllOptionsSelected(makeProduct({ options: [] }), {})).toBe(false)
  })
})

describe('getVariantImageUrl', () => {
  const selectedVariant = getVariants(makeProduct())[1]

  it('is undefined when the product has no variants', () => {
    expect(
      getVariantImageUrl({
        hasVariants: false,
        allOptionsSelected: true,
        selectedVariant,
        featuredImage: { url: 'https://cdn/featured.jpg' },
      })
    ).toBeUndefined()
  })

  it('is undefined when options are not fully selected', () => {
    expect(
      getVariantImageUrl({
        hasVariants: true,
        allOptionsSelected: false,
        selectedVariant,
        featuredImage: { url: 'https://cdn/featured.jpg' },
      })
    ).toBeUndefined()
  })

  it('is undefined when the variant image equals the featured image', () => {
    expect(
      getVariantImageUrl({
        hasVariants: true,
        allOptionsSelected: true,
        selectedVariant,
        featuredImage: { url: 'https://cdn/2.jpg' },
      })
    ).toBeUndefined()
  })

  it('returns the variant image when it is different', () => {
    expect(
      getVariantImageUrl({
        hasVariants: true,
        allOptionsSelected: true,
        selectedVariant,
        featuredImage: { url: 'https://cdn/featured.jpg' },
      })
    ).toBe('https://cdn/2.jpg')
  })
})

describe('getProductColors', () => {
  it('maps metaobject fields', () => {
    const product = makeProduct({
      color: {
        references: {
          nodes: [
            {
              __typename: 'Metaobject',
              id: 'color-1',
              type: 'color',
              fields: [
                { key: 'value', value: 'rosa' },
                { key: 'color', value: '#fff' },
                { key: 'border', value: '#000' },
              ],
            },
            { __typename: 'Product', id: 'ignored', fields: [] },
          ],
        },
      },
    })

    expect(getProductColors(product)).toEqual([
      { id: 'color-1', name: 'rosa', hex: '#fff', border: '#000' },
    ])
  })

  it('returns an empty list without colors', () => {
    expect(getProductColors(makeProduct())).toEqual([])
  })
})

describe('getProductFabrics', () => {
  it('maps girl fabrics', () => {
    const product = makeProduct({
      girlFabrics: {
        references: {
          nodes: [
            {
              __typename: 'Metaobject',
              id: 'fabric-1',
              type: 'fabric',
              fields: [
                { key: 'gender', value: 'girl' },
                { key: 'name_es', value: 'Flores' },
                { key: 'name_en', value: 'Flowers' },
                {
                  key: 'image',
                  value: '',
                  reference: { __typename: 'MediaImage', image: { url: 'https://cdn/f.jpg' } },
                },
              ],
            },
          ],
        },
      },
    })

    expect(getProductFabrics(product, 'girl')).toEqual([
      {
        id: 'fabric-1',
        gender: 'girl',
        name_es: 'Flores',
        name_en: 'Flowers',
        imageUrl: 'https://cdn/f.jpg',
      },
    ])
    expect(getProductFabrics(product, 'boy')).toEqual([])
  })
})

describe('getProductFabricIds', () => {
  it('joins girl and boy fabrics', () => {
    const product = makeProduct({
      girlFabrics: { references: { nodes: [{ __typename: 'Metaobject', id: 'g1', fields: [] }] } },
      boyFabrics: { references: { nodes: [{ __typename: 'Metaobject', id: 'b1', fields: [] }] } },
    })

    expect([...getProductFabricIds(product)].sort()).toEqual(['b1', 'g1'])
  })
})

describe('isColorAllowed', () => {
  const product = makeProduct({
    color: { references: { nodes: [{ __typename: 'Metaobject', id: 'color-1', fields: [] }] } },
  })

  it('accepts colors offered by the product', () => {
    expect(isColorAllowed(product, 'color-1')).toBe(true)
  })

  it('rejects colors from another product', () => {
    expect(isColorAllowed(product, 'color-9')).toBe(false)
  })
})

describe('validateFabricsSelection', () => {
  const product = makeProduct({
    useFabrics: { value: 'true' },
    fabricsQuantity: { value: '2' },
    girlFabrics: {
      references: {
        nodes: [
          { __typename: 'Metaobject', id: 'f1', fields: [] },
          { __typename: 'Metaobject', id: 'f2', fields: [] },
          { __typename: 'Metaobject', id: 'f3', fields: [] },
        ],
      },
    },
  })

  it('does nothing without a stored selection', () => {
    expect(validateFabricsSelection(product, [])).toEqual({ clearAll: false, removeIds: [] })
  })

  it('clears everything when the product does not use fabrics', () => {
    const noFabrics = makeProduct({ useFabrics: { value: 'false' } })

    expect(validateFabricsSelection(noFabrics, [fabric('f1')])).toEqual({
      clearAll: true,
      removeIds: [],
    })
  })

  it('clears everything when the product has no fabrics', () => {
    expect(validateFabricsSelection(makeProduct(), [fabric('f1')])).toEqual({
      clearAll: true,
      removeIds: [],
    })
  })

  it('keeps a valid selection', () => {
    expect(validateFabricsSelection(product, [fabric('f1'), fabric('f2')])).toEqual({
      clearAll: false,
      removeIds: [],
    })
  })

  it('removes fabrics beyond the allowed quantity', () => {
    expect(
      validateFabricsSelection(product, [fabric('f1'), fabric('f2'), fabric('f3')])
    ).toEqual({ clearAll: false, removeIds: ['f3'] })
  })

  it('removes fabrics that the product does not offer', () => {
    expect(validateFabricsSelection(product, [fabric('f1'), fabric('unknown')])).toEqual({
      clearAll: false,
      removeIds: ['unknown'],
    })
  })

  it('does not duplicate ids when a fabric is both overflowing and foreign', () => {
    expect(
      validateFabricsSelection(product, [fabric('f1'), fabric('f2'), fabric('unknown')])
    ).toEqual({ clearAll: false, removeIds: ['unknown'] })
  })
})
