// Licensed services only. k = word to match in AniList's own link names (gives a DIRECT title link).
// u = fallback search link. f = free to watch. l = languages (hi Hindi, en English, ta Tamil, te Telugu).
const q = encodeURIComponent;
const site = d => t => `https://www.google.com/search?q=${q(t + ' anime site:' + d)}`;
const chan = h => t => `https://www.youtube.com/${h}/search?query=${q(t)}`;
export const REGIONS = { IN: 'India', WORLD: 'Rest of the world' };
export const LANGS = [['all', 'All'], ['hi', 'Hindi'], ['en', 'English'], ['ta', 'Tamil'], ['te', 'Telugu']];
export const PROVIDERS = [
  { n: 'Muse India', cost: 'Free on YouTube', f: true, bc: '#e5384f', a: 'Official channel. Free episodes with subtitles; Hindi, Tamil and Telugu dubs on selected titles', l: ['hi', 'en', 'ta', 'te'], r: ['IN'], k: 'muse', yt: 'museindia', u: chan('@museindiachannel') },
  { n: 'Ani-One India', cost: 'Free on YouTube', f: true, bc: '#ff7a1a', a: 'Official channel. Free episodes with subtitles; a growing Hindi dub list', l: ['hi', 'en'], r: ['IN'], k: 'ani-one', yt: 'anione', u: chan('@anionein') },
  { n: 'Muse Asia', cost: 'Free on YouTube', f: true, bc: '#2f7bff', a: 'Official Asia channel. Free episodes with English subtitles and dubs, including classics like Crayon Shin-chan', l: ['en'], r: ['IN'], k: 'museasia', yt: 'museasia', u: chan('@MuseAsia') },
  { n: 'MX Player', cost: 'Free with ads', f: true, bc: '#1f8bff', a: 'Licensed Hindi dubbed anime', l: ['hi'], r: ['IN'], k: 'mx', u: site('mxplayer.in') },
  { n: 'Tubi', cost: 'Free with ads', f: true, bc: '#7a3cff', a: 'Selected anime, varies by title', l: ['en'], r: ['WORLD'], k: 'tubi', u: site('tubitv.com') },
  { n: 'Crunchyroll', cost: 'Free tier + paid plans', f: false, bc: '#f47521', a: 'The biggest anime library. English dub, and Hindi, Tamil, Telugu dubs on many titles', l: ['hi', 'en', 'ta', 'te'], r: ['IN', 'WORLD'], k: 'crunchyroll', u: t => `https://www.crunchyroll.com/search?q=${q(t)}` },
  { n: 'Netflix', cost: 'Paid', f: false, bc: '#d81f26', a: 'Subtitles, English dub, Hindi dub on selected titles', l: ['hi', 'en'], r: ['IN', 'WORLD'], k: 'netflix', u: t => `https://www.netflix.com/search?q=${q(t)}` },
  { n: 'Prime Video', cost: 'Paid', f: false, bc: '#00a8e1', a: 'Anime Times channel (Hindi dub) and the Crunchyroll add-on channel', l: ['hi', 'en', 'ta', 'te'], r: ['IN', 'WORLD'], k: 'prime', u: t => `https://www.primevideo.com/search/?phrase=${q(t)}` },
  { n: 'JioHotstar (Animeverse)', cost: 'Paid', f: false, bc: '#6c2bd9', a: 'Animeverse collection with Hindi dubs, plus Tamil and Telugu on some titles', l: ['hi', 'en', 'ta', 'te'], r: ['IN'], k: 'hotstar', u: site('hotstar.com') },
  { n: 'ZEE5', cost: 'Free (select) + paid', f: false, bc: '#8a2be2', a: 'Hindi dubbed anime from the Zee Café catalogue', l: ['hi'], r: ['IN'], k: 'zee5', u: site('zee5.com') },
  { n: 'HIDIVE', cost: 'Paid', f: false, bc: '#00b7c3', a: 'Subtitles and English dub', l: ['en'], r: ['WORLD'], k: 'hidive', u: site('hidive.com') }
];
export const defaultRegion = () => /Kolkata|Calcutta/.test(Intl.DateTimeFormat().resolvedOptions().timeZone) ? 'IN' : 'WORLD';
