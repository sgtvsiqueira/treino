import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Dev local: `npm run dev:api` (funções da Vercel na porta 3000) + `npm run dev` (front, repassa /api).
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: { '/api': process.env.API_PROXY ?? 'http://localhost:3000' },
  },
})
