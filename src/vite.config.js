import { readFileSync } from 'node:fs'
const v = (p) => JSON.parse(readFileSync(`node_modules/${p}/package.json`, 'utf8')).version
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({ base: './', plugins: [react(), tailwindcss()],
  define: { __VERSIONS__: JSON.stringify({ react: v('react'), tailwind: v('tailwindcss'), motion: v('motion'), lenis: v('lenis'), vite: v('vite') }) },
  build: { rollupOptions: { output: { manualChunks: { react: ['react', 'react-dom', 'react-dom/client'], motion: ['motion/react'], lenis: ['lenis'] } } } },
})
