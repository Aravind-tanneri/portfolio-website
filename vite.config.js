import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import cpStatsHandler from './api/cp-stats.js'

const cpStatsDevPlugin = () => ({
  name: 'cp-stats-dev-middleware',
  configureServer(server) {
    server.middlewares.use('/api/cp-stats', async (req, res) => {
      try {
        await cpStatsHandler(req, res)
      } catch {
        res.statusCode = 500
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify({ leetcode: null, codeforces: null }))
      }
    })
  },
})

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), cpStatsDevPlugin()],
})
