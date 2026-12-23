// SEO content for every section, shared by the server (Google sees it in the page HTML) and the site
// (shown as an "About" block with common questions at the bottom of each section).
// t = search title (about 60 characters), d = description (about 155), k = keywords, h = heading,
// p = intro paragraphs, q = common questions [question, answer].
import { VCATS } from './vlogs.js';

const S = {
  '/': {
    t: 'AnimeLive – Anime Schedule, Hindi Dubbed Anime, Manga, Comics & Movies',
    d: "Today's anime airing schedule in your time zone, new episodes, trending anime, Hindi dubbed anime to watch free, manga, Marvel & DC comics, cartoons and upcoming movies.",
    k: ['anime', 'anime schedule', 'anime airing today', 'new anime episodes', 'anime in hindi', 'hindi dubbed anime', 'watch anime free', 'trending anime', 'anime release date', 'manga', 'comics', 'cartoons', 'upcoming movies', 'animelive'],
    h: 'AnimeLive',
    p: ["AnimeLive is a free guide for anime, manga, comics, cartoons and movies. See today's anime airing schedule in your own time zone, count down to the next episode of the shows you follow, and find legal places to watch in Hindi, Tamil, Telugu and English.",
      'You can also watch official anime and cartoons free, read manga and comics, browse upcoming Hollywood, Marvel and DC movies, and enjoy the latest videos from top YouTube vloggers, all in one place.'],
    q: [['Is AnimeLive free?', 'Yes. Everything on AnimeLive is free to use, with no sign-up.'],
      ['Where can I watch anime in Hindi for free?', 'The Watch free section plays official Hindi dubbed anime from licensed channels like Muse India and Ani-One India, free and legal.'],
      ['What time do new anime episodes come out?', "The schedule on the home page shows every new episode at the time it airs in your own time zone, with a live countdown."]],
  },
  '/watch-free': {
    t: 'Watch Anime Free in Hindi – Official Hindi Dubbed Anime Episodes | AnimeLive',
    d: 'Watch anime free and legally: full official episodes in Hindi, Tamil, Telugu and English from Muse India, Ani-One India and Muse Asia, plus free cartoons. Plays right here.',
    k: ['watch anime free', 'anime in hindi', 'hindi dubbed anime', 'anime hindi dubbed episodes', 'free anime online', 'jujutsu kaisen hindi', 'attack on titan hindi', 'blue lock hindi', 'muse india', 'ani-one india', 'anime tamil', 'anime telugu', 'watch cartoons free'],
    h: 'Watch anime free in Hindi and English',
    p: ['Watch complete anime series free and legally. Every episode on this page comes from official, licensed YouTube channels (Muse India, Ani-One India and Muse Asia), so the quality is good and the creators get paid.',
      'Pick Full series to start any show from episode 1, or see the newest Hindi, Tamil and Telugu dubs as soon as they are released. Popular Hindi dubbed anime include Jujutsu Kaisen, Attack on Titan, Blue Lock and Overlord.'],
    q: [['Is this anime legal to watch?', 'Yes. Every video plays from the official channel of the company that holds the licence in India.'],
      ['Which anime are available in Hindi?', 'Jujutsu Kaisen, Attack on Titan, Blue Lock, Overlord, My Hero Academia, Mushoku Tensei and many more, with new Hindi episodes added every week.'],
      ['Why does an episode not play?', 'A few episodes are limited to certain countries by the channel. Use "Open on YouTube" to check.']],
  },
  '/vlogs': {
    t: 'Top YouTube Vloggers – Food, Gaming, Study, Travel & Daily Vlogs | AnimeLive',
    d: 'Watch the latest vlogs from top Indian and international YouTubers: food vlogs, gaming and live streams, study with me, outdoor games, daily life, travel, tech and comedy.',
    k: ['vlogs', 'top youtubers', 'best vloggers india', 'food vlog', 'gaming youtubers', 'study with me', 'travel vlog', 'daily vlog', 'sourav joshi vlogs', 'mrbeast', 'total gaming', 'technical guruji', 'indian youtubers'],
    h: 'Top YouTube vloggers',
    p: ['The latest videos from the most-loved YouTube creators in one place, grouped by kind of vlog: food, gaming and streaming, study, outdoor games and sports, personal and daily life, travel, tech, and comedy.',
      'Every channel is the creator’s own official channel, and every video plays right here with YouTube’s player, so the creators keep their views.'],
    q: [['Who are the most popular vloggers in India?', 'Sourav Joshi Vlogs, Flying Beast, CarryMinati, Total Gaming and Technical Guruji are among the most-watched Indian creators.'],
      ['Are new videos added automatically?', 'Yes. Each creator’s newest videos appear as soon as they are uploaded.']],
  },
  '/cartoons': {
    t: 'Cartoons in Hindi – All Episodes, New Episodes & Watch Free | AnimeLive',
    d: 'Every season and episode of old and new cartoons: Shinchan, Doraemon, Motu Patlu, Tom and Jerry, Ben 10, SpongeBob and more, with new episodes this week and free official videos.',
    k: ['cartoons', 'cartoons in hindi', 'hindi cartoon', 'shinchan', 'doraemon', 'motu patlu', 'chhota bheem', 'tom and jerry', 'ben 10', 'spongebob', 'pogo', 'cartoon network', 'nickelodeon', 'old cartoons', 'kids cartoons'],
    h: 'Cartoons: every episode, old and new',
    p: ['Find every season and episode of your favourite cartoons, from classics like Tom and Jerry and Scooby-Doo to Indian favourites like Motu Patlu, Chhota Bheem and Little Singham, and anime cartoons like Shinchan and Doraemon.',
      'See which new episodes are coming this week, and watch free official videos from Pogo, Discovery Kids, Cartoon Network, Nickelodeon and WB Kids, right here.'],
    q: [['Where can I watch cartoons in Hindi for free?', 'Pogo, Discovery Kids India, Chhota Bheem and Cartoon Network post official Hindi cartoon videos, which play free on this page.'],
      ['Can I watch a specific episode?', 'Open a cartoon and tap any episode. If it is free on an official channel, it plays here; if not, we show where to stream it.']],
  },
  '/movies': {
    t: 'Upcoming Hollywood Movies 2027 – Release Dates, Trailers & Where to Watch',
    d: 'Upcoming and new Hollywood movies with release dates, trailers and posters: Marvel, DC and animated films, and where to watch on Netflix, Prime Video, JioHotstar and more.',
    k: ['upcoming movies', 'hollywood movies', 'upcoming hollywood movies 2027', 'movie release date', 'new movies', 'marvel movies', 'dc movies', 'animated movies', 'movie trailers', 'where to watch movies', 'netflix', 'prime video', 'jiohotstar'],
    h: 'Hollywood movies: release dates and where to watch',
    p: ['Every upcoming Hollywood movie with its release date, trailer and poster, plus the newest releases. Follow Marvel, DC and animated movies with a live countdown to release day.',
      'Each movie shows where to watch it once it is out: Netflix, Prime Video, JioHotstar, ZEE5, SonyLIV and Apple TV.'],
    q: [['When is the next Marvel movie releasing?', 'Open the Marvel list on this page for every upcoming Marvel Studios release date, with a countdown.'],
      ['Where can I watch a new movie online?', 'Each movie page links straight to it on the streaming services available in India.']],
  },
  '/comics': {
    t: 'Comics – Marvel, DC, Webtoons & Manhwa: Story, Read & Watch | AnimeLive',
    d: 'Browse thousands of Marvel, DC, Image and Dark Horse comics, webtoons and manhwa: story, where to read officially, animated adaptations, and free comics to read online.',
    k: ['comics', 'marvel comics', 'dc comics', 'webtoon', 'manhwa', 'read comics online', 'free comics', 'spider-man comics', 'batman comics', 'image comics', 'dark horse comics', 'comic books'],
    h: 'Comics: Marvel, DC, webtoons and manhwa',
    p: ['Explore thousands of comics from Marvel, DC, Image, Dark Horse and IDW, plus webtoons and Korean manhwa. Every comic shows its story, where to read it officially, and the movies and series based on it.',
      'Want to read now? The free comics section has complete Golden Age superhero, horror and crime comics, and the Pepper&Carrot webcomic, free and legal.'],
    q: [['Where can I read Marvel comics online?', 'Marvel Unlimited and the Marvel app are the official places; each comic page links to them.'],
      ['Can I read comics free here?', 'Yes. The free comics section has complete public-domain comics and the Pepper&Carrot webcomic.']],
  },
  '/manga': {
    t: 'Manga – Trending & Top Manga, Manhwa, Manhua & Where to Read | AnimeLive',
    d: 'Discover trending and top-rated manga, manhwa and manhua, what is publishing now, and official places to read online, with chapters, characters and anime adaptations.',
    k: ['manga', 'read manga online', 'top manga', 'trending manga', 'manhwa', 'manhua', 'webtoon', 'one piece manga', 'jujutsu kaisen manga', 'solo leveling', 'where to read manga'],
    h: 'Manga, manhwa and manhua',
    p: ['Find the most popular manga, manhwa and manhua right now, the highest-rated series of all time, and what is publishing new chapters.',
      'Every title shows its story, characters, anime adaptation and official places to read it online.'],
    q: [['Where can I read manga legally?', 'MANGA Plus, VIZ and other official apps; each manga page links to the right one.']],
  },
  '/countdown': {
    t: 'Anime Countdown – Next Episode Release Dates & Upcoming Anime | AnimeLive',
    d: 'Live countdowns to the next episode of popular anime, upcoming anime premieres and upcoming Hollywood, Marvel and DC movies, in your own time zone.',
    k: ['anime countdown', 'next episode countdown', 'anime release date', 'upcoming anime', 'new anime 2027', 'one piece next episode', 'movie countdown', 'release date countdown'],
    h: 'Countdown to the next episode',
    p: ['Live countdowns to the next episode of the anime everyone is watching, the premieres of upcoming anime, and upcoming movie release days, all shown in your local time.'],
    q: [['When does the next episode come out?', 'Each countdown shows the exact day and time in your time zone.']],
  },
  '/read': {
    t: 'Read Comics Free Online – Free Comics & Webcomics | AnimeLive',
    d: 'Read complete comics free and legally: Golden Age superhero, horror and crime comics, and the Pepper&Carrot fantasy webcomic, page by page in your browser.',
    k: ['read comics free', 'free comics online', 'read comics online free', 'webcomic', 'public domain comics', 'golden age comics', 'pepper and carrot', 'free comic books'],
    h: 'Read comics free',
    p: ['Read complete comics free and legally, page by page. The library has public-domain Golden Age superhero, horror and crime comics, plus Pepper&Carrot, a free fantasy webcomic in English, Hindi and more.'],
    q: [['Are these comics really free?', 'Yes. They are in the public domain or released under a free licence, so anyone can read them.']],
  },
  '/quiz': {
    t: 'Anime Quiz – Guess the Anime Character | AnimeLive',
    d: 'Test your anime knowledge: guess the character from popular anime in a quick, free quiz. New characters every round.',
    k: ['anime quiz', 'guess the anime character', 'anime trivia', 'anime games', 'anime character quiz'],
    h: 'Anime character quiz',
    p: ['How well do you know anime? Guess the character from popular series in a quick quiz, and share your score with friends.'],
    q: [],
  },
  '/sections': {
    t: 'All Sections – AnimeLive Site Map',
    d: 'Every section of AnimeLive: anime schedule, watch anime free, cartoons, vlogs, manga, comics, free comics, movies, countdowns and more.',
    k: ['animelive', 'anime website', 'anime site map'],
    h: 'All sections', p: ['Everything on AnimeLive in one place.'], q: [],
  },
  '/about': { t: 'About AnimeLive & Contact', d: 'AnimeLive is a free anime schedule, manga, comics, cartoons and movie guide that points to legal places to watch and read.', k: ['about animelive'], h: 'About AnimeLive', p: [], q: [] },
  '/privacy': { t: 'Privacy Policy | AnimeLive', d: 'How AnimeLive handles information, cookies and advertising.', k: [], h: 'Privacy Policy', p: [], q: [] },
  '/terms': { t: 'Terms & Disclaimer | AnimeLive', d: 'Terms of use and disclaimer for AnimeLive.', k: [], h: 'Terms', p: [], q: [] },
  '/read/pc': { t: 'Pepper&Carrot – Read the Fantasy Webcomic Free in English & Hindi', d: 'Read every episode of Pepper&Carrot, a free fantasy webcomic, in English, Hindi, Japanese and more.', k: ['pepper and carrot', 'webcomic', 'free webcomic', 'comic in hindi'], h: 'Pepper&Carrot', p: [], q: [] },
  '/my-list': { t: 'My List | AnimeLive', d: 'Your saved anime, manga, movies, cartoons and comics.', k: [], h: 'My List', p: [], q: [], noindex: true },
};

// One page per kind of vlog, e.g. /vlogs/food.
const VK = { food: ['food vlog', 'street food', 'indian food vlog', 'recipes', 'cooking channel', 'nisha madhulika', 'your food lab', 'mark wiens'],
  gaming: ['gaming youtubers', 'live streaming', 'gta 6 gameplay hindi', 'total gaming', 'techno gamerz', 'carryislive', 'gamerfleet', 'mythpat'],
  study: ['study with me', 'study vlog', 'productivity', 'study tips', 'physics wallah', 'ali abdaal', 'student vlog'],
  outdoor: ['outdoor games', 'trick shots', 'sports vlog', 'dude perfect', 'crazy xyz', 'challenges'],
  personal: ['daily vlog', 'family vlog', 'day in my life', 'sourav joshi vlogs', 'flying beast', 'uk07 rider'],
  travel: ['travel vlog', 'hindi travel vlog', 'nomad shubham', 'drew binsky', 'world travel'],
  tech: ['tech youtubers', 'phone review', 'technical guruji', 'mkbhd', 'gadgets'],
  comedy: ['comedy videos', 'bb ki vines', 'ashish chanchlani', 'carryminati', 'challenge videos'],
  top: [] };
const VT = { food: 'Best Food Vlogs – Top Food Vloggers & Street Food YouTubers', gaming: 'Top Gaming YouTubers – Live Streams & Gameplay in Hindi',
  study: 'Study With Me & Study Vlogs – Best Study YouTubers', outdoor: 'Outdoor Games & Sports Vlogs – Trick Shots & Challenges',
  personal: 'Daily Vlogs – Best Family & Day-in-My-Life Vloggers', travel: 'Best Travel Vlogs – Top Indian & World Travel Vloggers',
  tech: 'Top Tech YouTubers – Phone & Gadget Reviews', comedy: 'Comedy YouTubers – Best Comedy Videos, Sketches & Challenges' };
for (const [k, label, blurb] of VCATS) {
  if (k === 'top') continue;
  S['/vlogs/' + k] = { t: `${VT[k]} | AnimeLive`, d: `${blurb}: the latest videos from the best ${label.toLowerCase()} creators on YouTube, Indian and international, playing right here.`,
    k: [label.toLowerCase(), ...VK[k], 'youtube vlogs', 'top youtubers'], h: label, p: [`${blurb}. The newest videos from the top ${label.toLowerCase()} creators, from their official channels, playing right here.`], q: [] };
}
export const SEO = S;
export const seoFor = path => S[path] || null;
