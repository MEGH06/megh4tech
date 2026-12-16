import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import Avatar from './Avatar';
import Terminal from './Terminal';

// three.js and the character: about 130 kB, never in front of first paint.
const Avatar3D = lazy(() => import('./Avatar3D'));

const canWebGL = () => {
  try {
    const c = document.createElement('canvas');
    return Boolean(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
};

/**
 * The right side of the hero: Megh as a character on a disc, with a small
 * terminal card in front. The flat doodle paints immediately; the 3D one
 * loads once the page has settled and cross-fades in over it.
 */
export default function HeroArt() {
  const [want3d, setWant3d] = useState(false);
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !canWebGL()) return undefined;
    const t = window.setTimeout(() => setWant3d(true), 700);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <div className="hero-art" data-ready={ready}>
      <div className="hero-figure">
        <div className="hero-disc" aria-hidden="true" />
        <div className="hero-flat"><Avatar /></div>
        {want3d ? (
          <Suspense fallback={null}>
            <Avatar3D onReady={onReady} />
          </Suspense>
        ) : null}
      </div>
      <div className="hero-term"><Terminal /></div>
    </div>
  );
}
