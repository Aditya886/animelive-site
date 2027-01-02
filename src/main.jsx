import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { Safe, guardDom } from './Safe';
// Site fonts, self-hosted (no Google Fonts request blocking the first paint).
import '@fontsource/outfit/latin-400.css';
import '@fontsource/outfit/latin-600.css';
import '@fontsource/outfit/latin-800.css';
import '@fontsource/unbounded/latin-600.css';
import '@fontsource/unbounded/latin-800.css';
import './img';
import './adgate';
import './style.css';
window.__alBuild = __BUILD__; // build id (also makes each deploy's file names unique)
// Keep the page's server-written text (title, story, facts, links). If live data can't load, it is shown instead of an error,
// so visitors and Google never get an empty page.
{ const r = document.getElementById('root'); window.__SSR = { path: location.pathname, html: r && r.querySelector('main[data-ssr]') ? r.innerHTML : '' }; }
guardDom();
createRoot(document.getElementById('root')).render(<React.StrictMode><Safe><BrowserRouter><App /></BrowserRouter></Safe></React.StrictMode>);
