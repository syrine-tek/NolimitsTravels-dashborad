import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  if (mode === 'production') {
    let apiUrl
    try {
      apiUrl = new URL(env.VITE_API_URL)
    } catch {
      throw new Error('VITE_API_URL must be an absolute HTTPS backend URL ending in /api')
    }

    if (
      apiUrl.protocol !== 'https:' ||
      apiUrl.pathname.replace(/\/+$/, '') !== '/api' ||
      apiUrl.search ||
      apiUrl.hash ||
      apiUrl.username ||
      apiUrl.password ||
      ['localhost', '127.0.0.1', '::1'].includes(apiUrl.hostname)
    ) {
      throw new Error('VITE_API_URL must be an absolute HTTPS backend URL ending in /api')
    }
  }

  return {
    devtools: {
      apply: 'serve',
    },
    plugins: [react()],
    server: {
      proxy: {
        '/api': 'http://localhost:5000',
      },
    },
  }
})
