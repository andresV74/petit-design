import { describe, expect, it } from 'vitest'
import { getContactSchema, getValidationErrors } from './contactSchema'

const validValues = {
  name: 'Ana',
  phone: '3001234567',
  gender: 'girl' as const,
}

describe('getContactSchema', () => {
  it('accepts a valid payload without optional fields', () => {
    expect(getContactSchema('es').safeParse(validValues).success).toBe(true)
  })

  it('accepts the email when it is valid', () => {
    const result = getContactSchema('es').safeParse({ ...validValues, email: 'ana@example.com' })

    expect(result.success).toBe(true)
  })
})

describe('getValidationErrors', () => {
  it('returns no errors for valid values', () => {
    expect(getValidationErrors('es', validValues)).toEqual({})
  })

  it('requires the name', () => {
    expect(getValidationErrors('es', { ...validValues, name: '   ' }).name).toBe(
      'El nombre es requerido'
    )
  })

  it('rejects an invalid email', () => {
    expect(getValidationErrors('es', { ...validValues, email: 'not-an-email' }).email).toBe(
      'Email inválido'
    )
  })

  it('rejects an empty email when the field is present', () => {
    expect(getValidationErrors('es', { ...validValues, email: '' }).email).toBe('Email inválido')
  })

  it('requires a phone with at least 7 characters', () => {
    expect(getValidationErrors('es', { ...validValues, phone: '123' }).phone).toBe('Número inválido')
  })

  it('limits the phone length', () => {
    expect(getValidationErrors('es', { ...validValues, phone: '1'.repeat(21) }).phone).toBe(
      'Máximo 20 caracteres'
    )
  })

  it('limits the message length', () => {
    expect(getValidationErrors('es', { ...validValues, message: 'a'.repeat(501) }).message).toBe(
      'Máximo 500 caracteres'
    )
  })

  it('returns the English messages', () => {
    const errors = getValidationErrors('en', { ...validValues, name: '', phone: '1' })

    expect(errors.name).toBe('Name is required')
    expect(errors.phone).toBe('Invalid number')
  })
})
