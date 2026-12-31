import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  root: 'src',
  base: '/2027/',
  plugins: [react()],
  publicDir: false,
  build: {
    outDir: '..',
    emptyOutDir: false,
  },
})
