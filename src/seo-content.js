// SEO content for every section, shared by the server (Google sees it in the page HTML) and the site
// (shown as an "About" block with common questions at the bottom of each section).
// t = search title (about 60 characters), d = description (about 155), k = keywords, h = heading,
// p = intro paragraphs, q = common questions [question, answer].
import { VCATS } from './vlogcats.js';

import { GAMES_LIVE } from './site.js';
export const ABOUT = ['AnimeLive is an independent website from India for people who like anime, manga and comics. It started with a simple annoyance: Japanese release times are hard to follow from here, and it is hard to tell which places to watch are legal.',
  'We do three things. We show when episodes air, in your own time zone. We write guides that explain how anime and manga work, in plain language. ' + (GAMES_LIVE ? 'And we build' : 'And we are building') + ' our own free games that run in the browser, with every car, road, tree and sound made by our own code.',
  'AnimeLive does not upload or host episodes. Where a show can be watched, we point to the licensed service or play the rights holder\u2019s own official YouTube video. We do not link to unlicensed copies.',
  'Schedules, titles and cover pictures come from public anime databases, including AniList and Kitsu, and belong to their owners. The guides, the games and the design of the site are our own work. AnimeLive is not connected to or endorsed by any studio, publisher or streaming service.'];
export const CONTACT = ['Write to cheeku99918@gmail.com. One person reads every message, and we aim to reply within a few working days.',
  'Found a mistake? Tell us the page and what is wrong. If you can, add a link that shows the right information, and we will correct it and change the date on the page.',
  'Copyright: if you own something shown here and did not agree to it, send the address of the page, what you own, and how to reach you. We remove it while we check.',
  'Ideas, partnerships and bug reports are welcome too. For a bug, please mention your phone or computer and your browser.'];
export const POLICY = ['Guides: each one starts from a question that fans really ask. Facts such as dates, episode counts and magazine names are checked before publishing, and the date at the top changes when we make a real correction. We may use software, including AI tools, to help draft and edit. A person reads, corrects and approves every guide before it goes online, and is responsible for it.',
  'Automatic pages: the schedule, countdowns and title pages are filled from public databases and update by themselves. They can contain mistakes from the source, so please tell us when you see one.',
  'Opinions: when we recommend a show, it is because we think it suits the reader described. Nobody pays to be on a list.',
  'Adverts: adverts help to pay for the site. They are labelled, they never decide what we write, and we keep them off pages that are mainly videos or comics made by other people.'];

const S = {
  '/': {
    t: "AnimeLive \u2013 Anime Schedule Today, Hindi Dubbed Anime List, Manga & Movies",
    d: "Anime schedule today in your time zone, new anime 2026 release dates, Hindi dubbed anime list to watch free and legally, manga, manhwa, comics, cartoons and upcoming movies.",
    k: ["anime", "anime schedule today", "anime schedule weekly", "anime release date in india", "new anime 2026", "new anime releases 2026", "hindi dubbed anime", "anime in hindi dubbed", "anime dub hindi", "hindi dubbed anime list", "watch anime online", "watch anime free", "anime websites to watch free", "new anime in hindi dubbed list", "manga", "manhwa", "cartoons", "upcoming movies 2026", "animelive"],
    h: 'AnimeLive',
    p: ["AnimeLive is a free guide for anime, manga, comics and movies. See today's anime airing schedule in your own time zone, count down to the next episode of the shows you follow, and find legal places to watch in Hindi, Tamil, Telugu and English.",
      'You can also watch official anime and cartoons free, read manga and comics, browse upcoming Hollywood, Marvel and DC movies, and enjoy the latest videos from top YouTube vloggers, all in one place.'],
    q: [['Is AnimeLive free?', 'Yes. Everything on AnimeLive is free to use, with no sign-up.'],
      ['Where can I watch anime in Hindi for free?', 'The Watch free section plays official Hindi dubbed anime from licensed channels like Muse India and Ani-One India, free and legal.'],
      ['What time do new anime episodes come out?', "The schedule on the home page shows every new episode at the time it airs in your own time zone, with a live countdown."]],
  },
  '/watch-free': {
    t: "Watch Anime Free in Hindi Dubbed \u2013 Hindi Dubbed Anime List & Episodes",
    d: "Watch anime online free and legally in Hindi dubbed, Tamil and Telugu: full episodes of Jujutsu Kaisen, Attack on Titan, Blue Lock and more from official channels. New Hindi dubs weekly.",
    k: ["watch anime free", "watch anime online", "watch anime online dubbed", "anime in hindi dubbed", "hindi dubbed anime", "hindi dubbed anime list", "new anime in hindi dubbed list", "anime in hindi dubbed on youtube", "anime dub hindi", "jujutsu kaisen hindi dubbed", "jujutsu kaisen hindi dubbed where to watch", "attack on titan hindi dubbed", "blue lock hindi dubbed", "demon slayer hindi dubbed", "naruto hindi dubbed", "one piece hindi dubbed", "anime tamil dubbed", "anime telugu dubbed", "muse india", "ani-one india"],
    h: 'Watch anime free in Hindi and English',
    p: ['Watch complete anime series free and legally. Every episode on this page comes from official, licensed YouTube channels (Muse India, Ani-One India and Muse Asia), so the quality is good and the creators get paid.',
      'Pick Full series to start any show from episode 1, or see the newest Hindi, Tamil and Telugu dubs as soon as they are released. Popular Hindi dubbed anime include Jujutsu Kaisen, Attack on Titan, Blue Lock and Overlord.'],
    q: [["Where can I watch Hindi dubbed anime for free?", "Right here. Every episode plays from the official YouTube channels of Muse India and Ani-One India, the companies that hold the anime licences in India, so it is free and legal."], ["Which anime are available in Hindi dubbed?", "Jujutsu Kaisen, Attack on Titan, Blue Lock, Overlord, My Hero Academia, Mushoku Tensei, Hunter x Hunter and many more. See the Full series tab for the complete Hindi dubbed anime list."], ["Is Hindi dubbed anime available on YouTube?", "Yes. Muse India and Ani-One India post full Hindi dubbed episodes on YouTube, and this page plays them for you, with new episodes every week."], ["Why does an episode not play?", "A few episodes are limited to certain countries by the channel. Use \"Open on YouTube\" to check."]],
  },
  '/vlogs': {
    t: "Top YouTube Vloggers of India \u2013 Food, Gaming, Study & Travel Vlogs",
    d: "The latest vlogs from top YouTubers: food vloggers of India, gaming YouTubers in India, study with me, travel vloggers, daily vlogs, tech and comedy \u2013 playing right here.",
    k: ["vlogs", "vloggers", "top youtubers in india", "food vloggers of india", "food vloggers on youtube", "gaming youtubers in india", "travel vloggers in india", "study with me live", "daily vlog", "sourav joshi vlogs", "mrbeast", "total gaming", "technical guruji"],
    h: 'Top YouTube vloggers',
    p: ['The latest videos from the most-loved YouTube creators in one place, grouped by kind of vlog: food, gaming and streaming, study, outdoor games and sports, personal and daily life, travel, tech, and comedy.',
      'Every channel is the creator’s own official channel, and every video plays right here with YouTube’s player, so the creators keep their views.'],
    q: [['Who are the most popular vloggers in India?', 'Sourav Joshi Vlogs, Flying Beast, CarryMinati, Total Gaming and Technical Guruji are among the most-watched Indian creators.'],
      ['Are new videos added automatically?', 'Yes. Each creator’s newest videos appear as soon as they are uploaded.']],
  },
  '/movies': {
    t: "Upcoming Movies 2026 & 2027 \u2013 Release Dates, Hollywood Movies in Hindi & Marvel",
    d: "Upcoming Hollywood movies 2026 and 2027 with release dates, trailers and posters: Marvel, DC and animated movies, plus new movies on OTT \u2013 Netflix, Prime Video, JioHotstar.",
    k: ["upcoming movies 2026", "upcoming movies 2027", "upcoming movies 2026 with release date", "upcoming movies in december 2026", "hollywood movies 2026", "hollywood movies 2026 list", "hollywood movies 2027", "hollywood movies list", "new movies on ott", "new movies on netflix", "new movies 2026", "marvel movies", "dc movies", "animated movies", "movie trailers", "movie release date"],
    h: 'Hollywood movies: release dates and where to watch',
    p: ['Every upcoming Hollywood movie with its release date, trailer and poster, plus the newest releases. Follow Marvel, DC and animated movies with a live countdown to release day.',
      'Each movie shows where to watch it once it is out: Netflix, Prime Video, JioHotstar, ZEE5, SonyLIV and Apple TV.'],
    q: [['When is the next Marvel movie releasing?', 'Open the Marvel list on this page for every upcoming Marvel Studios release date, with a countdown.'],
      ['Where can I watch a new movie online?', 'Each movie page links straight to it on the streaming services available in India.']],
  },
  '/comics': {
    t: "Comics Online \u2013 Marvel Comics, DC, Webtoons & Comics in Hindi | AnimeLive",
    d: "Comics online: thousands of Marvel and DC comics, webtoons and manhwa with story, reading order and where to read officially, plus free comics books and comics in Hindi.",
    k: ["comics", "comics online", "comics books", "comics in hindi", "marvel comics", "marvel comics online", "marvel comics order", "dc comics", "webtoon", "manhwa comics", "free comics", "free comics books", "spider-man comics", "batman comics"],
    h: 'Comics: Marvel, DC, webtoons and manhwa',
    p: ['Explore thousands of comics from Marvel, DC, Image, Dark Horse and IDW, plus webtoons and Korean manhwa. Every comic shows its story, where to read it officially, and the movies and series based on it.',
      'Want to read now? The free comics section has complete Golden Age superhero, horror and crime comics, and the Pepper&Carrot webcomic, free and legal.'],
    q: [['Where can I read Marvel comics online?', 'Marvel Unlimited and the Marvel app are the official places; each comic page links to them.'],
      ['Can I read comics free here?', 'Yes. The free comics section has complete public-domain comics and the Pepper&Carrot webcomic.']],
  },
  '/manga': {
    t: "Read Manga & Manhwa Online \u2013 Top Manga, Manhwa List & Where to Read",
    d: "Read manga and manhwa online: trending and top manga, manhwa and manhua, what is publishing now and official manga reading websites and apps, with chapters and anime adaptations.",
    k: ["manga", "read manga online", "read manga and manhwa online", "manhwa", "manhwa read", "manhwa online", "manhwa reading websites", "manhua", "webtoon", "top manga", "trending manga", "solo leveling", "one piece manga", "jujutsu kaisen manga", "where to read manga"],
    h: 'Manga, manhwa and manhua',
    p: ['Find the most popular manga, manhwa and manhua right now, the highest-rated series of all time, and what is publishing new chapters.',
      'Every title shows its story, characters, anime adaptation and official places to read it online.'],
    q: [['Where can I read manga legally?', 'MANGA Plus, VIZ and other official apps; each manga page links to the right one.']],
  },
  '/games': {
    t: "Free Games Online \u2013 3D Racing Game & Anime Quiz, No Download",
    d: "Play free original browser games: AnimeLive Horizon, a 3D Japanese mountain racing game, an interactive fantasy ability scene and an anime quiz. No download, no sign-up.",
    k: ["free games online", "browser games", "3d racing game online", "car racing game online", "car game online play", "anime games online", "anime quiz", "games without download"],
    h: 'Free games',
    p: ['Original games made for AnimeLive that run in your browser on a computer or phone. Race through a Japanese mountain valley, explore an interactive fantasy scene, or test yourself in the anime quiz.'],
    q: [['Are the games free?', 'Yes. They are free, with no download and no sign-up.'], ['Do the games work on a phone?', 'Yes, on most recent phones. The racing game has on-screen buttons and a low graphics setting.']],
  },
  '/games/animelive-horizon': {
    t: "AnimeLive Horizon \u2013 3D Japanese Mountain Racing Game Online (Free)",
    d: "Race a sports car through cherry trees and mountain bends in your browser. Five rivals, free drive, rain, storms, sunset and night. Free, no download.",
    k: ["car racing game online", "3d racing game online", "car game online play", "japanese racing game", "mountain racing game", "drift game online", "racing game no download", "browser racing game"],
    h: 'AnimeLive Horizon',
    p: ['AnimeLive Horizon is a free 3D racing game. Drive the Hayate RS, an original V12 hybrid with an eight-speed gearbox, around a 4.6 km mountain loop lined with cherry trees, cedar forest and a lake, against five rivals or on your own.', 'Choose sunny, cloudy, misty, rainy or stormy weather and any time from sunrise to night. Five driving modes change how the car responds. In the car studio you can pick any paint colour, a metallic, pearl or matte finish, wheels, brake calipers, window tint and seats, and open the doors.'],
    q: [['How do I drive?', 'Use the arrow keys or WASD, and Space to drift. C changes the camera, M the driving mode, and Q and Shift change gear. On a phone, use the on-screen buttons. Gamepads also work.'], ['The game is slow. What can I do?', 'Choose Low graphics in the menu, and close other heavy tabs.']],
  },
  '/games/hollow-comet': {
    t: "Hollow Comet \u2013 Interactive 3D Anime Style Ability Scene",
    d: "An original 3D fantasy ability with lightning, smoke, a shock wave and shattering stone. Change the colour, slow down time and move the camera in your browser.",
    k: ["anime ability effect", "3d anime scene", "anime vfx", "fantasy magic effect", "webgl demo"],
    h: 'Hollow Comet',
    p: ['An interactive 3D scene with an original character, Yorune, and an original ability in four stages: charging, release, impact and fading.'],
    q: [['Can I move the camera?', 'Yes. Drag to look around and scroll to zoom. Film camera brings back the directed shots.']],
  },
  '/schedule': {
    t: "Anime Schedule Today & This Week \u2013 Episode Release Times (IST)",
    d: "Anime schedule today and for the whole week: which new anime episodes air, on what day and at what time, in Indian time (IST) or your own time zone.",
    k: ["anime schedule", "anime schedule today", "anime release schedule today", "anime airing today", "anime today", "anime air times", "anime release times", "anime new episode today", "what anime comes out today", "anime weekly schedule", "anime calendar", "anime live schedule", "anime tv schedule"],
    h: 'Anime schedule today and this week',
    p: ['Every new anime episode for the next seven days, with the exact time it airs. Open a title for its story, episode count and official places to watch.'],
    q: [['What time do new anime episodes come out in India?', 'Japan is 3 hours 30 minutes ahead of India, so late-night anime in Japan usually airs in the evening in India, mostly between 7 PM and 10 PM.'],
      ['Do episodes stream at the same time as on TV?', 'Often within an hour or so on Crunchyroll and other official sites, but some shows arrive later.']],
  },
  '/countdown': {
    t: "Anime Release Date Countdown \u2013 Next Episode & New Anime 2026\u20132027",
    d: "Anime release date countdown: the next episode of popular anime, new anime 2026 and 2027 premieres, and upcoming movie release dates, all in Indian time (IST) or your own time zone.",
    k: ["anime release date", "anime release date in india", "anime release date list", "anime release date 2027", "next episode", "next episode release date", "new anime 2026", "new anime release", "upcoming anime", "anime countdown", "movie release date countdown"],
    h: 'Countdown to the next episode',
    p: ['Live countdowns to the next episode of the anime everyone is watching, the premieres of upcoming anime, and upcoming movie release days, all shown in your local time.'],
    q: [['When does the next episode come out?', 'Each countdown shows the exact day and time in your time zone.']],
  },
  '/read': {
    t: "Free Comics Books \u2013 Read Comics Online Free (English & Hindi) | AnimeLive",
    d: "Free comics books to read online: complete Golden Age superhero, horror and crime comics and the Pepper&Carrot webcomic in English and Hindi \u2013 a free comics reading website.",
    k: ["free comics", "free comics books", "free comics reading website", "read comics online free", "comics online", "comics in hindi", "webcomic", "public domain comics", "golden age comics", "pepper and carrot"],
    h: 'Read comics free',
    p: ['Read complete comics free and legally, page by page. The library has public-domain Golden Age superhero, horror and crime comics, plus Pepper&Carrot, a free fantasy webcomic in English, Hindi and more.'],
    q: [['Are these comics really free?', 'Yes. They are in the public domain or released under a free licence, so anyone can read them.']],
  },
  '/quiz': {
    t: "Anime Quiz \u2013 Anime Quiz Questions & Guess the Character Game | AnimeLive",
    d: "Free anime quiz game: guess the character from Naruto, Jujutsu Kaisen, Demon Slayer, One Piece and more. Anime quiz questions with answers, new characters every round.",
    k: ["anime quiz", "anime quiz game", "anime quiz questions", "anime quiz with answers", "anime quizzes", "anime quiz naruto", "anime quiz jjk", "anime quiz demon slayer", "guess the anime character"],
    h: 'Anime character quiz',
    p: ['How well do you know anime? Guess the character from popular series in a quick quiz, and share your score with friends.'],
    q: [],
  },
  '/sections': {
    t: 'All Sections – AnimeLive Site Map',
    d: 'Every section of AnimeLive: anime schedule, watch anime free, vlogs, manga, comics, free comics, movies, countdowns and more.',
    k: ['animelive', 'anime website', 'anime site map'],
    h: 'All sections', p: ['Everything on AnimeLive in one place.'], q: [],
  },
  '/about': { t: 'About AnimeLive & Contact', d: 'AnimeLive is a free anime schedule, manga, comics and movie guide that points to legal places to watch and read.', k: ['about animelive'], h: 'About AnimeLive', p: ABOUT, q: [] },
  '/guides': { t: 'Anime & Manga Guides \u2013 Plain Answers for Fans in India | AnimeLive', d: 'Original guides by AnimeLive: anime release times in India, seasons and cours, sub or dub, how to read manga, what filler is, and more.', k: ['anime guide', 'anime for beginners', 'anime release time in india', 'what is a cour', 'sub or dub', 'how to read manga', 'shonen meaning', 'anime filler meaning'], h: 'Guides', p: ['Clear answers to the questions anime and manga fans ask most, written for AnimeLive with viewers in India in mind.'], q: [] },
  '/contact': { t: 'Contact AnimeLive', d: 'How to reach AnimeLive about corrections, copyright, partnerships or a problem with the site.', k: ['contact animelive'], h: 'Contact', p: CONTACT, q: [] },
  '/editorial-policy': { t: 'How We Write and Check Our Guides | AnimeLive', d: 'Who writes AnimeLive, how guides are checked and corrected, where our data comes from, and how adverts are kept separate.', k: [], h: 'How we work', p: POLICY, q: [] },
  '/privacy': { t: 'Privacy Policy | AnimeLive', d: 'How AnimeLive handles information, cookies and advertising.', k: [], h: 'Privacy Policy', p: [], q: [] },
  '/terms': { t: 'Terms & Disclaimer | AnimeLive', d: 'Terms of use and disclaimer for AnimeLive.', k: [], h: 'Terms', p: [], q: [] },
  '/read/pc': { t: 'Pepper&Carrot – Read the Fantasy Webcomic Free in English & Hindi', d: 'Read every episode of Pepper&Carrot, a free fantasy webcomic, in English, Hindi, Japanese and more.', k: ['pepper and carrot', 'webcomic', 'free webcomic', 'comic in hindi'], h: 'Pepper&Carrot', p: [], q: [] },
  '/my-list': { t: 'My List | AnimeLive', d: 'Your saved anime, manga, movies and comics.', k: [], h: 'My List', p: [], q: [], noindex: true },
};

// One page per kind of vlog, e.g. /vlogs/food.
const VK = { food: ['food vloggers of india', 'food vloggers on youtube', 'food vlog', 'street food', 'indian food vlog', 'recipes', 'cooking channel', 'nisha madhulika', 'your food lab', 'mark wiens'],
  gaming: ['gaming youtubers in india', 'gaming youtubers', 'live streaming', 'gta 6 gameplay hindi', 'total gaming', 'techno gamerz', 'carryislive', 'gamerfleet', 'mythpat'],
  study: ['study with me live', 'study with me pomodoro', 'study with me', 'study vlog', 'productivity', 'study tips', 'physics wallah', 'ali abdaal', 'student vlog'],
  outdoor: ['outdoor games', 'trick shots', 'sports vlog', 'dude perfect', 'crazy xyz', 'challenges'],
  personal: ['daily vlog', 'family vlog', 'day in my life', 'sourav joshi vlogs', 'flying beast', 'uk07 rider'],
  travel: ['travel vloggers in india', 'travel vloggers on youtube india', 'travel vlog', 'hindi travel vlog', 'nomad shubham', 'drew binsky', 'world travel'],
  tech: ['tech youtubers', 'phone review', 'technical guruji', 'mkbhd', 'gadgets'],
  comedy: ['comedy videos', 'bb ki vines', 'ashish chanchlani', 'carryminati', 'challenge videos'],
  top: [] };
const VT = { food: 'Food Vloggers of India – Best Food Vlogs & Street Food YouTubers', gaming: 'Gaming YouTubers in India – Live Streams & Gameplay in Hindi',
  study: 'Study With Me Live – Study Vlogs & Pomodoro Study YouTubers', outdoor: 'Outdoor Games & Sports Vlogs – Trick Shots & Challenges',
  personal: 'Daily Vlogs – Best Family & Day-in-My-Life Vloggers', travel: 'Travel Vloggers in India – Best Hindi & World Travel Vlogs',
  tech: 'Top Tech YouTubers – Phone & Gadget Reviews', comedy: 'Comedy YouTubers – Best Comedy Videos, Sketches & Challenges' };
for (const [k, label, blurb] of VCATS) {
  if (k === 'top') continue;
  S['/vlogs/' + k] = { t: `${VT[k]} | AnimeLive`, d: `${blurb}: the latest videos from the best ${label.toLowerCase()} creators on YouTube, Indian and international, playing right here.`,
    k: [label.toLowerCase(), ...VK[k], 'youtube vlogs', 'top youtubers'], h: label, p: [`${blurb}. The newest videos from the top ${label.toLowerCase()} creators, from their official channels, playing right here.`], q: [] };
}
// Music
S['/music'] = { t: 'Listen to Songs Online Free – New Hindi, Punjabi & English Songs 2026', d: 'Listen to songs online free without login: new Hindi songs 2026, latest Punjabi songs, Tamil, Telugu, Bhojpuri, bhajans and English hits from official labels. Make your own playlists.',
  k: ['listen songs online free', 'listen songs online free without login', 'new hindi songs 2026', 'new hindi songs 2026 list', 'latest punjabi songs 2026', 'latest punjabi songs 2026 list', 'new songs indian 2026', 'bollywood songs', 'hindi songs', 'tamil songs new', 'telugu songs new', 'bhojpuri songs new', 'bhajan', 'english songs popular', 'songs playlist website', 'upcoming albums 2027'],
  h: 'Music', p: ['Listen to songs online free, without login: the newest Hindi, Punjabi, Tamil, Telugu, Kannada and Bhojpuri songs, bhajans, lo-fi and English hits. Every song plays from the official YouTube channel of its record label or artist, such as T-Series, Sony Music India, Zee Music, Saregama, Speed Records and Aditya Music.', 'Search any song, make your own playlists with their own names and play them one after another, shuffle or repeat. Playlists are saved on your device and can be shared with friends as a link.'],
  q: [['Can I listen to songs here for free?', 'Yes. Songs play free from official YouTube channels of record labels and artists. No sign-up is needed.'], ['Can I make my own playlist?', 'Yes. Tap ＋ on any song to add it to a playlist. Your playlists are saved on your device and play one song after another.'], ['Why does an ad sometimes play before a song?', 'Short ads before some songs come from YouTube and pay the artists. YouTube Premium removes them.']] };
const MG = { bollywood: ['New Hindi Songs 2026 – Latest Bollywood Songs List', 'new hindi songs 2026, latest Bollywood songs and romantic Hindi songs from T-Series, Sony Music India, Zee Music, Saregama, Tips and YRF.', ['new hindi songs 2026', 'new hindi songs 2026 list', 'bollywood songs', 'latest bollywood songs', 'hindi songs new', 'romantic songs hindi', 'romantic songs of 90s bollywood', 'arijit singh songs']],
  punjabi: ['Latest Punjabi Songs 2026 List – New Punjabi Songs', 'latest Punjabi songs 2026 from Speed Records, Desi Music Factory, T-Series Apna Punjab, Karan Aujla, Diljit Dosanjh and AP Dhillon, plus wedding and bhangra hits.', ['latest punjabi songs 2026', 'latest punjabi songs 2026 list', 'new punjabi songs', 'latest punjabi songs playlist', 'latest punjabi songs for wedding dance', 'karan aujla songs', 'diljit dosanjh songs']],
  south: ['New Tamil & Telugu Songs 2026 – Kannada Songs Too', 'new Tamil, Telugu and Kannada songs from Aditya Music, Sony Music South, Think Music, Lahari Music and Anirudh Ravichander.', ['tamil songs new', 'telugu songs new', 'new songs tamil hits 2026', 'kannada songs', 'anirudh songs', 'a r rahman songs']],
  bhojpuri: ['Bhojpuri Songs – New Bhojpuri Video Songs 2026', 'latest Bhojpuri songs from Wave Music, including Pawan Singh and Khesari Lal Yadav hits.', ['bhojpuri songs new', 'bhojpuri songs latest', 'bhojpuri songs video', 'bhojpuri songs of pawan singh', 'khesari lal yadav songs']],
  devotional: ['Bhakti Songs – Bhajan, Aarti & Hanuman Chalisa', 'bhajans, aartis, mantras and Hanuman Chalisa from T-Series Bhakti Sagar and Saregama Bhakti.', ['bhajan', 'bhajan song', 'bhajan hindi', 'hanuman chalisa', 'krishna bhajan', 'shiv bhajan', 'aarti']],
  lofi: ['Lofi Songs – Hindi Lofi, Chill & Study Music', 'lo-fi, chill and study music including Hindi lo-fi and Lofi Girl.', ['lofi songs', 'lofi songs hindi', 'lofi songs arijit singh', 'study music', 'chill music']],
  global: ['Top English Songs – Popular English & Global Hits', 'popular English songs and global hits from The Weeknd, Taylor Swift, Ed Sheeran, Billie Eilish, Dua Lipa, Coldplay and K-pop.', ['english songs popular', 'english songs famous', 'top english songs', 'pop songs', 'k-pop songs', 'taylor swift songs']] };
for (const [k, [t, d, kw]] of Object.entries(MG)) S['/music/' + k] = { t: `${t} | AnimeLive`, d: `Listen free: ${d}`, k: kw, h: t.split(' – ')[0], p: [`Listen free to ${d} Every song plays from an official channel. Add songs to your own playlists and play them one after another.`], q: [] };
S['/music/upcoming'] = { t: 'Upcoming Albums 2027 & New Bollywood Movie Songs | AnimeLive', d: 'Upcoming albums 2026 and 2027 with release dates, plus upcoming Bollywood movies whose songs are coming soon. Add any release to your calendar.', k: ['upcoming albums 2026', 'upcoming albums 2027', 'upcoming albums releases', 'upcoming bollywood songs', 'new movie songs'], h: 'Upcoming music', p: ['Upcoming albums from artists around the world and upcoming Bollywood movies, whose songs usually arrive a few weeks before release, with dates and calendar reminders.'], q: [] };
S['/music/search'] = { t: 'Search Songs | AnimeLive Music', d: 'Search any song and listen free from official channels.', k: [], h: 'Search songs', p: [], q: [], noindex: true };
S['/music/playlists'] = { t: 'Your Playlists | AnimeLive Music', d: 'Your playlists, saved on this device.', k: [], h: 'Your playlists', p: [], q: [], noindex: true };
// What each main page tries to rank for. Monthly searches and difficulty (0-100, lower is easier) are Semrush figures for India,
// January 2027. Google reads the title, the heading and the text; the keyword list itself has no effect on ranking.
const TARGET = {
  '/': { t: 'AnimeLive – Anime Live Schedule Today & New Anime Episodes', d: 'Anime live schedule for today in Indian time: new anime episodes, countdowns, anime in Hindi dubbed on official channels, and plain guides for fans in India.',
    k: ['animelive', 'anime live', 'anime schedule', 'new anime', 'anime countdown', 'anime in hindi', 'upcoming anime', 'anime list'] }, // anime live 4,400/29, anime schedule 8,100/57, new anime 14,800/74
  '/schedule': { t: 'Anime Schedule Today – New Anime Episodes This Week (IST)', d: 'Anime schedule for today and the whole week in Indian time (IST): every new anime episode, the day, the exact time and where to watch.', h: 'Anime schedule today and this week',
    k: ['anime schedule', 'anime schedule today', 'new anime', 'anime calendar', 'anime release schedule', 'anime live', 'anime release date'] }, // 8,100/57, calendar 880/49
  '/countdown': { t: 'Anime Countdown – Next Episode & New Anime Release Dates', d: 'Live anime countdown to the next episode of every popular show, new anime release dates and upcoming movies, in Indian time or your own.', h: 'Anime countdown',
    k: ['anime countdown', 'anime release date', 'upcoming anime', 'next episode', 'new anime', 'upcoming movies'] }, // 4,400/52, already near position 15
  '/watch-free': { t: 'Anime in Hindi Dubbed – Watch Free on Official Channels', d: 'Anime in Hindi dubbed, free and legal: full episodes from Muse India and Ani-One India, plus Tamil, Telugu and English, and cartoons in Hindi.', h: 'Anime in Hindi dubbed, free and official',
    k: ['anime dub hindi', 'anime hindi dubbed', 'hindi anime', 'anime in hindi', 'hindi dubbed anime', 'muse india', 'dubbed anime', 'cartoon in hindi', 'hindi cartoon'] }, // 49,500/30, 33,100/36, 27,100/31, muse india 9,900/35, cartoon in hindi 33,100/37
  '/manga': { t: 'Manga Online – Best Manga & Manhwa and Where to Read Them', d: 'Trending manga, manhwa and manhua with the story, chapters and the official apps and sites where you can read each one.', h: 'Manga and manhwa',
    k: ['manhwa', 'manga', 'read manga', 'manga online', 'webtoon', 'best manga', 'manhwa online', 'manhua'] }, // manhwa 110,000, read manga 18,100, manga online 8,100/51
  '/comics': { t: 'Comics in Hindi & English – Marvel, DC and Free Comics', d: 'Marvel and DC comics with the story and where to read each one, comics in Hindi, webtoons, and complete free comics you can read here.', h: 'Comics',
    k: ['comics', 'comics in hindi', 'marvel comics', 'dc comics', 'free comics', 'webtoon'] }, // comics in hindi 5,400/27
  '/read': { t: 'Free Comics – Read Comics Online Free, No Sign-up', d: 'Read comics online free: complete 1940s superhero, horror and crime comics, and the webcomic Pepper&Carrot in English and Hindi.', h: 'Free comics to read online',
    k: ['free comics', 'read comics online free', 'comics in hindi', 'comics'] }, // 3,600/37, 3,600/43
  '/movies': { t: 'Upcoming Movies 2026 – Hollywood & Marvel Release Dates', d: 'Upcoming movies of 2026 and 2027 with release dates, trailers and posters: Hollywood, Marvel, DC and animated films, and where to watch.', h: 'Upcoming movies',
    k: ['upcoming movies', 'upcoming marvel movies', 'upcoming hollywood movies', 'upcoming movies 2026', 'hollywood movies 2026', 'marvel movies'] }, // 135,000/33, marvel 40,500/79, hollywood 9,900
  '/quiz': { t: 'Anime Quiz – Which Anime Character Type Are You?', d: 'A free anime quiz: answer six quick questions, find out which anime character type you are, and get shows that match. No sign-up.', h: 'Anime quiz',
    p: ['Six quick questions about how you act, what you value and which power you would pick. At the end you get one of four character types (the determined hero, the calm strategist, the chaotic wildcard or the loyal guardian) and a list of anime with that kind of lead.', 'It takes about a minute, and you can share your result with a link.'],
    k: ['anime quiz', 'anime quizzes', 'anime character quiz'] }, // 1,600/30
  '/vlogs': { t: 'Top YouTubers in India – Food, Gaming & Travel Vlogs', d: 'The latest videos from top YouTubers in India, sorted by type: food vlogger channels, gaming, travel, study with me, tech and comedy.', h: 'Top YouTubers in India',
    k: ['top youtubers in india', 'food vlogger', 'study with me', 'gaming youtubers in india', 'travel vloggers in india'] }, // 5,400/21, study with me 6,600/48
  '/music': { t: 'New Hindi & Punjabi Songs 2026 – Listen Online Free', d: 'New Hindi songs, new Punjabi songs, Bhojpuri, Tamil, Telugu and lofi songs from official labels. Listen free and make playlists, no sign-up.', h: 'New songs: listen online free',
    k: ['new song', 'hindi songs', 'punjabi song', 'new punjabi song', 'new hindi songs', 'bhojpuri song', 'lofi songs'] } // new punjabi song 27,100/30, lofi songs 14,800/32, new hindi songs 27,100/56
};
for (const [p, v] of Object.entries(TARGET)) Object.assign(S[p], v);
// Until the 3D games are live, their pages say so.
if (!GAMES_LIVE) { const n = { noindex: true, q: [] };
  Object.assign(S['/games'], n, { t: 'Games – Anime Quiz and 3D Games Coming Soon | AnimeLive', d: 'Play the anime quiz now. Our own 3D racing game and a fantasy ability scene are coming soon.', h: 'Games', p: ['You can play the anime quiz now. Our own 3D games, AnimeLive Horizon and Hollow Comet, are still being tested and will open here soon.'] });
  Object.assign(S['/games/animelive-horizon'], n, { t: 'AnimeLive Horizon – Coming Soon', d: 'Our own 3D mountain racing game for the browser. Coming soon.', p: ['AnimeLive Horizon is our own 3D racing game on a Japanese mountain road. We are still testing it, and it will open here soon.'] });
  Object.assign(S['/games/hollow-comet'], n, { t: 'Hollow Comet – Coming Soon', d: 'An interactive 3D fantasy ability scene. Coming soon.', p: ['Hollow Comet is an interactive 3D scene with an original character and ability. It will open here soon.'] }); }
export const SEO = S;
// Years in titles stay current on their own: "2026" means this year and "2027" next year.
const yr = (v, Y) => typeof v === 'string' ? v.replace(/\b2027\b/g, '\u0000').replace(/\b2026\b/g, String(Y)).replace(/\u0000/g, String(Y + 1))
  : Array.isArray(v) ? v.map(x => yr(x, Y)) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, yr(x, Y)])) : v;
const memo = {};
export const seoFor = path => { if (!S[path]) return null; const Y = new Date().getFullYear(), key = Y + path; return memo[key] || (memo[key] = yr(S[path], Y)); };
