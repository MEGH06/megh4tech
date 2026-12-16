/**
 * The fan boards: what opens when a widget on the desktop is clicked. Each is
 * a story pinned up in order and tied together with thread.
 *
 * Card kinds:
 *   photo  { img, cap, sub }  a print; img is a slot in BOARD_PHOTOS (or a
 *                              path under /life/). A slot with no photo
 *                              falls back to a note with the same words.
 *   note   { tag, text }       an index card
 *   big    { text, sub }       a headline sticker
 *   screen {}                  the Screen Time chart
 *   zones  {}                  clocks around the world
 */

export const SCREEN_WEEK = [
  ['M', 6.4], ['T', 6.9], ['W', 6.2], ['T', 7.1], ['F', 6.6], ['S', 7.4], ['S', 6.8],
];

export const BOARDS = {
  football: {
    label: 'Football', color: '#ff6482', title: 'Leo Messi', line: 'Barça, always.',
    cards: [
      { kind: 'photo', img: 'messi-trophy', cap: 'World champion, 2022' },
      { kind: 'photo', img: 'messi-kiss', cap: 'Kissing the trophy' },
      { kind: 'photo', img: 'messi-clasico', cap: 'Barça 5, Real Madrid 0' },
      { kind: 'photo', img: 'messi-msn', cap: 'MSN' },
      { kind: 'photo', img: 'messi-young', cap: 'The first goal' },
    ],
  },

  f1: {
    label: 'Formula 1', color: '#ff453a', title: 'Lewis Hamilton', line: 'Seven times.',
    cards: [
      { kind: 'photo', img: 'ham-young', cap: 'The kid', sub: 'McLaren, 1998' },
      { kind: 'photo', img: 'ham-mclaren', cap: 'McLaren', sub: '2008' },
      { kind: 'photo', img: 'ham-rosberg', cap: 'Lewis and Nico', sub: '2013–16' },
      { kind: 'photo', img: 'ham-merc', cap: 'Mercedes', sub: '2013–24' },
      { kind: 'photo', img: '/life/f1-sq.webp', cap: 'Ferrari', sub: '2025' },
    ],
  },

  cricket: {
    label: 'Cricket', color: '#ff375f', title: 'Virat Kohli', line: 'King Kohli.',
    cards: [
      { kind: 'photo', img: 'kohli-mohali', cap: 'Mohali 2016, 82 not out vs Australia' },
      { kind: 'photo', img: 'kohli-melbourne', cap: 'Melbourne 2022 vs Pakistan' },
      { kind: 'photo', img: 'kohli-tests', cap: 'Test hundred vs Australia' },
      { kind: 'photo', img: 'kohli-rcb', cap: 'RCB, 2016' },
      { kind: 'photo', img: 'kohli-ear', cap: 'Test cricket' },
    ],
  },

  swim: {
    label: 'Swimming', color: '#64d2ff', title: 'Michael Phelps', line: '23 golds.',
    cards: [
      { kind: 'photo', img: 'phelps-medals', cap: '28 Olympic medals' },
      { kind: 'photo', img: 'phelps-rio', cap: 'Butterfly, Rio 2016' },
      { kind: 'photo', img: 'phelps-roar', cap: 'Beijing 2008' },
      { kind: 'photo', img: 'phelps-under', cap: 'Butterfly' },
    ],
  },

  movies: {
    label: 'Movie geek', color: '#bf5af2', title: 'Movies and shows', line: 'On loop.',
    cards: [
      { kind: 'photo', img: 'movie-lucky', cap: 'Main Hoon Lucky The Racer' },
      { kind: 'photo', img: 'movie-ironman', cap: 'Iron Man' },
      { kind: 'photo', img: 'movie-garfield', cap: 'The Amazing Spider-Man' },
      { kind: 'photo', img: 'movie-b99', cap: 'Brooklyn Nine-Nine' },
      { kind: 'photo', img: 'movie-mentalist', cap: 'The Mentalist' },
      { kind: 'photo', img: 'poster-htlag', cap: 'How to Lose a Guy in 10 Days' },
      { kind: 'photo', img: 'poster-tobey', cap: 'Spider-Man' },
      { kind: 'photo', img: 'movie-interstellar', cap: 'Interstellar' },
      { kind: 'photo', img: 'movie-endgame', cap: 'Avengers: Endgame' },
    ],
  },

  doom: {
    label: 'Screen Time', color: '#ff9f0a', title: 'Doomscroller', line: 'Just one more reel.',
    cards: [
      { kind: 'screen' },
      { kind: 'big', text: 'One more', sub: 'Every night' },
    ],
  },

  clock: {
    label: 'Mumbai', color: '#ffd60a', title: 'Free anytime', line: 'I have worked across many time zones, so any time works.',
    cards: [
      { kind: 'big', text: 'Free anytime', sub: 'Mumbai, IST' },
      { kind: 'zones' },
    ],
  },
};

/** True when a board has something to show: a photo on disk, or a panel. */
export function hasBoard(id, photos) {
  const b = BOARDS[id];
  if (!b) return false;
  return b.cards.some((c) => c.kind !== 'photo' || c.img.startsWith('/') || photos[c.img]);
}
