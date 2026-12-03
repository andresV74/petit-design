import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LanguageProvider, useLanguage } from './i18n'

function Probe({ translationKey = 'nav.home' }: { translationKey?: string }) {
  const { language, setLanguage, t } = useLanguage()

  return (
    <div>
      <span data-testid="language">{language}</span>
      <span data-testid="translation">{t(translationKey)}</span>
      <button onClick={() => setLanguage(language === 'es' ? 'en' : 'es')}>toggle</button>
    </div>
  )
}

describe('LanguageProvider', () => {
  it('defaults to Spanish', () => {
    render(
      <LanguageProvider>
        <Probe />
      </LanguageProvider>
    )

    expect(screen.getByTestId('language')).toHaveTextContent('es')
    expect(screen.getByTestId('translation')).toHaveTextContent('Inicio')
  })

  it('reads the saved language from localStorage', () => {
    localStorage.setItem('petit-design-lang', 'en')

    render(
      <LanguageProvider>
        <Probe />
      </LanguageProvider>
    )

    expect(screen.getByTestId('language')).toHaveTextContent('en')
    expect(screen.getByTestId('translation')).toHaveTextContent('Home')
  })

  it('switches language and persists the choice', async () => {
    const user = userEvent.setup()

    render(
      <LanguageProvider>
        <Probe />
      </LanguageProvider>
    )

    await user.click(screen.getByRole('button', { name: 'toggle' }))

    expect(screen.getByTestId('language')).toHaveTextContent('en')
    expect(screen.getByTestId('translation')).toHaveTextContent('Home')
    expect(localStorage.getItem('petit-design-lang')).toBe('en')
  })

  it('falls back to the key and warns when a translation is missing', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    render(
      <LanguageProvider>
        <Probe translationKey="missing.key" />
      </LanguageProvider>
    )

    expect(screen.getByTestId('translation')).toHaveTextContent('missing.key')
    expect(warn).toHaveBeenCalledWith('Missing translation for key: missing.key')
  })
})

describe('useLanguage', () => {
  it('throws when used outside the provider', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})

    expect(() => render(<Probe />)).toThrow('useLanguage must be used within a LanguageProvider')

    consoleError.mockRestore()
  })
})
