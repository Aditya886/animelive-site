// Adds per-page SEO (title, description, canonical, social tags, structured data and readable content)
// to the HTML before it reaches Google or a visitor. React then takes over as usual.
import { SITE, esc, graph, pageMeta } from '../lib/seo.js';

export async function onRequest(ctx) {
  const { request, next } = ctx, url = new URL(request.url);
  // One address for Google: www.animelive.cc and the pages.dev address move to animelive.cc.
  if (url.hostname === 'www.animelive.cc' || url.hostname === 'animelive-ex1.pages.dev') return Response.redirect('https://animelive.cc' + url.pathname + url.search, 301);
  const res = await next();
  // A missing file (e.g. /assets/x.js right after a deploy) must not get the site's HTML page:
  // browsers would keep that wrong answer for a year under the /assets/ cache rule.
  if (/\.\w{2,5}$/.test(url.pathname) && !url.pathname.endsWith('.html') && (res.headers.get('content-type') || '').includes('text/html'))
    return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store', 'Content-Type': 'text/plain' } });
  if (request.method !== 'GET' || /\.\w{2,5}$/.test(url.pathname) || url.pathname.startsWith('/api/') || !(res.headers.get('content-type') || '').includes('text/html')) return res;
  const path = url.pathname.replace(/\/+$/, '') || '/';
  let meta = null;
  try { meta = await Promise.race([pageMeta(path), new Promise(r => setTimeout(() => r(null), 2500))]); } catch { meta = null; }
  if (!meta) { // keep the default page if data is unavailable; search results are not for Google's index
    return path === '/search' ? new HTMLRewriter().on('meta[name="robots"]', { element: e => e.setAttribute('content', 'noindex, follow') }).transform(res) : res; }
  const canon = SITE + (path === '/' ? '/' : path), img = meta.img || SITE + '/og-image.jpg';
  const ld = JSON.stringify(graph(path, meta)).replace(/</g, '\\u003c');
  const setAttr = (sel, v) => [sel, { element: e => e.setAttribute('content', v) }];
  let rw = new HTMLRewriter()
    .on('title', { element: e => e.setInnerContent(meta.title) })
    .on(...setAttr('meta[name="description"]', meta.desc))
    .on(...setAttr('meta[name="keywords"]', [...new Set((meta.k || []).filter(Boolean).map(x => String(x).toLowerCase()))].join(', ') || 'anime, manga, comics, cartoons, movies'))
    .on(...setAttr('meta[name="robots"]', meta.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'))
    .on(...setAttr('meta[name="googlebot"]', meta.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'))
    .on('script[type="application/ld+json"]', { element: e => e.remove() })
    .on(...setAttr('meta[property="og:title"]', meta.title))
    .on(...setAttr('meta[property="og:description"]', meta.desc))
    .on(...setAttr('meta[property="og:url"]', canon))
    .on(...setAttr('meta[property="og:image"]', img))
    .on(...setAttr('meta[name="twitter:image"]', img))
    .on('link[rel="canonical"]', { element: e => e.setAttribute('href', canon) })
    .on('head', { element: e => e.append(`<meta property="og:image:alt" content="${esc(meta.h1 + ' – AnimeLive')}"><meta name="twitter:title" content="${esc(meta.title)}"><meta name="twitter:description" content="${esc(meta.desc)}"><script type="application/ld+json">${ld}</script>`, { html: true }) })
    .on('div#root', { element: e => e.setInnerContent(`<main style="max-width:860px;margin:0 auto;padding:40px 20px;font-family:system-ui,sans-serif;color:#cfd6e4;line-height:1.6"><nav><a href="/">AnimeLive</a> · <a href="/watch-free">Watch free</a> · <a href="/cartoons">Cartoons</a> · <a href="/vlogs">Vlogs</a> · <a href="/manga">Manga</a> · <a href="/comics">Comics</a> · <a href="/movies">Movies</a> · <a href="/read">Free comics</a> · <a href="/countdown">Countdown</a></nav><h1>${esc(meta.h1)}</h1>${meta.img ? `<img src="${esc(meta.img)}" alt="${esc(meta.h1)}" width="230" style="max-width:40%;float:right;margin:0 0 12px 16px;border-radius:12px">` : ''}${meta.body}</main>`, { html: true }) });
  const out = rw.transform(res);
  const h = new Headers(out.headers); h.set('cache-control', 'public, max-age=0, must-revalidate');
  return new Response(out.body, { status: out.status, headers: h });
}
