import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { resolve } from 'node:path'

// https://vite.dev/config/
// Deux pages : « / » = accueil du participant (maquette statique, 13/12/2026) ; « /presentation/ » = l'application de
// démonstration (ancien accueil et tous les écrans), conservée intégralement.
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: { accueil: resolve(__dirname, 'index.html'), presentation: resolve(__dirname, 'presentation/index.html') },
    },
  },
})
