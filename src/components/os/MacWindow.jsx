import { useRef } from 'react';

/**
 * A window in the manner of macOS: traffic lights, a centred title, and an
 * optional toolbar in place of the plain title bar. With `drag`, it moves by
 * its title bar. Clicking it calls `onFocus`, so the desktop can raise it.
 */
export default function MacWindow({
  title, toolbar, className = '', style, drag = false, onFocus, onClose, children, label,
}) {
  const ref = useRef(null);
  const pos = useRef({ x: 0, y: 0 });

  const onDown = (e) => {
    if (!drag || e.button !== 0 || e.target.closest('a, button, input, textarea')) return;
    const el = ref.current;
    const start = { x: e.clientX - pos.current.x, y: e.clientY - pos.current.y };
    el.dataset.dragging = 'true';
    const move = (ev) => {
      pos.current = { x: ev.clientX - start.x, y: ev.clientY - start.y };
      el.style.translate = `${pos.current.x}px ${pos.current.y}px`;
    };
    const up = () => {
      delete el.dataset.dragging;
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  return (
    <section
      className={`mac-window ${className}`}
      ref={ref}
      style={style}
      onPointerDown={onFocus}
      aria-label={label ?? title}
    >
      <header className={`mac-bar${toolbar ? ' has-tools' : ''}`} onPointerDown={onDown}>
        {onClose ? (
          <span className="lights">
            <button type="button" className="light-close" onClick={onClose} aria-label="Close" /><i aria-hidden="true" /><i aria-hidden="true" />
          </span>
        ) : <span className="lights" aria-hidden="true"><i /><i /><i /></span>}
        {toolbar ?? <span className="mac-title">{title}</span>}
      </header>
      <div className="mac-body">{children}</div>
    </section>
  );
}
