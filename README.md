
# Petit Design

  Sitio de comercio electrónico de Petit Design, una marca colombiana de lencería para cunas y accesorios personalizados para bebés. Permite explorar colecciones y productos, elegir opciones de personalización como nombre, color, tipografía y tela, y gestionar el carrito conectado a Shopify. También ofrece contacto y pedidos por WhatsApp, con contenido en español e inglés.

  ## Tecnologías

  - React 19 y TypeScript
  - Vite 8
  - Tailwind CSS 4
  - Shopify Storefront API mediante `@shopify/storefront-api-client`
  - React Router para navegación
  - Zustand para estado compartido
  - Radix UI y Lucide React para componentes e iconos
  - ESLint para análisis estático
  - Vitest, Testing Library y MSW para pruebas unitarias y de integración
  - Playwright y axe-core para pruebas end-to-end y de accesibilidad

  ## Desarrollo

  Requiere Node.js y pnpm.

  ```bash
  pnpm install
  pnpm dev
  ```

  ## Comandos

  ```bash
  pnpm dev            # Inicia el servidor de desarrollo
  pnpm build          # Verifica TypeScript y genera la versión de producción
  pnpm typecheck      # Comprueba tipos de la app, los tests y los E2E
  pnpm lint           # Ejecuta ESLint
  pnpm preview        # Sirve localmente la versión compilada
  pnpm test           # Ejecuta Vitest en modo watch
  pnpm test:run       # Ejecuta la suite unitaria y de integración una vez
  pnpm test:coverage  # Ejecuta la suite con reporte y umbrales de cobertura
  pnpm test:e2e       # Ejecuta Playwright en escritorio y móvil
  pnpm test:e2e:ui    # Abre Playwright en modo interactivo
  ```

  ## Pruebas

  ### Unitarias y de integración

  Las pruebas viven junto al código en archivos `*.test.ts` / `*.test.tsx` y se ejecutan con Vitest sobre `jsdom`. La configuración está en `vitest.config.ts` y el setup global en `src/test/setup.ts`.

  - `src/test/utils.tsx` expone `renderWithProviders`, que envuelve los componentes con `MemoryRouter` y `LanguageProvider`.
  - `src/test/mocks/handlers.ts` intercepta todas las peticiones GraphQL con MSW y despacha según el nombre de la operación.
  - `src/test/mocks/fixtures/` contiene los datos de producto, carrito, menú y banner reutilizados por las pruebas.
  - `src/test/mswInterception.test.ts` verifica que ninguna prueba llegue a la Shopify Storefront API real.

  La cobertura de integración incluye las páginas principales del storefront:

  - `CatalogPage`: carga, filtros, categoría, estado vacío y error.
  - `SearchPage`: resultados, sin resultados y error.
  - `FabricGallery`: carga, error, catálogos de niña/niño, selección y navegación de telas.
  - `ProductPage`: carga, error, producto no encontrado, variantes, cantidad, carrito, personalización, WhatsApp y precio por carácter.

  Además se cubren componentes, hooks, stores y utilidades de `src/lib`. La cobertura se mide sobre `src/lib/**` y `src/store/**` con umbrales de 100% en sentencias, funciones y líneas, y 90% en ramas.

  ```bash
  pnpm test:run
  pnpm test:coverage
  ```

  ### End-to-end

  Playwright se configura en `playwright.config.ts` y corre los proyectos `desktop` (Chrome) y `mobile` (Pixel 7) contra un servidor Vite local. Los helpers de `e2e/fixtures.ts` interceptan `**/graphql.json`, por lo que la suite no contacta la tienda real.

  - `e2e/navigation.spec.ts`, `contact.spec.ts`, `product-flow.spec.ts`: flujos principales de navegación, contacto y compra.
  - `e2e/layout.spec.ts`: ausencia de scroll horizontal en varios anchos de pantalla.
  - `e2e/a11y.spec.ts`: validación WCAG A/AA con axe-core en home, producto, contacto y carrito.

  La prueba contra la Shopify Storefront API real es opcional y está desactivada por defecto. Requiere `VITE_SHOPIFY_STORE_DOMAIN` y `VITE_SHOPIFY_STOREFRONT_TOKEN` en el entorno o en `.env`:

  ```bash
  LIVE=1 pnpm test:e2e e2e/live.spec.ts
  ```

  ## Integración continua

  El workflow de `.github/workflows/ci.yml` ejecuta `pnpm lint`, `pnpm typecheck`, `pnpm test:coverage` y `pnpm test:e2e`. Usa credenciales ficticias de Shopify porque todas las peticiones están mockeadas, y publica los reportes de Playwright y cobertura como artefactos.
