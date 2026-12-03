import { z } from 'zod'

export function getContactSchema(language: 'es' | 'en') {
  const isSpanish = language === 'es'

  return z.object({
    name: z
      .string()
      .trim()
      .min(1, isSpanish ? 'El nombre es requerido' : 'Name is required')
      .max(100, isSpanish ? 'Máximo 100 caracteres' : 'Maximum 100 characters'),
    email: z
      .email(isSpanish ? 'Email inválido' : 'Invalid email')
      .max(200, isSpanish ? 'Máximo 200 caracteres' : 'Maximum 200 characters')
      .optional(),
    phone: z
      .string()
      .trim()
      .min(7, isSpanish ? 'Número inválido' : 'Invalid number')
      .max(20, isSpanish ? 'Máximo 20 caracteres' : 'Maximum 20 characters'),
    product: z
      .string()
      .trim()
      .max(200, isSpanish ? 'Máximo 200 caracteres' : 'Maximum 200 characters')
      .optional(),
    gender: z.enum(['girl', 'boy', 'surprise']),
    message: z
      .string()
      .trim()
      .max(500, isSpanish ? 'Máximo 500 caracteres' : 'Maximum 500 characters')
      .optional(),
  })
}

export type ContactFormData = z.infer<ReturnType<typeof getContactSchema>>

export type ContactFieldErrors = Partial<Record<keyof ContactFormData, string>>

/**
 * Validates the contact form and returns a map of field errors.
 */
export function getValidationErrors(
  language: 'es' | 'en',
  values: ContactFormData
): ContactFieldErrors {
  const result = getContactSchema(language).safeParse(values)

  if (result.success) return {}

  const fieldErrors: ContactFieldErrors = {}

  result.error.issues.forEach((issue) => {
    const field = issue.path[0]

    if (field) fieldErrors[field as keyof ContactFormData] = issue.message
  })

  return fieldErrors
}
