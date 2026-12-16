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
      { kind: 'photo', img: 'messi-wc', cap: 'World champion', sub: '2022' },
      { kind: 'photo', img: 'remontada', cap: 'La Remontada', sub: '6–1, 2017' },
      { kind: 'photo', img: 'flick', cap: 'Hansi Flick', sub: 'Barça' },
      { kind: 'photo', img: 'msn', cap: 'MSN', sub: '2015' },
      { kind: 'photo', img: 'miami', cap: 'Inter Miami', sub: '2023' },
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
      { kind: 'photo', img: 'kohli-rcb', cap: 'IPL champions', sub: '2025' },
      { kind: 'photo', img: 'kohli-2', cap: 'Melbourne', sub: '2022' },
      { kind: 'photo', img: 'kohli-5', cap: 'Mohali', sub: '2016' },
      { kind: 'photo', img: 'kohli-4', cap: '"60 overs of hell"', sub: "Lord's, 2021" },
      { kind: 'photo', img: 'kohli-india', cap: '50th ODI hundred', sub: '2023' },
      { kind: 'photo', img: 'kohli-3', cap: 'T20 World Cup', sub: '2024' },
      { kind: 'photo', img: 'kohli-6', cap: 'Champions Trophy', sub: '2025' },
      { kind: 'photo', img: 'chinnaswamy', cap: 'Chinnaswamy', sub: 'Bengaluru' },
    ],
  },

  swim: {
    label: 'Swimming', color: '#64d2ff', title: 'Michael Phelps', line: '23 golds.',
    cards: [
      { kind: 'photo', img: 'phelps-race', cap: 'Butterfly', sub: '' },
      { kind: 'photo', img: 'phelps-2', cap: 'Racing', sub: '' },
      { kind: 'photo', img: 'phelps-medals', cap: 'The podium', sub: '' },
    ],
  },

  movies: {
    label: 'Movie geek', color: '#bf5af2', title: 'Movies and shows', line: 'On loop.',
    cards: [
      { kind: 'photo', img: 'allu', cap: 'Main Hoon Lucky The Racer', sub: '' },
      { kind: 'photo', img: 'holland', cap: 'No Way Home', sub: 'Brand New Day' },
      { kind: 'photo', img: 'garfield', cap: 'The Amazing Spider-Man', sub: '' },
      { kind: 'photo', img: 'htlag', cap: 'How to Lose a Guy in 10 Days', sub: '' },
      { kind: 'photo', img: 'friends', cap: 'Friends', sub: '' },
      { kind: 'photo', img: 'baker', cap: 'The Mentalist', sub: '' },
      { kind: 'photo', img: 'samberg', cap: 'Brooklyn Nine-Nine', sub: '' },
      { kind: 'photo', img: 'maguire', cap: 'Spider-Man', sub: '2002' },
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
