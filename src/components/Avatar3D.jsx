import { useEffect, useRef } from 'react';
import {
  ACESFilmicToneMapping, CapsuleGeometry, Color, CylinderGeometry, DirectionalLight,
  ExtrudeGeometry, Group, HemisphereLight, Mesh, MeshStandardMaterial, PerspectiveCamera,
  QuadraticBezierCurve3, Scene, Shape, SphereGeometry, SRGBColorSpace, TorusGeometry,
  TubeGeometry, Vector3, WebGLRenderer, Path,
} from 'three';

/**
 * Megh as a small 3D character: a soft clay-like bust built from primitives —
 * no model file — drawn from his photos: messy dark hair, black rectangular
 * glasses, a big grin, a blue tee.
 *
 * Loaded lazily after first paint (the flat doodle stands in until then), and
 * the render loop runs only while it is on screen. It turns toward the pointer
 * on desktop and sways on a phone; it blinks on both.
 */

const C = {
  skin: '#e3a780',
  skinShade: '#d3926b',
  hair: '#261a15',
  frame: '#141211',
  tee: '#1f52cc',
  teeDeep: '#173f9e',
  white: '#fbf8f3',
  lip: '#5a2a22',
};

const mat = (color, rough = 0.62) => new MeshStandardMaterial({ color: new Color(color), roughness: rough, metalness: 0 });

/** A rounded-rectangle frame with a hole — one lens rim of the glasses. */
function frameGeometry(w, h, r, t) {
  const rr = (s, x, y, ww, hh, rad) => {
    s.moveTo(x + rad, y);
    s.lineTo(x + ww - rad, y); s.quadraticCurveTo(x + ww, y, x + ww, y + rad);
    s.lineTo(x + ww, y + hh - rad); s.quadraticCurveTo(x + ww, y + hh, x + ww - rad, y + hh);
    s.lineTo(x + rad, y + hh); s.quadraticCurveTo(x, y + hh, x, y + hh - rad);
    s.lineTo(x, y + rad); s.quadraticCurveTo(x, y, x + rad, y);
  };
  const outer = new Shape(); rr(outer, -w / 2, -h / 2, w, h, r);
  const hole = new Path(); rr(hole, -w / 2 + t, -h / 2 + t, w - 2 * t, h - 2 * t, Math.max(0.01, r - t / 2));
  outer.holes.push(hole);
  return new ExtrudeGeometry(outer, { depth: 0.05, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 10 });
}

function buildCharacter() {
  const root = new Group();
  const head = new Group();
  root.add(head);

  // Head
  const skull = new Mesh(new SphereGeometry(1, 64, 64), mat(C.skin, 0.55));
  skull.scale.set(0.9, 1.04, 0.92);
  head.add(skull);

  // Ears
  [-1, 1].forEach((s) => {
    const ear = new Mesh(new SphereGeometry(0.2, 32, 32), mat(C.skin, 0.55));
    ear.scale.set(0.55, 1, 0.75);
    ear.position.set(s * 0.88, -0.05, -0.02);
    head.add(ear);
  });

  // Nose
  const nose = new Mesh(new SphereGeometry(0.12, 32, 32), mat(C.skinShade, 0.5));
  nose.scale.set(0.95, 1.05, 1);
  nose.position.set(0, -0.12, 0.9);
  head.add(nose);

  // Eyes (they blink by scaling Y)
  const eyes = new Group();
  [-1, 1].forEach((s) => {
    const eye = new Mesh(new SphereGeometry(0.075, 24, 24), mat('#1a1513', 0.3));
    eye.position.set(s * 0.32, 0.08, 0.84);
    const glint = new Mesh(new SphereGeometry(0.022, 12, 12), mat('#ffffff', 0.2));
    glint.position.set(0.025, 0.03, 0.06);
    eye.add(glint);
    eyes.add(eye);
  });
  head.add(eyes);

  // Brows
  [-1, 1].forEach((s) => {
    const brow = new Mesh(new CapsuleGeometry(0.04, 0.24, 6, 12), mat(C.hair, 0.8));
    brow.rotation.z = Math.PI / 2 + s * -0.16;
    brow.position.set(s * 0.32, 0.36, 0.84);
    head.add(brow);
  });

  // Glasses: two rims, a bridge, two arms
  const glasses = new Group();
  const rim = frameGeometry(0.5, 0.38, 0.08, 0.055);
  [-1, 1].forEach((s) => {
    const r = new Mesh(rim, mat(C.frame, 0.35));
    r.position.set(s * 0.32, 0.07, 0.88);
    r.rotation.y = s * 0.14;
    glasses.add(r);
    const arm = new Mesh(new CapsuleGeometry(0.022, 0.7, 4, 8), mat(C.frame, 0.35));
    arm.rotation.x = Math.PI / 2;
    arm.position.set(s * 0.57, 0.11, 0.5);
    arm.rotation.z = s * 0.06;
    glasses.add(arm);
  });
  const bridge = new Mesh(new TorusGeometry(0.07, 0.022, 8, 20, Math.PI), mat(C.frame, 0.35));
  bridge.position.set(0, 0.11, 0.95);
  glasses.add(bridge);
  head.add(glasses);

  // Grin: a white crescent with a darker lip line
  const grin = new Shape();
  grin.moveTo(-0.3, 0);
  grin.quadraticCurveTo(0, -0.34, 0.3, 0);
  grin.quadraticCurveTo(0, -0.08, -0.3, 0);
  const mouth = new Mesh(new ExtrudeGeometry(grin, { depth: 0.04, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.01, bevelSegments: 2 }), mat(C.white, 0.4));
  mouth.position.set(0, -0.36, 0.83);
  mouth.rotation.x = -0.32;
  head.add(mouth);
  const lip = new Mesh(new TubeGeometry(new QuadraticBezierCurve3(
    new Vector3(-0.31, 0, 0), new Vector3(0, -0.36, 0), new Vector3(0.31, 0, 0),
  ), 24, 0.018, 8, false), mat(C.lip, 0.5));
  lip.position.set(0, -0.36, 0.87);
  lip.rotation.x = -0.32;
  head.add(lip);

  // Hair: a cap tilted back off the forehead, a big messy mop on top, and a
  // fringe that flicks up and to the side.
  const hairMat = mat(C.hair, 0.85);
  const cap = new Mesh(new SphereGeometry(1.04, 64, 32, 0, Math.PI * 2, 0, 1.3), hairMat);
  cap.scale.set(0.95, 1.08, 0.97);
  cap.rotation.x = -0.42;
  cap.position.set(0, 0.05, -0.02);
  head.add(cap);
  let seed = 11;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 46; i += 1) {
    const a = rnd() * Math.PI * 2;
    const up = 0.5 + rnd() * 0.5;
    const ring = Math.sqrt(1 - up * up);
    const x = Math.cos(a) * ring * 0.9;
    const z = Math.sin(a) * ring * 0.9 - 0.08;
    if (z > 0.42 && up < 0.85) continue; // keep the forehead clear
    const r = 0.24 + rnd() * 0.18;
    const t = new Mesh(new SphereGeometry(r, 20, 20), hairMat);
    t.scale.set(1, 0.75 + rnd() * 0.35, 1);
    t.position.set(x, 0.12 + up * 1.02 + rnd() * 0.08, z);
    head.add(t);
  }
  [
    [-0.5, 0.86, 0.5, 0.7], [-0.25, 0.98, 0.56, 0.35], [0.02, 1.04, 0.56, 0.0],
    [0.28, 1.0, 0.52, -0.4], [0.52, 0.88, 0.46, -0.8], [0.12, 1.16, 0.3, -0.2],
  ].forEach(([x, y, z, rz]) => {
    const t = new Mesh(new CapsuleGeometry(0.15, 0.32, 6, 14), hairMat);
    t.position.set(x, y, z);
    t.rotation.set(-1.0, 0, rz);
    head.add(t);
  });

  // Neck and shoulders in the blue tee
  const neck = new Mesh(new CylinderGeometry(0.3, 0.34, 0.6, 32), mat(C.skinShade, 0.6));
  neck.position.y = -1.18;
  root.add(neck);
  const torso = new Mesh(new SphereGeometry(1.6, 64, 48, 0, Math.PI * 2, 0, Math.PI / 2), mat(C.tee, 0.75));
  torso.scale.set(1.06, 0.8, 0.72);
  torso.position.y = -2.55;
  root.add(torso);
  const collar = new Mesh(new TorusGeometry(0.36, 0.07, 16, 40), mat(C.teeDeep, 0.75));
  collar.rotation.x = Math.PI / 2 - 0.12;
  collar.position.set(0, -1.38, 0.02);
  root.add(collar);

  return { root, head, eyes };
}

export default function Avatar3D({ onReady }) {
  const host = useRef(null);

  useEffect(() => {
    const el = host.current;
    const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    el.appendChild(renderer.domElement);

    const scene = new Scene();
    const camera = new PerspectiveCamera(28, 1, 0.1, 50);
    camera.position.set(0, -0.2, 10.6);
    camera.lookAt(0, -0.5, 0);

    scene.add(new HemisphereLight('#fff6ec', '#c9b6a4', 1.35));
    const key = new DirectionalLight('#ffffff', 2.1); key.position.set(3, 4, 6); scene.add(key);
    const rim = new DirectionalLight('#ffd9c2', 1.1); rim.position.set(-5, 2, -4); scene.add(rim);

    const { root, head, eyes } = buildCharacter();
    root.position.y = 0.1;
    scene.add(root);

    const size = () => {
      const w = el.clientWidth; const h = el.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    size();
    const ro = new ResizeObserver(size); ro.observe(el);

    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    let tx = 0; let ty = 0; let x = 0; let y = 0;
    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (window.innerWidth * 0.4)));
      ty = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height * 0.4)) / (window.innerHeight * 0.4)));
    };
    if (fine) window.addEventListener('pointermove', onMove, { passive: true });

    let raf = 0; let visible = true; let nextBlink = 1800; let blinkUntil = 0; let first = true;
    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      if (!fine) {
        tx = Math.sin(now / 1900) * 0.5;
        ty = Math.sin(now / 2700) * 0.2 + Math.min(0.35, window.scrollY / 900);
      }
      x += (tx - x) * 0.07; y += (ty - y) * 0.07;
      root.rotation.y = x * 0.42;
      head.rotation.y = x * 0.18;
      head.rotation.x = y * 0.22;
      head.rotation.z = -x * 0.05;
      root.position.y = 0.1 + Math.sin(now / 900) * 0.04;
      if (now > nextBlink) { blinkUntil = now + 120; nextBlink = now + 2600 + Math.random() * 2800; }
      eyes.scale.y = now < blinkUntil ? 0.12 : 1;
      renderer.render(scene, camera);
      if (first) { first = false; onReady?.(); }
    };
    const start = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(tick); };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); else stop(); });
    io.observe(el);
    const vis = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', vis);
    start();

    return () => {
      stop(); io.disconnect(); ro.disconnect();
      document.removeEventListener('visibilitychange', vis);
      window.removeEventListener('pointermove', onMove);
      scene.traverse((o) => { o.geometry?.dispose?.(); o.material?.dispose?.(); });
      renderer.dispose();
      el.removeChild(renderer.domElement);
    };
  }, [onReady]);

  return <div className="avatar3d" ref={host} aria-hidden="true" />;
}
