// Every piece of user text must reach the page escaped. Two layers:
//   1. known attack strings in every field, theme and paper;
//   2. a seeded property test with random hostile text (replay with the seed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderHunt, renderPreview } from '../skills/hunt-md/scripts/lib/render.mjs';
import { THEME_IDS } from '../skills/hunt-md/scripts/themes/index.mjs';
import { PAPER_IDS } from '../skills/hunt-md/scripts/lib/papers.mjs';
import { STYLES } from '../skills/hunt-md/scripts/lib/validate.mjs';

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '<b onmouseover=alert(1)>bold</b>',
  '&lt;script&gt; already escaped &amp; stays text',
];

/** A document with every user field set to `text`, for one clue style. */
function hostile(text, style = 'riddle') {
  return {
    title: text,
    host: text,
    teams: [text, text],
    stops: [
      { hide: text, answer: text, style, clue: text, steps: ['N2', 'E1'], id: 'a' },
      { hide: text + '2', answer: text, style, clue: text, steps: ['S1'], id: 'b' },
    ],
    prize: { line: text, hide: text },
  };
}

/** The only <script> in a page is the fit script; no tag carries an on* handler. */
function assertSafe(html, label) {
  assert.equal((html.match(/<script\b/gi) || []).length, 1, `${label}: one script only`);
  // Look at attribute names only: drop quoted values, which hold escaped text.
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
  }
  // The engine's own svg, polyline, circle, path, g and p tags are fine; injected ones are not.
  assert.doesNotMatch(html, /<(img|iframe|object|embed)\b/i, `${label}: injected tag`);
  assert.doesNotMatch(html, /<svg[^>]*onload/i, `${label}: svg onload`);
  assert.doesNotMatch(html, /<[^>]*javascript:/i, `${label}: javascript: URL in a tag`);
}

test('attack strings in every field, style, theme and paper are escaped', () => {
  for (const attack of ATTACKS) {
    for (const style of STYLES) {
      for (const theme of THEME_IDS) {
        assertSafe(renderHunt(hostile(attack, style), { theme, paper: PAPER_IDS[0] }), `${style}/${theme}: ${attack}`);
      }
    }
    for (const paper of PAPER_IDS) assertSafe(renderHunt(hostile(attack), { paper }), `${paper}: ${attack}`);
  }
});

test('the injected svg tag never survives, even inside map and picture clues', () => {
  const html = renderHunt(hostile('"><svg onload=alert(1)>', 'picture-word'));
  assert.equal((html.match(/<svg\b/g) || []).length, 0, 'no svg without a map card');
  const map = renderHunt(hostile('"><svg onload=alert(1)>', 'map'));
  assert.equal((map.match(/<svg\b/g) || []).length, 2, 'only the two engine maps');
});

test('the lang attribute cannot break out of its quotes', () => {
  const html = renderHunt({ ...hostile('x'), lang: 'en" onload="alert(1)' });
  assert.match(html, /lang="en&quot; onload=&quot;alert\(1\)"/);
  assertSafe(html, 'lang');
});

test('preview escapes too', () => {
  assertSafe(renderPreview(hostile(ATTACKS[0])), 'preview');
});

// mulberry32: small, fast, deterministic.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIECES = ['<', '>', '"', "'", '&', '/', '=', 'script', 'onerror', ' ', '\n', '+', '- ', 'مرحبا', 'שלום', '種', '🌱', 'é', 'x', String.fromCharCode(0x202e), String.fromCharCode(0)];

test('property: random hostile text never injects markup', () => {
  const SEED = 20261214;
  const CASES = 250;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('');
  for (let i = 0; i < CASES; i++) {
    const doc = {
      title: text(10),
      host: text(5),
      teams: [text(4)],
      stops: [
        { hide: text(8), answer: text(6), style: STYLES[i % STYLES.length], clue: text(30), steps: ['N1'] },
        { hide: text(8), answer: text(6), style: STYLES[(i + 1) % STYLES.length], clue: text(30), steps: ['W2'] },
      ],
      prize: { line: text(10), hide: text(8) },
    };
    const theme = THEME_IDS[i % THEME_IDS.length];
    try {
      assertSafe(renderHunt(doc, { theme }), `case ${i}`);
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i}, doc ${JSON.stringify(doc)})`;
      throw e;
    }
  }
});
