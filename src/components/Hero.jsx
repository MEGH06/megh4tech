import { DRIVER, DRIVER_ROLES } from '../data/driver';
import { HEADLINE, SUBHEAD } from '../data/about';
import { SUMMARY } from '../data/results';
import { ROLES } from '../data/paddock';
import { LADDER } from '../data/education';
import { CONTACT } from '../data/contact';
import Terminal from './Terminal';

/** "Jun 2025 — Dec 2025" → "Jun–Dec 2025", so it fits on one line. */
const shortPeriod = (p = '') => {
  const m = p.match(/^(\w{3}) (\d{4})\s*—\s*(\w{3}) (\d{4})$/);
  if (!m) return p;
  return m[2] === m[4] ? `${m[1]}–${m[3]} ${m[2]}` : `${m[1]} ${m[2]} – ${m[3]} ${m[4]}`;
};

const stat = (label) => SUMMARY.find((s) => s.label === label)?.value;

export default function Hero() {
  const intern = ROLES.find((r) => r.kind === 'Internship');
  const degree = LADDER.find((r) => r.current);

  return (
    <header className="hero wrap" id="home">
      <div className="hero-grid">
        <div>
          <p className="eyebrow">
            <span>{DRIVER_ROLES[0].replace(/\s*\/\s*/g, '/')}</span>
            <span className="sep">·</span>
            <span>{DRIVER.base}</span>
          </p>
          <h1 className="display">{HEADLINE}</h1>
          <p className="subhead">{SUBHEAD}</p>
          <div className="cta">
            <a className="btn" href="#contact">Get in touch</a>
            <a className="btn btn-ghost" href="#work">See the work</a>
            <span className="cta-links">
              <a className="link" href={CONTACT.github} target="_blank" rel="noreferrer">GitHub<span className="arrow">↗</span></a>
              <a className="link" href={CONTACT.linkedin} target="_blank" rel="noreferrer">LinkedIn<span className="arrow">↗</span></a>
            </span>
          </div>
        </div>
        <Terminal />
      </div>

      <dl className="facts">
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
    </header>
  );
}
