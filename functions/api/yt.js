// Latest uploads from official, licensed anime YouTube channels (RSS, no API key, free).
// Only the channels listed here can be requested. Cached at the edge for 30 minutes.
const CH = { museindia: 'UCYYhAzgWuxPauRXdPpLAX3Q', anione: 'UC67pLBZ_z4Gd46t6mW7uHjA', museasia: 'UCGbshtvS9t-8CW11W7TooQg',
  crunchyroll: 'UC6pGDc4bFGD1_36IKv3FnYg', gigguk: 'UC7dF9qfBMXrSlaaFFDvV_Yg', animeman: 'UC3ETCazlHenpXEsrEJH-k5A', trashtaste: 'UCcmxOGYGF51T1XsqQLewGtQ', mothersbasement: 'UCBs2Y3i14e1NWQxOGliatmg',
  pogo: 'UCZn3GJRxcgrPuHlxSbK00dA', discoverykids: 'UCkg1kqsM6i3QSpUP1JavZew', greengold: 'UCiBigY9XM-HaOxUc269ympg', cnasia: 'UC9hVEGaTpAYMVd-bRsOYKwA',
  cnuk: 'UCGydrkfIhUDNCotYQI8TJhA', nick: 'UC5M_h2S8Ldoc9M6f7B-_m6A', nickjr: 'UCUe6ZpY6TJ0no8jI4l2iLxw', wbkids: 'UC9trsD1jCTXXtN3xIOIU8gg',
  mrbeast: 'UCX6OQ3DkcsbYNE6H8uQQuVA', souravjoshi: 'UCjvgGbPPn-FgYeguc5nxG4A', carryislive: 'UC0IWRLai-BAwci_e9MylNGw', dudeperfect: 'UCRijo3ddMTht_IHyNSNXpNQ', markwiens: 'UCyEd6QBSgat5kkC6svyjudA', totalgaming: 'UC5c9VlYTSvBSCaoMu_GI6gQ', flyingbeast: 'UCNSdjX4ry9fICqeObdZPAZQ', mkbhd: 'UCBJycsmduvYEL83R_U4JriQ', nishamadhulika: 'UCgoxyzvouZM-tCgsYzrYtyg', yourfoodlab: 'UCe2JAC5FUfbxLCfAvBWmNJA', kabitaskitchen: 'UCChqsCRFePrP2X897iQkyAA', villagecooking: 'UCk3JZr7eS3pg5AGEvBdEvFg', besteverfood: 'UCcAd5Np7fO8SeejB1FVKcYw', joshuaweissman: 'UChBEbMKI1eCcejTtmI32UEw', technogamerz: 'UCX8pnu3DYUnx8qy8V_c6oHg', mythpat: 'UCx6F-rETGiz7xf_vkMmX2yQ', gamerfleet: 'UCWxcAUWjF3B_S6fFLqOh7Rw', mrbeastgaming: 'UCIPPMRA040LQr5QPyJEbmXA', aliabdaal: 'UCoOae5nYA7VqaXzerajD0lg', rubygranger: 'UC6a8lp6vaCMhUVXPyynhjUA', studywithme: 'UC3sDi2oefv8ayMuAZ0iFjYQ', physicswallah: 'UCiGyWN6DEbnj2alu7iapuKQ', thomasfrank: 'UCG-KntY7aVnIGXYEBQvmBAQ', howridiculous: 'UC5f5IV0Bf79YLp_p9nfInRA', crazyxyz: 'UCebC4x5l2-PQxg46Ucv9CsA', triggeredinsaan: 'UCfLuT3JwLx8rvHjHfTymekw', uk07rider: 'UC4GSblxbWPSa1uk5SG3MYIw', casey: 'UCtinbF-Q-fVthA0qrFQTgXQ', emma: 'UC78cxCAcp7JfQPgKxYdyGrg', karanate: 'UC4ijq8Cg-8zQKx8OH12dUSw', nomadshubham: 'UCNCl2n5YZfUXaxSVL3zqlLA', drewbinsky: 'UC0Ize0RLIbGdH5x4wI45G-A', mountaintrekker: 'UCl5dXugC3XZeDVsDkTaWJ4g', technicalguruji: 'UCOhHO2ICt0ti9KAh-QHvttQ', bbkivines: 'UCqwUrj10mAEsqezcItqvwEw', ashish: 'UC7eHZXheF8nVOfwB2PEslMw', carryminati: 'UCj22tfcQrWG7EMEKS0qLeEg',
  // music (official labels and artists)
  tseries: 'UCq-Fj5jknLsUf-MWSy4_brA', sonyindia: 'UC56gTxNs4f9xZ7Pa2i5xNzg', zeemusic: 'UCFFbwnve3yF62-tVXkTyHqg', saregama: 'UC_A7K2dXFsTMAciGmnNxy-Q', tips: 'UCJrDMFOdv1I2k8n9oK_V21w', yrf: 'UCbTLwN10NoCU4WDzLf1JMOA', speed: 'UCOsyDsO5tIt-VZ1iwjdQmew', dmf: 'UCLtNvbkqea8wN_kGtfgx_Mw', apnapunjab: 'UCcvNYxWXR_5TjVK7cSCdW-g', geetmp3: 'UClZF7OsrECe3t_ADrjZEh_Q', whitehill: 'UCxQRUQmsAHA5GMAI4nddx_w', tipspunjabi: 'UCF8Ar7alYrtOI5SF6b7T0xA', aditya: 'UCNApqoVYJbYSrni4YsbXzyQ', tseriestelugu: 'UCnJjcn5FrgrOEp5_N45ZLEQ', sonysouth: 'UCn4rEMqKtwBQ6-oEwbd4PcA', thinkmusic: 'UCLbdVvreihwZRL6kwuEUYsA', lahari: 'UCnSqxrSfo1sK4WZ7nBpYW1Q', saregamatamil: 'UCzee67JnEcuvjErRyWP3GpQ', saregamatelugu: 'UC68nKdrLbLL0Vj7ilVkLmmg', tseriestamil: 'UCAEv0ANkT221wXsTnxFnBsQ', wave: 'UC22nIfOTM7KLIQuFGMKzQbg', wavebhojpuri: 'UCYLlkv4hivYJlOk6Lo-RHNQ', bhaktisagar: 'UCaayLD9i5x4MmIoVZxXSv_g', saregamabhakti: 'UC6vQRTCxutg6fJLUGkDKynQ', lofigirl: 'UCSJ4gkVC6NrvII8umztf0Ow', hybe: 'UC3IZKseVpdzPSBaWxBxundA', atlantic: 'UCe4LM_eKc9ywRmVuBm5pjQg', arijit: 'UCtFOW7jJXChfFNoucRFqRmw', arrahman: 'UC3mb5QRlm4VQmOZD_P0ctGw', diljit: 'UCZRdNleCgW-BGUJf-bbjzQg', apdhillon: 'UCsaXTlOmt0o9aGeC_n_r8VQ', karanaujla: 'UC3XBkDeCVXCoCofFgfUZXGw', badshah: 'UCUQg_UBQfVjptn7Wqcgzz-w', anirudh: 'UC1mupr-2YbkxQVmcO3ve6SA', weeknd: 'UC0WP5P-ufpRfjbNrmOWwLBQ', edsheeran: 'UC0C-w0YjGpqDXGB8IHb662A', taylorswift: 'UCqECaJ8Gagnn7YCbPEzWH6g', billie: 'UCiGm_E4ZwYSHV3bcW1pnSeQ', dualipa: 'UC-J-KZfRV8c13fOCkhXdLiQ', brunomars: 'UCoUM-UJ7rirJYP8CQ0EIaHA', coldplay: 'UCDPM_n1atn2ijUwHd0NNRQw', justinbieber: 'UCIwFjwMjI0y7PDBVEO9-bkQ', imaginedragons: 'UCT9zcQNlyht7fRlcjmflRSA', sabrina: 'UCPKWE1H6xhxwPlqUlKgHb_w', postmalone: 'UCeLHszkByNZtPKcaVXOCOQQ', rose: 'UCBo1hnzxV9rz3WVsv__Rn1g', eminem: 'UCfM3zsQsOnfWNUppiycmBuw', ladygaga: 'UCNL1ZadSjHpjm4q9j2sVtOA' };
const un = s => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
export async function onRequestGet({ request, waitUntil }) {
  const u = new URL(request.url), c = u.searchParams.get('c'), id = CH[c];
  if (!id) return new Response('{"error":"unknown channel"}', { status: 400, headers: { 'content-type': 'application/json' } });
  const cache = caches.default, key = new Request(`${u.origin}/api/yt?c=${c}`);
  const hit = await cache.match(key); if (hit) return hit;
  try {
    const r = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${id}`, { headers: { 'User-Agent': 'AnimeLive/1.0 (+https://animelive.cc)' } });
    if (!r.ok) throw new Error('feed ' + r.status);
    const x = await r.text();
    const items = [...x.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(m => {
      const e = m[1], g = re => (e.match(re) || [])[1] || '';
      return { id: g(/<yt:videoId>([^<]+)</), t: un(g(/<title>([^<]+)</)), d: g(/<published>([^<]+)</).slice(0, 10) };
    }).filter(v => v.id);
    if (!items.length) throw new Error('empty');
    const res = new Response(JSON.stringify(items), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=1800' } });
    waitUntil(cache.put(key, res.clone()));
    return res;
  } catch (e) {
    return new Response('{"error":"unavailable"}', { status: 502, headers: { 'content-type': 'application/json' } });
  }
}
