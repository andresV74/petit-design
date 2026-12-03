import { beforeEach, describe, expect, it } from 'vitest'
import { getWhatsAppNumber, getWhatsAppUrl, storeUtmParams } from './whatsapp'

function parseUrl(url: string) {
  return new URL(url)
}

describe('getWhatsAppNumber', () => {
  it('returns the store phone number', () => {
    expect(getWhatsAppNumber()).toBe('573218813416')
  })
})

describe('getWhatsAppUrl', () => {
  it('builds a WhatsApp URL with the default Spanish message', () => {
    const url = parseUrl(getWhatsAppUrl())

    expect(url.origin).toBe('https://api.whatsapp.com')
    expect(url.pathname).toBe('/send')
    expect(url.searchParams.get('phone')).toBe('573218813416')
    expect(url.searchParams.get('text')).toContain('Me interesa conocer más')
  })

  it('uses the English default message', () => {
    const url = parseUrl(getWhatsAppUrl({ language: 'en' }))

    expect(url.searchParams.get('text')).toContain("I'm interested")
  })

  it('accepts a custom message and number', () => {
    const url = parseUrl(
      getWhatsAppUrl({ message: 'Hola', whatsAppNumber: '573000000000', language: 'es' })
    )

    expect(url.searchParams.get('phone')).toBe('573000000000')
    expect(url.searchParams.get('text')).toBe('Hola')
  })
})

describe('storeUtmParams', () => {
  beforeEach(() => {
    window.history.replaceState({}, '', '/')
  })

  it('stores UTM parameters in session storage', () => {
    window.history.replaceState({}, '', '/?utm_source=instagram&utm_medium=social')

    storeUtmParams()

    expect(JSON.parse(sessionStorage.getItem('petit_utm') ?? '{}')).toEqual({
      utm_source: 'instagram',
      utm_medium: 'social',
    })
  })

  it('ignores partial or missing UTM parameters', () => {
    window.history.replaceState({}, '', '/?other=1')

    storeUtmParams()

    expect(sessionStorage.getItem('petit_utm')).toBeNull()
  })
})
