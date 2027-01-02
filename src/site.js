// Settings shared by the site and the server code.
export const AUTHOR = '';          // your name, shown as the writer of the guides and on the About page (Google values a real person)
// While true, pages made only from other people's data or videos stay out of Google's index and sitemap, so the site is judged on
// its own writing, tools and games. You can set it to false some months after AdSense approval.
export const LEAN_INDEX = true;
const LEAN = /^\/(anime|manga|movies|cartoons|genre|vlogs|music)\/.+|^\/comics\/.+|^\/read\/(s|pc)\/.+/;
export const lean = path => LEAN_INDEX && LEAN.test(path);
// Ads are allowed only where most of the page is AnimeLive's own work. Never next to embedded videos, other people's comics,
// search results or automatic pages (AdSense and YouTube rules).
export const adPage = path => /^\/($|schedule$|countdown$|quiz$|games(\/|$)|guides(\/|$))/.test(path);
