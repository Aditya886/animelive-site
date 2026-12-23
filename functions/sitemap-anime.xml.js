import { partXml } from '../lib/sitemap.js';
export const onRequestGet = ({ request, waitUntil }) => partXml('anime', request, waitUntil);
