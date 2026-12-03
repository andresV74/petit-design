import { describe, expect, it, vi } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '@/test/utils.tsx'
import { ContactForm } from './ContactForm'

describe('ContactForm', () => {
  it('renders the home variant with product and gender fields', () => {
    renderWithProviders(<ContactForm />, { route: '/' })

    expect(screen.getByText('Atención personalizada')).toBeInTheDocument()
    expect(screen.getByLabelText('Nombre')).toBeInTheDocument()
    expect(screen.getByLabelText('Número de contacto')).toBeInTheDocument()
    expect(screen.getByLabelText(/Tienes algún producto de interés/)).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: /Niña/ })).toBeChecked()
    expect(screen.queryByLabelText('Correo electrónico')).not.toBeInTheDocument()
  })

  it('renders the contact variant with the email field instead of product and gender', () => {
    renderWithProviders(<ContactForm />, { route: '/contacto' })

    expect(screen.getByText('Envíanos un mensaje')).toBeInTheDocument()
    expect(screen.getByLabelText('Correo electrónico')).toHaveAttribute('type', 'email')
    expect(screen.queryByLabelText(/producto de interés/)).not.toBeInTheDocument()
    expect(screen.queryByRole('radio', { name: /Niña/ })).not.toBeInTheDocument()
  })

  it('shows validation errors when submitting an empty form', async () => {
    const user = userEvent.setup()

    renderWithProviders(<ContactForm />, { route: '/' })

    await user.click(screen.getByRole('button', { name: /Enviar mensaje a WhatsApp/ }))

    expect(screen.getByText('El nombre es requerido')).toBeInTheDocument()
    expect(screen.getByText('Número inválido')).toBeInTheDocument()
    expect(screen.getByLabelText('Nombre')).toHaveClass('border-destructive')
    expect(window.open).not.toHaveBeenCalled()
  })

  it('clears the errors once the form becomes valid', async () => {
    const user = userEvent.setup()

    renderWithProviders(<ContactForm />, { route: '/' })

    await user.click(screen.getByRole('button', { name: /Enviar mensaje a WhatsApp/ }))
    expect(screen.getByText('El nombre es requerido')).toBeInTheDocument()

    await user.type(screen.getByLabelText('Nombre'), 'Ana')
    await user.type(screen.getByLabelText('Número de contacto'), '3001234567')

    expect(screen.queryByText('El nombre es requerido')).not.toBeInTheDocument()
    expect(screen.queryByText('Número inválido')).not.toBeInTheDocument()
  })

  it('validates the email on the contact page', async () => {
    const user = userEvent.setup()

    renderWithProviders(<ContactForm />, { route: '/contacto' })

    await user.type(screen.getByLabelText('Nombre'), 'Ana')
    await user.type(screen.getByLabelText('Teléfono / WhatsApp'), '3001234567')
    await user.type(screen.getByLabelText('Correo electrónico'), 'no-es-un-email')
    await user.click(screen.getByRole('button', { name: /Enviar mensaje/ }))

    expect(screen.getByText('Email inválido')).toBeInTheDocument()
    expect(window.open).not.toHaveBeenCalled()
  })

  it('opens WhatsApp with the filled data on a valid submit', async () => {
    const user = userEvent.setup()

    renderWithProviders(<ContactForm />, { route: '/' })

    await user.type(screen.getByLabelText('Nombre'), 'Ana')
    await user.type(screen.getByLabelText('Número de contacto'), '3001234567')
    await user.type(screen.getByLabelText(/Tienes algún producto de interés/), 'Cobija')
    await user.click(screen.getByRole('radio', { name: /Niño/ }))
    await user.click(screen.getByRole('button', { name: /Enviar mensaje a WhatsApp/ }))

    await waitFor(() => expect(window.open).toHaveBeenCalled())

    const [url, target] = vi.mocked(window.open).mock.calls[0]
    const message = new URL(String(url)).searchParams.get('text') ?? ''

    expect(target).toBe('_blank')
    expect(String(url)).toContain('api.whatsapp.com/send')
    expect(message).toContain('Ana')
    expect(message).toContain('3001234567')
    expect(message).toContain('Niño')
  })

  it('falls back to the advice wording when no product is typed', async () => {
    const user = userEvent.setup()

    renderWithProviders(<ContactForm />, { route: '/' })

    await user.type(screen.getByLabelText('Nombre'), 'Ana')
    await user.type(screen.getByLabelText('Número de contacto'), '3001234567')
    await user.click(screen.getByRole('button', { name: /Enviar mensaje a WhatsApp/ }))

    await waitFor(() => expect(window.open).toHaveBeenCalled())

    const [url] = vi.mocked(window.open).mock.calls[0]
    const message = new URL(String(url)).searchParams.get('text') ?? ''

    expect(message).toContain('Necesito asesoría')
  })
})
