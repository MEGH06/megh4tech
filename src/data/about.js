/**
 * The short About — the only copy on the site that was rewritten in the
 * redesign. Everything else is read from the data files exactly as it was.
 *
 * The long version is still `BIO` in driver.js; it sits behind a toggle for
 * anyone who wants the full story, and it is what tools/seo.mjs reads.
 */

import { SUMMARY } from './results.js';

// Derived, so the About can never disagree with the record below it.
const WINS = SUMMARY.find((s) => s.label === 'Wins')?.value;

/**
 * The hero line. Plain on purpose: an engineer describing what he does, not a
 * slogan. The work further down makes the case; the opening line does not
 * have to.
 */
export const HEADLINE = ['Hi, I’m Megh.', 'I build software,', 'mostly around AI.'];

/** Under the headline: who, where, and where the experience came from. */
export const SUBHEAD =
  'I’m a final-year computer science student in Mumbai. Most of what I know '
  + 'came from building things: at hackathons, in research, and with '
  + 'startups.';

/** The About, short. Three sentences. */
export const ABOUT = [
  'I’m in my final year of a B.Tech in Computer Science (Data Science) at D.J. '
  + 'Sanghvi College of Engineering, with an Honours in Computational Finance.',
  'I build AI systems end to end: models, agents and retrieval, plus the '
  + 'backend and interface they run on.',
  'I did ML research at IIT Bombay on physics-informed neural networks, I’m '
  + 'writing a paper on federated learning, and I’ve won ' + WINS + ' hackathons.',
];
