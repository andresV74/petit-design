import { describe, expect, it } from 'vitest'
import { translations } from './translations'

const sourceFiles = import.meta.glob('/src/**/*.{ts,tsx}', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>

const TRANSLATION_CALL = /\bt\(\s*(['"])([A-Za-z0-9_]+(?:\.[A-Za-z0-9_]+)*)\1\s*\)/g

function collectUsedKeys() {
  const keys = new Set<string>()

  Object.entries(sourceFiles)
    .filter(([path]) => !path.includes('.test.') && !path.includes('/src/test/'))
    .forEach(([, source]) => {
      for (const match of source.matchAll(TRANSLATION_CALL)) {
        keys.add(match[2])
      }
    })

  return keys
}

describe('translations', () => {
  it('has a Spanish and an English value for every key', () => {
    Object.entries(translations).forEach(([key, value]) => {
      expect(value.es, `${key} is missing its Spanish value`).toBeTypeOf('string')
      expect(value.en, `${key} is missing its English value`).toBeTypeOf('string')
      expect(value.es.trim(), `${key} has an empty Spanish value`).not.toBe('')
      expect(value.en.trim(), `${key} has an empty English value`).not.toBe('')
    })
  })

  it('defines every translation key used with a literal string', () => {
    const missing = [...collectUsedKeys()].filter((key) => !(key in translations))

    expect(missing).toEqual([])
  })
})
