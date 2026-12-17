import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import MenuBar from './components/os/MenuBar';
import OSHero from './components/os/OSHero';
import Spaces from './components/os/Spaces';
import Wallpaper from './components/os/Wallpaper';
import PhoneHome from './components/os/PhoneHome';
import TerminalWindow from './components/os/TerminalWindow';
import Palette from './components/Palette';
import Contact from './components/Contact';
import {
  About, Education, Experience, Work, Journey, OpenSource, Research, Writing, Skills,
} from './components/Sections';
import { CONTACT } from './data/contact';
import { DESK } from './data/spaces';

/**
 * The site. One page, read top to bottom: who, what he has built, the four
 * years in order, then the detail. No intro screen, no scroll-driven effects —
 * the only motion is the terminal in the hero.
 */
export default function Site() {
  const [palette, setPalette] = useState(false);
  const [space, setSpace] = useState(0);
  const [term, setTerm] = useState(false);
  const closeTerm = useCallback(() => setTerm(false), []);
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
      if (e.ctrlKey && e.key === '`') {
        e.preventDefault();
        setTerm((v) => !v);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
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

  // Chrome and Safari turn a sideways two-finger swipe into Back or Forward,
  // which throws the visitor off the site. Here a sideways swipe only ever
  // moves the desktops, so a sideways wheel that nothing under the pointer
  // can scroll is stopped before the browser sees it.
  useEffect(() => {
    const scrollsX = (el, dx) => {
      for (; el && el !== document.body && el.nodeType === 1; el = el.parentElement) {
        if (el.scrollWidth <= el.clientWidth) continue;
        const o = getComputedStyle(el).overflowX;
        if (o !== 'auto' && o !== 'scroll') continue;
        if (dx < 0 ? el.scrollLeft > 0 : el.scrollLeft + el.clientWidth < el.scrollWidth - 1) return true;
      }
      return false;
    };
    const onWheel = (e) => {
      if (e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      if (!scrollsX(e.target, e.deltaX)) e.preventDefault();
    };
    window.addEventListener('wheel', onWheel, { passive: false });
    return () => window.removeEventListener('wheel', onWheel);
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
      <MenuBar onOpenPalette={() => setPalette(true)} onTerminal={phone ? undefined : () => setTerm((v) => !v)} terminal={term} />
      {term && !phone ? <TerminalWindow onClose={closeTerm} goTo={(id) => toSpaces(Math.max(0, DESK.findIndex((s) => s.id === id)))} /> : null}
      {phone ? <PhoneHome onOpenPalette={() => setPalette(true)} /> : (
        <>
          <OSHero onStart={start} onPick={toSpaces} />
          <Spaces index={space} setIndex={setSpace} />
        </>
      )}
      <div className="page-wall" aria-hidden="true"><Wallpaper className="page-wall-c" still /></div>
      <main id="main">
        <About />
        <Education />
        <Experience />
        <Work />
        <Journey />
        <OpenSource />
        <Research />
        <Writing medium={CONTACT.medium} />
        <Skills />
        <Contact />
      </main>
      {palette ? <Palette onClose={() => setPalette(false)} /> : null}
    </>
  );
}
