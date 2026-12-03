import { describe, expect, it } from 'vitest'
import type { Fabric } from '@/components/products/FabricSelector.tsx'
import { buildCartAttributes, buildWhatsAppOrderMessage } from './cartAttributes'

const fabric = (overrides: Partial<Fabric> = {}): Fabric => ({
  id: 'fabric-1',
  gender: 'girl',
  name_es: 'Flores',
  name_en: 'Flowers',
  imageUrl: undefined,
  ...overrides,
})

describe('buildCartAttributes', () => {
  it('builds every attribute', () => {
    expect(
      buildCartAttributes({
        babyName: ' Ana ',
        storedName: 'Ana',
        colorName: 'rosa',
        font: 'Clásica',
        fabrics: [fabric(), fabric({ id: 'fabric-2', name_es: 'Nubes' })],
        observations: 'Sin lazo',
      })
    ).toEqual({
      baby_name: 'Ana',
      selected_color: 'rosa',
      selected_font: 'Clásica',
      selected_fabric: 'Flores / Nubes',
      observations: 'Sin lazo',
    })
  })

  it('falls back to the stored name', () => {
    expect(buildCartAttributes({ babyName: '   ', storedName: 'Lucía' })).toEqual({
      baby_name: 'Lucía',
    })
  })

  it('always includes baby_name, even when empty', () => {
    expect(buildCartAttributes({ babyName: '' })).toEqual({ baby_name: '' })
  })

  it('skips empty fabric names', () => {
    expect(
      buildCartAttributes({
        babyName: 'Ana',
        fabrics: [fabric({ name_es: undefined })],
      })
    ).toEqual({ baby_name: 'Ana' })
  })

  it('ignores empty optional values', () => {
    expect(
      buildCartAttributes({
        babyName: 'Ana',
        colorName: '',
        font: '',
        observations: '',
        fabrics: [],
      })
    ).toEqual({ baby_name: 'Ana' })
  })
})

describe('buildWhatsAppOrderMessage', () => {
  const baseInput = {
    language: 'es' as const,
    productTitle: 'Conjunto Rosa',
    productTitleEn: 'Pink Set',
    productUrl: 'https://petitdesign.co/producto/conjunto-rosa',
    variant: { title: '0-3M' },
    variantPrice: 150000,
    basePrice: 150000,
    babyName: 'Ana',
    storedName: 'Ana',
    colorLabel: 'Rosa',
    font: 'Clásica',
    fabricNames: 'Flores',
    observations: 'Sin lazo',
  }

  it('includes the variant and its price in Spanish', () => {
    const message = buildWhatsAppOrderMessage(baseInput)

    expect(message).toContain('¡Hola! Me gustaría hacer un pedido:')
    expect(message).toContain('📦 *Producto:* Conjunto Rosa')
    expect(message).toContain('🔗 *Ver producto:* https://petitdesign.co/producto/conjunto-rosa')
    expect(message).toContain('🛒 *Variante:* 0-3M')
    expect(message).toContain('💰 *Precio:*')
    expect(message).toContain('👶 Nombre del bebé: Ana')
    expect(message).toContain('🎨 Color del bordado: Rosa')
    expect(message).toContain('✍️ Tipo de letra: Clásica')
    expect(message).toContain('🧵 Tela: Flores')
    expect(message).toContain('📝 Observaciones: Sin lazo')
    expect(message).toContain('¡Gracias!')
  })

  it('uses the base price when the variant is the default one', () => {
    const message = buildWhatsAppOrderMessage({
      ...baseInput,
      variant: { title: 'Default Title' },
      basePrice: 99000,
    })

    expect(message).not.toContain('Variante:')
    expect(message).toContain('💰 *Precio:*')
    expect(message).toContain('99')
  })

  it('builds the English message', () => {
    const message = buildWhatsAppOrderMessage({
      ...baseInput,
      language: 'en',
      storedName: undefined,
      babyName: '',
      observations: undefined,
    })

    expect(message).toContain('Hello! I would like to place an order:')
    expect(message).toContain('📦 *Product:* Pink Set')
    expect(message).toContain('🛒 *Variant:* 0-3M')
    expect(message).toContain("👶 Baby's name: To be defined")
    expect(message).toContain('🎨 Embroidery color: Rosa')
    expect(message).toContain('✍️ Font type: Clásica')
    expect(message).toContain('Fabric: Flores')
    expect(message).toContain('📝 Observations: None')
    expect(message).toContain('Thank you!')
  })

  it('defaults the Spanish observations to Ninguna', () => {
    const message = buildWhatsAppOrderMessage({ ...baseInput, observations: undefined })

    expect(message).toContain('📝 Observaciones: Ninguna')
  })

  it('uses the stored name for Spanish and the typed name for English', () => {
    const spanish = buildWhatsAppOrderMessage({ ...baseInput, storedName: 'Lucía', babyName: 'Ana' })
    const english = buildWhatsAppOrderMessage({
      ...baseInput,
      language: 'en',
      storedName: 'Lucía',
      babyName: 'Ana',
    })

    expect(spanish).toContain('👶 Nombre del bebé: Lucía')
    expect(english).toContain("👶 Baby's name: Ana")
  })
})
