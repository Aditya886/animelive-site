import { partXml } from '../lib/sitemap.js';
export const onRequestGet = ({ request, waitUntil }) => partXml('manga', request, waitUntil);
