/// <reference types="vitest/config" />
import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'
import { nodeAdminHandler } from './api/admin.ts'
import { catalogHandler } from './api/catalog.ts'

const launchRoutes = (process.env.VITE_LAUNCH_ROUTES || 'home,events,articles,resources')
  .split(',')
  .map((s) => s.trim().toLowerCase())

const isArticlesLive = launchRoutes.includes('articles')
const isResourcesLive = launchRoutes.includes('resources')

/** Use the same publication boundary for the client, prerenderer and local APIs. */
function contentApi(): Plugin {
  return {
    name: 'amartya-content',
    config(_, { mode }) {
      const env = loadEnv(mode, process.cwd(), 'VITE_')
      const url = !!env.VITE_SUPABASE_URL
      const key = !!env.VITE_SUPABASE_PUBLISHABLE_KEY
      if (mode !== 'test' && url !== key) throw new Error('Set both public Supabase variables or neither.')
      return { define: { __LIVE_CATALOG__: JSON.stringify(mode !== 'test' && url && key) } }
    },
    configureServer: installApi,
    configurePreviewServer: installApi,
  }
}

function installApi(server: import('vite').ViteDevServer | import('vite').PreviewServer) {
  const env = loadEnv(server.config.mode, process.cwd(), '')
  server.middlewares.use('/api/catalog', (req, res) => {
    void catalogHandler(req, res, {
      VITE_SUPABASE_URL: env.VITE_SUPABASE_URL,
      VITE_SUPABASE_PUBLISHABLE_KEY: env.VITE_SUPABASE_PUBLISHABLE_KEY,
    })
  })
  server.middlewares.use('/api/admin', (req, res) => {
    void nodeAdminHandler(req, res, {
      ADMIN_KEY: env.ADMIN_KEY,
      ADMIN_SESSION_SECRET: env.ADMIN_SESSION_SECRET,
      SUPABASE_URL: env.SUPABASE_URL || env.VITE_SUPABASE_URL,
      SUPABASE_SECRET_KEY: env.SUPABASE_SECRET_KEY,
    })
  })
}

export default defineConfig({
  plugins: [
    tailwindcss(),
    react(),
    contentApi(),
  ],
  define: {
    __LAUNCH_ARTICLES__: JSON.stringify(isArticlesLive),
    __LAUNCH_RESOURCES__: JSON.stringify(isResourcesLive),
  },
  build: {
    rolldownOptions: {
      output: {
        // Collapse the tiny icon and shared UI requests made by each route.
        // Keep event-specific code separate from the resource library.
        codeSplitting: {
          groups: [
            // The archive and its detail pages share one lazy route bundle.
            // Following an event link from the archive needs no second fetch.
            { name: 'Events', includeDependenciesRecursively: false, test: /src\/(pages\/Events\/|components\/sections\/EventActions)/ },
            { name: 'filters', minShareCount: 2, includeDependenciesRecursively: false,
              test: /src\/components\/ui\/(Select|SearchField)/ },
            { name: 'event-cards', minShareCount: 2, includeDependenciesRecursively: false,
              test: /src\/(components\/sections\/[Ee]vent|lib\/(dates|useCatalog))/ },
            { name: 'shared-ui', minShareCount: 2, includeDependenciesRecursively: false,
              test: /src\/(components\/(fx|ui\/Button)|lib\/seo)|lucide-react/ },
          ],
        },
      },
    },
  },
  server: {
    host: true,
    port: 5173,
  },
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
})
