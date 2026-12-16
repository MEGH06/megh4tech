import { useEffect, useMemo, useRef, useState } from 'react';
import { DRIVER, DRIVER_ROLES } from '../data/driver';
import { RESULTS, SUMMARY } from '../data/results';
import { RESEARCH } from '../data/programmes';
import { COLS, ROWS, LUM, DEPTH } from '../data/portrait';

/**
 * The hero's one flourish: a terminal that types a few true lines about Megh,
 * then draws his portrait in ASCII, turning in 3D.
 *
 * No WebGL, no library, no image download. The portrait is a small grid of
 * brightness and depth (data/portrait.js), turned and z-buffered into a
 * character grid each frame. The window itself tilts toward the pointer on
 * desktop.
 *
 * Every line it prints is read from the data files, so it cannot say anything
 * the rest of the page does not.
 */

const SHADE = ' .:-=+*#%@';

/**
 * The portrait as a point cloud: one point per cell, with brightness from LUM
 * and depth from DEPTH (a dome over the silhouette). Turning it about the
 * vertical axis and z-buffering it back into the grid is what gives a flat
 * photo some volume.
 */
function buildPortrait() {
  const pts = [];
  const cx = (COLS - 1) / 2;
  for (let y = 0; y < ROWS; y += 1) {
    const lr = LUM[y]; const dr = DEPTH[y];
    for (let x = 0; x < lr.length; x += 1) {
      if (lr[x] === ' ') continue;
      // Two samples per cell across, so turning it does not open gaps.
      for (const off of [-0.25, 0.25]) {
        pts.push(x - cx + off, y, (dr.charCodeAt(x) - 48) * 1.8, lr.charCodeAt(x) - 48);
      }
    }
  }
  return new Float32Array(pts);
}

function renderPortrait(cloud, yaw, light, out, zbuf) {
  out.fill(32);
  zbuf.fill(-1e9);
  const c = Math.cos(yaw); const s = Math.sin(yaw);
  const cx = (COLS - 1) / 2;
  for (let i = 0; i < cloud.length; i += 4) {
    const x = cloud[i]; const y = cloud[i + 1]; const z = cloud[i + 2];
    const xr = x * c + z * s;
    const zr = -x * s + z * c;
    const xp = Math.round(cx + xr);
    if (xp < 0 || xp >= COLS) continue;
    const idx = y * (COLS + 1) + xp;
    if (zr <= zbuf[idx]) continue;
    zbuf[idx] = zr;
    const l = cloud[i + 3];
    // Dark ground: bright skin is dense ink. Light ground: invert, like print.
    out[idx] = SHADE.charCodeAt(light ? 9 - l : l);
  }
  for (let r = 0; r < ROWS; r += 1) out[r * (COLS + 1) + COLS] = 10;
  return String.fromCharCode.apply(null, out);
}

function useScript() {
  return useMemo(() => {
    const wins = RESULTS.filter((r) => r.result === 'Winner')
      .map((r) => (r.project || r.event).toLowerCase().replace(/[^a-z0-9]+/g, '-'));
    const winCount = SUMMARY.find((s) => s.label === 'Wins')?.value ?? wins.length;
    const more = winCount - wins.length;
    const now = RESEARCH.find((r) => r.status === 'Ongoing');
    return [
      { cmd: 'whoami', out: `${DRIVER.first} ${DRIVER.last}, ${DRIVER_ROLES[0].replace(/\s*\/\s*/g, '/').toLowerCase()}, ${DRIVER.base.split(',')[0].toLowerCase()}` },
      { cmd: 'cat now.txt', out: now ? `${now.title.toLowerCase()}: ${now.blurb.split('. ').pop().replace(/\.$/, '').toLowerCase()}` : '' },
      { cmd: 'ls wins/', out: `${wins.join('  ')}${more > 0 ? `  +${more}` : ''}` },
      { cmd: 'cat megh.jpg | ascii --3d', out: null },
    ].filter(Boolean);
  }, []);
}

export default function Terminal() {
  const script = useScript();
  const reduce = typeof window !== 'undefined'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // How much of the script has been typed: [line index, characters of its cmd].
  const [pos, setPos] = useState(() => (reduce ? [script.length, 0] : [0, 0]));
  const done = pos[0] >= script.length - 1 && pos[1] >= script[script.length - 1].cmd.length;
  const showKnot = done || pos[0] >= script.length;

  const stage = useRef(null);
  const term = useRef(null);
  const pre = useRef(null);

  // Typing.
  useEffect(() => {
    if (reduce || pos[0] >= script.length) return undefined;
    const [i, c] = pos;
    const line = script[i];
    let delay;
    let next;
    if (c < line.cmd.length) {
      delay = i === 0 && c === 0 ? 500 : 28 + Math.random() * 40;
      next = [i, c + 1];
    } else if (i < script.length - 1) {
      delay = 380;
      next = [i + 1, 0];
    } else {
      return undefined;
    }
    const t = window.setTimeout(() => setPos(next), delay);
    return () => window.clearTimeout(t);
  }, [pos, script, reduce]);

  // The portrait. Turns gently, and with the page as you scroll past it.
  // Runs only while visible, and only when the tab is.
  useEffect(() => {
    if (!showKnot || !pre.current) return undefined;
    const cloud = buildPortrait();
    const out = new Uint8Array((COLS + 1) * ROWS);
    const zbuf = new Float32Array((COLS + 1) * ROWS);
    const isLight = () => document.documentElement.getAttribute('data-theme') === 'light';
    let raf = 0; let last = 0; let visible = true; let t0 = 0;
    const yawAt = (t) => Math.sin(t * 0.0005) * 0.16 + Math.min(0.32, window.scrollY * 0.0006);
    const paint = (t) => { pre.current.textContent = renderPortrait(cloud, yawAt(t), isLight(), out, zbuf); };
    const draw = (t) => {
      raf = requestAnimationFrame(draw);
      if (t - last < 40) return; // 25fps is plenty for ASCII
      last = t;
      if (!t0) t0 = t;
      paint(t - t0);
    };
    paint(0);
    const onTheme = () => paint(last - t0);
    window.addEventListener('themechange', onTheme);
    if (reduce) return () => window.removeEventListener('themechange', onTheme);
    const start = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(draw); };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); else stop(); });
    io.observe(pre.current);
    const vis = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', vis);
    start();
    return () => {
      stop(); io.disconnect();
      document.removeEventListener('visibilitychange', vis);
      window.removeEventListener('themechange', onTheme);
    };
  }, [showKnot, reduce]);

  // Tilt toward the pointer — desktop, fine pointer, motion allowed.
  useEffect(() => {
    const el = term.current;
    if (!el || reduce || !window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 961px)').matches) return undefined;
    let raf = 0;
    const move = (e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = stage.current.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / window.innerWidth;
        const dy = (e.clientY - (r.top + r.height / 2)) / window.innerHeight;
        el.dataset.live = 'true';
        el.style.setProperty('--ry', `${(-5 + dx * 10).toFixed(2)}deg`);
        el.style.setProperty('--rx', `${(3 - dy * 6).toFixed(2)}deg`);
      });
    };
    const leave = () => {
      el.dataset.live = 'false';
      el.style.removeProperty('--rx');
      el.style.removeProperty('--ry');
    };
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', leave);
    };
  }, [reduce]);

  return (
    <div className="term-stage" ref={stage}>
      <div className="term" ref={term} role="img" aria-label={`Terminal: ${script.filter((l) => l.out).map((l) => l.out).join('. ')}. ASCII portrait of ${DRIVER.first}.`}>
        <div className="term-bar" aria-hidden="true">
          <i /><i /><i />
          <span className="term-title">megh@mumbai: ~</span>
        </div>
        <div className="term-body" aria-hidden="true">
          {script.map((line, i) => {
            if (i > pos[0]) return null;
            const typed = i < pos[0] ? line.cmd : line.cmd.slice(0, pos[1]);
            const complete = i < pos[0] || (typed === line.cmd && (i < script.length - 1 || done));
            const cursorHere = !reduce && i === Math.min(pos[0], script.length - 1) && !(line.out === null && complete);
            return (
              <div key={line.cmd}>
                <div className="term-line">
                  <span className="p">❯ </span>
                  <span className="c">{typed}</span>
                  {cursorHere ? <span className="caret" /> : null}
                </div>
                {complete && line.out ? <div className="term-out">{line.out}</div> : null}
              </div>
            );
          })}
          {showKnot ? <pre className="ascii" ref={pre} /> : null}
        </div>
      </div>
    </div>
  );
}
