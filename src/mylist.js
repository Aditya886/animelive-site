// "My List": saved anime, manga, movies and comics. Stored only in this browser (no account, no server).
import { useEffect, useState } from 'react';

const KEY = 'al:mylist';
const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v : []; } catch { return []; } };
const write = l => { try { localStorage.setItem(KEY, JSON.stringify(l.slice(0, 500))); } catch { /* storage off */ } dispatchEvent(new Event('mylist')); };
// item: { key: 'anime:21', k: 'anime'|'manga'|'movie'|'comic', t, img, to, date? }
export const toggle = item => { const l = read(), i = l.findIndex(x => x.key === item.key); if (i >= 0) l.splice(i, 1); else l.unshift({ ...item, added: Date.now() }); write(l); return i < 0; };
export const remove = key => write(read().filter(x => x.key !== key));
export function useMyList() {
  const [l, set] = useState(read);
  useEffect(() => { const u = () => set(read()); addEventListener('mylist', u); addEventListener('storage', u); return () => { removeEventListener('mylist', u); removeEventListener('storage', u); }; }, []);
  return l;
}

// Calendar file (.ics) for one event; opens in Google Calendar, Apple Calendar, Outlook.
const z = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
export function ics({ title, start, minutes = 30, url, allDay }) {
  const s = new Date(start), e = new Date(s.getTime() + minutes * 6e4), day = d => d.toISOString().slice(0, 10).replace(/-/g, '');
  const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//AnimeLive//EN', 'BEGIN:VEVENT', `UID:${s.getTime()}-${encodeURIComponent(title).slice(0, 40)}@animelive.cc`, `DTSTAMP:${z(new Date())}`,
    allDay ? `DTSTART;VALUE=DATE:${day(s)}` : `DTSTART:${z(s)}`, allDay ? `DTEND;VALUE=DATE:${day(new Date(s.getTime() + 864e5))}` : `DTEND:${z(e)}`,
    `SUMMARY:${title.replace(/[,;]/g, ' ')}`, `URL:${url}`, `DESCRIPTION:${url}`, 'BEGIN:VALARM', 'TRIGGER:-PT15M', 'ACTION:DISPLAY', `DESCRIPTION:${title.replace(/[,;]/g, ' ')}`, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' }));
  a.download = title.replace(/[^\w\s-]/g, '').trim().slice(0, 60).replace(/\s+/g, '-') + '.ics';
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
export const gcal = ({ title, start, minutes = 30, url }) => { const s = new Date(start), e = new Date(s.getTime() + minutes * 6e4);
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${z(s)}/${z(e)}&details=${encodeURIComponent(url)}`; };
