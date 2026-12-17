import { useEffect, useRef } from 'react';
import { LIFE } from '../../data/life';
import { PHOTOS } from '../../data/credits';
import { SUMMARY } from '../../data/results';
import { STARTUP_COUNT } from '../../data/startups';

/**
 * The widgets, designed the way Apple's own are. The things Megh loves are
 * photo widgets (a real picture, a small coloured label, the name); work is
 * shown in plain type: the wins, what he is doing now, a Screen Time chart
 * for the doomscrolling, and a clock on Mumbai time.
 *
 * The pieces are exported so the phone's home screen can lay them out its
 * own way.
 */

function Label({ children, color }) {
  return <span className="wg-label" style={{ color }}>{children}</span>;
}

export function PhotoWidget({ id, src }) {
  const L = LIFE[id];
  const credit = PHOTOS[id];
  return (
    <div className="wg-photo">
      <img src={src} alt="" loading="lazy" decoding="async" title={credit ? `Photo: ${credit.by}, ${credit.licence}` : undefined} />
      <div className="ph-cap">
        <b>{L.who || L.title}</b>
        <span>{L.line}</span>
      </div>
    </div>
  );
}

const stat = (label) => SUMMARY.find((s) => s.label === label)?.value;

export function WinsWidget() {
  return (
    <div className="wg-col">
      <Label color="var(--wg-gold)">Hackathons</Label>
      <div className="wg-big">{stat('Wins')}</div>
      <div className="wg-sub"><b>wins</b><span>{stat('Podiums')} podium finishes</span></div>
    </div>
  );
}

export function NowWidget() {
  return (
    <div className="wg-col">
      <Label color="var(--wg-green)">Now</Label>
      <div className="wg-now">
        <p>Building with {STARTUP_COUNT} startups, taking them from 0 to 1 and helping them scale</p>
        <p className="muted">100+ people impacted at early-stage startups, for businesses in India and the US</p>
      </div>
    </div>
  );
}

/** The apps Megh opens most, as their icons. */
const APPS = [
  {
    name: 'Instagram',
    bg: 'linear-gradient(45deg, #feda75, #fa7e1e 30%, #d62976 60%, #962fbf 80%, #4f5bd5)',
    glyph: <><rect x="5" y="5" width="14" height="14" rx="4.2" fill="none" stroke="#fff" strokeWidth="1.9" /><circle cx="12" cy="12" r="3.3" fill="none" stroke="#fff" strokeWidth="1.9" /><circle cx="16.2" cy="7.8" r="1.1" fill="#fff" /></>,
  },
  {
    name: 'Reddit',
    bg: '#ff4500',
    glyph: <><circle cx="16.4" cy="5.9" r="1.4" fill="#fff" /><path d="M12 9.6l1-4.2 3.3.6" fill="none" stroke="#fff" strokeWidth="1.1" strokeLinecap="round" /><circle cx="6.4" cy="11.2" r="1.7" fill="#fff" /><circle cx="17.6" cy="11.2" r="1.7" fill="#fff" /><ellipse cx="12" cy="14.2" rx="6.6" ry="4.7" fill="#fff" /><circle cx="9.6" cy="13.6" r="1.1" fill="#ff4500" /><circle cx="14.4" cy="13.6" r="1.1" fill="#ff4500" /><path d="M9.6 16.3q2.4 1.5 4.8 0" fill="none" stroke="#ff4500" strokeWidth="1" strokeLinecap="round" /></>,
  },
  {
    name: 'X',
    bg: '#000',
    glyph: <><path d="M5.2 4.8h3.6l10 14.4h-3.6z" fill="#fff" /><path d="M18.3 4.8h1.5l-6.2 7.1-.8-1.1zM5.7 19.2H4.2l6.4-7.3.8 1.1z" fill="#fff" /></>,
  },
  {
    name: 'YouTube Music',
    bg: '#0f0f0f',
    glyph: <><circle cx="12" cy="12" r="8.6" fill="#ff0033" /><circle cx="12" cy="12" r="4.9" fill="none" stroke="#fff" strokeWidth="1.3" /><path d="M10.7 9.7v4.6l3.9-2.3z" fill="#fff" /></>,
  },
];

export function LovedApps() {
  return (
    <div className="wg-col">
      <Label color="var(--wg-blue)">Most loved apps</Label>
      <ul className="wg-apps" aria-label={APPS.map((a) => a.name).join(', ')}>
        {APPS.map((a) => (
          <li key={a.name} className="wg-app" style={{ background: a.bg }} title={a.name}>
            <svg viewBox="0 0 24 24" aria-hidden="true">{a.glyph}</svg>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** An analog clock on Mumbai time. The hands turn by CSS, started at now. */
export function Clock() {
  const ref = useRef(null);
  useEffect(() => {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date()).reduce((o, p) => ({ ...o, [p.type]: Number(p.value) }), {});
    const sec = parts.second + parts.minute * 60 + (parts.hour % 12) * 3600;
    ref.current.style.setProperty('--t', `-${sec}s`);
  }, []);
  return (
    <div className="wg-clockwrap">
      <div className="wg-clock" ref={ref} aria-hidden="true">
        {[12, 3, 6, 9].map((n) => <span key={n} className={`cn cn${n}`}>{n}</span>)}
        {Array.from({ length: 12 }, (_, i) => <i key={i} style={{ '--r': `${i * 30}deg` }} />)}
        <b className="h-hr" /><b className="h-min" /><b className="h-sec" />
        <span className="clock-pin" />
      </div>
      <span className="clock-city">Mumbai<small>Free anytime</small></span>
    </div>
  );
}

export function Widget({ id, wide, photo, k = 0, onOpen, children }) {
  const cls = `widget-in${photo ? ' is-photo' : ''}`;
  return (
    <div className={`widget wg-${id}${wide ? ' wide' : ''}`} style={{ '--k': k, '--z': (((k * 37) % 7) / 7 + 0.4).toFixed(2) }}>
      {onOpen ? (
        <button
          type="button"
          className={`${cls} is-button`}
          onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); onOpen(id, { x: r.left + r.width / 2, y: r.top + r.height / 2 }); }}
        >
          {children}
        </button>
      ) : <div className={cls}>{children}</div>}
    </div>
  );
}

export default function Widgets({ onOpen, onWins }) {
  const ref = useRef(null);

  // Drift with the pointer, eased, each widget by its own depth.
  useEffect(() => {
    const el = ref.current;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let tx = 0; let ty = 0; let x = 0; let y = 0; let raf = 0;
    const tick = () => {
      x += (tx - x) * 0.06; y += (ty - y) * 0.06;
      el.style.setProperty('--mx', x.toFixed(4));
      el.style.setProperty('--my', y.toFixed(4));
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.0005 ? requestAnimationFrame(tick) : 0;
    };
    const move = (e) => {
      tx = e.clientX / window.innerWidth - 0.5;
      ty = e.clientY / window.innerHeight - 0.5;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => { cancelAnimationFrame(raf); window.removeEventListener('pointermove', move); };
  }, []);

  return (
    <div className="widgets" ref={ref}>
      <Widget id="f1" wide photo k={0} onOpen={onOpen}><PhotoWidget id="f1" src="/life/f1.webp" color="#ff453a" /></Widget>
      <Widget id="wins" k={1} onOpen={onWins}><WinsWidget /></Widget>
      <Widget id="swim" photo k={2} onOpen={onOpen}><PhotoWidget id="swim" src="/life/swimming.webp" color="#64d2ff" /></Widget>
      <Widget id="cricket" photo k={3} onOpen={onOpen}><PhotoWidget id="cricket" src="/life/cricket.webp" color="#ff375f" /></Widget>
      <Widget id="football" photo k={4} onOpen={onOpen}><PhotoWidget id="football" src="/life/football.webp" color="#ff6482" /></Widget>
      <Widget id="movies" wide photo k={5} onOpen={onOpen}><PhotoWidget id="movies" src="/life/movies.webp" color="#bf5af2" /></Widget>
      <Widget id="doom" k={6}><LovedApps /></Widget>
      <Widget id="clock" k={7} onOpen={onOpen}><Clock /></Widget>
      <Widget id="now" wide k={8}><NowWidget /></Widget>
    </div>
  );
}
