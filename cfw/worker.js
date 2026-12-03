import { handleApi, handleMcp } from '../src/server/web.ts'

export default {
  async fetch(request, env) {
    if (env && typeof env === 'object' && globalThis.process?.env) {
      for (const [k, v] of Object.entries(env)) {
        if (typeof v === 'string' && !(k in process.env)) process.env[k] = v
      }
    }
    const p = new URL(request.url).pathname
    if (p === '/mcp' || p.startsWith('/mcp/') || p === '/api/mcp' || p.startsWith('/api/mcp/')) return handleMcp(request)
    if (p === '/api' || p.startsWith('/api/')) return handleApi(request)
    const r = await env.ASSETS.fetch(request)
    if (p === '/p8.js') {
      const h = new Headers(r.headers)
      h.set('Access-Control-Allow-Origin', '*')
      return new Response(r.body, { status: r.status, headers: h })
    }
    return r
  },
}
