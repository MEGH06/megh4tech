import { useEffect, useMemo, useRef, useState } from 'react';
import { DRIVER, DRIVER_ROLES } from '../data/driver';
import { RESULTS, SUMMARY } from '../data/results';
import { RESEARCH } from '../data/programmes';

/**
 * A small terminal card in the hero that types a few true lines about Megh.
 * The window tilts toward the pointer on desktop.
 *
 * Every line it prints is read from the data files, so it cannot say anything
 * the rest of the page does not.
 */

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

  const stage = useRef(null);
  const term = useRef(null);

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
      <div className="term" ref={term} role="img" aria-label={`Terminal: ${script.filter((l) => l.out).map((l) => l.out).join('. ')}`}>
        <div className="term-bar" aria-hidden="true">
          <i /><i /><i />
          <span className="term-title">megh@mumbai: ~</span>
        </div>
        <div className="term-body" aria-hidden="true">
          {script.map((line, i) => {
            if (i > pos[0]) return null;
            const typed = i < pos[0] ? line.cmd : line.cmd.slice(0, pos[1]);
            const complete = i < pos[0] || (typed === line.cmd && (i < script.length - 1 || done));
            const cursorHere = !reduce && i === Math.min(pos[0], script.length - 1) && !(complete && line.out);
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
          {done && !reduce ? (
            <div className="term-line"><span className="p">❯ </span><span className="caret" /></div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
