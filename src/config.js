// ===== EDIT THESE =====
export const ADSENSE_CLIENT = 'ca-pub-8587468911501729';   // your AdSense publisher id (the loader script itself is in index.html)
export const AMAZON_DOMAIN = 'www.amazon.in';
export const AMAZON_TAG = '';            // your Amazon Associates tag; empty hides the shop button
export const CONTACT_EMAIL = 'cheeku99918@gmail.com';
// Official title logos (the artwork you see on Netflix/Crunchyroll) come from TMDB.
// 1) Make a free account at themoviedb.org > Settings > API and paste the "API Key (v3 auth)" here.
// 2) TMDB's free key is for NON-commercial use. Before you turn on ads/affiliate income, ask TMDB for a commercial licence
//    (https://www.themoviedb.org/api-for-business) or leave this empty - the site then falls back to styled text titles.
export const TMDB_KEY = import.meta.env.VITE_TMDB_KEY || '';

// ===== GOOGLE ADS (AdSense) =====
// 1) Publisher id is set above and the AdSense script is in index.html. Turn on "Auto ads" in AdSense to earn without slot ids.
// 2) After AdSense approves the site: Ads > By ad unit > create units and paste each "data-ad-slot" number below.
//    A slot left empty ('') simply shows nothing, so you can switch placements on one at a time.
export const ADS = {
  homeBanner: '',     // Display ad (responsive), wide strip under the schedule/lists on the home page
  homeFeed: '',       // In-feed ad that sits inside the poster grids like a card (needs feedLayoutKey)
  feedLayoutKey: '',  // the "data-ad-layout-key" AdSense gives you for the In-feed unit, e.g. '-fb+5w+4e-db+86'
  detailA: '',        // In-article ad on the anime page, between "Where to watch" and "Characters"
  detailB: '',        // Display ad on the anime page, between "Characters" and "More like this"
  browse: '',         // Display ad at the bottom of genre / search result pages
  guide: '',          // Display ad at the end of each guide (your best page for ads)
};

// Cloudflare Image Transformations (free plan: 5,000 unique resizes a month). When true, AniList/Kitsu pictures are
// served resized and as WebP/AVIF from animelive.cc/cdn-cgi/image/. Turn on only after enabling it in the Cloudflare
// dashboard: Images > Transformations > animelive.cc > Enable. If it ever fails, the original picture loads instead.
export const IMG_CDN = false;

// ===== WHEN ADS APPEAR =====
// Minutes of active time before any banner shows (adds up across visits). 0 = straight away.
export const ADS_AFTER_MINUTES = 3;

// ===== SECOND AD NETWORK (Adsterra display banners) =====
// Used only in places where no AdSense slot id is set above, so the two never compete for the same spot.
// In Adsterra: Websites > animelive.cc > create "Banner 728x90", "Banner 320x50" and "Banner 300x250" (banners only; no
// Popunder, Social Bar or Smartlink, and leave "Boost CPM" off). From each code copy the 'key' value, and the domain in front of
// "/<key>/invoke.js" as host. Empty = off.
export const ADSTERRA = {
  host: '',          // e.g. 'www.example-ad-domain.com'
  wide: '',          // key of the 728x90 banner (tablets and computers)
  mobile: '',        // key of the 320x50 banner (phones)
  box: '',           // key of the 300x250 banner (detail pages)
};
