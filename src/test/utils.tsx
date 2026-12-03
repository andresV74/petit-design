import { render, type RenderOptions } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import type { ReactElement, ReactNode } from 'react'
import { LanguageProvider } from '@/lib/i18n.tsx'

interface ProvidersOptions extends Omit<RenderOptions, 'wrapper'> {
  route?: string
}

/**
 * Renders a component with the providers it needs (router + i18n).
 */
export function renderWithProviders(ui: ReactElement, { route = '/', ...options }: ProvidersOptions = {}) {
  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <MemoryRouter initialEntries={[route]}>
        <LanguageProvider>{children}</LanguageProvider>
      </MemoryRouter>
    )
  }

  return render(ui, { wrapper: Wrapper, ...options })
}
