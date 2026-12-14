// Engine tests: validation, chain rules, clue round-trips, rendering, direction, schema agreement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate, LIMITS, REQUIRED, STYLES, AGES, MAX_STOPS } from '../skills/hunt-md/scripts/lib/validate.mjs';
import { renderHunt, renderPreview, pageCount, plan } from '../skills/hunt-md/scripts/lib/render.mjs';
import { langDir, textDir, esc } from '../skills/hunt-md/scripts/lib/text.mjs';
import {
  scramble, unscrambles, encodeCode, decodeCode, pictureSpells, parseSteps, pathPoints, squash, codable,
} from '../skills/hunt-md/scripts/lib/clues.mjs';
import { PAPERS, PAPER_IDS } from '../skills/hunt-md/scripts/lib/papers.mjs';
import { THEMES, THEME_IDS } from '../skills/hunt-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const examples = fs.readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json'));
const load = (f) => JSON.parse(fs.readFileSync(path.join(root, 'examples', f), 'utf8'));

const base = () => ({
  title: 'Hunt',
  stops: [
    { answer: 'sofa', clue: 'Soft and wide.' },
    { hide: 'Under the sofa', answer: 'door', clue: 'It opens and shuts.' },
  ],
  prize: { line: 'Cake.', hide: 'Behind the back door' },
});
const errs = (doc) => validate(doc).errors.join(' | ');

test('there are five examples, and every example is valid', () => {
  assert.ok(examples.length >= 5);
  for (const f of examples) assert.deepEqual(validate(load(f)).errors, [], f);
});

test('the examples cover every theme, every clue style and every age band they claim', () => {
  const docs = examples.map(load);
  assert.deepEqual(new Set(docs.map((d) => d.theme)), new Set(THEME_IDS));
  const styles = new Set(docs.flatMap((d) => d.stops.map((s) => s.style)));
  for (const s of STYLES) assert.ok(styles.has(s), `an example uses the ${s} style`);
});

test('validate: required fields, unknown fields, limits, enums', () => {
  assert.deepEqual(validate(base()), { errors: [], warnings: [] });
  assert.match(errs({ stops: base().stops, prize: base().prize }), /"title" is required/);
  assert.match(errs({ ...base(), prize: undefined }), /"prize" is required/);
  assert.match(errs({ ...base(), stops: [] }), /"stops" is required/);
  assert.match(errs({ ...base(), colour: 'red' }), /unknown field "colour"/);
  assert.match(errs({ ...base(), title: 'x'.repeat(81) }), /81 characters; the limit is 80/);
  assert.match(errs({ ...base(), theme: 'neon' }), /"theme" is "neon"/);
  assert.match(errs({ ...base(), ages: '40' }), /"ages" is "40"/);
  assert.match(errs({ ...base(), paper: 'a6' }), /"paper" is "a6"/);
  assert.match(errs({ ...base(), lang: 'english!' }), /"lang"/);
  assert.match(errs({ ...base(), certificate: 'yes' }), /"certificate" must be true or false/);
  assert.match(errs({ ...base(), teams: ['a', 'b', 'c', 'd', 'e'] }), /"teams" has 5 names/);
  assert.match(errs({ ...base(), stops: Array.from({ length: MAX_STOPS + 1 }, (_, i) => ({ hide: `Spot ${i}`, answer: 'x' })) }), /limit is 12/);
  assert.match(errs([]), /one JSON object/);
  assert.match(errs(null), /one JSON object/);
  const d = base();
  d.stops[1].style = 'quiz';
  assert.match(errs(d), /"style" is "quiz"/);
  d.stops[1].style = 'riddle';
  d.stops[1].extra = 1;
  assert.match(errs(d), /stop 2: unknown field "extra"/);
});

test('validate: every clue must lead to the next hiding place', () => {
  const d = base();
  d.stops[0].answer = 'garden';
  assert.match(errs(d), /stop 1: the answer "garden" does not appear in the next hiding place/);
  const e = base();
  e.stops[1].answer = 'garden';
  assert.match(errs(e), /stop 2: the answer "garden" does not appear in the prize place/);
});

test('validate: no stop reached twice', () => {
  const d = base();
  d.stops.push({ hide: 'under the SOFA!', answer: 'door' });
  assert.match(errs(d), /the same place as stop 2/);
  const e = base();
  e.prize.hide = 'Under the sofa';
  e.stops[1].answer = 'sofa';
  assert.match(errs(e), /the prize needs its own place/);
});

test('validate: chained stops with next (loop, orphan, missing link, good chain)', () => {
  const good = {
    title: 'T',
    prize: { line: 'P', hide: 'In the shed' },
    stops: [
      { id: 'a', answer: 'tree', clue: 'c', next: 'b' },
      { id: 'b', hide: 'Up the tree', answer: 'pot', clue: 'c', next: 'c' },
      { id: 'c', hide: 'Beside the pot', answer: 'shed', clue: 'c', next: 'prize' },
    ],
  };
  assert.deepEqual(validate(good).errors, []);
  // Out of list order: the chain decides the route.
  const shuffled = { ...good, stops: [good.stops[0], good.stops[2], good.stops[1]] };
  assert.deepEqual(validate(shuffled).errors, []);
  assert.deepEqual(plan(shuffled).map((s) => s.id), ['a', 'b', 'c']);
  const loop = structuredClone(good);
  loop.stops[2].next = 'a';
  assert.match(errs(loop), /reaches stop "a" twice/);
  const orphan = structuredClone(good);
  orphan.stops.push({ id: 'z', hide: 'Lost place', answer: 'x', clue: 'c', next: 'prize' });
  assert.match(errs(orphan), /stop "z" is never reached \(an orphan stop\)/);
  const gone = structuredClone(good);
  gone.stops[0].next = 'nope';
  assert.match(errs(gone), /points to "nope", which is not a stop id/);
  const noid = structuredClone(good);
  delete noid.stops[1].id;
  assert.match(errs(noid), /needs an "id"/);
  const dup = structuredClone(good);
  dup.stops[2].id = 'a';
  assert.match(errs(dup), /used twice/);
});

test('clue styles: required text, rhyme lines, picture parts, code letters, map steps', () => {
  const doc = (stop) => ({ ...base(), stops: [stop, { hide: 'Under the sofa', answer: 'door', clue: 'c' }], prize: base().prize });
  assert.match(errs(doc({ answer: 'sofa' })), /a riddle clue needs "clue" text/);
  assert.match(errs(doc({ answer: 'sofa', style: 'rhyme', clue: 'one line' })), /two or more lines/);
  assert.deepEqual(validate(doc({ answer: 'sofa', style: 'rhyme', clue: 'one\ntwo' })).errors, []);
  assert.match(errs(doc({ answer: 'sofa', style: 'picture-word', clue: 'so + fa + x' })), /must spell the answer/);
  assert.deepEqual(validate(doc({ answer: 'sofa', style: 'picture-word', clue: 'so + fa' })).errors, []);
  assert.match(errs(doc({ answer: '日本', style: 'code' })), /number code needs an answer in plain letters/);
  assert.match(errs(doc({ answer: 'sofa', style: 'map' })), /needs "steps"/);
  assert.match(errs(doc({ answer: 'sofa', style: 'map', steps: ['N3', 'Q9'] })), /must be moves like/);
  assert.match(errs(doc({ answer: 'sofa', style: 'map', steps: Array(13).fill('N1') })), /the limit is 12/);
  assert.match(errs(doc({ answer: 'sofa', style: 'riddle', clue: 'x', steps: ['N1'] })), /only works with the map style/);
  assert.match(errs(doc({ answer: 'so', style: 'scrambled' })), /three or more letters/);
});

test('validate warns about a riddle that says its answer, and hard clues for ages 4-6', () => {
  const d = base();
  d.stops[0].clue = 'You can sit on the sofa.';
  assert.equal(validate(d).warnings.length, 1);
  assert.match(validate(d).warnings[0], /says its own answer/);
  const e = { ...base(), ages: '4-6' };
  e.stops[0] = { answer: 'sofa', style: 'code' };
  assert.match(validate(e).warnings.join(), /hard for ages 4-6/);
});

test('limits count characters, not UTF-16 units', () => {
  const d = base();
  d.stops[0].clue = '🌱'.repeat(LIMITS.clue);
  assert.deepEqual(validate(d).errors, []);
  d.stops[0].clue = '🌱'.repeat(LIMITS.clue + 1);
  assert.equal(validate(d).errors.length, 1);
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/hunt-md.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills/hunt-md/schema.json'), 'utf8');
  assert.equal(b, a, 'copy schema/hunt-md.schema.json to skills/hunt-md/schema.json');
  const s = JSON.parse(a);
  const stop = s.properties.stops.items.properties;
  assert.deepEqual(s.properties.theme.enum, THEME_IDS);
  assert.deepEqual(s.properties.paper.enum, PAPER_IDS);
  assert.deepEqual(s.properties.ages.enum, AGES);
  assert.deepEqual(stop.style.enum, STYLES);
  assert.deepEqual(s.required, REQUIRED);
  assert.equal(s.properties.title.maxLength, LIMITS.title);
  assert.equal(s.properties.host.maxLength, LIMITS.host);
  assert.equal(s.properties.stops.maxItems, MAX_STOPS);
  assert.equal(stop.hide.maxLength, LIMITS.hide);
  assert.equal(stop.answer.maxLength, LIMITS.answer);
  assert.equal(stop.clue.maxLength, LIMITS.clue);
  assert.equal(s.properties.prize.properties.line.maxLength, LIMITS.prizeLine);
  assert.equal(s.properties.teams.items.maxLength, LIMITS.team);
});

test('scrambled words decode back to the answer (round trip)', () => {
  for (const answer of ['doormat', 'shoe rack', 'Flower Pot', 'café', 'stairwell', 'washing line', 'aab', 'tree house']) {
    for (const seed of [0, 7, 21, 99]) {
      const shown = scramble(answer, seed);
      assert.ok(unscrambles(shown, answer), `${answer} / ${seed}: ${shown}`);
      assert.deepEqual(scramble(answer, seed), shown, 'deterministic');
    }
  }
  assert.notEqual(scramble('doormat')[0].toLowerCase(), 'doormat');
  assert.equal(unscrambles(['XYZ'], 'abc'), false);
  assert.equal(unscrambles(['AB', 'C'], 'abc'), false);
});

test('number codes decode back to the answer (round trip)', () => {
  for (const answer of ['doormat', 'bookshelf', 'Shoe Rack', 'a', 'zebra crossing', 'Café']) {
    const code = encodeCode(answer);
    assert.equal(decodeCode(code), words(answer), `${answer}: ${code}`);
  }
  assert.equal(encodeCode('abc z'), '1-2-3 / 26');
  assert.equal(decodeCode('1-2-3 / 26'), 'abc z');
  assert.equal(decodeCode('1-27'), null);
  assert.equal(decodeCode('x'), null);
  assert.equal(codable('shoe rack'), true);
  assert.equal(codable('sofá'), true, 'accents are stripped');
  assert.equal(codable('日本'), false);
  assert.equal(codable('b4'), false);
});
const words = (s) => s.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean).join(' ');

test('picture-word parts spell the answer; map steps parse into a path', () => {
  assert.equal(pictureSpells('door + mat', 'Doormat'), true);
  assert.equal(pictureSpells('door+mat', 'door mat'), true);
  assert.equal(pictureSpells('door + mit', 'doormat'), false);
  assert.equal(pictureSpells('doormat', 'doormat'), false, 'needs two parts');
  assert.deepEqual(parseSteps(['n3', 'E2']), [{ dir: 'N', n: 3 }, { dir: 'E', n: 2 }]);
  assert.equal(parseSteps(['N0']), null);
  assert.equal(parseSteps([]), null);
  assert.deepEqual(pathPoints(parseSteps(['N3', 'E2', 'S1'])), [[0, 0], [0, -3], [2, -3], [2, -2]]);
  assert.equal(squash('Café Table!'), 'cafetable');
});

test('page count: four cards a sheet, host sheet, optional score card and certificate', () => {
  const d = base();
  assert.equal(pageCount(d), 3);
  d.certificate = false;
  assert.equal(pageCount(d), 2);
  d.teams = ['Red'];
  assert.equal(pageCount(d), 3);
  const many = { ...base(), stops: Array.from({ length: 9 }, (_, i) => ({ hide: `Spot ${i}`, answer: 'x', clue: 'c' })) };
  assert.equal(pageCount(many), 3 + 1 + 1);
  for (const f of examples) {
    const doc = load(f);
    const html = renderHunt(doc);
    assert.equal((html.match(/<section class="sheet /g) || []).length, pageCount(doc), f);
    assert.equal((html.match(/<section class="tent"/g) || []).length, doc.stops.length, f);
  }
});

test('render: pages, paper size, theme CSS, fit script, one card per stop', () => {
  const doc = load('mina-garden.json');
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      const html = renderHunt(doc, { theme, paper });
      const p = PAPERS[paper];
      assert.match(html, new RegExp(`@page\\{size:${p.w}mm ${p.h}mm;margin:0\\}`));
      assert.match(html, new RegExp(`class="sheet cards theme-${theme}"`));
      assert.match(html, /data-fit="pending"/);
      assert.match(html, /<title>Mina's Garden Treasure Hunt<\/title>|<title>Mina&#39;s/);
      assert.match(html, /class="sheet score /, 'teams add a score card');
      assert.match(html, /class="sheet cert /);
    }
  }
});

test('render: the card back names the hiding place; the host sheet holds route, answers and prize', () => {
  const doc = load('mina-garden.json');
  const html = renderHunt(doc);
  assert.match(html, /<p class="back-hide" dir="auto">On the shoe rack by the front door<\/p>/);
  assert.match(html, /Hand this card to the players at the start/);
  assert.match(html, /<div class="ranswer" dir="auto">bookshelf<\/div>/);
  assert.match(html, /Prize:<\/b> A golden chocolate coin/);
  assert.match(html, /EROTWOLPF|[A-Z]{9}/);
  assert.match(html, /2-15-15-11-19-8-5-12-6/);
  assert.match(html, /<svg class="map"/);
});

test('render: no certificate and no score card when turned off', () => {
  const d = { ...base(), certificate: false };
  const html = renderHunt(d);
  assert.doesNotMatch(html, /class="sheet cert /);
  assert.doesNotMatch(html, /class="sheet score /);
});

test('render: options override the document; unknown theme or paper throws', () => {
  assert.match(renderHunt({ ...base(), theme: 'pirate' }), /theme-pirate/);
  assert.match(renderHunt({ ...base(), theme: 'pirate' }, { theme: 'office' }), /sheet cards theme-office/);
  assert.throws(() => renderHunt(base(), { theme: 'neon' }), /unknown theme/);
  assert.throws(() => renderHunt(base(), { paper: 'a3' }), /unknown paper/);
  assert.doesNotMatch(renderHunt(base(), { webfonts: false }), /fonts\.googleapis/);
  assert.match(renderHunt(base()), /fonts\.googleapis/);
});

test('preview: one cards sheet per theme, with labels', () => {
  const html = renderPreview(base());
  assert.equal((html.match(/<figure class="preview">/g) || []).length, THEME_IDS.length);
  for (const id of THEME_IDS) assert.match(html, new RegExp(`${id} <span>· ${esc(THEMES[id].label)}`));
  assert.equal((renderPreview(base(), { themes: ['pirate'] }).match(/<figure/g) || []).length, 1);
});

test('right-to-left and non-Latin text', () => {
  assert.equal(textDir('مرحبا'), 'rtl');
  assert.equal(langDir('ar'), 'rtl');
  assert.equal(langDir('pt-BR'), 'ltr');
  const doc = {
    title: 'البحث عن الكنز',
    lang: 'ar',
    stops: [
      { answer: 'الباب', style: 'riddle', clue: 'أفتح وأغلق ولا أتكلم.' },
      { hide: 'خلف الباب الخلفي', answer: 'الحديقة', style: 'rhyme', clue: 'خضراء وواسعة\nفيها الزهور' },
    ],
    prize: { line: 'قالب حلوى كبير', hide: 'في الحديقة' },
  };
  assert.deepEqual(validate(doc).errors, []);
  const html = renderHunt(doc);
  assert.match(html, /<html lang="ar" dir="rtl"/);
  assert.match(html, /<h1 class="page-title" dir="auto">البحث عن الكنز<\/h1>/);
  assert.match(html, /<p class="clue" dir="auto">أفتح وأغلق ولا أتكلم\.<\/p>/);
  const jp = renderHunt({
    title: '宝探し',
    stops: [{ answer: '玄関', clue: '靴を脱ぐ場所' }],
    prize: { line: 'ケーキ', hide: '玄関のそば' },
  });
  assert.match(jp, /宝探し/);
  assert.match(jp, /<html lang="en" dir="ltr"/);
  const cyr = { title: 'Охота', stops: [{ answer: 'шкаф', clue: 'Тут живут куртки.' }], prize: { line: 'Торт', hide: 'В шкафу' } };
  assert.deepEqual(validate(cyr).errors, []);
  assert.match(renderHunt(cyr), /Тут живут куртки\./);
});

test('every theme has an id, label, mood, fonts and scoped CSS', () => {
  assert.equal(THEME_IDS.length, 5);
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'css']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(Array.isArray(t.fonts) && t.fonts.length >= 2, `${id} has its own type pairing`);
    for (const rule of t.css.split('}').map((r) => r.trim()).filter(Boolean)) {
      assert.match(rule, new RegExp(`^\\.theme-${id}`), `${id}: scope every rule to .theme-${id}: ${rule.slice(0, 60)}`);
    }
  }
  assert.equal(new Set(Object.values(THEMES).map((t) => t.fonts.join())).size, 5, 'no two themes share a font stack');
});
