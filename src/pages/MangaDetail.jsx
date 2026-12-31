import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { gql, name, plain } from '../api';
import { MANGA_Q, kitsuFromAnilist, kitsuManga } from '../manga';
import { Detail } from './Anime';
import { Msg, useTheme, useTitle } from '../ui';

// Main source AniList. If it fails: look the same title up on Kitsu (backup) so the page still works.
function useMangaDetail(id, isK) {
  const [s, set] = useState({ loading: true });
  useEffect(() => {
    let ok = true; set({ loading: true });
    const run = isK ? kitsuManga(id).then(m => ({ m, src: 'kitsu' }))
      : gql(MANGA_Q, { id: +id }).then(d => ({ m: d.Media, src: 'anilist' }))
        .catch(() => kitsuFromAnilist(id).then(m => kitsuManga(m.id)).then(m => ({ m, src: 'kitsu' })));
    run.then(d => ok && set({ data: d }), e => ok && set({ error: e }));
    return () => { ok = false; };
  }, [id, isK]);
  return s;
}

export default function MangaDetail({ k }) {
  const { id } = useParams(), s = useMangaDetail(id, !!k);
  const m = s.data?.m;
  useTheme(m?.coverImage.color);
  useTitle(m ? `${name(m)} ${m.countryOfOrigin === 'KR' ? 'Manhwa' : m.countryOfOrigin === 'CN' ? 'Manhua' : 'Manga'} – Where to Read, Chapters & Story | AnimeLive` : 'Manga | AnimeLive', m && plain(m.description).slice(0, 155));
  return <Msg s={s}>{() => m.isAdult || m.nsfw ? <p>This title is not available on this site.</p> : <>
    <Detail key={m.id} m={m} kind="manga" />
    {s.data.src === 'kitsu' && <p className="note">Details from our backup source (Kitsu) while the main source is unavailable.</p>}
  </>}</Msg>;
}
