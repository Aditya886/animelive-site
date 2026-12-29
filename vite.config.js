import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Local testing: run the Cloudflare functions in /functions/api while using `npm run dev`,
// so "Play here", the Watch free feeds and the free comic list work on your computer too.
const API = { '/api/yt': 'functions/api/yt.js', '/api/ytsearch': 'functions/api/ytsearch.js', '/api/peppercarrot': 'functions/api/peppercarrot.js', '/api/ytsb': 'functions/api/ytsb.js', '/api/ytmusic': 'functions/api/ytmusic.js' };
const localFunctions = () => ({
  name: 'local-cloudflare-functions',
  configureServer(server) {
    globalThis.caches ??= { default: { match: async () => undefined, put: async () => {} } };
    server.middlewares.use(async (req, res, next) => {
      const path = (req.url || '').split('?')[0], file = API[path];
      if (!file || req.method !== 'GET') return next();
      try {
        const mod = await server.ssrLoadModule('/' + file);
        const request = new Request('http://localhost' + req.url, { headers: { 'user-agent': req.headers['user-agent'] || '' } });
        const r = await mod.onRequestGet({ request, waitUntil: () => {}, env: {} });
        res.statusCode = r.status;
        r.headers.forEach((v, k) => res.setHeader(k, v));
        res.end(Buffer.from(await r.arrayBuffer()));
      } catch (e) {
        res.statusCode = 502; res.setHeader('content-type', 'application/json'); res.end(JSON.stringify({ error: String(e.message || e) }));
      }
    });
  }
});
// A fresh build id gives every deploy new file names, so no browser can reuse an old or wrong cached copy.
export default defineConfig({ plugins: [react(), localFunctions()], define: { __BUILD__: JSON.stringify(new Date().toISOString()) } });
