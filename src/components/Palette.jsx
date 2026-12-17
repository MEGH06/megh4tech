import { useEffect, useMemo, useRef, useState } from 'react';
import { PROJECTS } from '../data/projects';
import { RESULTS } from '../data/results';
import { CONTACT } from '../data/contact';
import { NAV } from '../data/nav';
import { toggleTheme } from '../lib/theme';

/**
 * ⌘K. Navigation as a command line, and on a phone it is the menu.
 *
 * Everything it lists is read from the data the page renders from, so adding
 * a project adds it here too. It navigates rather than answering — choosing a
 * project scrolls to it on the page and marks it.
 */
function buildIndex() {
  const out = [];
  NAV.forEach((n) => out.push({ group: 'Go to', id: `s-${n.id}`, label: n.label, target: n.id }));
  [{ id: 'about', label: 'About' }, { id: 'education', label: 'Education' }, { id: 'skills', label: 'Skills' }]
    .forEach((n) => out.push({ group: 'Go to', id: `s-${n.id}`, label: n.label, target: n.id }));
  [...PROJECTS].sort((a, b) => a.pos - b.pos).forEach((p) => out.push({
    group: 'Projects', id: `p-${p.id}`, label: p.title, hint: p.field, target: `p-${p.id}`, flash: true,
  }));
  RESULTS.filter((r) => r.project).forEach((r) => out.push({
    group: 'Hackathons', id: `r-${r.round}`, label: r.event, hint: `${r.result}, ${r.project}`, target: 'hackathons',
  }));
  out.push({ group: 'Links', id: 'mail', label: 'Email', hint: CONTACT.email, href: `mailto:${CONTACT.email}` });
  out.push({ group: 'Links', id: 'gh', label: 'GitHub', hint: 'github.com/MEGH06', href: CONTACT.github });
  out.push({ group: 'Links', id: 'li', label: 'LinkedIn', hint: 'profile', href: CONTACT.linkedin });
  out.push({ group: 'Links', id: 'md', label: 'Medium', hint: 'writing', href: CONTACT.medium });
  out.push({ group: 'Settings', id: 'theme', label: 'Toggle light / dark theme', action: () => toggleTheme() });
  return out;
}

const norm = (s) => String(s ?? '').toLowerCase();

/** Mounted only while open, so every opening starts from a clean query. */
export default function Palette({ onClose }) {
  const index = useMemo(() => buildIndex(), []);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const input = useRef(null);
  const list = useRef(null);

  const results = useMemo(() => {
    const t = norm(q).trim();
    if (!t) return index;
    return index
      .map((it) => {
        const l = norm(it.label); const h = norm(it.hint);
        const score = l.startsWith(t) ? 3 : l.includes(t) ? 2 : h.includes(t) ? 1 : 0;
        return { it, score };
      })
      .filter((r) => r.score)
      .sort((a, b) => b.score - a.score)
      .map((r) => r.it);
  }, [q, index]);

  useEffect(() => {
    const prev = document.activeElement;
    const t = window.setTimeout(() => input.current?.focus(), 10);
    document.documentElement.style.overflow = 'hidden';
    return () => {
      window.clearTimeout(t);
      document.documentElement.style.overflow = '';
      prev?.focus?.();
    };
  }, []);

  useEffect(() => {
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [sel]);

  const run = (it) => {
    onClose();
    if (it.action) { it.action(); return; }
    if (it.href) {
      if (it.href.startsWith('mailto:')) window.location.href = it.href;
      else window.open(it.href, '_blank', 'noopener');
      return;
    }
    const el = document.getElementById(it.target);
    if (!el) return;
    window.setTimeout(() => {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (it.flash) {
        el.dataset.found = 'true';
        window.setTimeout(() => { delete el.dataset.found; }, 2200);
      }
    }, 20);
  };

  const onKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(results.length - 1, s + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); }
    else if (e.key === 'Enter' && results[sel]) { e.preventDefault(); run(results[sel]); }
    else if (e.key === 'Escape') { e.preventDefault(); onClose(); }
  };

  let lastGroup = null;
  return (
    <div className="palette-scrim" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="palette" role="dialog" aria-modal="true" aria-label="Search the site">
        <div className="palette-input">
          <span aria-hidden="true">❯</span>
          <input
            ref={input}
            value={q}
            onChange={(e) => { setQ(e.target.value); setSel(0); }}
            onKeyDown={onKey}
            placeholder="Search projects, hackathons, sections…"
            aria-label="Search"
            aria-controls="palette-list"
            aria-activedescendant={results[sel] ? `pi-${results[sel].id}` : undefined}
            autoComplete="off"
            spellCheck="false"
          />
        </div>
        <ul className="palette-list" id="palette-list" role="listbox" ref={list}>
          {results.length ? results.map((it, i) => {
            const header = it.group !== lastGroup ? it.group : null;
            lastGroup = it.group;
            return [
              header ? <li key={`g-${header}`} className="palette-group" role="presentation">{header}</li> : null,
              <li
                key={it.id}
                id={`pi-${it.id}`}
                role="option"
                aria-selected={i === sel}
                className="palette-item"
                onMouseMove={() => setSel(i)}
                onClick={() => run(it)}
              >
                {it.label}
                {it.hint ? <small>{it.hint}</small> : null}
              </li>,
            ];
          }) : <li className="palette-group">Nothing matches “{q}”.</li>}
        </ul>
        <div className="palette-foot" aria-hidden="true">
          <span>↑↓ move</span><span>↵ open</span><span>esc close</span>
        </div>
      </div>
    </div>
  );
}
