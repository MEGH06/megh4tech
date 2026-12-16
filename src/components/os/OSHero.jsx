import { useEffect, useRef, useState } from 'react';
import { DRIVER, DRIVER_ROLES } from '../../data/driver';
import { CONTACT } from '../../data/contact';
import { DESK as SPACES } from '../../data/spaces';
import Wallpaper from './Wallpaper';
import Widgets from './Widgets';
import Board from './Board';
import { hasBoard } from '../../data/boards';
import { BOARD_PHOTOS } from '../../data/boardPhotos';

/**
 * The hero is a Mac desktop. Your name sits on it like the lock screen's
 * clock; the widgets are the things you like. Scrolling pulls the whole
 * screen back, as Mission Control does, and the desktops you can visit appear
 * above it. "Press start" (or Enter) drops you into them.
 */

const today = (d) => d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

export default function OSHero({ onStart, onPick }) {
  const root = useRef(null);
  const [date] = useState(() => today(new Date()));
  const [board, setBoard] = useState(null);
  const openBoard = (id, origin) => { if (hasBoard(id, BOARD_PHOTOS)) setBoard({ id, origin }); };
  const winsAt = SPACES.findIndex((s) => s.id === 'wins');

  // Scroll progress for the zoom-out, as a CSS variable; no re-renders.
  useEffect(() => {
    const el = root.current;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    const update = () => {
      raf = 0;
      const p = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.55)));
      el.style.setProperty('--p', reduce ? (p > 0.5 ? 1 : 0) : p.toFixed(4));
      el.dataset.zoomed = p > 0.6 ? 'true' : 'false';
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, []);

  // Enter starts, while the desktop is what you are looking at.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Enter' || e.metaKey || e.ctrlKey) return;
      if (document.activeElement && document.activeElement !== document.body) return;
      if (window.scrollY > window.innerHeight * 0.6) return;
      e.preventDefault();
      onStart();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onStart]);

  return (
    <header className="os-hero" id="home" ref={root}>
      <div className="os-stage">
        <ol className="mc" aria-label="Desktops">
          <li><button type="button" className="mc-thumb is-here" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}><span className="mc-mini" /><span>Desktop</span></button></li>
          {SPACES.map((s, i) => (
            <li key={s.id}>
              <button type="button" className="mc-thumb" onClick={() => onPick(i)}>
                <span className="mc-mini"><i /><i /></span>
                <span>{s.label}</span>
              </button>
            </li>
          ))}
        </ol>

        <div className="os-screen">
          <Wallpaper />
          <div className="os-desk">
            <div className="lock">
              <p className="lock-date rise" style={{ '--d': '100ms' }}>{date}</p>
              <h1 className="lock-name rise" style={{ '--d': '180ms' }}>{DRIVER.first} {DRIVER.last}</h1>
              <p className="lock-line rise" style={{ '--d': '300ms' }}>
                {DRIVER_ROLES[0].replace(/\s*\/\s*/g, '/')} in {DRIVER.base.split(',')[0]}.<br />
                I build software, mostly around AI.
              </p>
              <p className="lock-links rise" style={{ '--d': '420ms' }}>
                <a href={CONTACT.github} target="_blank" rel="noreferrer">GitHub ↗</a>
                <a href={CONTACT.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
                <a href="#contact">Email</a>
              </p>
            </div>
            <Widgets onOpen={openBoard} onWins={() => onPick(winsAt)} />
            {board ? <Board id={board.id} origin={board.origin} onClose={() => setBoard(null)} /> : null}
          </div>

          <div className="start-wrap">
            <button type="button" className="start-btn" onClick={onStart}>
              <span className="start-glyph" aria-hidden="true">
                <svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor" /></svg>
              </span>
              <span className="start-label">Press start</span>
              <kbd>Enter ↵</kbd>
            </button>
            <span className="start-hint">See my work, one desktop at a time</span>
          </div>
        </div>
      </div>
    </header>
  );
}
