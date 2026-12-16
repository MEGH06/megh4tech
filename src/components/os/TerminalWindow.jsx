import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import MacWindow from './MacWindow';
import Shell from './Shell';

/**
 * The terminal on a laptop: a window of its own that opens from the menu
 * bar, floats over whatever is on screen and moves by its title bar. The
 * red light, Escape or `exit` close it. Opening a desktop from it closes it
 * and takes you there.
 */
export default function TerminalWindow({ onClose, goTo }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    // Capture: the shell's input keeps its keys to itself.
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);
  const open = (id) => window.setTimeout(() => { onClose(); goTo(id); }, 450);
  return createPortal(
    <div className="term-float" data-lenis-prevent>
      <MacWindow className="win-shell win-float" title="megh: zsh" drag onClose={onClose}>
        <Shell goTo={open} onExit={onClose} focus />
      </MacWindow>
    </div>,
    document.body,
  );
}
