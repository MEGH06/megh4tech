import { PROJECTS } from './projects';
import { PROJECT_RANK, FEATURED } from './rank';

/**
 * The desktops you move between after pressing Start: one per featured
 * project, then everything else, the wins, open source, research, and mail.
 */
const rankOf = (id) => { const i = PROJECT_RANK.indexOf(id); return i < 0 ? 99 : i; };

export const RANKED = [...PROJECTS].sort((a, b) => rankOf(a.id) - rankOf(b.id) || a.pos - b.pos);

export const SPACES = [
  ...RANKED.slice(0, FEATURED).map((p) => ({ id: p.id, kind: 'project', label: p.title, project: p })),
  { id: 'all', kind: 'all', label: 'All projects' },
  { id: 'terminal', kind: 'terminal', label: 'Terminal' },
  { id: 'wins', kind: 'wins', label: 'Wins' },
  { id: 'oss', kind: 'oss', label: 'Open source' },
  { id: 'papers', kind: 'research', label: 'Research' },
  { id: 'mail', kind: 'mail', label: 'Say hello' },
];

// The laptop's desktops. The terminal is not one of them: there it opens
// from the menu bar as a window of its own. Phones keep it as an app.
export const DESK = SPACES.filter((s) => s.kind !== 'terminal');
