#!/usr/bin/env node
/**
 * Refresh the two lists the site reads from outside: Medium posts and
 * open-source pull requests.
 *
 *   node tools/refresh-feeds.mjs           # Medium only (runs before every build)
 *   node tools/refresh-feeds.mjs --oss     # also re-pull PRs from GitHub (needs `gh` signed in)
 *
 * Both write committed JSON in src/data. A fetch that fails leaves the file as
 * it was, so a build with no network ships the last good copy instead of an
 * empty section. The browser never talks to Medium or GitHub: Medium sends no
 * CORS header, and an unauthenticated GitHub search from every visitor would
 * hit the rate limit inside a minute.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const MEDIUM_USER = 'meghdave2006';
const GH_USER = 'MEGH06';

const decode = (s) => s
  .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
  .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#x27;/g, "'");
const tag = (xml, name) => {
  const m = xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`));
  return m ? decode(m[1]).trim() : '';
};

async function medium() {
  const res = await fetch(`https://medium.com/feed/@${MEDIUM_USER}`, {
    headers: { 'User-Agent': 'Mozilla/5.0 (portfolio build)' },
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`Medium answered ${res.status}`);
  const xml = await res.text();
  const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, it]) => {
    const html = tag(it, 'content:encoded');
    const text = html.replace(/<figure[\s\S]*?<\/figure>/g, ' ').replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ').trim();
    const words = text ? text.split(' ').length : 0;
    const pub = new Date(tag(it, 'pubDate'));
    const excerpt = text.length > 200 ? `${text.slice(0, 200).replace(/\s+\S*$/, '')}…` : text;
    return {
      title: tag(it, 'title'),
      link: tag(it, 'link').split('?')[0],
      date: pub.toISOString().slice(0, 10),
      pubDate: pub.toISOString(),
      categories: [...it.matchAll(/<category>([\s\S]*?)<\/category>/g)].map((m) => decode(m[1])),
      excerpt,
      thumbnail: html.match(/<img[^>]+src="([^"]+)"/)?.[1] ?? null,
      readingTime: Math.max(1, Math.ceil(words / 230)),
      words,
    };
  });
  if (!items.length) throw new Error('feed had no items');
  return items.sort((a, b) => b.pubDate.localeCompare(a.pubDate));
}

function gh(args) {
  return JSON.parse(execFileSync('gh', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }));
}

function oss() {
  const found = gh(['api', `search/issues?q=author:${GH_USER}+type:pr+is:merged+-user:${GH_USER}+is:public&per_page=100`]).items;
  const repos = new Map();
  const out = [];
  for (const it of found) {
    const repo = it.repository_url.replace('https://api.github.com/repos/', '');
    if (!repos.has(repo)) repos.set(repo, gh(['api', `repos/${repo}`]));
    const r = repos.get(repo);
    if (r.private) continue;
    const pr = gh(['api', `repos/${repo}/pulls/${it.number}`]);
    // Merged work only. An open PR is a proposal, not a contribution yet; it
    // appears here on its own the day it is merged.
    if (!pr.merged_at) continue;
    const state = 'merged';
    out.push({
      repo,
      repoUrl: r.html_url,
      repoDescription: r.description,
      stars: r.stargazers_count,
      title: pr.title,
      url: pr.html_url,
      state,
      date: (pr.merged_at ?? pr.created_at).slice(0, 10),
      additions: pr.additions,
      deletions: pr.deletions,
    });
  }
  return out.sort((a, b) => b.stars - a.stars || b.date.localeCompare(a.date));
}

const save = (file, data) => {
  const path = `${root}src/data/${file}`;
  const before = readFileSync(path, 'utf8');
  const after = `${JSON.stringify(data, null, 1)}\n`;
  if (before !== after) writeFileSync(path, after);
  console.log(`[feeds] ${file}: ${data.length} entries${before === after ? ' (unchanged)' : ''}`);
};

try {
  save('posts.json', await medium());
} catch (e) {
  console.warn(`[feeds] Medium skipped, keeping the last copy: ${e.message}`);
}

if (process.argv.includes('--oss')) {
  try {
    save('oss.json', oss());
  } catch (e) {
    console.warn(`[feeds] GitHub skipped, keeping the last copy: ${e.message}`);
  }
}
