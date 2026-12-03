import type { Fabric } from '@/components/products/FabricSelector.tsx'
import { formatPrice } from '@/components/utils/formatPrice.ts'

export interface CartAttributeInput {
  babyName: string
  storedName?: string
  colorName?: string
  font?: string
  fabrics?: Fabric[]
  observations?: string
}

/**
 * Attributes sent to Shopify when a personalized product is added to the cart.
 */
export function buildCartAttributes(input: CartAttributeInput): Record<string, string> | undefined {
  const trimmedName = input.babyName.trim()
  const attributes: Record<string, string> = {
    baby_name: trimmedName ? trimmedName : (input.storedName ?? ''),
  }

  if (input.colorName) attributes.selected_color = input.colorName
  if (input.font) attributes.selected_font = input.font

  if (input.fabrics && input.fabrics.length > 0) {
    const fabricNames = input.fabrics
      .map((fabric) => fabric.name_es ?? '')
      .filter(Boolean)
      .join(' / ')

    if (fabricNames) attributes.selected_fabric = fabricNames
  }

  if (input.observations) attributes.observations = input.observations

  return Object.keys(attributes).length > 0 ? attributes : undefined
}

export interface WhatsAppOrderInput {
  language: 'es' | 'en'
  productTitle: string
  productTitleEn?: string
  productUrl: string
  variant?: { title: string } | null
  variantPrice: number
  basePrice: number
  babyName: string
  storedName?: string
  colorLabel: string
  font?: string
  fabricNames: string
  observations?: string
}

/**
 * Builds the bilingual WhatsApp order message for a product.
 */
export function buildWhatsAppOrderMessage(input: WhatsAppOrderInput): string {
  const isSpanish = input.language === 'es'

  const lines = isSpanish
    ? [
        '¡Hola! Me gustaría hacer un pedido:',
        '',
        `📦 *Producto:* ${input.productTitle}`,
        `🔗 *Ver producto:* ${input.productUrl}`,
      ]
    : [
        'Hello! I would like to place an order:',
        '',
        `📦 *Product:* ${input.productTitleEn}`,
        `🔗 *View product:* ${input.productUrl}`,
      ]

  if (input.variant?.title !== 'Default Title') {
    lines.push('')
    lines.push(isSpanish ? `🛒 *Variante:* ${input.variant?.title}` : `🛒 *Variant:* ${input.variant?.title}`)
    lines.push(
      isSpanish
        ? `💰 *Precio:* ${formatPrice(input.variantPrice)}`
        : `💰 *Price:* ${formatPrice(input.variantPrice)}`
    )
  } else {
    lines.push(
      isSpanish
        ? `💰 *Precio:* ${formatPrice(input.basePrice)}`
        : `💰 *Price:* ${formatPrice(input.basePrice)}`
    )
  }

  lines.push('')
  lines.push(isSpanish ? '✨ *Personalización:*' : '✨ *Personalization:*')
  lines.push(
    isSpanish
      ? `👶 Nombre del bebé: ${input.storedName || 'Por definir'}`
      : `👶 Baby's name: ${input.babyName || 'To be defined'}`
  )
  lines.push(
    isSpanish
      ? `🎨 Color del bordado: ${input.colorLabel}`
      : `🎨 Embroidery color: ${input.colorLabel}`
  )
  lines.push(isSpanish ? `✍️ Tipo de letra: ${input.font}` : `✍️ Font type: ${input.font}`)
  lines.push(isSpanish ? `🧵 Tela: ${input.fabricNames}` : `Fabric: ${input.fabricNames}`)
  lines.push('')
  lines.push(
    isSpanish
      ? `📝 Observaciones: ${input.observations || 'Ninguna'}`
      : `📝 Observations: ${input.observations || 'None'}`
  )
  lines.push('')
  lines.push(isSpanish ? '¡Gracias!' : 'Thank you!')

  return lines.join('\n')
}
