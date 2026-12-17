import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { DRIVER, DRIVER_ROLES } from '../../data/driver';
import { CONTACT } from '../../data/contact';
import { SPACES, RANKED } from '../../data/spaces';
import { toggleTheme } from '../../lib/theme';
import Wallpaper from './Wallpaper';
import { SpaceBody } from './Spaces';
import { ExperienceList } from '../Sections';
import Board from './Board';
import { hasBoard } from '../../data/boards';
import { BOARD_PHOTOS } from '../../data/boardPhotos';
import {
  Widget, PhotoWidget, WinsWidget, NowWidget, ScreenTime, Clock,
} from './Widgets';

/**
 * On a phone the hero is an iPhone home screen: the name where the clock
 * would be, pages of widgets and apps you swipe between, a dock. Tapping an
 * app opens it full screen, growing out of its icon the way iOS does; the
 * bar at the bottom (or Escape) sends it home again.
 *
 * Icons use iOS's dark style: a near-black tile with one coloured glyph.
 */

const G = {
  forge: <path d="M5 15h10l3-4H9l-1-3H4l1 3zM8 15v4M14 15v4M6 19h10" />,
  fincognia: <><path d="M4 18 9 12l4 3 7-8" /><path d="M15 7h5v5" /></>,
  lawtune: <><path d="M12 4v16M7 20h10M5 8h14" /><path d="M5 8l-2 6a3 3 0 0 0 4 0zM19 8l-2 6a3 3 0 0 0 4 0z" /></>,
  litagent: <><path d="M5 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H5zM19 5h-6" /><path d="M19 5v12h-6" /></>,
  all: <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />,
  terminal: <><path d="M6 8l4 4-4 4" /><path d="M12 16h6" /></>,
  experience: <><rect x="3" y="7" width="18" height="13" rx="2.5" /><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 13h18" /></>,
  wins: <><path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M9 20h6" /></>,
  oss: <><circle cx="7" cy="6" r="2" /><circle cx="7" cy="18" r="2" /><circle cx="17" cy="9" r="2" /><path d="M7 8v8M17 11c0 3-4 3-8 5" /></>,
  papers: <><path d="M7 3h7l4 4v14H7z" /><path d="M14 3v4h4M10 12h5M10 16h5" /></>,
  mail: <><rect x="3" y="6" width="18" height="12" rx="2" /><path d="m4 7 8 6 8-6" /></>,
  phone: <path d="M6 3h3l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2" />,
  linkedin: <><path d="M7 10v8M7 6.5v.01M11 18v-5a2.5 2.5 0 0 1 5 0v5M11 10v8" /></>,
  github: <path d="M9 19c-4 1.3-4-2-6-2.5M15 21v-3.4a3 3 0 0 0-.8-2.3c2.7-.3 5.5-1.3 5.5-6A4.6 4.6 0 0 0 18.4 6a4.3 4.3 0 0 0-.1-3.2s-1-.3-3.4 1.3a11.6 11.6 0 0 0-6 0C6.5 2.5 5.5 2.8 5.5 2.8A4.3 4.3 0 0 0 5.4 6 4.6 4.6 0 0 0 4.2 9.3c0 4.6 2.8 5.6 5.5 6a3 3 0 0 0-.8 2.3V21" />,
  writing: <><path d="M5 19l1-4L16 5l3 3L9 18z" /><path d="M14 7l3 3" /></>,
  search: <><circle cx="11" cy="11" r="6" /><path d="m20 20-4-4" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" /></>,
};

const TINT = {
  forge: '#ff9f0a', fincognia: '#30d158', lawtune: '#ffd60a', litagent: '#64d2ff', all: '#0a84ff',
  terminal: '#e5e5ea', experience: '#c8a27a', wins: '#ffd60a', oss: '#bf5af2', papers: '#ff6482', mail: '#0a84ff',
  phone: '#30d158', linkedin: '#64a8ff', github: '#e5e5ea', writing: '#ff9f0a', search: '#e5e5ea', settings: '#aeaeb2',
};

const LABEL = {
  all: 'Projects', terminal: 'Terminal', experience: 'Experience', wins: 'Wins', oss: 'GitHub', papers: 'Research', mail: 'Mail',
  phone: 'Phone', linkedin: 'LinkedIn', github: 'GitHub', writing: 'Writing', search: 'Search', settings: 'Settings',
};

function Icon({ id }) {
  return (
    <span className="ios-icon" style={{ '--tint': TINT[id] }}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{G[id]}</svg>
    </span>
  );
}

function App({ id, label, onOpen, href, dock }) {
  const inner = <><Icon id={id} />{dock ? null : <span className="ios-name">{label}</span>}</>;
  if (href) {
    return <a className="ios-app" href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" aria-label={label}>{inner}</a>;
  }
  return <button type="button" className="ios-app" onClick={(e) => onOpen(id, e.currentTarget.querySelector('.ios-icon'))} aria-label={label}>{inner}</button>;
}

/** The open app: grows out of its icon, and shrinks back into it. */
function Sheet({ app, origin, onClose, goTo }) {
  const ref = useRef(null);
  const [phase, setPhase] = useState('from');
  const space = SPACES.find((s) => s.id === app);
  const title = space?.kind === 'project' ? space.project.title : (LABEL[app] ?? space?.label);

  const fromTransform = useCallback(() => {
    if (!origin) return 'translate3d(0, 40px, 0) scale(0.92)';
    const vw = window.innerWidth; const vh = window.innerHeight;
    return `translate3d(${origin.left}px, ${origin.top}px, 0) scale(${origin.width / vw}, ${origin.height / vh})`;
  }, [origin]);

  useLayoutEffect(() => {
    const el = ref.current;
    el.style.transform = fromTransform();
    const r = requestAnimationFrame(() => requestAnimationFrame(() => setPhase('open')));
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    const onKey = (e) => { if (e.key === 'Escape') setPhase('closing'); };
    window.addEventListener('keydown', onKey);
    return () => { cancelAnimationFrame(r); document.documentElement.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [fromTransform]);

  useEffect(() => {
    const el = ref.current;
    if (phase === 'open') el.style.transform = 'none';
    if (phase === 'closing') {
      el.style.transform = fromTransform();
      const done = () => onClose();
      el.addEventListener('transitionend', done, { once: true });
      const t = window.setTimeout(done, 700);
      return () => { el.removeEventListener('transitionend', done); window.clearTimeout(t); };
    }
    return undefined;
  }, [phase, fromTransform, onClose]);

  // Swipe up from the bottom bar to go home.
  const startY = useRef(null);
  const onBarDown = (e) => { startY.current = e.clientY; };
  const onBarUp = (e) => { if (startY.current !== null && startY.current - e.clientY > -5) setPhase('closing'); startY.current = null; };

  return (
    <div className={`ios-sheet is-${phase}`} ref={ref} role="dialog" aria-modal="true" aria-label={title}>
      <div className="ios-sheet-in">
        <header className="ios-sheet-head">
          <button type="button" className="ios-back" onClick={() => setPhase('closing')}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
            Home
          </button>
          <h2>{title}</h2>
        </header>
        <div className="ios-sheet-body">
          {space ? <div className="space active"><div className="space-in"><SpaceBody s={space} drag={false} goTo={goTo} /></div></div> : null}
          {app === 'experience' ? <div className="ios-exp"><ExperienceList /></div> : null}
        </div>
      </div>
      <button type="button" className="ios-homebar" aria-label="Go home" onPointerDown={onBarDown} onPointerUp={onBarUp} onClick={() => setPhase('closing')}><span /></button>
    </div>
  );
}

const today = (d) => d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

export default function PhoneHome({ onOpenPalette }) {
  const [open, setOpen] = useState(null);
  const [board, setBoard] = useState(null);
  const openBoard = (id, origin) => { if (hasBoard(id, BOARD_PHOTOS)) setBoard({ id, origin }); };
  const [page, setPage] = useState(0);
  const [date] = useState(() => today(new Date()));
  const pages = useRef(null);
  const projects = RANKED.slice(0, 4).map((p) => p.id);

  const openApp = useCallback((id, iconEl) => {
    if (id === 'search') { onOpenPalette(); return; }
    if (id === 'settings') { toggleTheme(); return; }
    const r = iconEl?.getBoundingClientRect();
    setOpen({ id, origin: r ? { left: r.left, top: r.top, width: r.width, height: r.height } : null });
  }, [onOpenPalette]);

  const goTo = useCallback((id) => { if (SPACES.some((s) => s.id === id)) setOpen({ id, origin: null }); }, []);

  const onPages = () => {
    const el = pages.current;
    const p = Math.round(el.scrollLeft / el.clientWidth);
    if (p !== page) setPage(p);
  };

  const label = (id) => {
    const s = SPACES.find((x) => x.id === id);
    return s?.kind === 'project' ? s.project.title : (LABEL[id] ?? s?.label);
  };

  return (
    <header className="ios" id="home">
      <Wallpaper />
      <div className="ios-top">
        <p className="ios-date">{date}</p>
        <h1 className="ios-name-big">{DRIVER.first} {DRIVER.last}</h1>
        <p className="ios-role">{DRIVER_ROLES[0].replace(/\s*\/\s*/g, '/')} · {DRIVER.base.split(',')[0]}</p>
      </div>

      <div className="ios-pages" ref={pages} onScroll={onPages}>
        <section className="ios-page" aria-label="Home screen, page 1">
          <div className="ios-widgets">
            <Widget id="wins" k={0} onOpen={() => openApp('wins')}><WinsWidget /></Widget>
            <Widget id="f1" photo k={1} onOpen={openBoard}><PhotoWidget id="f1" src="/life/f1-sq.webp" color="#ff453a" /></Widget>
          </div>
          <div className="ios-grid">
            {projects.map((id) => <App key={id} id={id} label={label(id)} onOpen={openApp} />)}
            {['all', 'experience', 'oss', 'papers'].map((id) => <App key={id} id={id} label={label(id)} onOpen={openApp} />)}
          </div>
        </section>
        <section className="ios-page" aria-label="Home screen, page 2">
          <div className="ios-widgets">
            <Widget id="cricket" photo k={0} onOpen={openBoard}><PhotoWidget id="cricket" src="/life/cricket.webp" color="#ff375f" /></Widget>
            <Widget id="football" photo k={1} onOpen={openBoard}><PhotoWidget id="football" src="/life/football.webp" color="#ff6482" /></Widget>
            <Widget id="swim" photo k={2} onOpen={openBoard}><PhotoWidget id="swim" src="/life/swimming.webp" color="#64d2ff" /></Widget>
            <Widget id="movies" photo k={3} onOpen={openBoard}><PhotoWidget id="movies" src="/life/movies-sq.webp" color="#bf5af2" /></Widget>
          </div>
        </section>
        <section className="ios-page" aria-label="Home screen, page 3">
          <div className="ios-widgets">
            <Widget id="doom" k={0} onOpen={openBoard}><ScreenTime /></Widget>
            <Widget id="clock" k={1} onOpen={openBoard}><Clock /></Widget>
            <Widget id="now" wide k={2}><NowWidget /></Widget>
            {board ? <Board id={board.id} origin={board.origin} onClose={() => setBoard(null)} /> : null}
          </div>
          <div className="ios-grid">
            <App id="terminal" label="Terminal" onOpen={openApp} />
            <App id="writing" label="Writing" href={CONTACT.medium} />
            <App id="search" label="Search" onOpen={openApp} />
            <App id="settings" label="Settings" onOpen={openApp} />
          </div>
        </section>
      </div>

      <div className="ios-dots" aria-hidden="true">{[0, 1, 2].map((i) => <i key={i} className={i === page ? 'on' : ''} />)}</div>

      <nav className="ios-dock" aria-label="Dock">
        <App id="phone" label="Call" href={`tel:${CONTACT.phone.replace(/\s/g, '')}`} dock />
        <App id="mail" label="Mail" onOpen={openApp} dock />
        <App id="linkedin" label="LinkedIn" href={CONTACT.linkedin} dock />
        <App id="github" label="GitHub" href={CONTACT.github} dock />
      </nav>

      {open ? <Sheet key={open.id + (open.origin ? 'i' : 'g')} app={open.id} origin={open.origin} onClose={() => setOpen(null)} goTo={goTo} /> : null}
    </header>
  );
}
