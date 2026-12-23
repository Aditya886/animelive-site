// Free, official anime on YouTube from licensed channels (Muse India, Ani-One India, Muse Asia).
// Latest episodes come from /api/yt (our Cloudflare function reading each channel's public feed).
// Backup: the saved list below (December 2026) and direct links to each channel.
export const CHANNELS = {
  museindia: { n: 'Muse India', id: 'UCYYhAzgWuxPauRXdPpLAX3Q', handle: '@museindiachannel', color: '#e5384f', a: 'Official Indian channel: English subs plus Hindi, Tamil and Telugu dubs' },
  anione: { n: 'Ani-One India', id: 'UC67pLBZ_z4Gd46t6mW7uHjA', handle: '@anionein', color: '#ff7a1a', a: 'Official Indian channel: English subs plus Hindi, Tamil and Telugu dubs' },
  museasia: { n: 'Muse Asia', id: 'UCGbshtvS9t-8CW11W7TooQg', handle: '@MuseAsia', color: '#2f7bff', a: 'Official Asia channel: English subs and dubs, classics and new shows' }
};
// Popular anime YouTubers and official studio channels (news, reviews, trailers, podcasts).
export const CREATORS = {
  crunchyroll: { n: 'Crunchyroll', handle: '@Crunchyroll', color: '#f47521', a: 'Official trailers, clips and anime news' },
  gigguk: { n: 'Gigguk', handle: '@Gigguk', color: '#7c5cff', a: 'Funny anime reviews and seasonal guides' },
  animeman: { n: 'The Anime Man', handle: '@TheAnimeMan', color: '#00b4d8', a: 'Anime news, reactions and Japan culture' },
  trashtaste: { n: 'Trash Taste', handle: '@TrashTaste', color: '#e8a33d', a: 'Popular anime podcast' },
  mothersbasement: { n: "Mother's Basement", handle: '@MothersBasement', color: '#d6402f', a: 'Anime openings, analysis and recommendations' }
};
export const SNAP = {"museindia":[{"id":"uopicouXfcU","t":"The Detective Is Already Dead Season 2 - Episode 12 [EN Sub] | Muse IN","d":"2026-12-23"},{"id":"Fg1dlIwPUeA","t":"[Telugu Dub] HUNTER×HUNTER - Episode 010 | Muse IN","d":"2026-12-22"},{"id":"Mj11kJ0BQ7M","t":"[Tamil Dub] HUNTER×HUNTER - Episode 010 | Muse IN","d":"2026-12-22"},{"id":"GDx6bOWbkEI","t":"[Hindi Dub] Mushoku Tensei: Jobless Reincarnation Season 3 - Episode 08 | Muse IN","d":"2026-12-22"},{"id":"0nfy-9qbeT8","t":"[Hindi Dub] Rent-A-Girlfriend - Episode 06 | Muse IN","d":"2026-12-22"},{"id":"qfXIEjrSoPk","t":"SELECTION PROJECT - Episode 06 [EN Sub] | Muse IN","d":"2026-12-22"},{"id":"CfjsXfhASZ8","t":"[Telugu Dub] HUNTER×HUNTER - Episode 009 | Muse IN","d":"2026-12-21"}],"anione":[{"id":"UUVGAs53RPk","t":"⟪Reincarnated as a Sword Season 2⟫ Episode-12 (EN Sub / JP Dub)【Ani-One India】","d":"2026-12-23"},{"id":"BlciOi7vlxo","t":"⟪MY HERO ACADEMIA⟫ Episode-74 (EN Sub / JP Dub)【Ani-One India】","d":"2026-12-23"},{"id":"1p0Yk0sntAA","t":"⟪TAMIL DUB⟫ ⟪BLUE LOCK VS. U-20 JAPAN⟫ Episode-31【Ani-One India】","d":"2026-12-23"},{"id":"T1WRCQYc0RY","t":"⟪TELUGU DUB⟫ ⟪BLUE LOCK VS. U-20 JAPAN⟫ Episode-30【Ani-One India】","d":"2026-12-22"},{"id":"F00XsCi8cIE","t":"⟪Battle Spirits [Re] ZEKKAI NO KU⟫ Episode-11 (EN Sub / JP Dub)【Ani-One India】","d":"2026-12-22"},{"id":"hGQMNQQwPyo","t":"⟪HINDI DUB⟫ ⟪MY HERO ACADEMIA⟫ Episode-73【Ani-One India】","d":"2026-12-22"},{"id":"2DGIthiyDYA","t":"⟪MY HERO ACADEMIA⟫ Episode-73 (EN Sub / JP Dub)【Ani-One India】","d":"2026-12-22"},{"id":"guBHlZcBPwM","t":"⟪TAMIL DUB⟫ ⟪BLUE LOCK VS. U-20 JAPAN⟫ Episode-30【Ani-One India】","d":"2026-12-22"}],"museasia":[{"id":"NXjHDh9y_iE","t":"Fairy Tail - Episode 099 (S3E27) [English Dub]","d":"2026-12-23"},{"id":"nT0mgGMddg0","t":"Brave Witches - Episode 10 [English Sub]","d":"2026-12-23"},{"id":"N2yxAluZidU","t":"Crayon Shinchan (TV Series) - Episode 873 [English Sub]","d":"2026-12-23"},{"id":"cARAFfe8Hr0","t":"The World's Strongest Witch - Episode 12 [English Sub]","d":"2026-12-23"}],"crunchyroll":[{"id":"qAMvFq4-6sE","t":"He Never Stood a Chance Against Their Plot Armor | The Laid-Off Cheat-Granting Mage","d":"2026-12-22"},{"id":"coc48Qsk8XE","t":"The Real Scandal Is in Mimi's Shopping Bags | Reborn as a Space Mercenary","d":"2026-12-22"},{"id":"rIaauADonNk","t":"They Didn't Notice Their Formation Collapsed | Aoashi Season 2","d":"2026-12-22"},{"id":"8BO0Wu4Srjc","t":"He Personified Smoke","d":"2026-12-22"}],"gigguk":[{"id":"kqbkDxWiwv4","t":"The Most Toxic Gamer In Isekai","d":"2026-12-16"},{"id":"F4szP1PPx-U","t":"Fall Anime 2026 In A Nutshell","d":"2026-11-30"},{"id":"EB9Y2wMsR6g","t":"This Anime Traumatized A Generation","d":"2026-09-17"},{"id":"9I9kLGo4Xjg","t":"Summer Anime 2026 In A Nutshell","d":"2026-08-01"}],"animeman":[{"id":"ECOJ0Lunncg","t":"The Illnesses caused by Nagasaki","d":"2026-12-21"},{"id":"sLDHJEx-NsQ","t":"Don’t Support This Anime","d":"2026-12-17"},{"id":"hxgO4qhhFqw","t":"I can't stop thinking about this anime","d":"2026-12-14"},{"id":"aAO_L1DiwY4","t":"We all were hypnotized... for real","d":"2026-12-07"}],"trashtaste":[{"id":"oaDBh_Uu29k","t":"Our Favorite Things of 2026 | Trash Taste #339","d":"2026-12-18"},{"id":"e1lvKJHx63s","t":"We Would Never Survive the Victorian Era | Trash Taste Special","d":"2026-12-14"},{"id":"b95CDruCreg","t":"Our Boy Got Nominated For Streamer of the Year! | Trash Taste #338","d":"2026-12-11"},{"id":"nZh6OwKzyZE","t":"The Weirdest Rabbit Holes We've Been Down | Trash Taste #337","d":"2026-12-04"}],"mothersbasement":[{"id":"58yzxMZRp-g","t":"2026’s BEST Anime","d":"2026-12-21"},{"id":"ZYnHK83m9cg","t":"The WORST Anime of 2026","d":"2026-12-16"},{"id":"Qj6yk-KZ5ho","t":"HOTTEST TRASH Anime of Fall 2026","d":"2026-11-28"},{"id":"hbET2JBt9eU","t":"I Left My Heart in Night City | Cyberpunk: Edgerunners 2","d":"2026-11-06"}]};
const ALL = () => ({ ...CHANNELS, ...CREATORS });
export const chanUrl = (k, path = 'videos') => `https://www.youtube.com/${ALL()[k].handle}/${path}`;
export const chanSearch = (k, q) => `https://www.youtube.com/${ALL()[k].handle}/search?query=${encodeURIComponent(q)}`;
export const thumb = id => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
export const lang = t => /hindi/i.test(t) ? 'Hindi' : /tamil/i.test(t) ? 'Tamil' : /telugu/i.test(t) ? 'Telugu' : /english dub/i.test(t) ? 'English dub' : /sub/i.test(t) ? 'English sub' : '';
export const isEpisode = t => /episode|ep\.?\s?\d|#\d/i.test(t) && !/\bPV\d?\b|trailer|preview|highlight|teaser/i.test(t);
export const nice = t => t.replace(/\s*\|\s*Muse IN\s*$/i, '').replace(/【Ani-One India】/g, '').replace(/[⟪⟫]/g, ' ').replace(/\s+/g, ' ').trim();

export async function latest(k) {
  const ck = 'yt:' + k;
  try { const c = JSON.parse(sessionStorage.getItem(ck)); if (c && Date.now() - c.t < 18e5) return c.d; } catch { /* none */ }
  let d;
  try {
    const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 8000);
    const r = await fetch('/api/yt?c=' + k, { signal: ctl.signal }); clearTimeout(to);
    if (!r.ok || !(r.headers.get('content-type') || '').includes('json')) throw new Error('api');
    d = { items: await r.json(), src: 'live' };
  } catch { d = { items: SNAP[k] || [], src: 'saved' }; }
  try { sessionStorage.setItem(ck, JSON.stringify({ t: Date.now(), d })); } catch { /* full */ }
  return d;
}
