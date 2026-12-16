/**
 * Light (paper) is the default; dark is offered, and remembered.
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
    ?.setAttribute('content', next === 'light' ? '#f5f2ec' : '#161412');
  try { localStorage.setItem(KEY, next); } catch { /* private mode */ }
  window.dispatchEvent(new CustomEvent('themechange', { detail: next }));
}

export const toggleTheme = () => setTheme(getTheme() === 'dark' ? 'light' : 'dark');
