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

/**
 * The About, short: Megh's own profile, combined with the way he describes
 * himself. Who and where, what he does, the record, the person.
 */
export const ABOUT = [
  'I’m Megh, a product engineer from Mumbai. For two years I’ve worked across '
  + 'the whole thing: AI systems, full stack apps, product design, and the '
  + 'sales conversations that come before any of it. I like owning a product '
  + 'from the first call to the model, the backend and the screen people '
  + 'actually use.',
  'I’m finishing a B.Tech in Computer Science (Data Science) at D.J. Sanghvi '
  + 'College of Engineering, with an Honours in Computational Finance. I '
  + 'graduate in summer 2027 and I’m available full time from then.',
  'Along the way I did ML research at IIT Bombay on physics-informed neural '
  + 'networks, I’m writing a paper on federated learning, I contribute to open '
  + 'source, and I’ve won ' + WINS + ' hackathons.',
  'Away from the keyboard I’m reading, going down a research rabbit hole, '
  + 'watching cricket, football or a good film, and following every F1 '
  + 'weekend a little too closely.',
];
