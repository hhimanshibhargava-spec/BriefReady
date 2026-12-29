import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import analyzeHandler from './api/analyze.js'

function localApiPlugin() {
  return {
    name: 'briefready-local-api',
    configureServer(server) {
      server.middlewares.use('/api/analyze', async (req, res) => {
        const env = loadEnv(server.config.mode, process.cwd(), '')
        if (env.GEMINI_API_KEY && !process.env.GEMINI_API_KEY) {
          process.env.GEMINI_API_KEY = env.GEMINI_API_KEY
        }
        if (env.GEMINI_MODEL && !process.env.GEMINI_MODEL) {
          process.env.GEMINI_MODEL = env.GEMINI_MODEL
        }
        try {
          await analyzeHandler(req, res)
        } catch (err) {
          res.statusCode = 500
          res.setHeader('Content-Type', 'application/json')
          res.end(
            JSON.stringify({
              error: err.message || 'Internal local API error.',
              code: 'LOCAL_API_ERROR',
            })
          )
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), localApiPlugin()],
})
