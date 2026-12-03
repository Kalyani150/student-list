import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Bind to IPv4 so browsers that resolve localhost to 127.0.0.1 can connect
    host: '127.0.0.1',
    // Forward API calls to the Express backend during development
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
})
