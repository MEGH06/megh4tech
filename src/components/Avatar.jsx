import { useEffect, useRef } from 'react';

/**
 * A doodle of Megh, drawn from his photos: messy dark hair, black rectangular
 * glasses, the big grin, a blue tee.
 *
 * The 3D is parallax, not geometry. Each layer moves by a different amount
 * toward the pointer — ears least (and the opposite way), then the head, the
 * hair, and the face most — so the head reads as turning. The eyes follow on
 * their own, and he blinks. On touch screens he sways gently instead. Plain
 * SVG and one animation loop; nothing to download.
 */

const INK = '#1a1714';
const SKIN = '#e2a77f';
const SKIN_SHADE = '#cf8f68';
const HAIR = '#2b1e18';
const SHIRT = '#1f52cc';
const SHIRT_SHADE = '#173f9e';

export default function Avatar() {
  const root = useRef(null);
  const L = {
    head: useRef(null), face: useRef(null), hair: useRef(null),
    earL: useRef(null), earR: useRef(null), pupils: useRef(null),
    eyes: useRef(null), body: useRef(null),
  };

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return undefined;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    let tx = 0; let ty = 0; // target, -1..1
    let x = 0; let y = 0;   // eased
    let raf = 0; let visible = true;
    let nextBlink = performance.now() + 2200;
    let blinkUntil = 0;

    const set = (ref, t) => { if (ref.current) ref.current.setAttribute('transform', t); };

    const onMove = (e) => {
      const r = root.current.getBoundingClientRect();
      const cx = r.left + r.width / 2; const cy = r.top + r.height * 0.42;
      tx = Math.max(-1, Math.min(1, (e.clientX - cx) / (window.innerWidth * 0.45)));
      ty = Math.max(-1, Math.min(1, (e.clientY - cy) / (window.innerHeight * 0.45)));
    };

    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      if (!fine) {
        // Touch: a slow sway, and a small nod as the page scrolls.
        tx = Math.sin(now / 1800) * 0.45;
        ty = Math.sin(now / 2600) * 0.2 + Math.min(0.4, window.scrollY / 900);
      }
      x += (tx - x) * 0.09; y += (ty - y) * 0.09;

      set(L.body, `translate(${x * 3} 0)`);
      set(L.head, `translate(${x * 7} ${y * 4}) rotate(${x * 4} 200 230)`);
      set(L.hair, `translate(${x * 4} ${y * 2})`);
      set(L.face, `translate(${x * 13} ${y * 9})`);
      set(L.earL, `translate(${-x * 5 + (x > 0 ? x * 4 : 0)} 0)`);
      set(L.earR, `translate(${-x * 5 + (x < 0 ? x * 4 : 0)} 0)`);
      set(L.pupils, `translate(${x * 4.5} ${y * 3.5})`);

      if (now > nextBlink) { blinkUntil = now + 130; nextBlink = now + 2600 + Math.random() * 2800; }
      const shut = now < blinkUntil;
      if (L.eyes.current) L.eyes.current.style.transform = shut ? 'scaleY(0.1)' : 'scaleY(1)';
    };

    const start = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(tick); };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); else stop(); });
    io.observe(root.current);
    const vis = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', vis);
    if (fine) window.addEventListener('pointermove', onMove, { passive: true });
    start();
    return () => {
      stop(); io.disconnect();
      document.removeEventListener('visibilitychange', vis);
      window.removeEventListener('pointermove', onMove);
    };
  // The refs are stable; this runs once.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const line = { stroke: INK, strokeWidth: 5, strokeLinecap: 'round', strokeLinejoin: 'round' };

  return (
    <div className="avatar" ref={root}>
      <svg viewBox="0 0 400 440" role="img" aria-label="A doodle of Megh: messy hair, glasses, a big grin">

        <g ref={L.body}>
          {/* tee */}
          <path d="M58 440 C62 372 112 340 166 332 L234 332 C288 340 338 372 342 440 Z" fill={SHIRT} {...line} />
          <path d="M300 372 C318 392 330 414 334 440 L304 440 C304 414 302 392 300 372 Z" fill={SHIRT_SHADE} />
          {/* neck + collar */}
          <path d="M172 292 L172 338 C186 352 214 352 228 338 L228 292 Z" fill={SKIN_SHADE} {...line} />
          <path d="M164 334 C178 360 222 360 236 334" fill="none" {...line} />
        </g>

        <g ref={L.head}>
          <g ref={L.earL}><ellipse cx="108" cy="214" rx="17" ry="24" fill={SKIN} {...line} /><path d="M104 206 C112 210 112 222 106 226" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" /></g>
          <g ref={L.earR}><ellipse cx="292" cy="214" rx="17" ry="24" fill={SKIN} {...line} /><path d="M296 206 C288 210 288 222 294 226" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" /></g>

          {/* face */}
          <path d="M112 176 C112 104 288 104 288 176 L286 222 C282 284 240 314 200 314 C160 314 118 284 114 222 Z" fill={SKIN} {...line} />
          {/* stubble shadow along the jaw */}
          <path d="M132 262 C146 296 176 310 200 310 C224 310 254 296 268 262 C252 290 226 300 200 300 C174 300 148 290 132 262 Z" fill={SKIN_SHADE} opacity="0.55" />

          <g ref={L.face}>
            {/* cheeks */}
            <circle cx="140" cy="258" r="13" fill="#e9826f" opacity="0.32" />
            <circle cx="260" cy="258" r="13" fill="#e9826f" opacity="0.32" />
            {/* brows */}
            <path d="M138 178 C152 168 170 168 184 174" fill="none" stroke={HAIR} strokeWidth="8" strokeLinecap="round" />
            <path d="M216 174 C230 168 248 168 262 178" fill="none" stroke={HAIR} strokeWidth="8" strokeLinecap="round" />
            {/* eyes */}
            <g ref={L.eyes} className="avatar-eyes">
              <g ref={L.pupils}>
                <circle cx="161" cy="212" r="7" fill={INK} />
                <circle cx="239" cy="212" r="7" fill={INK} />
                <circle cx="163.5" cy="209.5" r="2.2" fill="#fff" />
                <circle cx="241.5" cy="209.5" r="2.2" fill="#fff" />
              </g>
            </g>
            {/* glasses */}
            <rect x="124" y="188" width="72" height="50" rx="10" fill="rgba(255,255,255,0.16)" stroke={INK} strokeWidth="7" />
            <rect x="204" y="188" width="72" height="50" rx="10" fill="rgba(255,255,255,0.16)" stroke={INK} strokeWidth="7" />
            <path d="M196 206 C199 200 201 200 204 206" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" />
            <path d="M124 200 L110 196 M276 200 L290 196" stroke={INK} strokeWidth="6" strokeLinecap="round" />
            <path d="M134 196 L146 196 M214 196 L226 196" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
            {/* nose */}
            <path d="M200 226 C194 244 196 252 206 252" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
            {/* grin */}
            <path d="M158 264 C172 300 228 300 242 264 C216 274 184 274 158 264 Z" fill="#fff" {...line} />
            <path d="M166 268 C186 274 214 274 234 268" fill="none" stroke={INK} strokeWidth="2.5" opacity="0.35" />
          </g>

          {/* hair: a messy mop, swept up */}
          <g ref={L.hair}>
            <path
              d="M104 192 C90 146 104 100 146 84 C152 60 190 50 212 66 C232 46 276 58 280 88 C306 100 312 146 298 190 C290 164 274 144 254 136 C238 152 200 154 172 140 C152 154 126 164 104 192 Z"
              fill={HAIR}
              {...line}
            />
            <path d="M150 86 C140 70 146 56 158 50 M208 66 C206 48 216 36 230 34 M262 74 C272 60 288 58 296 64 M120 120 C104 112 96 100 98 88" fill="none" stroke={HAIR} strokeWidth="9" strokeLinecap="round" />
            <path d="M170 104 C186 98 200 104 210 116 M226 96 C242 94 254 104 258 118" fill="none" stroke="#5a4136" strokeWidth="3.5" strokeLinecap="round" opacity="0.8" />
          </g>
        </g>
      </svg>
    </div>
  );
}
