import { Fragment, useEffect, useRef, useState } from 'react';

/**
 * Text that rises word by word from behind a mask. Inside anything marked
 * data-reveal it plays when that element scrolls in; with `now` it plays on
 * load (the hero).
 */
export function Words({ text, now = false, delay = 0, className }) {
  const words = String(text).split(' ');
  return (
    <span className={`words${now ? ' words-now' : ''}${className ? ` ${className}` : ''}`} aria-label={text}>
      {words.map((w, i) => (
        <Fragment key={`${w}-${i}`}>
          <span className="w" aria-hidden="true">
            <span style={{ '--i': i, '--wd': `${delay}ms` }}>{w}</span>
          </span>
          {i < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </span>
  );
}

/**
 * A number that counts up the first time it is seen. Keeps whatever follows
 * the number ("200+" counts to 200 and keeps the plus) and its decimals.
 */
export function CountUp({ value, duration = 1300 }) {
  const str = String(value);
  const m = str.match(/^(\d+(?:\.\d+)?)(.*)$/);
  const ref = useRef(null);
  const [shown, setShown] = useState(() => (m ? `${(0).toFixed((m[1].split('.')[1] || '').length)}${m[2]}` : str));

  useEffect(() => {
    if (!m) return undefined;
    const target = parseFloat(m[1]);
    const dp = (m[1].split('.')[1] || '').length;
    const suffix = m[2];
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      if (reduce) { setShown(str); return; }
      const t0 = performance.now();
      const step = (t) => {
        const k = Math.min(1, (t - t0) / duration);
        const eased = 1 - (1 - k) ** 3;
        setShown(`${(target * eased).toFixed(dp)}${suffix}`);
        if (k < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, { threshold: 0.4 });
    io.observe(ref.current);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  // `m` is derived from `value`; re-run only when the value changes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [str, duration]);

  return <span ref={ref} className="count">{shown}</span>;
}
