// nuxt.config.ts
import { fileURLToPath } from 'url'
import { dirname, resolve } from 'path'

const __dirname = dirname(fileURLToPath(import.meta.url))

export default defineNuxtConfig({
  // We're on real Nuxt 4 (see package.json) — no future.compatibilityVersion
  // shim needed; that flag was only for opting into v4 behavior while still
  // on the Nuxt 3.x package line, which was how this project started.
  compatibilityDate: '2025-01-01',

  // SPA mode — no SSR needed for a game
  ssr: false,

  // Global CSS
  css: ['~/assets/scss/main.scss'],

  // Modules
  modules: ['@pinia/nuxt'],

  // Built-in devtools (no separate package needed since Nuxt 3.8+)
  devtools: { enabled: true },

  // App head meta
  app: {
    head: {
      title: 'El Yiguirro Escribe',
      htmlAttrs: { lang: 'es' },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content:
            'Aprende gramática y escritura con el Yiguirro — juego educativo gratuito para niños de Costa Rica.',
        },
        { name: 'theme-color', content: '#1b4332' },
      ],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Nunito:wght@400;700;800;900&display=swap',
        },
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
      ],
    },
  },

  // SCSS token injection into every component
  vite: {
    css: {
      preprocessorOptions: {
        scss: {
          additionalData: `@use '~/assets/scss/_tokens.scss' as *;`,
        },
      },
    },
    // Optimise PixiJS tree-shaking
    optimizeDeps: {
      include: ['pixi.js'],
    },
  },
})
