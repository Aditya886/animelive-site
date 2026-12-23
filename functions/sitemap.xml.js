// Sitemap index (instant, no outside data). Google reads the four parts listed in it.
import { indexXml } from '../lib/sitemap.js';
export const onRequestGet = () => indexXml();
