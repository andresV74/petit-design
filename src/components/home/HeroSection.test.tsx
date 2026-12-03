import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, screen } from '@testing-library/react'
import { renderWithProviders } from '@/test/utils.tsx'
import { useHomeBanner } from '@/hooks/useHomeBanner.ts'
import { HeroSection } from './HeroSection'

vi.mock('@/hooks/useHomeBanner.ts', () => ({
  useHomeBanner: vi.fn(),
}))

const mockedUseHomeBanner = vi.mocked(useHomeBanner)

type BannerState = ReturnType<typeof useHomeBanner>

function mockBanner(state: Partial<BannerState>) {
  mockedUseHomeBanner.mockReturnValue({
    imagesData: null,
    loading: false,
    error: null,
    ...state,
  } as BannerState)
}

const banner = (id: string, url: string) => ({
  id,
  imagen: { reference: { __typename: 'MediaImage', image: { url } } },
})

afterEach(() => {
  vi.useRealTimers()
})

describe('HeroSection', () => {
  it('shows a single static image when there is only one banner', () => {
    mockBanner({ imagesData: [banner('b1', 'https://cdn/1.jpg')] })

    const { container } = renderWithProviders(<HeroSection />)

    const images = container.querySelectorAll('img')

    expect(images).toHaveLength(1)
    expect(images[0]).toHaveAttribute('src', 'https://cdn/1.jpg')
  })

  it('falls back to the default image when there are no banners', () => {
    mockBanner({ imagesData: [] })

    const { container } = renderWithProviders(<HeroSection />)

    expect(container.querySelector('img')).toHaveAttribute('src', '/hero-banner.webp')
  })

  it('falls back to the default image on error', () => {
    mockBanner({ error: new Error('boom') })

    const { container } = renderWithProviders(<HeroSection />)

    expect(container.querySelector('img')).toHaveAttribute('src', '/hero-banner.webp')
  })

  it('renders a fade carousel and advances every 5 seconds', async () => {
    vi.useFakeTimers()

    mockBanner({
      imagesData: [banner('b1', 'https://cdn/1.jpg'), banner('b2', 'https://cdn/2.jpg')],
    })

    const { container } = renderWithProviders(<HeroSection />)

    const images = [...container.querySelectorAll('img')]

    expect(images).toHaveLength(2)
    expect(images[0].className).toContain('opacity-100')
    expect(images[1].className).toContain('opacity-0')
    expect(images[1]).toHaveAttribute('aria-hidden', 'true')

    await act(async () => {
      await vi.advanceTimersByTimeAsync(5000)
    })

    expect(images[0].className).toContain('opacity-0')
    expect(images[1].className).toContain('opacity-100')
    expect(images[1]).toHaveAttribute('aria-hidden', 'false')
  })

  it('cycles back to the first banner', async () => {
    vi.useFakeTimers()

    mockBanner({
      imagesData: [banner('b1', 'https://cdn/1.jpg'), banner('b2', 'https://cdn/2.jpg')],
    })

    const { container } = renderWithProviders(<HeroSection />)
    const images = [...container.querySelectorAll('img')]

    await act(async () => {
      await vi.advanceTimersByTimeAsync(10000)
    })

    expect(images[0].className).toContain('opacity-100')
    expect(images[1].className).toContain('opacity-0')
  })

  it('shows the loading indicator while banners are loading', () => {
    mockBanner({ loading: true })

    renderWithProviders(<HeroSection />)

    expect(screen.getByText('Cargando imágenes')).toBeInTheDocument()
  })
})
