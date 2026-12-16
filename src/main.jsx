import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

// Schibsted Grotesk for everything a person reads: a grotesk drawn for a news
// publisher, so it is built for long reading at text sizes and carries some
// character at display sizes — and it is not one of the faces every generated
// site defaults to. Fragment Mono for what a machine would print (dates,
// labels, the terminal). Self-hosted, latin subset only.
import '@fontsource-variable/schibsted-grotesk/wght.css';
import '@fontsource/fragment-mono/latin-400.css';
// Newsreader for headlines: an editorial serif with optical sizes, set large
// with italic accents. It is what makes the page read as written, not built.
import '@fontsource-variable/newsreader/opsz.css';
import '@fontsource-variable/newsreader/opsz-italic.css';

import './styles/site.css';

import Site from './Site';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Site />
  </StrictMode>,
);
