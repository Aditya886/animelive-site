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
// Official cartoon channels (all verified, checked December 2026).
export const TOONS = {
  pogo: { n: 'Pogo', handle: '@PogoChannel', color: '#ff2d6f', a: 'Little Singham, Little Krishna, Chhota Bheem in Hindi', in: true },
  discoverykids: { n: 'Discovery Kids India', handle: '@DiscoveryKidsIN', color: '#00a0e9', a: 'Little Singham, Kris Roll No 21, Fukrey Boyzzz in Hindi', in: true },
  greengold: { n: 'Chhota Bheem (Green Gold TV)', handle: '@GreenGoldTV', color: '#ff9f1c', a: 'Official Chhota Bheem channel', in: true },
  cnasia: { n: 'Cartoon Network Asia', handle: '@cartoonnetworkasia', color: '#111111', a: 'Gumball, We Bare Bears, Tom and Jerry, Lamput, Adventure Time' },
  cnuk: { n: 'Cartoon Network UK', handle: '@CartoonNetworkUK', color: '#2b2b2b', a: 'Gumball, Teen Titans Go!, Adventure Time and more' },
  nick: { n: 'Nickelodeon', handle: '@Nickelodeon', color: '#ff6a00', a: 'SpongeBob, The Thundermans, Henry Danger and more' },
  nickjr: { n: 'Nick Jr.', handle: '@NickJr', color: '#7a3cff', a: 'PAW Patrol, Teeny Mutant Ninja Turtles, Blaze' },
  wbkids: { n: 'WB Kids', handle: '@WBKids', color: '#1665d8', a: 'Looney Tunes, Tom & Jerry, Scooby-Doo!' }
};
export const SNAP = {"museindia":[{"id":"uopicouXfcU","t":"The Detective Is Already Dead Season 2 - Episode 12 [EN Sub] | Muse IN","d":"2026-12-23"},{"id":"Fg1dlIwPUeA","t":"[Telugu Dub] HUNTER×HUNTER - Episode 010 | Muse IN","d":"2026-12-22"},{"id":"Mj11kJ0BQ7M","t":"[Tamil Dub] HUNTER×HUNTER - Episode 010 | Muse IN","d":"2026-12-22"},{"id":"GDx6bOWbkEI","t":"[Hindi Dub] Mushoku Tensei: Jobless Reincarnation Season 3 - Episode 08 | Muse IN","d":"2026-12-22"},{"id":"0nfy-9qbeT8","t":"[Hindi Dub] Rent-A-Girlfriend - Episode 06 | Muse IN","d":"2026-12-22"},{"id":"qfXIEjrSoPk","t":"SELECTION PROJECT - Episode 06 [EN Sub] | Muse IN","d":"2026-12-22"},{"id":"CfjsXfhASZ8","t":"[Telugu Dub] HUNTER×HUNTER - Episode 009 | Muse IN","d":"2026-12-21"}],"anione":[{"id":"UUVGAs53RPk","t":"⟪Reincarnated as a Sword Season 2⟫ Episode-12 (EN Sub / JP Dub)【Ani-One India】","d":"2026-12-23"},{"id":"BlciOi7vlxo","t":"⟪MY HERO ACADEMIA⟫ Episode-74 (EN Sub / JP Dub)【Ani-One India】","d":"2026-12-23"},{"id":"1p0Yk0sntAA","t":"⟪TAMIL DUB⟫ ⟪BLUE LOCK VS. U-20 JAPAN⟫ Episode-31【Ani-One India】","d":"2026-12-23"},{"id":"T1WRCQYc0RY","t":"⟪TELUGU DUB⟫ ⟪BLUE LOCK VS. U-20 JAPAN⟫ Episode-30【Ani-One India】","d":"2026-12-22"},{"id":"F00XsCi8cIE","t":"⟪Battle Spirits [Re] ZEKKAI NO KU⟫ Episode-11 (EN Sub / JP Dub)【Ani-One India】","d":"2026-12-22"},{"id":"hGQMNQQwPyo","t":"⟪HINDI DUB⟫ ⟪MY HERO ACADEMIA⟫ Episode-73【Ani-One India】","d":"2026-12-22"},{"id":"2DGIthiyDYA","t":"⟪MY HERO ACADEMIA⟫ Episode-73 (EN Sub / JP Dub)【Ani-One India】","d":"2026-12-22"},{"id":"guBHlZcBPwM","t":"⟪TAMIL DUB⟫ ⟪BLUE LOCK VS. U-20 JAPAN⟫ Episode-30【Ani-One India】","d":"2026-12-22"}],"museasia":[{"id":"NXjHDh9y_iE","t":"Fairy Tail - Episode 099 (S3E27) [English Dub]","d":"2026-12-23"},{"id":"nT0mgGMddg0","t":"Brave Witches - Episode 10 [English Sub]","d":"2026-12-23"},{"id":"N2yxAluZidU","t":"Crayon Shinchan (TV Series) - Episode 873 [English Sub]","d":"2026-12-23"},{"id":"cARAFfe8Hr0","t":"The World's Strongest Witch - Episode 12 [English Sub]","d":"2026-12-23"}],"crunchyroll":[{"id":"qAMvFq4-6sE","t":"He Never Stood a Chance Against Their Plot Armor | The Laid-Off Cheat-Granting Mage","d":"2026-12-22"},{"id":"coc48Qsk8XE","t":"The Real Scandal Is in Mimi's Shopping Bags | Reborn as a Space Mercenary","d":"2026-12-22"},{"id":"rIaauADonNk","t":"They Didn't Notice Their Formation Collapsed | Aoashi Season 2","d":"2026-12-22"},{"id":"8BO0Wu4Srjc","t":"He Personified Smoke","d":"2026-12-22"}],"gigguk":[{"id":"kqbkDxWiwv4","t":"The Most Toxic Gamer In Isekai","d":"2026-12-16"},{"id":"F4szP1PPx-U","t":"Fall Anime 2026 In A Nutshell","d":"2026-11-30"},{"id":"EB9Y2wMsR6g","t":"This Anime Traumatized A Generation","d":"2026-09-17"},{"id":"9I9kLGo4Xjg","t":"Summer Anime 2026 In A Nutshell","d":"2026-08-01"}],"animeman":[{"id":"ECOJ0Lunncg","t":"The Illnesses caused by Nagasaki","d":"2026-12-21"},{"id":"sLDHJEx-NsQ","t":"Don’t Support This Anime","d":"2026-12-17"},{"id":"hxgO4qhhFqw","t":"I can't stop thinking about this anime","d":"2026-12-14"},{"id":"aAO_L1DiwY4","t":"We all were hypnotized... for real","d":"2026-12-07"}],"trashtaste":[{"id":"oaDBh_Uu29k","t":"Our Favorite Things of 2026 | Trash Taste #339","d":"2026-12-18"},{"id":"e1lvKJHx63s","t":"We Would Never Survive the Victorian Era | Trash Taste Special","d":"2026-12-14"},{"id":"b95CDruCreg","t":"Our Boy Got Nominated For Streamer of the Year! | Trash Taste #338","d":"2026-12-11"},{"id":"nZh6OwKzyZE","t":"The Weirdest Rabbit Holes We've Been Down | Trash Taste #337","d":"2026-12-04"}],"mothersbasement":[{"id":"58yzxMZRp-g","t":"2026’s BEST Anime","d":"2026-12-21"},{"id":"ZYnHK83m9cg","t":"The WORST Anime of 2026","d":"2026-12-16"},{"id":"Qj6yk-KZ5ho","t":"HOTTEST TRASH Anime of Fall 2026","d":"2026-11-28"},{"id":"hbET2JBt9eU","t":"I Left My Heart in Night City | Cyberpunk: Edgerunners 2","d":"2026-11-06"}],"pogo":[{"id":"weSPfQqsk7w","t":"Yamraj's Giant Buffalo Jumps to Earth for His Lost Bell🔔🐃| Little Singham in English🤩| @PogoChannel","d":"2026-12-23"},{"id":"k5OWGEWADc8","t":"Phoolon Ki Gend Se Kanha Ki Natkhat Masti!🌼🎉| Little Krishna - Hindi | Kids Cartoon | @PogoChannel","d":"2026-12-23"},{"id":"ynmKiCQnqaQ","t":"Anokhi Shaktiyon Se Bhara Zabardast Muqabla🔥🐾| YOM - Yogendra Omprakash Mathur👦🏻| Kids Hindi Cartoon","d":"2026-12-23"},{"id":"ndEosR4tswc","t":"Villain Se Bada Math Exam Ka Darr!🤯📖| Little Singham | National Mathematics Day | @PogoChannel","d":"2026-12-22"}],"discoverykids":[{"id":"phW1s9_uXbE","t":"Alien Game Ka Sheher Par Control!👽| Kids Cartoon | Fukrey Boyzzz👦🏻| @DiscoveryKidsIN","d":"2026-12-23"},{"id":"AyuDZxhQmqk","t":"Kanishk Ka Giant Snail Attack!🐌😱| Kris Roll No 21🦚| Kids Cartoon in Hindi | @DiscoveryKidsIN","d":"2026-12-23"},{"id":"zAU76hQ29yQ","t":"Beach Par Jungli Joker Ka Hungama!🏖️🤡| Baby Little Singham | Kids Cartoon👶| @DiscoveryKidsIN","d":"2026-12-23"},{"id":"skrgH-f_dXg","t":"Santa Ke Roop Mein Choocha Ka Hungama!🎅😂| Christmas Special🎄| Fukrey Boyzzz👦🏻| @DiscoveryKidsIN","d":"2026-12-22"}],"greengold":[{"id":"mkvJYD2dORg","t":"Santa Claus Magic | Chhota Bheem Christmas","d":"2026-12-23"},{"id":"6ip29P4tWAc","t":"Chhota Bheem - Dholakpur's Christmas Party | Special Video 2026 | Cartoons for Kids","d":"2026-12-22"},{"id":"Mf-spqGE9i0","t":"Dholakpur mein Santa Claus | Chhota Bheem","d":"2026-12-22"},{"id":"Lg2JaRu7OdQ","t":"Dholakpur mein Christmas ki taiyari!","d":"2026-12-23"}],"cnasia":[{"id":"vvMQwtLDRiE","t":"Finn & Jake Find Billy’s Legendary Sword!⚔️🤩| Adventure Time | Funny Cartoons | @cartoonnetworkasia","d":"2026-12-23"},{"id":"SiHulD4LzJI","t":"The Bears' Biggest Argument Yet!😂🐻| We Bare Bears🐼| Funny Cartoons😂| @cartoonnetworkasia","d":"2026-12-22"},{"id":"dw-QVjny538","t":"Tom’s Search for the Perfect Christmas Tree🎄| Tom and Jerry | Funny Cartoons😂| @cartoonnetworkasia","d":"2026-12-22"},{"id":"A71OhV5XQBc","t":"Docs Get Arrested While Chasing Lamput?! 🚨😂 | Lamput🟠| Funny Cartoons😂 | @cartoonnetworkasia","d":"2026-12-21"}],"cnuk":[{"id":"4LC1jnEzvlE","t":"Time to Get Groovy 🎶 Best Music Moments Compilation | Lana Longbeard | Cartoon Network","d":"2026-12-23"},{"id":"8Z0NE5SX11U","t":"Finn & Jake’s Best Side Quests! Every Season 1 Episode Part 1 | Adventure Time | Cartoon Network","d":"2026-12-21"},{"id":"fH8V6v-urEM","t":"Christmas is cancelled! 😱 🎅 #ElmoreEconomy #TooExpensive #Gumball #CartoonNetwork","d":"2026-12-20"},{"id":"4n-2Ga09TOo","t":"Cyborg ALMOST learnt his lesson #TeenTitansGo #Meatballs","d":"2026-12-20"}],"nick":[{"id":"ZwI2utTEvTE","t":"1 Hour of Every Man Cave Moment with Ray 🦸‍♂️ | Henry Danger | Nickelodeon","d":"2026-12-20"},{"id":"w0FNie0cNvc","t":"The Thundermans: Undercover's GROSSEST Moments 🤢 | 45 Minutes | Nickelodeon","d":"2026-12-19"},{"id":"qIM3EVwrfY0","t":"Phoebe & Max Take Over the Science Fair 🧪 | The Thundermans | Nickelodeon","d":"2026-12-18"},{"id":"NLU_L63wqDo","t":"Phoebe & Max Thunderman Play with NEW Gadgets 🫧","d":"2026-12-21"}],"nickjr":[{"id":"kIt2d9cK6OE","t":"PAW Patrol Beaver Missions, Treehouse Rescues, & More! 🦫🌳 #4 w/ Chase & Ryder | 60 Mins | Nick Jr.","d":"2026-12-23"},{"id":"OJ7NBlPS5lg","t":"PAW Patrol Pups Celebrate the New Year! w/ Marshall, Tracker, and Rubble | Nick Jr.","d":"2026-12-22"},{"id":"r3Cgo4kouN8","t":"TEENY MUTANT NINJA TURTLES | Episode 19: Museum Mayhem | Full Episode","d":"2026-12-18"},{"id":"pEy1Jd8_Juk","t":"Speedboat Blaze Vs. Crusher! 🚤 | Blaze and the Monster Machines | Nick Jr.","d":"2026-12-17"}],"wbkids":[{"id":"ea-wbFeTKUQ","t":"'Tis the Season to Be LOONEY! 🥳⛄ | Looney Tunes | @wbkids","d":"2026-12-23"},{"id":"Mwr5FRKYU9Y","t":"'Twas the Night Before Christmas! 🎄 | Tom & Jerry | @wbkids","d":"2026-12-21"},{"id":"g2im1wfH7wQ","t":"An Outhouse Sleigh?! 🛷😱 | Scooby-Doo! | @wbkids","d":"2026-12-21"},{"id":"Es5QY7JZl0c","t":"Seasoned Jerry! 🐭🧂| Tom & Jerry | @wbkids","d":"2026-12-18"}]};
const ALL = () => ({ ...CHANNELS, ...CREATORS, ...TOONS });
export const chanUrl = (k, path = 'videos') => `https://www.youtube.com/${ALL()[k].handle}/${path}`;
export const chanSearch = (k, q) => `https://www.youtube.com/${ALL()[k].handle}/search?query=${encodeURIComponent(q)}`;
export const thumb = id => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
export const lang = t => /hindi/i.test(t) ? 'Hindi' : /tamil/i.test(t) ? 'Tamil' : /telugu/i.test(t) ? 'Telugu' : /english dub/i.test(t) ? 'English dub' : /sub/i.test(t) ? 'English sub' : '';
export const isEpisode = t => /episode|ep\.?\s?\d|#\d/i.test(t) && !/\bPV\d?\b|trailer|preview|highlight|teaser/i.test(t);
export const nice = t => t.replace(/\s*\|?\s*@\w+\s*$/, '').replace(/\s*\|\s*(Muse IN|Cartoon Network|Nickelodeon|Nick Jr\.)\s*$/i, '').replace(/#\w+/g, '').replace(/【Ani-One India】/g, '').replace(/[⟪⟫]/g, ' ').replace(/\s+/g, ' ').trim();

export async function latest(k, snap = SNAP) {
  const ck = 'yt:' + k;
  try { const c = JSON.parse(sessionStorage.getItem(ck)); if (c && Date.now() - c.t < 18e5) return c.d; } catch { /* none */ }
  let d;
  try {
    const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 8000);
    const r = await fetch('/api/yt?c=' + k, { signal: ctl.signal }); clearTimeout(to);
    if (!r.ok || !(r.headers.get('content-type') || '').includes('json')) throw new Error('api');
    d = { items: await r.json(), src: 'live' };
  } catch { d = { items: snap[k] || [], src: 'saved' }; }
  try { sessionStorage.setItem(ck, JSON.stringify({ t: Date.now(), d })); } catch { /* full */ }
  return d;
}

// Complete series playlists on the official channels (checked December 2026). They play on our site as a playlist,
// with YouTube's own next/previous episode controls. v = a video from the series, used for the thumbnail.
export const SERIES = [
  ['PLhpMvmtHsuqJOi2FOwdAiCNJpVKnES21j', 'Jujutsu Kaisen', 'Hindi', 'anione', 'ZCxGR5Smj3w'],
  ['PLhpMvmtHsuqK0LqbMpsmx5vLhx5rtmaiM', 'Jujutsu Kaisen: Shibuya Incident', 'Hindi', 'anione', '7YUMJ03gd7s'],
  ['PLhpMvmtHsuqKrA0ou_9w_SkBRotqqeB0v', 'Jujutsu Kaisen: Hidden Inventory', 'Hindi', 'anione', '-chjKrq4oM8'],
  ['PLhpMvmtHsuqLAnGK-a9QsXamBuwWjPsmc', 'Blue Lock', 'Hindi', 'anione', 'Lk679OLhWKU'],
  ['PLpm1VVK4UL16H1PewtveOnqL8QIV9F4S9', 'Attack on Titan', 'Hindi', 'museindia', 'tYDmIGow8RA'],
  ['PLpm1VVK4UL16i-EZjQaCvu70OTtrOLkog', 'Re:ZERO -Starting Life in Another World-', 'Hindi', 'museindia', '74D96eGsTBk'],
  ['PLpm1VVK4UL17sQvpyw2ou6aG43s3NU09W', 'That Time I Got Reincarnated as a Slime', 'Hindi', 'museindia', 'bg1W7R2d5W8'],
  ['PLpm1VVK4UL1527GtQ-Un5MCIQ7HX8DhoH', 'Fairy Tail', 'Hindi', 'museindia', '7pqbj5lP3_c'],
  ['PLpm1VVK4UL17x8mbfPIYWRjkCTlrqEWW5', 'Classroom of the Elite', 'Hindi', 'museindia', 'ryJHDRmLjgs'],
  ['PLpm1VVK4UL17iReLWpJ2f1qeiKWmvPMUF', "JoJo's Bizarre Adventure: Golden Wind", 'Hindi', 'museindia', 'J9e2w-zrvso'],
  ['PLpm1VVK4UL17_GoSaunqB9MFvvES607w7', 'Mushoku Tensei: Jobless Reincarnation', 'Hindi', 'museindia', 'OkIgXMWzpuM'],
  ['PLhpMvmtHsuqK1vSR4rz8cqo87FisTHrqG', 'Overlord', 'Hindi', 'anione', 'X8Rr4toZPbQ'],
  ['PLhpMvmtHsuqLxcblp1t_EJwcwILjegDyS', 'Overlord II', 'Hindi', 'anione', 'crlqYXpMlF4'],
  ['PLhpMvmtHsuqLB_o3zcF9GCry-Rz-Z8C9Z', 'Overlord III', 'Hindi', 'anione', 'esnInyeAgQQ'],
  ['PLhpMvmtHsuqJ5qjXPh3vMDEimPpiF69_i', 'Yowayowa Sensei', 'Hindi', 'anione', 'yDEaBlHGDPs'],
  ['PLpm1VVK4UL15LIX8v2ZuagM549wtSVRzn', 'Hindi dub complete series collection', 'Hindi', 'museindia', 'eYQynxxf1Hc'],
  ['PLwLSw1_eDZl2-3IJvnbF-_aRL-chrwcEh', 'Mushoku Tensei: Jobless Reincarnation', 'English sub', 'museasia', 'm7NTHYCOkHw'],
  ['PLwLSw1_eDZl1LMA6zhohDzfoV-XXFxS9Z', 'Mushoku Tensei Season 3', 'English sub', 'museasia', 'GfaG9iWGIuM'],
  ['PLwLSw1_eDZl0yarBY8H1zXi3Oz834aRhm', 'Goblin Slayer', 'English sub', 'museasia', 'Ma0EH4ouM_w'],
  ['PLwLSw1_eDZl3C_LTcF5WnEAWUjILtXptk', 'Goblin Slayer II', 'English sub', 'museasia', 'ETwyIRqtT6U'],
  ['PLwLSw1_eDZl1Sf_lALh99YZAJTp5IaRft', 'Welcome to Demon School! Iruma-kun', 'English sub', 'museasia', 'vpoNO_Erel8'],
  ['PLwLSw1_eDZl125CuqMqbAfph7jPIt7sHd', 'Welcome to Demon School! Iruma-kun Season 2', 'English sub', 'museasia', 'fLoGNBwvxms'],
  ['PLwLSw1_eDZl3qq9KSn9zKK_DpaXxSxiKA', 'Welcome to Demon School! Iruma-kun Season 3', 'English sub', 'museasia', 'kYrgQZAASU8'],
  ['PLwLSw1_eDZl2FdlHjWSXxwE26q05wv6_K', 'Campfire Cooking in Another World with My Absurd Skill', 'English sub', 'museasia', 'tdRHdXLJKSQ'],
  ['PLwLSw1_eDZl0fxMZfFjcKLnL0Hj6cw3Op', "BOFURI: I Don't Want to Get Hurt, so I'll Max Out My Defense", 'English sub', 'museasia', '-r8UmPMWOQM'],
  ['PLwLSw1_eDZl0Kfd0S0D1PELpHYRUz-Owo', 'BOFURI Season 2', 'English sub', 'museasia', 'FtOuO0Agk0A'],
  ['PLwLSw1_eDZl0hI_XedalMVIvHcVLOouiv', 'Cautious Hero: The Hero Is Overpowered but Overly Cautious', 'English sub', 'museasia', 'xrUi8spSrI8'],
  ['PLwLSw1_eDZl3C3peDURtUL6yivoXKvuZ7', 'I Parry Everything', 'English sub', 'museasia', '0-gMNpEPEz8'],
  ['PLwLSw1_eDZl3mx2NrmJSwHk-VtvhmGnZz', 'Black Torch', 'English sub', 'museasia', 'GH8XykV2zCk'],
  ['PLpm1VVK4UL14RHglsFCRe_7YpxGBLji_1', 'The World Is Dancing', 'English sub', 'museindia', 'TOYxvHFtiA0'],
  ['PLpm1VVK4UL16QfcFiq2UzWaorNLvu6KYO', 'Ace of the Diamond actII', 'English sub', 'museindia', 'q3q_Ij1OFmE'],
  ['PLpm1VVK4UL17fIDrLeK82361KnS9sZ8oJ', 'Sasaki and Peeps', 'English sub', 'museindia', 'lLbG114HZPM'],
  ['PLpm1VVK4UL14V-P45oeMIa0fDi-rwxBct', 'The Detective Is Already Dead', 'English sub', 'museindia', 'zyJLJ96F58I'],
  ['PLhpMvmtHsuqLCHvCtl_6djxZBlJ_6H21M', 'The Classroom of a Black Cat and a Witch', 'English sub', 'anione', 'ETDmPvrA-5Q'],
  ['PLhpMvmtHsuqLbhSfXzyLGA4ftJqqOjXwj', 'Akane-banashi', 'English sub', 'anione', 'n6409cMVLyE']
].map(([list, t, lang, ch, v]) => ({ list, t, lang, ch, v }));
// Series matching an anime title (for the anime pages).
const norm = x => String(x || '').toLowerCase().replace(/season \d+|\b(ii|iii|2nd|3rd)\b|[^a-z0-9]/g, '');
export const seriesFor = (...titles) => { const ts = titles.filter(Boolean).map(norm).filter(x => x.length > 3);
  return SERIES.filter(s => { const n = norm(s.t); return ts.some(t => n === t || n.startsWith(t) || t.startsWith(n)); }); };

// Search one official channel through /api/ytsearch. Keeps results that mention the title (falls back to the top results).
const STOP = new Set(['the', 'and', 'of', 'a', 'to', 'in', 'season', 'part', 'no', 'wa', 'ga', 'wo', 'show']);
export async function findOnChannel(k, title) {
  const ck = `yts:${k}:${title}`.toLowerCase();
  try { const c = JSON.parse(sessionStorage.getItem(ck)); if (c && Date.now() - c.t < 36e5) return c.d; } catch { /* none */ }
  const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 10000);
  try {
    const r = await fetch(`/api/ytsearch?c=${k}&q=${encodeURIComponent(title)}`, { signal: ctl.signal });
    if (!r.ok || !(r.headers.get('content-type') || '').includes('json')) throw new Error('search unavailable');
    const all = await r.json();
    const words = title.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w.length > 1 && !STOP.has(w));
    const hit = x => { const t = x.t.toLowerCase().replace(/[^a-z0-9 ]/g, ' '); return words.length && words.filter(w => t.includes(w)).length >= Math.max(1, Math.ceil(words.length * 0.6)); };
    const d = all.filter(hit);
    try { sessionStorage.setItem(ck, JSON.stringify({ t: Date.now(), d })); } catch { /* full */ }
    return d;
  } finally { clearTimeout(to); }
}
