import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { BOARDS, SCREEN_WEEK } from '../../data/boards';
import { BOARD_PHOTOS } from '../../data/boardPhotos';

/**
 * A fan board: the photos behind a widget, burst out of it and taped up over
 * the page in a loose collage. No titles, no captions: just the photos.
 * Click anywhere, press Escape or the close button to put them away.
 */

function photoOf(img) {
  if (img.startsWith('/')) return { src: img, ratio: 4 / 5 };
  const p = BOARD_PHOTOS[img];
  if (!p) return null;
  const ratio = p.poster ? 2 / 3 : p.wide ? 16 / 9 : p.land ? 4 / 3 : 4 / 5;
  return { src: `/life/board/${img}.webp`, ratio, land: p.land, credit: p.url ? p : null };
}

// Collage slots on the laptop: centre x, centre y (% of the screen), height
// (% of the screen height), tilt. The first is the big one in the middle.
const SLOTS = [
  [50, 52, 60, -2], [21, 31, 42, -7], [79, 31, 44, 6], [20, 74, 38, 5], [80, 75, 40, -5],
  [37, 82, 30, 3], [64, 17, 28, -4], [36, 16, 26, 5], [64, 85, 28, 4],
];
const Z = [9, 3, 4, 5, 6, 2, 1, 1, 2];
// Seven to nine photos: a loose three-by-three, the first one in the middle.
const SLOTS_MANY = [
  [50, 51, 40, -2], [17, 23, 29, -6], [50, 16, 26, 3], [83, 23, 29, 5],
  [18, 53, 28, 4], [82, 53, 28, -4], [17, 82, 29, 5], [50, 86, 25, -3], [83, 82, 29, -5],
];

function Screen() {
  const avg = SCREEN_WEEK.reduce((s, [, h]) => s + h, 0) / SCREEN_WEEK.length;
  return (
    <div className="bd-screen" onClick={(e) => e.stopPropagation()}>
      <span className="bd-tag">Screen Time · daily average</span>
      <b>{Math.floor(avg)}h {Math.round((avg % 1) * 60)}m</b>
      <div className="bd-bars">
        {SCREEN_WEEK.map(([d, h], i) => <span key={i}><i style={{ '--h': h / 8 }} /><em>{d}</em></span>)}
      </div>
    </div>
  );
}

const ZONES = [['Mumbai', 'Asia/Kolkata'], ['London', 'Europe/London'], ['New York', 'America/New_York'], ['San Francisco', 'America/Los_Angeles']];

function Zones() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 20000);
    return () => window.clearInterval(t);
  }, []);
  return (
    <div className="bd-zones" onClick={(e) => e.stopPropagation()}>
      <span className="bd-tag">Free anytime</span>
      <p>I have worked across many time zones, so any time works for me.</p>
      <ul>
        {ZONES.map(([city, tz]) => {
          const time = new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit' }).format(now);
          const h = Number(new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: 'numeric', hourCycle: 'h23' }).format(now));
          return (
            <li key={city}>
              <span className={`bd-sun${h >= 7 && h < 19 ? ' day' : ''}`} aria-hidden="true" />
              <span>{city}</span>
              <b>{time}</b>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function useViewport() {
  const [vp, setVp] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }));
  useEffect(() => {
    const on = () => setVp({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return vp;
}

export default function Board({ id, origin, onClose }) {
  const board = BOARDS[id];
  const vp = useViewport();
  const [closing, setClosing] = useState(false);
  const narrow = vp.w < 760;
  const photos = board.cards
    .filter((c) => c.kind === 'photo')
    .map((c) => ({ ...c, photo: photoOf(c.img) }))
    .filter((c) => c.photo)
    .slice(0, id === 'movies' ? 9 : 6);
  const panels = board.cards.filter((c) => c.kind === 'screen' || c.kind === 'zones');
  const close = () => setClosing(true);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') setClosing(true); };
    window.addEventListener('keydown', onKey);
    const html = document.documentElement;
    const was = html.style.overflow;
    html.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); html.style.overflow = was; };
  }, []);

  useEffect(() => {
    if (!closing) return undefined;
    const t = window.setTimeout(onClose, 380);
    return () => window.clearTimeout(t);
  }, [closing, onClose]);

  const ox = origin?.x ?? vp.w / 2;
  const oy = origin?.y ?? vp.h / 2;

  // Where each photo lands, in px.
  let y = 76;
  const placed = [];
  for (let i = 0; i < photos.length; i += 1) {
    const c = photos[i];
    const { ratio } = c.photo;
    let w; let h; let cx; let cy; let r;
    if (narrow) {
      w = vp.w * (c.photo.land ? 0.84 : 0.68); h = w / ratio;
      cx = c.photo.land ? vp.w / 2 : (i % 2 ? vp.w * 0.6 : vp.w * 0.4);
      cy = y + h / 2; y += h * 0.8; r = [-4, 3, -2, 4, -3, 2, -3, 3, -2][i];
    } else {
      const [sx, sy, sh, sr] = (photos.length > 6 ? SLOTS_MANY : SLOTS)[i];
      h = (vp.h * sh) / 100; w = h * ratio;
      if (c.photo.land) { w = Math.min(w, vp.w * (i === 0 ? (ratio > 1.5 ? 0.46 : 0.4) : 0.32)); h = w / ratio; }
      cx = (vp.w * sx) / 100; cy = (vp.h * sy) / 100; r = sr;
    }
    placed.push({ c, w, h, x: cx - w / 2, y: cy - h / 2, r, z: narrow ? i + 1 : Z[i], dx: ox - cx, dy: oy - cy });
  }

  return createPortal(
    <div className={`board-veil${closing ? ' closing' : ''}${narrow ? ' narrow' : ''}`} data-lenis-prevent onClick={close} role="dialog" aria-modal="true" aria-label={board.title}>
      <button type="button" className="board-close" onClick={close} aria-label="Close" autoFocus>
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
      </button>
      {placed.length ? (
        <div className="board-wall" style={narrow ? { height: y + vp.w * 0.5 } : undefined}>
          {placed.map((p, i) => {
            const cr = p.c.photo.credit;
            return (
              <figure
                key={p.c.img}
                className="bd-photo"
                style={{
                  left: p.x, top: p.y, width: p.w, height: p.h, zIndex: p.z,
                  '--r': `${p.r}deg`, '--dx': `${p.dx}px`, '--dy': `${p.dy}px`, '--d': `${60 + i * 70}ms`,
                }}
              >
                <img src={p.c.photo.src} alt={p.c.cap} decoding="async" title={cr ? `Photo: ${cr.by}, ${cr.licence}` : undefined} />
                <span className="bd-tape" aria-hidden="true" />
              </figure>
            );
          })}
        </div>
      ) : null}
      {panels.length ? (
        <div className="board-panels" style={{ '--dx': `${ox - vp.w / 2}px`, '--dy': `${oy - vp.h / 2}px` }}>
          {panels.map((c) => (c.kind === 'screen' ? <Screen key="s" /> : <Zones key="z" />))}
        </div>
      ) : null}
    </div>,
    document.body,
  );
}
