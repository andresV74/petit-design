import { defineConfig, mergeConfig } from 'vitest/config'
import viteConfig from './vite.config'

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      include: ['src/**/*.{test,spec}.{ts,tsx}'],
      exclude: ['node_modules', 'dist', 'e2e'],
      css: false,
      restoreMocks: true,
      clearMocks: true,
      unstubGlobals: true,
      coverage: {
        provider: 'v8',
        reporter: ['text', 'html', 'lcov'],
        include: ['src/lib/**', 'src/store/**'],
        exclude: ['**/*.test.*', '**/*.d.ts'],
        thresholds: {
          statements: 100,
          branches: 90,
          functions: 100,
          lines: 100,
        },
      },
    },
  })
)
