import { DRIVER, DRIVER_ROLES } from '../data/driver';
import { HEADLINE, SUBHEAD } from '../data/about';
import { SUMMARY } from '../data/results';
import { ROLES } from '../data/paddock';
import { LADDER } from '../data/education';
import { CONTACT } from '../data/contact';
import HeroArt from './HeroArt';
import { PROJECTS } from '../data/projects';
import { RESULTS } from '../data/results';
import { PROJECT_RANK } from '../data/rank';
import OSS from '../data/oss.json';

/** "Jun 2025 — Dec 2025" → "Jun–Dec 2025", so it fits on one line. */
const shortPeriod = (p = '') => {
  const m = p.match(/^(\w{3}) (\d{4})\s*—\s*(\w{3}) (\d{4})$/);
  if (!m) return p;
  return m[2] === m[4] ? `${m[1]}–${m[3]} ${m[2]}` : `${m[1]} ${m[2]} – ${m[3]} ${m[4]}`;
};

/** A slow ribbon of real names: projects, places, repos, events. */
function Ticker() {
  const byRank = (id) => { const i = PROJECT_RANK.indexOf(id); return i < 0 ? 99 : i; };
  const projects = [...PROJECTS].sort((a, b) => byRank(a.id) - byRank(b.id)).slice(0, 6).map((p) => p.title);
  const wins = RESULTS.filter((r) => r.result === 'Winner').map((r) => r.event);
  const repos = [...new Set(OSS.map((p) => p.repo.split('/')[1]))];
  const orgs = ROLES.map((r) => r.org).filter(Boolean);
  const words = [];
  const lists = [projects, orgs, repos, wins];
  for (let i = 0; i < 8; i += 1) lists.forEach((l) => { if (l[i]) words.push(l[i]); });
  const row = words.map((w, i) => <li key={`${w}-${i}`}>{w}</li>);
  return (
    <div className="ticker rise" style={{ '--d': '650ms' }} aria-hidden="true">
      <ul>{row}{row}</ul>
    </div>
  );
}

const stat = (label) => SUMMARY.find((s) => s.label === label)?.value;

export default function Hero() {
  const intern = ROLES.find((r) => r.kind === 'Internship');
  const degree = LADDER.find((r) => r.current);

  return (
    <header className="hero wrap" id="home">
      <div className="hero-grid">
        <div>
          <p className="eyebrow rise" style={{ '--d': '0ms' }}>
            <span>{DRIVER_ROLES[0].replace(/\s*\/\s*/g, '/')}</span>
            <span className="sep">·</span>
            <span>{DRIVER.base}</span>
          </p>
          <h1 className="display">
            {HEADLINE.map((l, i) => (
              <span className="rise line" style={{ '--d': `${80 + i * 90}ms` }} key={l}>
                {i === HEADLINE.length - 1 ? <em>{l}</em> : l}
              </span>
            ))}
          </h1>
          <p className="subhead rise" style={{ '--d': '380ms' }}>{SUBHEAD}</p>
          <div className="cta rise" style={{ '--d': '470ms' }}>
            <a className="btn" href="#contact">Get in touch</a>
            <a className="btn btn-ghost" href="#work">See the work</a>
            <span className="cta-links">
              <a className="link" href={CONTACT.github} target="_blank" rel="noreferrer">GitHub<span className="arrow">↗</span></a>
              <a className="link" href={CONTACT.linkedin} target="_blank" rel="noreferrer">LinkedIn<span className="arrow">↗</span></a>
            </span>
          </div>
        </div>
        <HeroArt />
      </div>

      <dl className="facts rise" style={{ '--d': '560ms' }}>
        {intern ? (
          <div className="fact">
            <dt>Research</dt>
            <dd>{intern.org}<span>{intern.title}, {shortPeriod(intern.period)}</span></dd>
          </div>
        ) : null}
        <div className="fact">
          <dt>Hackathons</dt>
          <dd>{stat('Wins')} wins<span>{stat('Podiums')} podium finishes</span></dd>
        </div>
        <div className="fact">
          <dt>Mentoring</dt>
          <dd>{stat('People guided')} people<span>ML Mentor, DJS Compute</span></dd>
        </div>
        {degree ? (
          <div className="fact">
            <dt>Studying</dt>
            <dd>{degree.score} {degree.unit}<span>B.Tech CSE (Data Science)</span></dd>
          </div>
        ) : null}
      </dl>
      <Ticker />
    </header>
  );
}
