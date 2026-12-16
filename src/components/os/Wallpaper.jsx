import { useEffect, useRef } from 'react';

/**
 * The wallpaper: Marine Drive, as a camera would see it.
 *
 * Night is the main picture: a near-black sky and sea, the city as faint
 * silhouettes in the haze with a few lit windows, and the Queen's Necklace,
 * the curve of street lights along the bay, rendered as a lens renders lights
 * out of focus. Near the camera they are large soft discs; far away they are
 * sharp points. Their reflections stretch down into the water and ripple, and
 * cars drift along the road as moving points of light.
 *
 * Day is the same view in morning fog, in black, grey and cream: no colour
 * but the light.
 *
 * Still parts are drawn once per size and theme; each frame adds only what
 * moves. About 30fps, and only while visible.
 */

const NIGHT = {
  sky: ['#070606', '#141110', '#2a2017'],
  haze: 'rgba(255, 170, 90, 0.2)',
  sea: ['#16120e', '#0b0908', '#040404'],
  near: [16, 15, 14], far: [48, 42, 36],
  land: ['#15120f', '#070707'],
};
// A clear blue Mumbai morning.
const DAY = {
  sky: ['#5b8fc6', '#8db3d9', '#d3e3ef'],
  haze: 'rgba(238, 245, 252, 0.5)',
  sea: ['#86abc8', '#557fa5', '#355f85'],
  near: [32, 40, 50], far: [146, 166, 186],
  land: ['#9aa8b4', '#5a6772'],
};

function seeded(seed) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const rgb = (c, a = 1) => `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`;
const clamp01 = (v) => Math.min(1, Math.max(0, v));

/** The shore: a curve from the near left to the horizon. */
function shore(W, H) {
  const hz = H * 0.6;
  const p0 = { x: -0.08 * W, y: 1.0 * H };
  const c = { x: 0.2 * W, y: 0.68 * H };
  const p1 = { x: 0.64 * W, y: hz + 1 };
  const at = (t) => ({
    x: (1 - t) ** 2 * p0.x + 2 * (1 - t) * t * c.x + t * t * p1.x,
    y: (1 - t) ** 2 * p0.y + 2 * (1 - t) * t * c.y + t * t * p1.y,
  });
  const depth = (t) => 0.06 + 0.94 * (1 - t) ** 1.5; // 1 near the camera, small far away
  return { hz, p0, c, p1, at, depth };
}

/** A light out of focus: a soft disc with a slightly brighter rim. */
function bokeh(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${color}, ${alpha * 0.8})`);
  g.addColorStop(0.7, `rgba(${color}, ${alpha * 0.85})`);
  g.addColorStop(0.88, `rgba(${color}, ${alpha * 0.6})`);
  g.addColorStop(1, `rgba(${color}, 0)`);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}

/** A light in focus: a bright core and a glow. */
function point(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * 4);
  g.addColorStop(0, `rgba(${color}, ${alpha})`);
  g.addColorStop(0.25, `rgba(${color}, ${alpha * 0.5})`);
  g.addColorStop(1, `rgba(${color}, 0)`);
  ctx.fillStyle = g;
  ctx.fillRect(x - r * 4, y - r * 4, r * 8, r * 8);
}

const AMBERS = ['255, 214, 150', '255, 196, 120', '255, 228, 186', '255, 182, 104'];

function drawStill(ctx, W, H, night) {
  const P = night ? NIGHT : DAY;
  const { hz, p0, c, p1, at, depth } = shore(W, H);
  const rand = seeded(11);
  const u = Math.min(W / 1440, H / 900) * 1.05;

  // Sky, with the city's glow (or the morning fog) low on the horizon.
  const sky = ctx.createLinearGradient(0, 0, 0, hz);
  sky.addColorStop(0, P.sky[0]); sky.addColorStop(0.62, P.sky[1]); sky.addColorStop(1, P.sky[2]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, hz + 2);
  const glow = ctx.createRadialGradient(W * 0.32, hz, 0, W * 0.32, hz, W * 0.6);
  glow.addColorStop(0, P.haze); glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, W, hz + 2);
  if (!night) {
    const sun = ctx.createRadialGradient(W * 0.5, H * 0.2, 0, W * 0.5, H * 0.2, H * 0.45);
    sun.addColorStop(0, 'rgba(255, 253, 247, 0.85)'); sun.addColorStop(1, 'rgba(255, 253, 247, 0)');
    ctx.fillStyle = sun; ctx.fillRect(0, 0, W, hz);
  }

  // Sea.
  const sea = ctx.createLinearGradient(0, hz, 0, H);
  sea.addColorStop(0, P.sea[0]); sea.addColorStop(0.4, P.sea[1]); sea.addColorStop(1, P.sea[2]);
  ctx.fillStyle = sea; ctx.fillRect(0, hz, W, H - hz);
  const sheen = ctx.createRadialGradient(W * 0.45, hz, 0, W * 0.45, hz, W * 0.5);
  sheen.addColorStop(0, night ? 'rgba(255, 190, 120, 0.12)' : 'rgba(255, 255, 250, 0.45)');
  sheen.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = sheen; ctx.fillRect(0, hz, W, H - hz);

  // The Sea Link, far off on the right, almost lost in the haze.
  const linkCol = night ? 'rgba(70, 64, 56, 0.55)' : 'rgba(150, 144, 134, 0.6)';
  ctx.strokeStyle = linkCol; ctx.fillStyle = linkCol; ctx.lineWidth = Math.max(0.8, 1.1 * u);
  const deckY = hz - 2.5 * u;
  ctx.beginPath(); ctx.moveTo(W * 0.74, deckY); ctx.lineTo(W * 1.02, deckY); ctx.stroke();
  [0.82, 0.94].forEach((px) => {
    const x = W * px; const top = deckY - 46 * u;
    ctx.beginPath(); ctx.moveTo(x - 3 * u, deckY); ctx.lineTo(x, top); ctx.lineTo(x + 3 * u, deckY); ctx.closePath(); ctx.fill();
    ctx.lineWidth = Math.max(0.4, 0.5 * u);
    for (let k = 1; k <= 8; k += 1) {
      ctx.beginPath(); ctx.moveTo(x, top + 5 * u); ctx.lineTo(x - k * 7 * u, deckY); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, top + 5 * u); ctx.lineTo(x + k * 7 * u, deckY); ctx.stroke();
    }
  });
  if (night) {
    for (let x = W * 0.74; x < W; x += 9 * u) point(ctx, x, deckY - 1, 0.7 * u, '255, 214, 160', 0.75);
    [0.82, 0.94].forEach((px) => point(ctx, W * px, deckY - 46 * u, 0.9 * u, '255, 90, 70', 0.9));
  }

  // Land behind the shore, and a far skyline fading into the haze.
  const landG = ctx.createLinearGradient(0, hz, 0, p0.y);
  landG.addColorStop(0, P.land[0]); landG.addColorStop(1, P.land[1]);
  ctx.fillStyle = landG;
  ctx.beginPath();
  ctx.moveTo(p1.x, p1.y); ctx.lineTo(0, hz); ctx.lineTo(0, p0.y); ctx.lineTo(p0.x, p0.y);
  ctx.quadraticCurveTo(c.x, c.y, p1.x, p1.y);
  ctx.fill();
  for (let x = 0; x < p1.x; x += 5 * u) {
    const h = (4 + rand() ** 2 * 30) * u;
    ctx.fillStyle = rgb(mix(P.far, P.near, 0.12), night ? 0.9 : 0.55);
    ctx.fillRect(x, hz - h, (3 + rand() * 6) * u, h + 2);
    if (night && rand() < 0.5) point(ctx, x + rand() * 5 * u, hz - rand() * h, 0.5 * u, AMBERS[Math.floor(rand() * 4)], 0.5);
  }

  // The city along the shore, far to near. Each tower fades into the haze
  // with distance, and gets a setback or a mast now and then.
  const N = 190;
  const towers = [];
  for (let i = 0; i < N; i += 1) {
    const t = 1 - (i / N) ** 0.78;
    const s = depth(t);
    towers.push({ t, s, w: (9 + rand() * 22) * s * u, h: (24 + rand() ** 1.7 * 240) * s * u, r: rand(), tint: (rand() - 0.5) * 0.16 });
  }
  towers.sort((a, b) => b.t - a.t);
  towers.forEach((b) => {
    const p = at(b.t);
    const haze = clamp01(b.t ** 0.65 + b.tint);
    const col = mix(P.near, P.far, haze);
    const x = p.x - b.w / 2; const base = p.y - 3 * b.s * u; const y = base - b.h;
    const g = ctx.createLinearGradient(0, y, 0, base);
    g.addColorStop(0, rgb(col));
    g.addColorStop(1, rgb(mix(col, P.far, night ? 0.08 : 0.35)));
    ctx.fillStyle = g;
    ctx.fillRect(x, y, b.w, b.h + 4 * b.s * u);
    if (b.r > 0.72) ctx.fillRect(x + b.w * 0.18, y - b.h * 0.08, b.w * 0.64, b.h * 0.08 + 1);
    if (b.r > 0.9) ctx.fillRect(x + b.w * 0.48, y - b.h * 0.22, Math.max(0.8, b.w * 0.05), b.h * 0.22);
    if (!night) {
      ctx.fillStyle = 'rgba(255, 252, 244, 0.06)';
      ctx.fillRect(x, y, b.w * 0.4, b.h);
    } else if (b.s > 0.12) {
      const cw = Math.max(1, 2.4 * b.s * u); const gap = cw * 2.1;
      for (let wy = y + gap; wy < base - gap; wy += gap) {
        for (let wx = x + gap * 0.5; wx < x + b.w - cw; wx += gap) {
          if (rand() < (night ? 0.17 : 0.11)) {
            ctx.fillStyle = `rgba(255, ${196 + Math.floor(rand() * 40)}, ${120 + Math.floor(rand() * 60)}, ${(0.35 + rand() * 0.55) * (1 - haze * 0.45)})`;
            ctx.fillRect(wx, wy, cw, cw * 1.15);
          }
        }
      }
    }
  });

  // The promenade.
  ctx.lineCap = 'round';
  for (let i = 0; i < 160; i += 1) {
    const t0 = i / 160; const t1 = (i + 1) / 160;
    const a = at(t0); const b = at(t1); const s = depth(t0);
    ctx.strokeStyle = night ? 'rgb(18, 16, 14)' : `rgba(222, 217, 208, ${0.6 + s * 0.4})`;
    ctx.lineWidth = Math.max(1, 7 * s * u);
    ctx.beginPath(); ctx.moveTo(a.x, a.y - 1); ctx.lineTo(b.x, b.y - 1); ctx.stroke();
  }

  // The Queen's Necklace, out of focus near the camera, sharp far away.
  if (night) {
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i <= 120; i += 1) {
      const t = Math.min(1, Math.max(0, i / 120 + (rand() - 0.5) * 0.006));
      const p = at(t); const s = depth(t);
      const col = AMBERS[Math.floor(rand() * 4)];
      const blur = clamp01((s - 0.3) / 0.7);
      const jx = (rand() - 0.5) * 6 * s * u; const jy = (rand() - 0.5) * 4 * s * u;
      if (blur > 0.04) {
        if (i % 2 === 0 || blur < 0.5) bokeh(ctx, p.x + jx, p.y - 8 * s * u + jy, (2 + blur * (18 + rand() * 14)) * u, col, (0.3 - blur * 0.12) * (0.7 + rand() * 0.5));
      } else point(ctx, p.x, p.y - 8 * s * u, (0.7 + s * 2) * u, col, 0.95);
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  // Vignette, as a lens darkens its corners.
  const v = ctx.createRadialGradient(W * 0.5, H * 0.45, Math.min(W, H) * 0.35, W * 0.5, H * 0.5, Math.max(W, H) * 0.8);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, night ? 'rgba(0,0,0,0.45)' : 'rgba(60,52,40,0.22)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}

function makeMovers(W, H, night) {
  const rand = seeded(42);
  const { hz, at, depth } = shore(W, H);
  const glints = Array.from({ length: night ? 120 : 220 }, () => {
    const y = hz + 2 + (rand() ** 2) * (H - hz);
    const d = (y - hz) / (H - hz);
    return { x: rand() * W, y, len: (5 + rand() * 22) * (0.3 + d * 1.5), ph: rand() * 6.28, sp: 0.4 + rand() * 1.2, d };
  });
  const lamps = night
    ? Array.from({ length: 40 }, (_, i) => { const t = 0.04 + (i / 40) * 0.9; const p = at(t); return { x: p.x, y: p.y, s: depth(t), ph: rand() * 6.28, col: AMBERS[i % 4] }; })
    : [];
  const cars = night
    ? Array.from({ length: 22 }, (_, i) => ({ t: rand(), v: (0.012 + rand() * 0.01) * (i % 2 ? 1 : -1), lane: i % 2 }))
    : [];
  const fog = night ? [] : Array.from({ length: 7 }, () => ({ x: rand() * W, y: hz - H * (0.02 + rand() * 0.25), r: H * (0.18 + rand() * 0.2), v: 3 + rand() * 5 }));
  return { glints, lamps, cars, fog, hz, at, depth };
}

function drawMovers(ctx, W, H, night, m, time) {
  const u = Math.min(W / 1440, H / 900) * 1.05;

  m.fog.forEach((f) => {
    const x = ((f.x + time * f.v) % (W + f.r * 2)) - f.r;
    const g = ctx.createRadialGradient(x, f.y, 0, x, f.y, f.r);
    g.addColorStop(0, 'rgba(250, 247, 240, 0.28)'); g.addColorStop(1, 'rgba(250, 247, 240, 0)');
    ctx.fillStyle = g; ctx.fillRect(x - f.r, f.y - f.r, f.r * 2, f.r * 2);
  });

  // Reflections of the necklace: long, soft, rippling streaks.
  ctx.globalCompositeOperation = 'lighter';
  m.lamps.forEach((l) => {
    const len = (24 + l.s * 180) * u;
    const w = (1.2 + l.s * 9) * u;
    const steps = 14;
    for (let k = 0; k < steps; k += 1) {
      const f = k / steps;
      const y0 = l.y + 4 * u + f * len;
      const wob = Math.sin(time * 1.3 + l.ph + k * 0.55) * (0.6 + l.s * 3.5) * u * f;
      const a = 0.16 * (1 - f) ** 1.6 * (0.8 + 0.2 * Math.sin(time * 1.8 + l.ph + k * 0.7));
      ctx.fillStyle = `rgba(${l.col}, ${a * (0.45 + l.s * 0.55)})`;
      ctx.fillRect(l.x - (w * (1 - f * 0.4)) / 2 + wob, y0, w * (1 - f * 0.4), len / steps + 0.6);
    }
  });
  ctx.globalCompositeOperation = 'source-over';

  // Cars along the promenade.
  m.cars.forEach((c) => {
    const t = (((c.t + time * c.v) % 1) + 1) % 1;
    const p = m.at(t); const s = m.depth(t);
    const off = (c.lane ? -2 : 1) * s * u;
    const blur = clamp01((s - 0.4) / 0.6);
    const col = c.v > 0 ? '255, 70, 50' : '255, 244, 225';
    if (blur > 0.05) bokeh(ctx, p.x, p.y + off, (1.5 + blur * 12) * u, col, 0.35);
    else point(ctx, p.x, p.y + off, (0.5 + s * 1.5) * u, col, 0.8);
  });

  // Glints on the water.
  m.glints.forEach((g) => {
    const a = (night ? 0.16 : 0.5) * Math.max(0, Math.sin(time * g.sp + g.ph)) ** 3;
    if (a < 0.02) return;
    ctx.fillStyle = night ? `rgba(255, 210, 160, ${a})` : `rgba(255, 254, 250, ${a})`;
    ctx.fillRect(g.x + Math.sin(time * 0.6 + g.ph) * 3, g.y, g.len, Math.max(0.8, g.d * 2));
  });
}

export default function Wallpaper({ className = '', still: stillOnly = false }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const still = document.createElement('canvas');
    const sctx = still.getContext('2d');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = 0; let H = 0; let dpr = 1; let movers = null; let night = true;
    let raf = 0; let last = 0; let visible = true;

    const build = () => {
      const r = canvas.getBoundingClientRect();
      W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
      dpr = Math.min(window.devicePixelRatio || 1, W * H > 1.6e6 ? 1.25 : 2);
      night = document.documentElement.getAttribute('data-theme') === 'dark';
      [canvas, still].forEach((c) => { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); });
      sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawStill(sctx, W, H, night);
      movers = makeMovers(W, H, night);
    };
    const frame = (t) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(still, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawMovers(ctx, W, H, night, movers, t / 1000);
    };
    const loop = (t) => {
      raf = requestAnimationFrame(loop);
      if (t - last < 33) return;
      last = t; frame(t);
    };
    const start = () => { if (!raf && visible && !document.hidden && !reduce && !stillOnly) raf = requestAnimationFrame(loop); };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };

    build(); frame(performance.now());
    const ro = new ResizeObserver(() => { build(); frame(performance.now()); });
    ro.observe(canvas);
    const onTheme = () => { build(); frame(performance.now()); };
    window.addEventListener('themechange', onTheme);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); else stop(); });
    io.observe(canvas);
    const vis = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', vis);
    start();
    return () => {
      stop(); ro.disconnect(); io.disconnect();
      window.removeEventListener('themechange', onTheme);
      document.removeEventListener('visibilitychange', vis);
    };
  }, [stillOnly]);

  return (
    <>
      <canvas className={`wallpaper ${className}`} ref={ref} aria-hidden="true" />
      <span className={`wall-grain ${className}`} aria-hidden="true" />
    </>
  );
}
