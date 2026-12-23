// Comics discovery: a hand-picked catalog (Marvel, DC, indie, webtoons).
// Description and picture come live from Wikipedia's free REST API (text is CC BY-SA, credited on the page).
// Backup: the short description written below + a styled title card, so a page never breaks.

export const PUBS = {
  marvel: { name: 'Marvel', color: '#e23636' },
  dc: { name: 'DC', color: '#0476f2' },
  indie: { name: 'Indie', color: '#f2a516' },
  webtoon: { name: 'Webtoon & Manhwa', color: '#00d564' }
};

// watch: animated (and live-action) adaptations; links go to JustWatch, which shows where it streams in the viewer's country.
export const COMICS = [
  { slug: 'spider-man', t: 'Spider-Man', p: 'marvel', wiki: 'Spider-Man', y: 1962, g: ['Superhero', 'Action', 'Coming of age'], b: 'Teenager Peter Parker gets spider powers and learns that with great power comes great responsibility.',
    w: [['Spider-Man: Into the Spider-Verse', 'Animated film'], ['Spider-Man: Across the Spider-Verse', 'Animated film'], ['Your Friendly Neighborhood Spider-Man', 'Animated series'], ['Spider-Man: The Animated Series', 'Animated series']] },
  { slug: 'x-men', t: 'X-Men', p: 'marvel', wiki: 'X-Men', y: 1963, g: ['Superhero', 'Action', 'Drama'], b: 'Mutants born with strange powers protect a world that fears and hates them.',
    w: [["X-Men '97", 'Animated series'], ['X-Men: The Animated Series', 'Animated series']] },
  { slug: 'avengers', t: 'The Avengers', p: 'marvel', wiki: 'Avengers_(comics)', y: 1963, g: ['Superhero', 'Action', 'Team'], b: "Earth's mightiest heroes unite against threats no single hero could stop.",
    w: [['Avengers Assemble', 'Animated series'], ['Avengers: Endgame', 'Live-action film']] },
  { slug: 'iron-man', t: 'Iron Man', p: 'marvel', wiki: 'Iron_Man', y: 1963, g: ['Superhero', 'Sci-Fi', 'Action'], b: 'Genius inventor Tony Stark builds a suit of armour and becomes a hero.',
    w: [['Iron Man: Armored Adventures', 'Animated series'], ['Iron Man', 'Live-action film']] },
  { slug: 'black-panther', t: 'Black Panther', p: 'marvel', wiki: 'Black_Panther_(character)', y: 1966, g: ['Superhero', 'Action', 'Politics'], b: "T'Challa, king of the hidden high-tech nation of Wakanda, protects his people as the Black Panther.",
    w: [['Eyes of Wakanda', 'Animated series'], ['Black Panther', 'Live-action film']] },
  { slug: 'deadpool', t: 'Deadpool', p: 'marvel', wiki: 'Deadpool', y: 1991, g: ['Superhero', 'Comedy', 'Action'], b: 'A wise-cracking mercenary who cannot die and knows he is in a comic.',
    w: [['Deadpool & Wolverine', 'Live-action film']] },
  { slug: 'guardians', t: 'Guardians of the Galaxy', p: 'marvel', wiki: 'Guardians_of_the_Galaxy_(2008_team)', y: 2008, g: ['Sci-Fi', 'Comedy', 'Space'], b: 'A team of misfit outlaws saves the galaxy, mostly by accident.',
    w: [['Guardians of the Galaxy', 'Animated series'], ['Guardians of the Galaxy', 'Live-action film']] },
  { slug: 'wolverine', t: 'Wolverine', p: 'marvel', wiki: 'Wolverine_(character)', y: 1974, g: ['Superhero', 'Action'], b: 'Logan, a mutant with healing powers and unbreakable claws, fights his violent past.',
    w: [['Wolverine and the X-Men', 'Animated series'], ['Logan', 'Live-action film']] },
  { slug: 'batman', t: 'Batman', p: 'dc', wiki: 'Batman', y: 1939, g: ['Superhero', 'Mystery', 'Crime'], b: "Billionaire Bruce Wayne becomes Gotham City's dark detective after his parents are murdered.",
    w: [['Batman: The Animated Series', 'Animated series'], ['Batman: Caped Crusader', 'Animated series'], ['The Batman', 'Live-action film']] },
  { slug: 'superman', t: 'Superman', p: 'dc', wiki: 'Superman', y: 1938, g: ['Superhero', 'Action', 'Sci-Fi'], b: 'The last son of Krypton, raised in Kansas, uses his powers to protect Earth.',
    w: [['My Adventures with Superman', 'Animated series'], ['Superman: The Animated Series', 'Animated series'], ['Superman', 'Live-action film']], free: 'superman' },
  { slug: 'wonder-woman', t: 'Wonder Woman', p: 'dc', wiki: 'Wonder_Woman', y: 1941, g: ['Superhero', 'Action', 'Mythology'], b: 'Diana, an Amazon princess, leaves her island home to fight for peace and truth.',
    w: [['Wonder Woman', 'Animated film'], ['Wonder Woman', 'Live-action film']] },
  { slug: 'the-flash', t: 'The Flash', p: 'dc', wiki: 'Flash_(DC_Comics_character)', y: 1940, g: ['Superhero', 'Sci-Fi', 'Action'], b: 'The fastest man alive races through time and space to protect Central City.',
    w: [['Justice League Unlimited', 'Animated series'], ['The Flash', 'Live-action series']] },
  { slug: 'justice-league', t: 'Justice League', p: 'dc', wiki: 'Justice_League', y: 1960, g: ['Superhero', 'Team', 'Action'], b: "DC's greatest heroes join forces against the biggest threats to Earth.",
    w: [['Justice League', 'Animated series'], ['Justice League Unlimited', 'Animated series']] },
  { slug: 'harley-quinn', t: 'Harley Quinn', p: 'dc', wiki: 'Harley_Quinn', y: 1993, g: ['Comedy', 'Crime', 'Action'], b: "The chaotic former psychiatrist breaks away from the Joker to make her own name in Gotham.",
    w: [['Harley Quinn', 'Animated series']] },
  { slug: 'teen-titans', t: 'Teen Titans', p: 'dc', wiki: 'Teen_Titans', y: 1964, g: ['Superhero', 'Team', 'Comedy'], b: 'Young heroes Robin, Starfire, Raven, Beast Boy and Cyborg form their own team.',
    w: [['Teen Titans', 'Animated series'], ['Teen Titans Go!', 'Animated series']] },
  { slug: 'sandman', t: 'The Sandman', p: 'dc', wiki: 'The_Sandman_(comic_book)', y: 1989, g: ['Fantasy', 'Horror', 'Mythology'], b: "Neil Gaiman's story of Dream, lord of the realm of dreams, and the stories people live by.",
    w: [['The Sandman', 'Live-action series']] },
  { slug: 'watchmen', t: 'Watchmen', p: 'dc', wiki: 'Watchmen', y: 1986, g: ['Superhero', 'Mystery', 'Drama'], b: "Alan Moore's landmark story of retired heroes drawn back by a murder.",
    w: [['Watchmen', 'Animated film'], ['Watchmen', 'Live-action series']] },
  { slug: 'invincible', t: 'Invincible', p: 'indie', pub: 'Image Comics', wiki: 'Invincible_(comics)', y: 2003, g: ['Superhero', 'Action', 'Drama'], b: "Mark Grayson inherits powers from his father, the world's strongest hero, and learns a terrible truth.",
    w: [['Invincible', 'Animated series']] },
  { slug: 'saga', t: 'Saga', p: 'indie', pub: 'Image Comics', wiki: 'Saga_(comic_book)', y: 2012, g: ['Sci-Fi', 'Fantasy', 'Romance'], b: 'Lovers from two warring alien races go on the run with their newborn daughter.', w: [] },
  { slug: 'walking-dead', t: 'The Walking Dead', p: 'indie', pub: 'Image Comics', wiki: 'The_Walking_Dead_(comic_book)', y: 2003, g: ['Horror', 'Drama', 'Survival'], b: 'Survivors of a zombie apocalypse try to rebuild a world worth living in.',
    w: [['The Walking Dead', 'Live-action series']] },
  { slug: 'spawn', t: 'Spawn', p: 'indie', pub: 'Image Comics', wiki: 'Spawn_(comics)', y: 1992, g: ['Superhero', 'Horror', 'Dark fantasy'], b: 'A murdered soldier returns from Hell as a reluctant soldier of darkness.',
    w: [["Todd McFarlane's Spawn", 'Animated series']] },
  { slug: 'hellboy', t: 'Hellboy', p: 'indie', pub: 'Dark Horse Comics', wiki: 'Hellboy', y: 1993, g: ['Horror', 'Action', 'Folklore'], b: 'A demon raised by humans investigates the paranormal for a secret agency.',
    w: [['Hellboy Animated: Sword of Storms', 'Animated film'], ['Hellboy', 'Live-action film']] },
  { slug: 'tmnt', t: 'Teenage Mutant Ninja Turtles', p: 'indie', pub: 'Mirage / IDW', wiki: 'Teenage_Mutant_Ninja_Turtles', y: 1984, g: ['Action', 'Comedy', 'Martial arts'], b: 'Four turtle brothers trained in ninjutsu protect New York from the sewers.',
    w: [['Teenage Mutant Ninja Turtles: Mutant Mayhem', 'Animated film'], ['Teenage Mutant Ninja Turtles', 'Animated series']] },
  { slug: 'the-boys', t: 'The Boys', p: 'indie', pub: 'Dynamite', wiki: 'The_Boys_(comics)', y: 2006, g: ['Superhero', 'Satire', 'Adult'], b: 'A group of vigilantes takes on corrupt superheroes. For mature readers.',
    w: [['The Boys', 'Live-action series'], ['The Boys Presents: Diabolical', 'Animated series']] },
  { slug: 'paper-girls', t: 'Paper Girls', p: 'indie', pub: 'Image Comics', wiki: 'Paper_Girls', y: 2015, g: ['Sci-Fi', 'Mystery', 'Time travel'], b: 'Four newspaper delivery girls get caught in a war between time travellers.',
    w: [['Paper Girls', 'Live-action series']] },
  { slug: 'lore-olympus', t: 'Lore Olympus', p: 'webtoon', wiki: 'Lore_Olympus', y: 2018, g: ['Romance', 'Mythology', 'Drama'], b: 'A modern retelling of the myth of Persephone and Hades.', w: [] },
  { slug: 'tower-of-god', t: 'Tower of God', p: 'webtoon', wiki: 'Tower_of_God', y: 2010, g: ['Fantasy', 'Action', 'Adventure'], b: 'Bam enters a mysterious tower to find his only friend, Rachel, climbing floor by floor.',
    w: [['Tower of God', 'Anime']], ani: 'Tower of God' },
  { slug: 'solo-leveling', t: 'Solo Leveling', p: 'webtoon', wiki: 'Solo_Leveling', y: 2018, g: ['Action', 'Fantasy', 'Game'], b: "The world's weakest hunter, Sung Jinwoo, gains a system that lets him level up without limit.",
    w: [['Solo Leveling', 'Anime']], ani: 'Solo Leveling' },
  { slug: 'sweet-home', t: 'Sweet Home', p: 'webtoon', wiki: 'Sweet_Home_(webtoon)', y: 2017, g: ['Horror', 'Thriller', 'Survival'], b: 'Residents of an apartment block fight to survive as people turn into monsters.',
    w: [['Sweet Home', 'Live-action series']] }
];
export const comic = slug => COMICS.find(c => c.slug === slug);

const q = encodeURIComponent;
// Official places to read, per publisher. Store searches always work as a backup.
export function readLinks(c) {
  const t = c.t, L = [];
  if (c.p === 'marvel') L.push({ n: 'Marvel Comics (official)', a: 'Official Marvel site: new issues, collections and the Marvel reading app', bc: '#e23636', href: 'https://www.marvel.com/comics' });
  if (c.p === 'dc') L.push({ n: 'DC Universe Infinite', a: "DC's official digital comics app (subscription)", bc: '#0476f2', href: 'https://www.dcuniverseinfinite.com/' });
  if (c.p === 'webtoon' || c.p === 'marvel') L.push({ n: 'WEBTOON', a: c.p === 'marvel' ? 'Home of the new Marvel Comics app; many free episodes' : 'Official home of webtoons, many free episodes', bc: '#00d564', href: `https://www.webtoons.com/en/search?keyword=${q(t)}` });
  if (c.p === 'indie') L.push({ n: c.pub || 'Publisher', a: 'Official publisher site', bc: '#f2a516', href: `https://www.google.com/search?q=${q(t + ' ' + (c.pub || '') + ' official comics')}` });
  L.push({ n: 'GlobalComix', a: 'Digital comics from many publishers, some free', bc: '#7a5cff', href: 'https://globalcomix.com/' });
  L.push({ n: 'Amazon Kindle & Comixology', a: 'Digital and printed volumes', bc: '#ff9900', href: `https://www.amazon.in/s?k=${q(t + ' comics')}` });
  L.push({ n: 'Google Play Books', a: 'Digital comics and graphic novels', bc: '#34a853', href: `https://play.google.com/store/search?q=${q(t + ' comics')}&c=books` });
  return L;
}
export const watchLink = title => `https://www.justwatch.com/in/search?q=${q(title)}`;

// Wikipedia summary, cached. Returns { text, img, url } or throws.
export async function wiki(page) {
  const k = 'wk2:' + page;
  try { const c = JSON.parse(localStorage.getItem(k)); if (c && Date.now() - c.t < 7 * 864e5) return c.d; } catch { /* none */ }
  const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 8000);
  try {
    const r = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${page}`, { signal: ctl.signal });
    if (!r.ok) throw new Error('wiki ' + r.status);
    const j = await r.json();
    if (j.type !== 'standard') throw new Error('wiki not found');
    const d = { qid: j.wikibase_item || null, title: j.title, desc: j.description || '', text: j.extract, img: j.originalimage?.source || j.thumbnail?.source || null, thumb: j.thumbnail?.source || null, url: j.content_urls?.desktop?.page };
    try { localStorage.setItem(k, JSON.stringify({ t: Date.now(), d })); } catch { /* full */ }
    return d;
  } finally { clearTimeout(to); }
}

// Free to watch: classic cartoons that are in the public domain, played from the Internet Archive.
export const FREE_WATCH = [
  { id: 'superman_1941', t: 'Superman (The Mad Scientist)', y: 1941 },
  { id: 'superman_the_mechanical_monsters', t: 'Superman: The Mechanical Monsters', y: 1941 },
  { id: 'superman_electric_earthquake', t: 'Superman: Electric Earthquake', y: 1942 },
  { id: 'superman_eleventh_hour', t: 'Superman: Eleventh Hour', y: 1942 },
  { id: 'superman_terror_on_the_midway', t: 'Superman: Terror on the Midway', y: 1942 }
];

// ===== Full catalogues: every title Wikipedia files under each publisher (thousands), most popular first =====
export const CATS = {
  marvel: { cat: 'Marvel Comics titles', name: 'Marvel', color: '#e23636', rp: 'marvel' },
  dc: { cat: 'DC Comics titles', name: 'DC', color: '#0476f2', rp: 'dc' },
  image: { cat: 'Image Comics titles', name: 'Image', color: '#f2a516', rp: 'indie', pub: 'Image Comics' },
  darkhorse: { cat: 'Dark Horse Comics titles', name: 'Dark Horse', color: '#8b8f99', rp: 'indie', pub: 'Dark Horse Comics' },
  idw: { cat: 'IDW Publishing titles', name: 'IDW', color: '#d6402f', rp: 'indie', pub: 'IDW Publishing' },
  webtoon: { cat: 'Webtoons', name: 'Webtoons', color: '#00d564', rp: 'webtoon', loose: true },
  manhwa: { cat: 'Manhwa titles', name: 'Manhwa', color: '#00b4d8', rp: 'webtoon', loose: true }
};
const WAPI = 'https://en.wikipedia.org/w/api.php?origin=*&format=json&formatversion=2&';
async function wapi(params, ms = 10000) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
  try { const r = await fetch(WAPI + new URLSearchParams(params), { signal: c.signal }); if (!r.ok) throw new Error(r.status); const j = await r.json(); if (j.error) throw new Error(j.error.info); return j; } finally { clearTimeout(t); }
}
const SKIP = /^(List of|Lists of|Timeline of)|\(disambiguation\)|season \d/i;
// Only comic pages: titles, characters, teams and story arcs (pages using a comics infobox).
const TPL = 'hastemplate:"Infobox comic book title|Infobox comics character|Infobox comics team and organization|Infobox comics story arc|Infobox animanga/Header|Infobox webcomic|Infobox comics character and title"';
// Webtoon/manhwa pages often lack those infoboxes, so they are filtered by their short description instead.
const NOT_COMIC = /television|tv series|film|drama|company|website|platform|video game|cartoonist|writer|artist|illustrator|actor|actress|singer|director|businessman|born \d/i;
const toItem = p => ({ title: p.title, img: p.thumbnail?.source || null, desc: p.description || '', qid: p.pageprops?.wikibase_item || null });

// One page (40) of a publisher's titles. q = optional search words. Returns { items, next } (next = offset or null).
export async function catalog(key, { q = '', offset = 0, n = 40 } = {}) {
  const C = CATS[key], ck = `cat:${key}:${q}:${offset}`;
  try { const c = JSON.parse(sessionStorage.getItem(ck)); if (c && Date.now() - c.t < 36e5) return c.d; } catch { /* none */ }
  const j = await wapi({ action: 'query', generator: 'search', gsrsearch: `deepcat:"${C.cat}" ${C.loose ? '' : TPL} ${q}`.replace(/\s+/g, ' ').trim(), gsrlimit: n, gsroffset: offset,
    ...(q ? {} : { gsrsort: 'incoming_links_desc' }), gsrnamespace: 0, prop: 'pageimages|description|pageprops', piprop: 'thumbnail', pithumbsize: 400, pilicense: 'any', pilimit: n, ppprop: 'wikibase_item' });
  const items = Object.values(j.query?.pages || {}).sort((a, b) => a.index - b.index).filter(p => !SKIP.test(p.title) && !(C.loose && NOT_COMIC.test(p.description || ''))).map(toItem);
  const d = { items, next: j.continue?.gsroffset ?? null };
  try { sessionStorage.setItem(ck, JSON.stringify({ t: Date.now(), d })); } catch { /* full */ }
  return d;
}
// More from the same publisher: popular titles, excluding the current one.
export async function similar(key, title) {
  const d = await catalog(key, { offset: 0 });
  return d.items.filter(i => i.title !== title).slice(0, 12);
}
// Films and series based on this comic (Wikidata, CC0). Returns [[title, kind, year]].
export async function adaptations(qid) {
  if (!qid) return [];
  const k = 'ad:' + qid;
  try { const c = JSON.parse(localStorage.getItem(k)); if (c && Date.now() - c.t < 7 * 864e5) return c.d; } catch { /* none */ }
  const sparql = `SELECT DISTINCT ?x ?xl (SAMPLE(?tl) AS ?type) (MIN(YEAR(?d)) AS ?y) WHERE { ?x wdt:P144 wd:${qid} ; wdt:P31 ?t . ?t rdfs:label ?tl FILTER(lang(?tl)='en') ?x rdfs:label ?xl FILTER(lang(?xl)='en') OPTIONAL { ?x wdt:P577 ?d } OPTIONAL { ?x wdt:P580 ?d } FILTER(REGEX(?tl, "film|series|television|anime|animated|OVA", "i")) } GROUP BY ?x ?xl ORDER BY DESC(?y) LIMIT 24`;
  const c = new AbortController(), t = setTimeout(() => c.abort(), 12000);
  try {
    const r = await fetch('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(sparql), { signal: c.signal });
    if (!r.ok) throw new Error(r.status);
    const d = (await r.json()).results.bindings.map(b => [b.xl.value, b.type.value, b.y?.value || '']);
    try { localStorage.setItem(k, JSON.stringify({ t: Date.now(), d })); } catch { /* full */ }
    return d;
  } finally { clearTimeout(t); }
}
export const isAnim = kind => /anim|anime|cartoon|OVA/i.test(kind);
