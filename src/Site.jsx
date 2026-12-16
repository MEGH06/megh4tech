import { useEffect, useState } from 'react';
import Nav from './components/Nav';
import Hero from './components/Hero';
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

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Nav onOpenPalette={() => setPalette(true)} />
      <Hero />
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
      </footer>
      {palette ? <Palette onClose={() => setPalette(false)} /> : null}
    </>
  );
}
