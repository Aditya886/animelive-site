// Sitemap: one plain list of every page (see lib/sitemap.js). The part files /sitemap-*.xml still work too.
import { allXml } from '../lib/sitemap.js';
export const onRequestGet = ({ request, waitUntil }) => allXml(request, waitUntil);
