import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import devReviews from './scripts/devReviews.js'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), devReviews()],
})
