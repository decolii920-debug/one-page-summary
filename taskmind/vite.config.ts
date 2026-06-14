import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined
          if (id.includes('@anthropic-ai')) return 'ai'
          if (
            id.includes('react-markdown') ||
            id.includes('@tanstack') ||
            id.includes('remark-') ||
            id.includes('micromark') ||
            id.includes('mdast-') ||
            id.includes('hast-') ||
            id.includes('unified') ||
            id.includes('unist-')
          ) {
            return 'ui'
          }
          if (
            id.includes('/react/') ||
            id.includes('/react-dom/') ||
            id.includes('/scheduler/') ||
            id.includes('zustand')
          ) {
            return 'vendor'
          }
          return undefined
        },
      },
    },
  },
  test: {
    environment: 'happy-dom',
  },
})
