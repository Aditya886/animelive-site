// Settings shared by the site and the server code.
export const AUTHOR = 'Aditya';          // your name, shown as the writer of the guides and on the About page (Google values a real person)
// While true, pages made only from other people's data or videos stay out of Google's index and sitemap, so the site is judged on
// its own writing, tools and games. You can set it to false some months after AdSense approval.
export const LEAN_INDEX = true;
const LEAN = /^\/(anime|manga|movies|cartoons|genre|vlogs|music)\/.+|^\/comics\/.+|^\/read\/(s|pc)\/.+/;
export const lean = path => LEAN_INDEX && LEAN.test(path);
// The 3D games show "Coming soon" on the live site until this is true. On your own computer (npm run dev) they stay playable for testing.
// Turning it on also brings back the two guides about the games, and lets Google list the games pages.
export const GAMES_LIVE = false;
export const GAMES_OPEN = GAMES_LIVE || !!import.meta.env?.DEV;
export const soon = path => !GAMES_LIVE && /^\/games(\/|$)/.test(path);
// Ads are allowed only where most of the page is AnimeLive's own work. Never next to embedded videos, other people's comics,
// search results or automatic pages (AdSense and YouTube rules).
export const adPage = path => !soon(path) && /^\/($|schedule$|countdown$|quiz$|games(\/|$)|guides(\/|$))/.test(path);
