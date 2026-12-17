/**
 * Night is the default; day (the blue morning) is offered, and remembered.
 *
 * index.html applies the stored choice before first paint (an inline script),
 * so there is no flash of the wrong theme. This module only toggles it.
 */
const KEY = 'm4t.theme';

export const getTheme = () =>
  document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';

export function setTheme(next) {
  document.documentElement.setAttribute('data-theme', next);
  document.querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', next === 'light' ? '#f4f4f5' : '#0e0e10');
  try { localStorage.setItem(KEY, next); } catch { /* private mode */ }
  window.dispatchEvent(new CustomEvent('themechange', { detail: next }));
}

/**
 * Toggle, opening the new theme as a circle from where the click was (View
 * Transitions where the browser has them; an instant switch where not).
 */
export function toggleTheme(e) {
  const next = getTheme() === 'dark' ? 'light' : 'dark';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!document.startViewTransition || reduce) { setTheme(next); return; }
  const r = e?.currentTarget?.getBoundingClientRect?.();
  const root = document.documentElement.style;
  root.setProperty('--vt-x', r ? `${r.left + r.width / 2}px` : '50%');
  root.setProperty('--vt-y', r ? `${r.top + r.height / 2}px` : '0px');
  document.startViewTransition(() => setTheme(next));
}
