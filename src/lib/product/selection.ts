import type { Product } from '@/types/generalTypes.ts'
import type { Fabric } from '@/components/products/FabricSelector.tsx'

export type SelectedOptions = Record<string, string | undefined>
export type ProductVariant = Product['variants']['edges'][number]['node']

export interface ProductColor {
  id: string
  name: string | undefined
  hex: string | undefined
  border?: string | undefined
}

export function getVariants(product: Product | null | undefined): ProductVariant[] {
  return (product?.variants?.edges ?? []).map((edge) => edge.node)
}

export function hasMultipleVariants(variants: ProductVariant[]): boolean {
  return variants.length > 1
}

/**
 * Resolves the variant that matches the current selection. Unselected options
 * are ignored, mirroring the original storefront behaviour.
 */
export function resolveSelectedVariant(
  product: Product | null | undefined,
  selectedOptions: SelectedOptions,
  variants: ProductVariant[] = getVariants(product)
): ProductVariant | null {
  if (!hasMultipleVariants(variants)) return variants[0] ?? null

  const options = product?.options ?? []

  return (
    variants.find((variant) => {
      const variantOptions = variant.selectedOptions || []

      return options.every((option) => {
        const optionKey = option.name.toLowerCase()
        const selectedValue = selectedOptions[optionKey]

        if (!selectedValue) return true

        return variantOptions.some(
          (variantOption) =>
            variantOption.name.toLocaleLowerCase() === optionKey && variantOption.value === selectedValue
        )
      })
    }) ?? null
  )
}

export function areAllOptionsSelected(
  product: Product | null | undefined,
  selectedOptions: SelectedOptions
): boolean {
  const options = product?.options ?? []

  return options.length > 0 && options.every((option) => Boolean(selectedOptions[option.name.toLowerCase()]))
}

/**
 * The variant image is only shown when every option is selected and it is
 * different from the featured image.
 */
export function getVariantImageUrl(input: {
  hasVariants: boolean
  allOptionsSelected: boolean
  selectedVariant: ProductVariant | null
  featuredImage?: { url: string } | null
}): string | undefined {
  if (!input.hasVariants || !input.allOptionsSelected) return undefined

  const url = input.selectedVariant?.image?.url
  if (!url || url === input.featuredImage?.url) return undefined

  return url
}

export function getProductColors(product: Product | null | undefined): ProductColor[] {
  const nodes = product?.color?.references?.nodes ?? []

  return nodes
    .filter((node) => node.__typename === 'Metaobject')
    .map((metaobject) => {
      const fields = metaobject.fields ?? []

      return {
        id: metaobject.id,
        name: fields.find((field) => field.key === 'value')?.value,
        hex: fields.find((field) => field.key === 'color')?.value,
        border: fields.find((field) => field.key === 'border')?.value,
      }
    })
}

export function getProductFabrics(
  product: Product | null | undefined,
  gender: 'boy' | 'girl'
): Fabric[] {
  const nodes =
    gender === 'girl'
      ? product?.girlFabrics?.references?.nodes
      : product?.boyFabrics?.references?.nodes

  return (nodes ?? [])
    .filter((node) => node.__typename === 'Metaobject')
    .map((metaobject) => {
      const fields = metaobject.fields ?? []
      const imageReference = fields.find((field) => field.key === 'image')?.reference

      return {
        id: metaobject.id,
        gender: (fields.find((field) => field.key === 'gender')?.value as 'boy' | 'girl') ?? gender,
        name_es: fields.find((field) => field.key === 'name_es')?.value,
        name_en: fields.find((field) => field.key === 'name_en')?.value,
        imageUrl:
          imageReference?.__typename === 'MediaImage' ? imageReference.image?.url : undefined,
      }
    })
}

/** Ids of every fabric metaobject offered by the product. */
export function getProductFabricIds(product: Product | null | undefined): Set<string> {
  const nodes = [
    ...(product?.girlFabrics?.references?.nodes ?? []),
    ...(product?.boyFabrics?.references?.nodes ?? []),
  ]

  return new Set(
    nodes.filter((node) => node.__typename === 'Metaobject').map((node) => node.id)
  )
}

export function isColorAllowed(product: Product | null | undefined, colorId: string): boolean {
  const nodes = product?.color?.references?.nodes ?? []

  return nodes.some((node) => node.__typename === 'Metaobject' && node.id === colorId)
}

export interface FabricsValidation {
  /** True when the whole selection must be dropped. */
  clearAll: boolean
  /** Ids that must be removed one by one. */
  removeIds: string[]
}

/**
 * Decides which stored fabrics are still valid for the given product:
 * products without fabrics must not inherit a previous selection, and
 * selections larger than `fabrics_quantity` or containing fabrics that the
 * product does not offer are trimmed.
 */
export function validateFabricsSelection(
  product: Product | null | undefined,
  storedFabrics: Fabric[]
): FabricsValidation {
  if (storedFabrics.length === 0) return { clearAll: false, removeIds: [] }

  const usesFabrics = product?.useFabrics?.value === 'true'
  const maxAllowed = Math.max(1, parseInt(product?.fabricsQuantity?.value ?? '0', 10))
  const productFabricIds = getProductFabricIds(product)

  if (!usesFabrics || productFabricIds.size === 0) {
    return { clearAll: true, removeIds: [] }
  }

  const overflow = storedFabrics.slice(maxAllowed).map((fabric) => fabric.id)
  const foreign = storedFabrics
    .filter((fabric) => !productFabricIds.has(fabric.id))
    .map((fabric) => fabric.id)

  return { clearAll: false, removeIds: [...new Set([...overflow, ...foreign])] }
}
