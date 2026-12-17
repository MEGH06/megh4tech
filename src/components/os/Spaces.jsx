import { useCallback, useEffect, useRef, useState } from 'react';
import { DESK as SPACES, RANKED } from '../../data/spaces';
import { RESULTS, SUMMARY } from '../../data/results';
import { RESEARCH } from '../../data/programmes';
import { CONTACT } from '../../data/contact';
import { DRIVER } from '../../data/driver';
import { STARTUP_COUNT } from '../../data/startups';
import OSS from '../../data/oss.json';
import { asset } from '../../lib/assets';
import ProjectViz from '../ProjectViz';
import Wallpaper from './Wallpaper';
import MacWindow from './MacWindow';
import Shell from './Shell';

/**
 * Spaces: the desktops you move between after pressing Start, as on a Mac.
 * Each featured project has its own desktop (Safari with the product, Notes
 * with the story, Terminal with the stack); then come all projects in Finder,
 * the wins, open source, research, and a mail window.
 *
 * Move with the arrows on screen, the arrow keys, a sideways swipe on a
 * trackpad, or the tabs along the top. The whole view sinks back slightly as
 * it slides, the way macOS does, and each desktop's windows settle in after
 * it arrives. On a phone it is a native horizontal swipe.
 */

const awardFor = (title) => RESULTS.find((r) => r.project === title);
const host = (url) => { try { return new URL(url).host.replace(/^www\./, ''); } catch { return url; } };
const fmtStars = (n) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : String(n));
const stat = (label) => SUMMARY.find((s) => s.label === label)?.value;

function Safari({ p, drag }) {
  const url = p.demo || p.code;
  const toolbar = (
    <div className="safari-tools">
      <span className="safari-nav" aria-hidden="true">‹ ›</span>
      {url ? (
        <a className="safari-url" href={url} target="_blank" rel="noreferrer">
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 7V5a3 3 0 0 1 6 0v2M4 7h8v6H4z" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
          {host(url)}
        </a>
      ) : <span className="safari-url">{p.title.toLowerCase()}</span>}
      <span className="safari-nav" aria-hidden="true">⤴</span>
    </div>
  );
  return (
    <MacWindow className="win-safari" toolbar={toolbar} drag={drag} label={`${p.title} in Safari`}>
      <div className="safari-page">
        {p.shot ? <img src={asset(p.shot)} alt={`${p.title} screenshot`} fetchPriority="low" decoding="async" />
          : <ProjectViz mode={p.viz} label={p.vizLabel} />}
      </div>
    </MacWindow>
  );
}

function Notes({ p, drag }) {
  const award = awardFor(p.title);
  return (
    <MacWindow className="win-notes" title="Notes" drag={drag}>
      <div className="notes">
        <p className="notes-field">{p.field}</p>
        <h3 className="notes-title">{p.title}</h3>
        {award ? <span className={`os-badge${award.result === 'Winner' ? ' win' : ''}`}>{award.result} · {award.event}</span> : null}
        <p className="notes-blurb">{p.blurb}</p>
        {p.result ? <p className="notes-result">{p.result}</p> : null}
        <div className="notes-actions">
          {p.demo ? <a className="os-btn" href={p.demo} target="_blank" rel="noreferrer">Open live ↗</a> : null}
          {p.code ? <a className="os-btn ghost" href={p.code} target="_blank" rel="noreferrer">Code ↗</a> : null}
          <a className="os-btn ghost" href={`#p-${p.id}`}>Case study</a>
        </div>
      </div>
    </MacWindow>
  );
}

function Term({ p, drag, goTo }) {
  const initial = [
    { k: 'cmd', t: `cat ${p.id}.md`, cwd: 'projects' },
    { k: 'out', t: `Stack: ${p.stack.join(', ')}` },
    { k: 'sys', t: 'This terminal works. Try help, or open github.' },
  ];
  return (
    <MacWindow className="win-term" title={`${p.id}: zsh`} drag={drag}>
      <Shell goTo={goTo} cwd="projects" initial={initial} chips={false} className="shell-mini" />
    </MacWindow>
  );
}

function TerminalApp({ drag, goTo }) {
  return (
    <MacWindow className="win-shell" title="megh: zsh" drag={drag}>
      <Shell goTo={goTo} />
    </MacWindow>
  );
}

const Folder = () => (
  <svg viewBox="0 0 64 52" aria-hidden="true">
    <path d="M4 10a4 4 0 0 1 4-4h14l5 5h29a4 4 0 0 1 4 4v29a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z" fill="#3f8ef5" />
    <path d="M4 17a4 4 0 0 1 4-4h48a4 4 0 0 1 4 4v27a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z" fill="#6cb2ff" />
  </svg>
);

function Finder({ drag }) {
  return (
    <MacWindow className="win-finder" title="Projects" drag={drag}>
      <div className="finder">
        <aside className="finder-side" aria-hidden="true">
          <p>Favourites</p>
          <span className="on">Projects</span><span>Hackathons</span><span>Research</span><span>Open source</span>
        </aside>
        <ul className="finder-grid">
          {RANKED.map((p) => {
            const award = awardFor(p.title);
            const href = p.demo || p.code || `#p-${p.id}`;
            const ext = !href.startsWith('#');
            return (
              <li key={p.id}>
                <a href={href} target={ext ? '_blank' : undefined} rel={ext ? 'noreferrer' : undefined}>
                  <Folder />
                  <span className="f-name">{p.title}</span>
                  <span className="f-meta">{award ? award.result : p.field}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </MacWindow>
  );
}

function Wins({ drag }) {
  const rows = RESULTS.slice(0, 8);
  return (
    <>
      <MacWindow className="win-stats" title="Achievements" drag={drag}>
        <div className="stats-grid">
          <div><strong>{stat('Wins')}</strong><span>hackathon wins</span></div>
          <div><strong>{stat('Podiums')}</strong><span>podium finishes</span></div>
          <div><strong>{stat('People guided')}</strong><span>people mentored</span></div>
          <div><strong>{STARTUP_COUNT}</strong><span>startups built with</span></div>
        </div>
      </MacWindow>
      <MacWindow className="win-list" title="Podiums" drag={drag}>
        <ul className="os-list">
          {rows.map((r) => (
            <li key={`${r.event}-${r.project}`}>
              <span className={`os-badge${r.result === 'Winner' ? ' win' : ''}`}>{r.result}</span>
              <span className="l-main">{r.event}</span>
              <span className="l-side">{r.project}</span>
            </li>
          ))}
        </ul>
      </MacWindow>
    </>
  );
}

function OpenSourceWin({ drag }) {
  const repos = [...new Map(OSS.map((p) => [p.repo, p])).values()]
    .map((r) => ({ ...r, prs: OSS.filter((p) => p.repo === r.repo).length }))
    .sort((a, b) => b.stars - a.stars);
  return (
    <MacWindow className="win-oss" title="github.com/MEGH06" drag={drag}>
      <div className="oss">
        <h3 className="oss-head">{OSS.length} pull requests merged across {repos.length} open-source projects</h3>
        <ul className="oss-repos">
          {repos.map((r) => (
            <li key={r.repo}>
              <a href={r.repoUrl} target="_blank" rel="noreferrer">
                <span className="r-name">{r.repo}</span>
                <span className="r-desc">{r.repoDescription}</span>
                <span className="r-meta">★ {fmtStars(r.stars)} · {r.prs} merged</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </MacWindow>
  );
}

function ResearchWin({ drag }) {
  return (
    <MacWindow className="win-paper" title="Research.pdf" drag={drag}>
      <div className="paper">
        {RESEARCH.map((r) => (
          <article key={r.id}>
            <p className="pp-meta">{[r.where, r.status].filter(Boolean).join(' · ')}</p>
            <h3>{r.title}</h3>
            <p>{r.blurb}</p>
          </article>
        ))}
      </div>
    </MacWindow>
  );
}

function Mail({ drag }) {
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject || 'Hello Megh')}&body=${encodeURIComponent(body)}`;
  return (
    <>
      <MacWindow className="win-mail" title="New Message" drag={drag}>
        <div className="mail">
          <div className="mail-row"><span>To:</span><b>{DRIVER.first} {DRIVER.last} &lt;{CONTACT.email}&gt;</b></div>
          <label className="mail-row"><span>Subject:</span><input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Let’s build something" /></label>
          <textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write a few lines about what you have in mind." rows={6} />
          <div className="mail-foot"><a className="os-btn" href={href}>Send ↗</a></div>
        </div>
      </MacWindow>
      <MacWindow className="win-card" title="Contact" drag={drag}>
        <div className="vcard">
          <div className="v-avatar" aria-hidden="true">{DRIVER.first[0]}{DRIVER.last[0]}</div>
          <h3>{DRIVER.first} {DRIVER.last}</h3>
          <p>{CONTACT.base}</p>
          <ul>
            <li><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></li>
            <li><a href={`tel:${CONTACT.phone.replace(/\s/g, '')}`}>{CONTACT.phone}</a></li>
            <li><a href={CONTACT.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a></li>
            <li><a href={CONTACT.github} target="_blank" rel="noreferrer">GitHub ↗</a></li>
          </ul>
        </div>
      </MacWindow>
    </>
  );
}

export function SpaceBody({ s, drag, goTo }) {
  switch (s.kind) {
    case 'project': return <><Safari p={s.project} drag={drag} /><Notes p={s.project} drag={drag} /><Term p={s.project} drag={drag} goTo={goTo} /></>;
    case 'all': return <Finder drag={drag} />;
    case 'terminal': return <TerminalApp drag={drag} goTo={goTo} />;
    case 'wins': return <Wins drag={drag} />;
    case 'oss': return <OpenSourceWin drag={drag} />;
    case 'research': return <ResearchWin drag={drag} />;
    default: return <Mail drag={drag} />;
  }
}

const Chevron = ({ dir }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d={dir < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

export default function Spaces({ index, setIndex }) {
  const root = useRef(null);
  const view = useRef(null);
  const track = useRef(null);
  const fromScroll = useRef(false);
  const inView = useRef(false);
  const [desk, setDesk] = useState(false);
  const [hint, setHint] = useState(false);
  // Set once the visitor has swiped or used the arrow keys: they know.
  const swiped = useRef(false);
  const autoAt = useRef(0);
  const last = SPACES.length - 1;

  const go = useCallback((i) => setIndex(Math.max(0, Math.min(last, i))), [setIndex, last]);
  // The terminals inside the desktops open other desktops by name.
  const goId = useCallback((id) => { const i = SPACES.findIndex((s) => s.id === id); if (i >= 0) go(i); }, [go]);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 961px)');
    const set = () => setDesk(mq.matches);
    set();
    mq.addEventListener('change', set);
    return () => mq.removeEventListener('change', set);
  }, []);

  // Sink back and come forward as the desktops slide; phones scroll natively.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (desk) {
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        view.current.animate(
          [{ transform: 'scale(1)' }, { transform: 'scale(0.93)', offset: 0.42 }, { transform: 'scale(1)' }],
          { duration: 900, easing: 'cubic-bezier(0.65, 0, 0.25, 1)' },
        );
      }
    } else if (!fromScroll.current) {
      const t = track.current;
      t.scrollTo({ left: index * t.clientWidth, behavior: 'smooth' });
    }
    fromScroll.current = false;
  }, [index, desk]);

  // Keys and sideways swipes, while the desktops are on screen.
  // Keys and sideways swipes, while the desktops are on screen. One swipe
  // moves one desktop: a trackpad keeps sending events for a second or more
  // after the fingers lift, so after a move every further event is ignored
  // until the wheel has been quiet for a moment.
  const idx = useRef(index);
  useEffect(() => { idx.current = index; }, [index]);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { inView.current = e.intersectionRatio > 0.5; }, { threshold: [0, 0.5, 1] });
    io.observe(root.current);
    const onKey = (e) => {
      if (!inView.current || /input|textarea/i.test(document.activeElement?.tagName)) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); swiped.current = true; go(idx.current + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); swiped.current = true; go(idx.current - 1); }
    };
    // Each trackpad gesture is read as sideways or vertical. Hands are not
    // precise, so a swipe that drifts up or down still counts as sideways if
    // it is within about 60 degrees of level, and a scroll that turns sideways
    // part way becomes a swipe. Once sideways, every event of the gesture is
    // the swipe's, momentum tail and its vertical noise included, so the page
    // never creeps. After a move, nothing more happens until the trackpad has
    // been quiet for a moment: one swipe, one desktop.
    // The desktop follows the fingers, the way macOS Spaces does, then
    // either snaps on to the next one (a fifth of the way across, or a quick
    // flick) or springs back. During the drag the slide transition is off.
    let mode = null; let locked = false; let lockedAt = 0; let quiet = 0;
    let acc = 0; let sx = 0; let sy = 0;
    const t = track.current;
    // Drag updates land once per frame, however fast the trackpad reports.
    let want = 0; let frame = 0;
    const paint = () => {
      frame = 0;
      t.style.setProperty('--drag', `${want}px`);
      t.classList.toggle('dragging', want !== 0);
    };
    const setDrag = (px) => {
      want = px;
      if (px === 0) { cancelAnimationFrame(frame); paint(); return; }
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const commit = (dir) => {
      locked = true; lockedAt = performance.now();
      swiped.current = true;
      const to = Math.max(0, Math.min(last, idx.current + dir));
      setDrag(0);
      if (to !== idx.current) go(to);
    };
    const end = () => {
      if (mode === 'x' && !locked) {
        if (Math.abs(acc) > 36) commit(Math.sign(acc)); else setDrag(0);
      }
      const left = locked ? 450 - (performance.now() - lockedAt) : 0;
      if (left > 0) { quiet = window.setTimeout(end, left); return; }
      mode = null; locked = false; acc = 0; sx = 0; sy = 0;
    };
    const onWheel = (e) => {
      if (!desk) return;
      window.clearTimeout(quiet);
      quiet = window.setTimeout(end, 180);
      // Firefox on Windows reports a mouse wheel in lines (or pages), not
      // pixels; bring every wheel to pixels so a notch counts the same.
      const unit = e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? t.clientWidth : 1;
      // A plain mouse has no sideways wheel: Shift + wheel is how Windows
      // scrolls sideways, and some browsers still report it as vertical.
      const swap = e.shiftKey && !e.deltaX;
      const dx = (swap ? e.deltaY : e.deltaX) * unit; const dy = swap ? 0 : e.deltaY * unit;
      sx = sx * 0.8 + dx; sy = sy * 0.8 + dy;
      if (mode === null) {
        if (Math.abs(sx) + Math.abs(sy) < 6) return;
        mode = Math.abs(sx) >= 0.55 * Math.abs(sy) ? 'x' : 'y';
      } else if (mode === 'y' && Math.abs(sx) > 30 && Math.abs(sx) > Math.abs(sy)) {
        mode = 'x';
      }
      if (mode === 'y') return;
      e.preventDefault();
      e.stopPropagation();
      if (locked) return;
      acc += dx;
      const w = t.clientWidth;
      const edge = (acc < 0 && idx.current === 0) || (acc > 0 && idx.current === last);
      const pull = edge ? -Math.sign(acc) * Math.min(80, Math.abs(acc) * 0.25) : -acc;
      setDrag(Math.max(-w, Math.min(w, pull)));
      if (!edge && Math.abs(acc) > Math.max(110, w * 0.2)) commit(Math.sign(acc));
    };
    const el = root.current;
    window.addEventListener('keydown', onKey);
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      io.disconnect(); window.clearTimeout(quiet); cancelAnimationFrame(frame);
      window.removeEventListener('keydown', onKey); el.removeEventListener('wheel', onWheel);
    };
  }, [go, desk, last]);

  // Not everyone knows the desktops swipe. If they sit on screen untouched
  // for about half a minute, they move on by themselves once, with a small
  // trackpad showing the gesture, and keep doing so every half minute until
  // the visitor swipes or uses the arrow keys. Any pointer movement, scroll
  // or key over the desktops restarts the wait, so nothing slides away while
  // someone is reading.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const WAIT = 35000;
    let since = performance.now();
    let step = 0; let hide = 0;
    const poke = () => { since = performance.now(); };
    const el = root.current;
    const evs = ['pointermove', 'pointerdown', 'wheel', 'touchstart', 'focusin'];
    evs.forEach((ev) => el.addEventListener(ev, poke, { passive: true }));
    window.addEventListener('keydown', poke);
    const tick = window.setInterval(() => {
      if (swiped.current || !inView.current || document.hidden || idx.current >= last) { poke(); return; }
      if (performance.now() - since < WAIT) return;
      poke();
      setHint(true);
      step = window.setTimeout(() => { autoAt.current = performance.now(); go(idx.current + 1); }, 900);
      hide = window.setTimeout(() => setHint(false), 3800);
    }, 1000);
    return () => {
      window.clearInterval(tick); window.clearTimeout(step); window.clearTimeout(hide);
      evs.forEach((ev) => el.removeEventListener(ev, poke));
      window.removeEventListener('keydown', poke);
    };
  }, [go, last]);

  // Phone: follow the native swipe.
  const onTrackScroll = () => {
    if (desk) return;
    const t = track.current;
    const i = Math.round(t.scrollLeft / t.clientWidth);
    if (i !== index) {
      if (performance.now() - autoAt.current > 1500) swiped.current = true;
      fromScroll.current = true; setIndex(i);
    }
  };

  return (
    <section className="spaces" id="spaces" ref={root} aria-roledescription="carousel" aria-label="My work, one desktop at a time">
      <Wallpaper className="spaces-wall" />
      <div className="spaces-bar">
        <ol className="spaces-tabs">
          {SPACES.map((s, i) => (
            <li key={s.id}>
              <button type="button" className={i === index ? 'on' : ''} aria-current={i === index ? 'true' : undefined} onClick={() => go(i)}>
                {s.label}
              </button>
            </li>
          ))}
        </ol>
      </div>

      <div className="spaces-view" ref={view}>
        <div className="spaces-track" ref={track} style={{ '--i': index }} onScroll={onTrackScroll}>
          {SPACES.map((s, i) => (
            <div
              className={`space space-${s.kind}${i === index ? ' active' : ''}`}
              key={s.id}
              aria-hidden={desk && i !== index ? 'true' : undefined}
              inert={desk && i !== index ? true : undefined}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${SPACES.length}: ${s.label}`}
            >
              <div className="space-in"><SpaceBody s={s} drag={desk} goTo={goId} /></div>
            </div>
          ))}
        </div>
      </div>

      <button type="button" className="sp-arrow prev" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous desktop"><Chevron dir={-1} /></button>
      <button type="button" className="sp-arrow next" onClick={() => go(index + 1)} disabled={index === last} aria-label="Next desktop"><Chevron dir={1} /></button>
      <div className={`sp-hint${hint ? ' show' : ''}`} aria-hidden="true">
        <span className="sp-pad"><i /><i /></span>
        {desk ? 'Swipe with two fingers' : 'Swipe sideways'}
      </div>
      <p className="spaces-foot">
        <button type="button" className="sp-step" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous desktop"><Chevron dir={-1} /></button>
        <span className="sp-count">{index + 1} / {SPACES.length}</span>
        <button type="button" className="sp-step" onClick={() => go(index + 1)} disabled={index === last} aria-label="Next desktop"><Chevron dir={1} /></button>
        <span className="sp-keys">Swipe, or <kbd>←</kbd><kbd>→</kbd></span>
        <span className="sp-swipe">Swipe for more</span>
      </p>
    </section>
  );
}
