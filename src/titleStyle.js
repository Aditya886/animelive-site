// Picks a title lettering style that matches the anime's genres.
// An anime's real logo is custom artwork we can't copy, so we match the mood instead.
// Fonts are self-hosted (@fontsource) and loaded only for the anime being viewed.
const F = {
  'Black Ops One': () => import('@fontsource/black-ops-one/latin-400.css'),
  'Russo One': () => import('@fontsource/russo-one/latin-400.css'),
  Bangers: () => import('@fontsource/bangers/latin-400.css'),
  'Racing Sans One': () => import('@fontsource/racing-sans-one/latin-400.css'),
  Teko: () => import('@fontsource/teko/latin-400.css'),
  Anton: () => import('@fontsource/anton/latin-400.css'),
  Nosifer: () => import('@fontsource/nosifer/latin-400.css'),
  Creepster: () => import('@fontsource/creepster/latin-400.css'),
  'Metal Mania': () => import('@fontsource/metal-mania/latin-400.css'),
  'Special Elite': () => import('@fontsource/special-elite/latin-400.css'),
  Cinzel: () => import('@fontsource/cinzel/latin-400.css'),
  'Rubik Glitch': () => import('@fontsource/rubik-glitch/latin-400.css'),
  'Dancing Script': () => import('@fontsource/dancing-script/latin-400.css'),
  Pacifico: () => import('@fontsource/pacifico/latin-400.css'),
  'Great Vibes': () => import('@fontsource/great-vibes/latin-400.css'),
  Orbitron: () => import('@fontsource/orbitron/latin-400.css'),
  Audiowide: () => import('@fontsource/audiowide/latin-400.css'),
  Michroma: () => import('@fontsource/michroma/latin-400.css'),
  'Cinzel Decorative': () => import('@fontsource/cinzel-decorative/latin-400.css'),
  MedievalSharp: () => import('@fontsource/medievalsharp/latin-400.css'),
  'Uncial Antiqua': () => import('@fontsource/uncial-antiqua/latin-400.css'),
  Chewy: () => import('@fontsource/chewy/latin-400.css'),
  'Bubblegum Sans': () => import('@fontsource/bubblegum-sans/latin-400.css'),
  'Lilita One': () => import('@fontsource/lilita-one/latin-400.css'),
  Monoton: () => import('@fontsource/monoton/latin-400.css'),
  Righteous: () => import('@fontsource/righteous/latin-400.css'),
  Bungee: () => import('@fontsource/bungee/latin-400.css'),
  Unbounded: () => import('@fontsource/unbounded/latin-400.css')
};
// s = size multiplier (wide fonts are scaled down), caps = show in capitals
const W = { 'Black Ops One': .78, Nosifer: .6, Michroma: .66, Orbitron: .8, Audiowide: .8, Bungee: .78, Monoton: .7, Unbounded: .78, 'Cinzel Decorative': .85, 'Rubik Glitch': .8, 'Racing Sans One': .9, 'Metal Mania': .95, 'Uncial Antiqua': .85 };
const MOODS = {
  action: { fonts: ['Black Ops One', 'Russo One', 'Bangers'], caps: true, jp: 'gothic' },
  sports: { fonts: ['Racing Sans One', 'Teko', 'Anton'], caps: true, jp: 'gothic' },
  horror: { fonts: ['Nosifer', 'Creepster', 'Metal Mania'], caps: false, jp: 'mincho' },
  mystery: { fonts: ['Special Elite', 'Cinzel', 'Rubik Glitch'], caps: false, jp: 'mincho' },
  romance: { fonts: ['Dancing Script', 'Pacifico', 'Great Vibes'], caps: false, jp: 'mincho' },
  scifi: { fonts: ['Orbitron', 'Audiowide', 'Michroma'], caps: true, jp: 'gothic' },
  fantasy: { fonts: ['Cinzel Decorative', 'MedievalSharp', 'Uncial Antiqua'], caps: false, jp: 'mincho' },
  comedy: { fonts: ['Chewy', 'Bubblegum Sans', 'Lilita One'], caps: false, jp: 'gothic' },
  music: { fonts: ['Monoton', 'Righteous', 'Bungee'], caps: false, jp: 'gothic' },
  drama: { fonts: ['Unbounded', 'Righteous', 'Cinzel'], caps: false, jp: 'mincho' }
};
// genre -> [mood, weight]
const G = { Horror: ['horror', 3], Mystery: ['mystery', 1.2], Psychological: ['mystery', 1.2], Thriller: ['mystery', 1.2], 'Sci-Fi': ['scifi', 2], Mecha: ['scifi', 2], Sports: ['sports', 3], Romance: ['romance', 2], Music: ['music', 3], Fantasy: ['fantasy', 1], Supernatural: ['fantasy', 1], 'Mahou Shoujo': ['fantasy', 1.5], Comedy: ['comedy', 1], 'Slice of Life': ['comedy', 1.2], Action: ['action', 1.5], Adventure: ['action', .7], Drama: ['drama', .5] };

export function titleStyle(genres = [], id = 0, title = '') {
  const sc = {};
  genres.forEach(g => { const x = G[g]; if (x) sc[x[0]] = (sc[x[0]] || 0) + x[1]; });
  const mood = Object.keys(sc).sort((a, b) => sc[b] - sc[a])[0] || 'drama';
  const M = MOODS[mood], font = M.fonts[id % M.fonts.length], n = title.length;
  const base = n <= 12 ? 4.6 : n <= 20 ? 3.8 : n <= 30 ? 3 : n <= 44 ? 2.4 : 1.9;
  return { mood, font, caps: M.caps, jp: M.jp, size: +(base * (W[font] || 1)).toFixed(2), load: F[font] };
}
