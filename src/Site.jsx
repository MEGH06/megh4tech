import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import MenuBar from './components/os/MenuBar';
import OSHero from './components/os/OSHero';
import Spaces from './components/os/Spaces';
import Wallpaper from './components/os/Wallpaper';
import PhoneHome from './components/os/PhoneHome';
import { PHOTOS } from './data/credits';
import { BOARD_PHOTOS } from './data/boardPhotos';
import Palette from './components/Palette';
import Contact from './components/Contact';
import {
  About, Work, Journey, OpenSource, Research, Writing, Education, Skills,
} from './components/Sections';
import { CONTACT } from './data/contact';
import { DRIVER } from './data/driver';

/**
 * The site. One page, read top to bottom: who, what he has built, the four
 * years in order, then the detail. No intro screen, no scroll-driven effects —
 * the only motion is the terminal in the hero.
 */
export default function Site() {
  const [palette, setPalette] = useState(false);
  const [space, setSpace] = useState(0);
  const [phone, setPhone] = useState(() => window.matchMedia('(max-width: 760px)').matches);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 760px)');
    const on = () => setPhone(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  const lenis = useRef(null);

  const toSpaces = useCallback((i) => {
    setSpace(i);
    const top = document.getElementById('spaces').getBoundingClientRect().top + window.scrollY;
    if (lenis.current) lenis.current.scrollTo(top, { duration: 1.4 });
    else window.scrollTo({ top, behavior: 'smooth' });
  }, []);
  const start = useCallback(() => toSpaces(0), [toSpaces]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPalette((v) => !v);
      } else if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement?.tagName)) {
        e.preventDefault();
        setPalette(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Weighted, smooth scrolling on desktop. Phones keep their native scroll,
  // which is already smooth and which people expect to behave natively.
  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduce) return undefined;
    const l = new Lenis({ lerp: 0.1, anchors: { offset: -40 } });
    lenis.current = l;
    let raf = requestAnimationFrame(function loop(t) { l.raf(t); raf = requestAnimationFrame(loop); });
    return () => { cancelAnimationFrame(raf); l.destroy(); lenis.current = null; };
  }, []);

  // Reveal each section once, as it comes into view.
  useEffect(() => {
    const els = document.querySelectorAll('[data-reveal]');
    if (!('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('in')); return undefined; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <MenuBar onOpenPalette={() => setPalette(true)} />
      {phone ? <PhoneHome onOpenPalette={() => setPalette(true)} /> : (
        <>
          <OSHero onStart={start} onPick={toSpaces} />
          <Spaces index={space} setIndex={setSpace} />
        </>
      )}
      <div className="page-wall" aria-hidden="true"><Wallpaper className="page-wall-c" still /></div>
      <main id="main">
        <About />
        <Work />
        <Journey />
        <OpenSource />
        <Research />
        <Writing medium={CONTACT.medium} />
        <Education />
        <Skills />
        <Contact />
      </main>
      <footer className="footer">
        <div className="wrap footer-in">
          <span>© {new Date().getFullYear()} {DRIVER.first} {DRIVER.last}</span>
          <span>Press ⌘K to search · built by hand in Mumbai</span>
        </div>
        <p className="wrap credits">
          Photos from Wikimedia Commons:{' '}
          {[...Object.values(PHOTOS), ...Object.values(BOARD_PHOTOS)].filter((c) => c.url).map((c, i, a) => (
            <span key={c.url}>
              <a href={c.url} target="_blank" rel="noreferrer">{c.title}</a>, {c.by} ({c.licence}){i < a.length - 1 ? '; ' : '.'}
            </span>
          ))}
          {Object.values(BOARD_PHOTOS).some((c) => !c.url) ? ' Film posters and match photos belong to their owners.' : null}
        </p>
      </footer>
      {palette ? <Palette onClose={() => setPalette(false)} /> : null}
    </>
  );
}
