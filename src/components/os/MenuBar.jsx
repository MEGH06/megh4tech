import { useEffect, useState } from 'react';
import { DRIVER } from '../../data/driver';
import { getTheme, toggleTheme } from '../../lib/theme';

const LINKS = [
  { href: '#spaces', label: 'Projects' },
  { href: '#experience', label: 'Experience' },
  { href: '#hackathons', label: 'Hackathons' },
  { href: '#open-source', label: 'Open source' },
  { href: '#research', label: 'Research' },
  { href: '#writing', label: 'Writing' },
  { href: '#contact', label: 'Contact' },
];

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
const Search = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
    <circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" />
  </svg>
);

const Prompt = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="2.5" y="4" width="19" height="16" rx="3.5" /><path d="m7 9.5 3 2.5-3 2.5M12.5 15h4.5" />
  </svg>
);

// Shortcut names as this computer writes them: ⌘ on a Mac, Ctrl elsewhere.
const MAC = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/i.test(navigator.userAgentData?.platform || navigator.platform || '');

const clock = (d) => `${d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}  ${d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;

/** The menu bar: white and outlined by day, dark by night, always on top. */
export default function MenuBar({ onOpenPalette, onTerminal, terminal = false }) {
  const [theme, setThemeState] = useState(getTheme);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 15000);
    const onTheme = (e) => setThemeState(e.detail);
    window.addEventListener('themechange', onTheme);
    return () => { window.clearInterval(t); window.removeEventListener('themechange', onTheme); };
  }, []);

  return (
    <nav className="menubar" aria-label="Main">
      <a className="mb-brand" href="#home">
        <svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2" y="2" width="16" height="16" rx="5" fill="currentColor" /><path d="M6 13V7l4 4 4-4v6" fill="none" stroke="var(--mb-bg)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
        {DRIVER.first} {DRIVER.last}
      </a>
      <ul className="mb-menus">
        {LINKS.map((l) => <li key={l.href}><a href={l.href}>{l.label}</a></li>)}
      </ul>
      <div className="mb-right">
        {onTerminal ? (
          <button type="button" className={`mb-btn mb-term${terminal ? ' on' : ''}`} onClick={onTerminal} aria-pressed={terminal} aria-label={`Terminal (${MAC ? '⌃' : 'Ctrl+'}\`)`}>
            <Prompt /><span>Terminal</span>
          </button>
        ) : null}
        <button type="button" className="mb-btn" onClick={onOpenPalette} aria-label={`Search and menu (${MAC ? '⌘K' : 'Ctrl+K'})`}><Search /></button>
        <button type="button" className="mb-btn" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'day' : 'night'}`}>
          {theme === 'dark' ? <Sun /> : <Moon />}
        </button>
        <time className="mb-clock" dateTime={now.toISOString()}>{clock(now)}</time>
      </div>
    </nav>
  );
}
