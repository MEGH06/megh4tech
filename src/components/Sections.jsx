import { useState } from 'react';
import { BIO } from '../data/driver';
import { ABOUT } from '../data/about';
import { PROJECTS } from '../data/projects';
import { RESULTS, SUMMARY } from '../data/results';
import { ROLES } from '../data/paddock';
import { LADDER } from '../data/education';
import { RESEARCH } from '../data/programmes';
import { GROUPS } from '../data/skills';
import { STARTUPS, STARTUP_COUNT, STARTUP_WORK } from '../data/startups';
import OSS from '../data/oss.json';
import POSTS from '../data/posts.json';
import { asset } from '../lib/assets';
import ProjectViz from './ProjectViz';
import { Words, CountUp } from './Motion';
import { PROJECT_RANK, FEATURED } from '../data/rank';

/* -------------------------------------------------------------------------- */

export function Section({ id, num, title, note, children }) {
  return (
    <section className="section wrap" id={id} aria-labelledby={`${id}-title`}>
      <div className="section-head" data-reveal>
        <span className="section-num">{num}</span>
        <h2 className="section-title" id={`${id}-title`}><Words text={title} /></h2>
        {note ? <p className="section-note">{note}</p> : null}
      </div>
      <div data-reveal style={{ '--d': '120ms' }}>{children}</div>
    </section>
  );
}

const Ext = ({ href, children }) => (
  <a className="link" href={href} target="_blank" rel="noreferrer">{children}<span className="arrow">↗</span></a>
);

/* --- About ---------------------------------------------------------------- */

export function About() {
  const [long, setLong] = useState(false);
  return (
    <Section id="about" num="01" title="About">
      <div className="prose">
        {ABOUT.map((p) => <p key={p}>{p}</p>)}
      </div>
      <button type="button" className="toggle" aria-expanded={long} onClick={() => setLong((v) => !v)}>
        {long ? '− Short version' : '+ The longer version'}
      </button>
      {long ? (
        <div className="prose long">
          {BIO.map((p) => <p key={p.slice(0, 32)}>{p}</p>)}
        </div>
      ) : null}
    </Section>
  );
}

/* --- Work ----------------------------------------------------------------- */

const awardFor = (title) => RESULTS.find((r) => r.project === title);

function CaseStudy({ p }) {
  const parts = [
    ['Problem', p.problem],
    ['My role', p.role],
    ['How it was built', p.built],
  ].filter(([, v]) => v);
  if (!parts.length) return null;
  return (
    <details className="more">
      <summary>How it was built</summary>
      <div className="more-body">
        <dl>
          {parts.map(([k, v]) => (
            <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
      </div>
    </details>
  );
}

function Links({ p }) {
  if (!p.demo && !p.code) return null;
  return (
    <div className="project-links">
      {p.demo ? <Ext href={p.demo}>Live</Ext> : null}
      {p.code ? <Ext href={p.code}>Code</Ext> : null}
    </div>
  );
}

const rankOf = (id) => {
  const i = PROJECT_RANK.indexOf(id);
  return i < 0 ? PROJECT_RANK.length : i;
};

/** "See more" — one shared control, so every long list reads the same way. */
function More({ open, onToggle, count, what }) {
  return (
    <button type="button" className="see-more" aria-expanded={open} onClick={onToggle}>
      {open ? `Show less` : `See all ${count} ${what}`}
      <span aria-hidden="true">{open ? '↑' : '↓'}</span>
    </button>
  );
}

export function Work() {
  const [all, setAll] = useState(false);
  const sorted = [...PROJECTS].sort((a, b) => rankOf(a.id) - rankOf(b.id) || a.pos - b.pos);
  const lead = sorted.slice(0, FEATURED);
  const rest = sorted.slice(FEATURED);

  return (
    <Section id="work" num="04" title="Selected work" note="Things I’ve built at hackathons, in research and on my own.">
      <ol className="work">
        {lead.map((p, i) => {
          const award = awardFor(p.title);
          return (
            <li className={`project${i % 2 ? ' flip' : ''}`} id={`p-${p.id}`} key={p.id} data-reveal>
              <div>
                {p.shot ? (
                  <div className="shot"><img src={asset(p.shot)} alt={`${p.title} screenshot`} loading="lazy" decoding="async" /></div>
                ) : p.viz ? (
                  <div className="shot"><ProjectViz mode={p.viz} label={p.vizLabel} /></div>
                ) : null}
              </div>
              <div>
                <div className="project-head">
                  <h3 className="project-title">{p.title}</h3>
                  <span className="project-field">{p.field}</span>
                </div>
                {award ? (
                  <div className="project-award">
                    <span className={`badge ${award.result === 'Winner' ? 'badge-win' : ''}`}>
                      {award.result} · {award.event}
                    </span>
                  </div>
                ) : null}
                <p className="project-blurb">{p.blurb}</p>
                {p.result ? <p className="project-result">{p.result}</p> : null}
                <ul className="tags">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>
                <Links p={p} />
                <CaseStudy p={p} />
              </div>
            </li>
          );
        })}
      </ol>

      {rest.length ? (
        <>
          {all ? (
          <ul className="rows compact" style={{ marginTop: 40 }}>
            {rest.map((p) => {
              const award = awardFor(p.title);
              return (
                <li className="row" id={`p-${p.id}`} key={p.id}>
                  <span className="row-title">{p.title}</span>
                  <span className="row-text">
                    {award ? <><span className={`badge ${award.result === 'Winner' ? 'badge-win' : ''}`}>{award.result} · {award.event}</span>{' '}</> : null}
                    {p.blurb}
                  </span>
                  <span className="row-end">
                    {p.demo ? <Ext href={p.demo}>Live</Ext> : null}
                    {p.code ? <Ext href={p.code}>Code</Ext> : null}
                  </span>
                  <details className="more">
                    <summary>Details</summary>
                    <div className="more-body">
                      <dl>
                        {p.problem ? <div><dt>Problem</dt><dd>{p.problem}</dd></div> : null}
                        {p.role ? <div><dt>My role</dt><dd>{p.role}</dd></div> : null}
                        {p.built ? <div><dt>How it was built</dt><dd>{p.built}</dd></div> : null}
                        {p.result ? <div><dt>Result</dt><dd>{p.result}</dd></div> : null}
                      </dl>
                      <ul className="tags">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>
                    </div>
                  </details>
                </li>
              );
            })}
          </ul>
          ) : null}
          <More open={all} onToggle={() => setAll((v) => !v)} count={PROJECTS.length} what="projects" />
        </>
      ) : null}
    </Section>
  );
}

/* --- Journey -------------------------------------------------------------- */

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const yearOf = (s) => Number(String(s ?? '').match(/\d{4}/)?.[0]) || null;
const monthOf = (s) => {
  const m = String(s ?? '').slice(0, 3).toLowerCase();
  const i = MONTHS.indexOf(m);
  return i < 0 ? 0 : i + 1;
};

/** Every hackathon, grouped by year, most recent first. RESULTS is ordered
 * most recent first, so a result with no date takes the year of the next
 * dated result below it (the earliest it can be) and shows no date of its own.
 */
function buildHackathons() {
  const items = [];
  let carry = null;
  [...RESULTS].reverse().forEach((r) => {
    const y = yearOf(r.season);
    if (y) carry = y;
    items.push({
      key: `r-${r.round}`,
      year: y ?? carry,
      month: monthOf(r.season),
      date: r.season && /[a-z]/i.test(r.season) ? r.season : null,
      kind: 'Hackathon',
      title: r.event,
      venue: r.venue,
      badge: r.result,
      win: r.result === 'Winner',
      sub: r.project,
    });
  });
  const groups = new Map();
  items.forEach((it) => {
    if (!groups.has(it.year)) groups.set(it.year, []);
    groups.get(it.year).push(it);
  });
  return [...groups.entries()]
    .sort(([a], [b]) => b - a)
    .map(([year, list]) => [year, list.sort((a, b) => b.month - a.month)]);
}

/** One entry of a timeline: date or kind on the left, the rest beside it. */
function Event({ it }) {
  return (
    <li className="event">
      <span className="event-date">{it.date ?? it.kind}</span>
      <div>
        <div className="event-head">
          <span className="event-title">{it.title}</span>
          {it.badge ? <span className={`badge ${it.win ? 'badge-win' : ''}`}>{it.badge}</span> : null}
          {it.live ? <span className="badge badge-live">Current</span> : null}
        </div>
        {it.venue || it.sub ? (
          <div className="event-sub">{[it.sub, it.venue].filter(Boolean).join(' · ')}</div>
        ) : null}
        {it.date ? <div className="event-kind">{it.kind}</div> : null}
        {it.body ? (
          <details className="more">
            <summary>Details</summary>
            <div className="more-body">
              <p>{it.body}</p>
              {it.tags?.length ? <ul className="tags">{it.tags.map((t) => <li key={t}>{t}</li>)}</ul> : null}
            </div>
          </details>
        ) : null}
      </div>
    </li>
  );
}

const JOURNEY_LEAD = 5;

export function Journey() {
  const [all, setAll] = useState(false);
  const full = buildHackathons();
  const total = full.reduce((n, [, list]) => n + list.length, 0);
  // The most recent few, unless asked for everything: count how many come
  // before each year, and take what is left of the budget.
  const limit = all ? Infinity : JOURNEY_LEAD;
  const before = full.map((_, i) => full.slice(0, i).reduce((n, [, l]) => n + l.length, 0));
  const years = full
    .map(([y, list], i) => [y, list.slice(0, Math.max(0, limit - before[i]))])
    .filter(([, list]) => list.length);
  return (
    <Section id="hackathons" num="05" title="Hackathon journey" note="Every hackathon, most recent first.">
      <dl className="stats">
        {SUMMARY.filter((s) => s.label !== 'People guided').map((s) => (
          <div className="stat" key={s.label}>
            <dd><CountUp value={s.value} /></dd>
            <dt>{s.label}</dt>
          </div>
        ))}
      </dl>
      {years.map(([year, list]) => (
        <div className="year" key={year}>
          <div className="year-label">{year}</div>
          <ul className="year-items">{list.map((it) => <Event it={it} key={it.key} />)}</ul>
        </div>
      ))}
      {total > JOURNEY_LEAD ? (
        <More open={all} onToggle={() => setAll((v) => !v)} count={total} what="hackathons" />
      ) : null}
    </Section>
  );
}

/* --- Experience ----------------------------------------------------------- */

/**
 * The work, as distinct from what was won: startups first, then each role in
 * ROLES (data/paddock.js), ongoing ones before finished ones. A new role is a
 * new entry in ROLES; nothing here changes.
 */
// Which roles Experience shows for now. The rest stay in ROLES for later.
const SHOWN_ROLES = ['stint'];

function buildExperience() {
  const roles = ROLES.filter((r) => SHOWN_ROLES.includes(r.id)).map((r) => ({
    key: `role-${r.id}`,
    date: r.period ? r.period.replace(/\s*[—–]\s*/, ' – ').replace(/ \d{4}(?= –)/, '') : null,
    kind: r.kind,
    title: r.org ? `${r.title}, ${r.org}` : r.title,
    body: r.detail,
    tags: r.skills,
    live: /present/i.test(r.period ?? ''),
    order: /present/i.test(r.period ?? '') ? 2 : r.period ? 1 : 0,
  }));
  return [
    {
      key: 'startups',
      date: null,
      kind: 'Startups',
      title: `Engineer at ${STARTUP_COUNT} startups`,
      sub: STARTUP_WORK.join(' · '),
      body: STARTUPS.length ? STARTUPS.map((x) => x.name).join(', ') : null,
      live: true,
    },
    ...roles.sort((a, b) => b.order - a.order),
  ];
}

/** The figures and the list; also what the Experience app shows on a phone. */
export function ExperienceList() {
  const list = buildExperience();
  return (
    <>
      <dl className="stats">
        <div className="stat"><dd><CountUp value={STARTUP_COUNT} /></dd><dt>Startups</dt></div>
        <div className="stat"><dd><CountUp value={SUMMARY.find((x) => x.label === 'People guided')?.value} /></dd><dt>People guided</dt></div>
      </dl>
      <ul className="year-items">{list.map((it) => <Event it={it} key={it.key} />)}</ul>
    </>
  );
}

export function Experience() {
  return (
    <Section id="experience" num="03" title="Experience">
      <ExperienceList />
    </Section>
  );
}

/* --- Open source ---------------------------------------------------------- */

const fmtStars = (n) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : String(n));

export function OpenSource() {
  if (!OSS.length) return null;
  const byRepo = [...OSS.reduce((m, p) => {
    if (!m.has(p.repo)) m.set(p.repo, { ...p, prs: [] });
    m.get(p.repo).prs.push(p);
    return m;
  }, new Map()).values()].sort((a, b) => b.stars - a.stars);
  const names = byRepo.map((r) => r.repo.split('/')[1]);
  const list = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0];

  return (
    <Section id="open-source" num="06" title="Open source" note="Actively contributing, mostly to RAG, agent and LLM infrastructure.">
      <p className="contact-lead" style={{ fontSize: 'clamp(1.5rem, 3vw, 2.125rem)' }}>
        {OSS.length} pull requests merged into {list}.
      </p>
      <ul className="posts" style={{ marginTop: 32 }}>
        {byRepo.map((r) => (
          <li className="post" key={r.repo}>
            <a href={`${r.repoUrl}/pulls?q=is%3Apr+is%3Amerged+author%3AMEGH06`} target="_blank" rel="noreferrer">
              <span className="meta"><span>{r.repo.split('/')[0]}</span><span>★ {fmtStars(r.stars)}</span></span>
              <span className="post-title" style={{ marginTop: 6 }}>{r.repo.split('/')[1]}</span>
              <span className="post-ex">{r.repoDescription}</span>
              <span className="meta"><span>{r.prs.length} merged</span><span>↗</span></span>
            </a>
          </li>
        ))}
      </ul>
      <details className="more">
        <summary>What was merged</summary>
        <div className="more-body">
          <ul className="rows">
            {OSS.map((p) => (
              <li className="row" key={p.url} style={{ padding: '12px 0' }}>
                <a className="link" href={p.url} target="_blank" rel="noreferrer">{p.title}</a>
                <div className="meta" style={{ marginTop: 4 }}>{p.repo}</div>
              </li>
            ))}
          </ul>
        </div>
      </details>
    </Section>
  );
}

/* --- Research ------------------------------------------------------------- */

export function Research() {
  return (
    <Section id="research" num="07" title="Research">
      <ul className="rows research">
        {RESEARCH.map((r) => (
          <li className="row" key={r.id}>
            <div className="research-top">
              <h3 className="research-title">{r.title}</h3>
              <span className={`badge ${r.status === 'Ongoing' ? 'badge-live' : ''}`}>{r.status}</span>
            </div>
            {r.where ? <div className="meta">{r.where}</div> : null}
            <p>{r.blurb}</p>
            <ul className="tags">{r.tags.map((t) => <li key={t}>{t}</li>)}</ul>
            {r.paper ? <div className="project-links"><Ext href={r.paper}>Paper</Ext></div> : null}
          </li>
        ))}
      </ul>
    </Section>
  );
}

/* --- Writing -------------------------------------------------------------- */

const fmtDate = (iso) => new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });

export function Writing({ medium }) {
  return (
    <Section id="writing" num="08" title="Writing" note="Explainers on the things I work on.">
      {POSTS.length ? (
        <ul className="posts">
          {POSTS.map((p) => (
            <li className="post" key={p.link}>
              <a href={p.link} target="_blank" rel="noreferrer">
                <span className="post-title">{p.title}</span>
                <span className="post-ex">{p.excerpt}</span>
                <span className="meta"><span>{fmtDate(p.date)} · {p.readingTime} min</span><span>Medium ↗</span></span>
              </a>
            </li>
          ))}
          <li className="post">
            <a href={medium} target="_blank" rel="noreferrer" style={{ borderStyle: 'dashed', background: 'transparent' }}>
              <span className="post-title">More on the way</span>
              <span className="post-ex">New posts appear here as they are published.</span>
              <span className="meta"><span>Follow on Medium</span><span>↗</span></span>
            </a>
          </li>
        </ul>
      ) : (
        <div className="empty">Writing is on the way. <Ext href={medium}>Medium</Ext></div>
      )}
    </Section>
  );
}

/* --- Education ------------------------------------------------------------ */

export function Education() {
  return (
    <Section id="education" num="02" title="Education">
      <ul className="rows">
        {[...LADDER].reverse().map((r) => (
          <li className="row edu-row" key={r.id}>
            <div>
              <div className="edu-name">{r.institution}</div>
              <div className="edu-q">{r.qualification}</div>
              {r.season || r.current ? (
                <div className="meta" style={{ marginTop: 4 }}>
                  {r.season}{r.current ? ' · currently studying' : ''}
                </div>
              ) : null}
            </div>
            <div className="edu-score">{r.score}<small>{r.unit}</small></div>
          </li>
        ))}
      </ul>
    </Section>
  );
}

/* --- Skills --------------------------------------------------------------- */

const SKILL_LEAD = 5;

export function Skills() {
  const [all, setAll] = useState(false);
  const shown = all ? GROUPS : GROUPS.slice(0, SKILL_LEAD);
  return (
    <Section id="skills" num="09" title="Skills">
      <dl className="skills">
        {shown.map((g) => (
          <div className="skill-row" key={g.id}>
            <dt>{g.label}</dt>
            <dd>{g.marks.map((m) => <span key={m}>{m}</span>)}</dd>
          </div>
        ))}
      </dl>
      {GROUPS.length > SKILL_LEAD ? (
        <More open={all} onToggle={() => setAll((v) => !v)} count={GROUPS.length} what="groups" />
      ) : null}
    </Section>
  );
}
