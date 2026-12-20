# animelive.cc – React (Vite) version

## Run on your computer
    npm install
    npm run dev        # http://localhost:5173
    npm run build      # creates the dist/ folder

## Deploy free on Cloudflare Pages
1. Put this folder on GitHub (do NOT upload node_modules or dist).
2. Cloudflare > Workers & Pages > Create > Pages > Connect to Git > choose the repo.
3. Build command: `npm run build`   Output directory: `dist`
   (If the build complains about Node, add environment variable NODE_VERSION = 20)
4. Custom domains > add animelive.cc and follow the nameserver steps at your registrar.
`public/_redirects` makes /anime/123 and /quiz work when opened directly.

## Settings: src/config.js
- CONTACT_EMAIL: put your real email (shown on the About page, needed for AdSense)
- ADSENSE_CLIENT: your `ca-pub-...` id after AdSense approval, then enable Auto ads
- AMAZON_TAG / AMAZON_DOMAIN: Amazon Associates affiliate shop button

## Streaming list: src/providers.js
Add or remove services there. Each has cost (Free/Paid), audio (Sub/Dub/Hindi dub) and the regions it appears in.
Only add legal services. Check each service's availability in your country before adding it.

## Rules
Keep the AniList credit. Free commercial use is allowed below $150/month revenue; above that email contact@anilist.co. Do not copy AniList data in bulk.

## Detail page theming (v4)
- The animated aurora, petals and cursor glow now show on the home page only.
- Each anime page takes its own color from the anime's cover art (see `palette()` in `src/ui.jsx`).
- The title lettering is matched to the anime's genres in `src/titleStyle.js`
  (action, sports, horror, mystery, sci-fi, romance, fantasy, comedy, music, drama).
  An anime's real logo is custom artwork, so the site matches its mood instead of copying it.
- Fonts are self-hosted with `@fontsource` (no Google request) and load only for the anime being viewed.
- After pulling this update run `npm install` once to fetch the new font packages.

## Official title logos (v5)
Like Netflix/Crunchyroll, the hero and the detail page can show the anime's real title logo (Attack on Titan, One Piece...).
1. Create a free account at themoviedb.org, then Settings > API, and copy the "API Key (v3 auth)".
2. Paste it into `TMDB_KEY` in `src/config.js` (or set `VITE_TMDB_KEY` in Cloudflare Pages > Settings > Environment variables).
3. If no logo exists for a title (or no key is set), the page falls back to the genre-styled text title.
Logos are looked up once per title and cached in the visitor's browser for 30 days. When a key is set, the footer shows the TMDB credit TMDB requires.
**Licence:** TMDB's free key is for non-commercial use. Before you switch on AdSense/affiliate income, request a commercial licence from TMDB (themoviedb.org/api-for-business) or leave the key empty.

## Google ads (AdSense) - v6
Placements are already in the code but stay invisible until you fill in `src/config.js`:
- `ADSENSE_CLIENT` = your `ca-pub-...` id, and the slot ids inside `ADS` (one per placement).
- Run `npm run dev` to see dashed "Ad slot" boxes where each ad will appear (they never show on the live site).
- Put your id in `public/ads.txt` (template inside) so Google can verify you.
- Placements: home (one in-feed card in the poster grids + one banner above "Browse by genre"), anime page (in-article between "Where to watch" and "Characters", banner before "More like this"), genre/search pages (one banner at the end).
- Never put ads in the hero, next to the "Watch now" / "Find title" buttons, or more than 3 per page.
- If you use the TMDB logo key (`TMDB_KEY`), TMDB's free key is non-commercial: get their commercial licence before enabling ads, or leave `TMDB_KEY` empty.
