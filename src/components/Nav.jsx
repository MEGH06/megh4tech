import { useEffect, useState } from 'react';
import { DRIVER } from '../data/driver';
import { getTheme, toggleTheme } from '../lib/theme';
import { NAV } from '../data/nav';


const Sun = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
);
const Moon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
  </svg>
);

export default function Nav({ onOpenPalette }) {
  const [scrolled, setScrolled] = useState(false);
  const [theme, setThemeState] = useState(getTheme);
  const [active, setActive] = useState(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    const onTheme = (e) => setThemeState(e.detail);
    window.addEventListener('themechange', onTheme);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('themechange', onTheme);
    };
  }, []);

  // Scroll-spy: the section whose top has most recently passed the nav.
  useEffect(() => {
    const els = NAV.map((n) => document.getElementById(n.id)).filter(Boolean);
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

  return (
    <nav className="nav" data-scrolled={scrolled} aria-label="Main">
      <div className="wrap nav-in">
        <a className="brand" href="#home" aria-label={`${DRIVER.first} ${DRIVER.last}, home`}>
          <span className="brand-dot" aria-hidden="true" />
          {DRIVER.first.toLowerCase()} {DRIVER.last.toLowerCase()}
        </a>
        <ul className="nav-links">
          {NAV.map((n) => (
            <li key={n.id}>
              <a href={`#${n.id}`} aria-current={active === n.id ? 'true' : undefined}>{n.label}</a>
            </li>
          ))}
        </ul>
        <div className="nav-tools">
          <button type="button" className="chip" onClick={onOpenPalette} aria-label="Open menu and search">
            <span className="menu-label">Menu</span>
            <kbd>{isMac ? '⌘' : 'Ctrl'} K</kbd>
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          >
            {theme === 'dark' ? <Sun /> : <Moon />}
          </button>
        </div>
      </div>
    </nav>
  );
}
