import { useEffect, useRef, useState } from 'react';
import { DRIVER } from '../../data/driver';
import { ABOUT } from '../../data/about';
import { CONTACT } from '../../data/contact';
import { RESULTS, SUMMARY } from '../../data/results';
import { RESEARCH } from '../../data/programmes';
import { GROUPS } from '../../data/skills';
import { LIFE } from '../../data/life';
import { SPACES, RANKED } from '../../data/spaces';
import OSS from '../../data/oss.json';
import { getTheme, setTheme } from '../../lib/theme';

/**
 * A terminal that works. Type `help`. `open forge` takes you to Forge's
 * desktop, `open github` opens GitHub, `theme night` turns the lights off,
 * `sudo hire megh` opens a mail window. Tab completes, the arrow keys walk
 * the history, and the chips under it run a command for anyone on a phone.
 */

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const PROJECT_IDS = RANKED.map((p) => p.id);
const LINKS = { github: CONTACT.github, linkedin: CONTACT.linkedin, medium: CONTACT.medium, email: `mailto:${CONTACT.email}` };
const SPACE_ALIASES = { projects: 'all', wins: 'wins', oss: 'oss', 'open-source': 'oss', research: 'papers', mail: 'mail', contact: 'mail' };
const DIRS = { '~': ['projects/', 'research/', 'wins/', 'about.txt', 'contact.txt', 'favourites.txt'], projects: PROJECT_IDS.map((id) => `${id}.md`) };
const COMMANDS = ['help', 'ls', 'cd', 'cat', 'open', 'whoami', 'wins', 'skills', 'oss', 'research', 'contact', 'favourites', 'theme', 'date', 'echo', 'clear', 'sudo', 'exit'];

const HELP = [
  ['ls', 'see what is here'],
  ['cat about.txt', 'who I am'],
  ['open <project>', `jump to its desktop (${PROJECT_IDS.slice(0, 4).join(', ')}…)`],
  ['open github | linkedin | email', 'open a link'],
  ['wins · skills · oss · research', 'the short versions'],
  ['favourites', 'what I do when I’m not coding'],
  ['theme day | night', 'change the lights'],
  ['sudo hire megh', 'you know you want to'],
  ['clear', 'start fresh'],
];

const stat = (label) => SUMMARY.find((s) => s.label === label)?.value;

export default function Shell({ goTo, onExit, focus = false, cwd: startDir = '~', initial, chips = true, className = '' }) {
  const [lines, setLines] = useState(() => initial ?? [
    { k: 'sys', t: `Last login: ${new Date().toDateString()} on ttys001` },
    { k: 'sys', t: 'Type help to see what this terminal can do.' },
  ]);
  const [cwd, setCwd] = useState(startDir);
  const [value, setValue] = useState('');
  const hist = useRef([]);
  const hpos = useRef(0);
  const input = useRef(null);
  const body = useRef(null);

  useEffect(() => { body.current.scrollTop = body.current.scrollHeight; }, [lines]);
  useEffect(() => { if (focus) input.current?.focus({ preventScroll: true }); }, [focus]);

  const print = (...out) => out.flat().map((t) => (typeof t === 'string' ? { k: 'out', t } : t));

  const open = (target) => {
    const t = slug(target || '');
    if (!t) return print('usage: open <project | github | linkedin | email | wins | research>');
    const p = RANKED.find((x) => x.id === t || slug(x.title) === t);
    if (p) {
      if (SPACES.some((s) => s.id === p.id)) { goTo?.(p.id); return print(`Opening ${p.title}…`); }
      const url = p.demo || p.code;
      if (url) { window.open(url, '_blank', 'noopener'); return print(`Opening ${p.title} in a new tab…`); }
      goTo?.('all');
      return print(`${p.title} is in the Projects folder. Opening it…`);
    }
    if (LINKS[t]) { window.open(LINKS[t], t === 'email' ? '_self' : '_blank', 'noopener'); return print(`Opening ${t}…`); }
    if (SPACE_ALIASES[t]) {
      const s = SPACES.find((x) => x.id === SPACE_ALIASES[t]);
      goTo?.(s.id);
      return print(`Opening ${s.label}…`);
    }
    return print(`open: ${target}: no such project or app. Try ls projects`);
  };

  const run = (raw) => {
    const cmd = raw.trim();
    const [name, ...args] = cmd.split(/\s+/);
    const arg = args.join(' ');
    const n = (name || '').toLowerCase();
    switch (n) {
      case '': return [];
      case 'help': return [{ k: 'help' }];
      case 'ls': {
        const dir = (arg || cwd).replace(/\/$/, '').replace(/^~\//, '');
        const list = DIRS[dir === '' ? '~' : dir];
        return list ? print(list.join('   ')) : print(`ls: ${arg}: No such file or directory`);
      }
      case 'cd': {
        const d = arg.replace(/\/$/, '');
        if (!d || d === '~' || d === '..') { setCwd('~'); return []; }
        if (d === 'projects' || d === '~/projects') { setCwd('projects'); return []; }
        return print(`cd: no such file or directory: ${arg}`);
      }
      case 'cat': {
        const f = arg.replace(/^~\//, '').replace(/^projects\//, '').toLowerCase();
        if (!f) return print('usage: cat <file>');
        if (f === 'about.txt' || f === 'about') return print(ABOUT);
        if (f === 'contact.txt' || f === 'contact') return print(`email   ${CONTACT.email}`, `phone   ${CONTACT.phone}`, `based   ${CONTACT.base}`);
        if (f === 'favourites.txt' || f === 'favorites.txt') return run('favourites');
        const p = RANKED.find((x) => `${x.id}.md` === f || x.id === f);
        if (p) return print(`# ${p.title}`, p.blurb, p.result ? `Result: ${p.result}` : [], `Stack: ${p.stack.join(', ')}`, `Run: open ${p.id}`);
        return print(`cat: ${arg}: No such file or directory`);
      }
      case 'open': return open(arg);
      case 'whoami': return print(`${DRIVER.first} ${DRIVER.last}. AI/ML engineer in Mumbai. I build software, mostly around AI.`);
      case 'wins': return print(
        `${stat('Wins')} wins, ${stat('Podiums')} podium finishes.`,
        RESULTS.slice(0, 8).map((r) => `  ${r.result.padEnd(15)} ${r.event}${r.project ? `  (${r.project})` : ''}`),
      );
      case 'skills': return print(GROUPS.slice(0, 5).map((g) => `${g.label}: ${g.marks.slice(0, 6).join(', ')}`));
      case 'oss': {
        const repos = [...new Set(OSS.map((p) => p.repo))];
        return print(`${OSS.length} pull requests merged across ${repos.length} projects:`, repos.map((r) => `  ${r}`), 'Run: open oss');
      }
      case 'research': return print(RESEARCH.map((r) => `  ${r.title}${r.where ? ` (${r.where})` : ''}`), 'Run: open research');
      case 'contact': return run('cat contact.txt');
      case 'favourites': case 'favorites': return print(
        Object.entries(LIFE).filter(([, v]) => v.title).map(([, v]) => `  ${v.title.padEnd(15)} ${v.line}`),
      );
      case 'theme': {
        const want = arg === 'night' || arg === 'dark' ? 'dark' : arg === 'day' || arg === 'light' ? 'light' : (getTheme() === 'dark' ? 'light' : 'dark');
        setTheme(want);
        return print(want === 'dark' ? 'Lights off.' : 'Good morning.');
      }
      case 'date': return print(new Date().toString());
      case 'echo': return print(arg);
      case 'clear': setLines([]); return null;
      case 'exit': if (onExit) { window.setTimeout(onExit, 250); return print('[Process completed]'); } return print('There is no escape. Try open github instead.');
      case 'sudo':
        if (/hire\s+megh/i.test(arg)) { window.setTimeout(() => goTo?.('mail'), 500); return print('[sudo] password accepted.', 'Opening a mail window…'); }
        return print(`${DRIVER.first.toLowerCase()} is not in the sudoers file. This incident will be reported.`);
      case 'rm': return print('Nice try.');
      case 'vim': case 'nano': return print('Let’s not. Nobody has ever left.');
      default: return print(`zsh: command not found: ${name}. Try help`);
    }
  };

  const submit = (cmd) => {
    const prompt = { k: 'cmd', t: cmd, cwd };
    if (cmd.trim()) { hist.current.push(cmd); }
    hpos.current = hist.current.length;
    const out = run(cmd);
    if (out === null) { setValue(''); return; }
    setLines((l) => [...l, prompt, ...out]);
    setValue('');
  };

  const complete = () => {
    const parts = value.split(/\s+/);
    if (parts.length === 1) {
      const m = COMMANDS.filter((c) => c.startsWith(parts[0].toLowerCase()));
      if (m.length === 1) setValue(`${m[0]} `);
      else if (m.length > 1) setLines((l) => [...l, { k: 'cmd', t: value, cwd }, { k: 'out', t: m.join('   ') }]);
      return;
    }
    const last = parts.pop().toLowerCase();
    const pool = parts[0] === 'open'
      ? [...PROJECT_IDS, ...Object.keys(LINKS), ...Object.keys(SPACE_ALIASES)]
      : [...DIRS['~'], ...DIRS.projects];
    const m = [...new Set(pool)].filter((c) => c.startsWith(last));
    if (m.length === 1) setValue([...parts, m[0]].join(' '));
    else if (m.length > 1) setLines((l) => [...l, { k: 'cmd', t: value, cwd }, { k: 'out', t: m.join('   ') }]);
  };

  const onKey = (e) => {
    e.stopPropagation();
    if (e.key === 'Enter') { e.preventDefault(); submit(value); }
    else if (e.key === 'Tab') { e.preventDefault(); complete(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (hpos.current > 0) { hpos.current -= 1; setValue(hist.current[hpos.current]); } }
    else if (e.key === 'ArrowDown') { e.preventDefault(); hpos.current = Math.min(hist.current.length, hpos.current + 1); setValue(hist.current[hpos.current] ?? ''); }
    else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); setLines([]); }
  };

  const where = (d) => (d === '~' ? '~' : `~/${d}`);

  return (
    <div className={`shell ${className}`}>
      <div className="shell-body" ref={body} onClick={() => { if (!window.getSelection()?.toString()) input.current?.focus({ preventScroll: true }); }}>
        {lines.map((l, i) => {
          if (l.k === 'cmd') return <div key={i} className="sh-line"><span className="sh-p">megh@mumbai</span> <span className="sh-d">{where(l.cwd)}</span> <span className="sh-g">❯</span> {l.t}</div>;
          if (l.k === 'help') {
            return (
              <div key={i} className="sh-help">
                {HELP.map(([c, d]) => <div key={c}><span className="sh-c">{c}</span><span className="sh-o">{d}</span></div>)}
              </div>
            );
          }
          return <div key={i} className={l.k === 'sys' ? 'sh-sys' : 'sh-o'}>{l.t}</div>;
        })}
        <label className="sh-line sh-live">
          <span className="sh-p">megh@mumbai</span> <span className="sh-d">{where(cwd)}</span> <span className="sh-g">❯</span>
          <input
            ref={input}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKey}
            spellCheck="false"
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            enterKeyHint="go"
            aria-label="Terminal command"
          />
        </label>
      </div>
      {chips ? (
        <div className="sh-chips">
          {['help', 'ls projects', `open ${PROJECT_IDS[0]}`, 'favourites', 'sudo hire megh'].map((c) => (
            <button type="button" key={c} onClick={() => submit(c)}>{c}</button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
