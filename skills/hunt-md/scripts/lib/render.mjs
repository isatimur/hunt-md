// Render a hunt document to one self-contained, print-ready HTML file.
// Pages: fold-and-hide clue cards (four tent cards a sheet), the host sheet,
// an optional team score card and an optional finish certificate.
// A small inline script shrinks text until each box fits (data-fit="ok" on <html>).

import { esc, langDir } from './text.mjs';
import { PAPERS, DEFAULT_PAPER } from './papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';
import { route, START_HIDE } from './validate.mjs';
import { scramble, encodeCode, pictureParts, parseSteps, pathPoints } from './clues.mjs';

export const CARDS_PER_SHEET = 4;
const STYLE_LABEL = {
  riddle: 'Riddle',
  rhyme: 'Rhyme',
  'picture-word': 'Picture words',
  scrambled: 'Unscramble it',
  code: 'Number code',
  map: 'Map snippet',
};
const AGE_SCALE = { '4-6': 1.2, '7-9': 1.08 };

const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
body{background:#dedcd6;min-height:100vh;display:flex;flex-direction:column;align-items:center;gap:14mm;padding:12mm 4mm}
.sheet{position:relative;flex:none;width:var(--pw);height:var(--ph);overflow:hidden;background:var(--paper);color:var(--ink);font-family:var(--font-body);
  box-shadow:0 1px 2px rgba(0,0,0,.1),0 16px 40px rgba(0,0,0,.18);overflow-wrap:anywhere;break-after:page}
.sheet:last-child{break-after:auto}
.fitbox{overflow:hidden}
.sheet-note{position:absolute;left:12mm;right:12mm;bottom:5mm;font-size:2.7mm;text-align:center;color:var(--muted);letter-spacing:.02em}

/* Clue cards: four fold-and-hide tent cards a sheet. */
.cards{padding:12mm 12mm 16mm;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:6mm}
.tent{position:relative;display:grid;grid-template-rows:1fr 1fr;background:var(--card);overflow:hidden;min-height:0}
.tent-back{position:relative;min-height:0;overflow:hidden}
.back-in{width:100%;height:100%;transform:rotate(180deg);padding:5mm 6mm;display:flex;flex-direction:column;justify-content:center;gap:1.6mm}
.back-label{font-size:2.9mm;letter-spacing:.14em;text-transform:uppercase;color:var(--accent)}
.back-hide{font-size:6mm;line-height:1.2;font-family:var(--font-head)}
.back-meta{font-size:3mm;color:var(--muted);line-height:1.35}
.tent-face{position:relative;min-height:0;display:flex;flex-direction:column;padding:4.2mm 6mm 4.8mm;border-top:.35mm dashed var(--ink)}
.face-top{flex:none;display:flex;align-items:center;gap:3mm}
.badge{flex:none;width:10.5mm;height:10.5mm;display:grid;place-items:center;font-family:var(--font-head);font-size:6mm;line-height:1}
.tag{font-size:3mm;letter-spacing:.12em;text-transform:uppercase;color:var(--muted)}
.face-main{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:1.6mm;padding-top:1.6mm;
  font-size:calc(var(--s,1) * var(--age,1) * 6mm);line-height:1.22}
.clue{font-family:var(--font-hand)}
.clue.small{font-size:.78em}
.rebus{display:flex;flex-wrap:wrap;align-items:center;gap:.3em}
.tile{display:inline-block;min-width:1.7em;padding:.22em .45em;text-align:center;font-family:var(--font-head);font-size:.95em;line-height:1.1;border:.4mm solid var(--ink);background:var(--tile)}
.plus{font-family:var(--font-head);font-size:1.1em}
.words{display:flex;flex-direction:column;gap:.3em}
.word{display:flex;flex-wrap:nowrap;gap:.14em}
.word .tile{min-width:1.2em;padding:.12em .14em;font-size:.84em}
.codeline{white-space:nowrap;font-family:var(--font-head);font-size:1em;letter-spacing:.04em;line-height:1.2}
.key{font-size:.5em;color:var(--muted);line-height:1.3}
.map{display:block;width:100%;height:calc(var(--s,1) * 22mm)}
.map-steps{font-size:.58em;letter-spacing:.08em;color:var(--muted)}

/* Host sheet */
.host,.score,.cert{padding:13mm 14mm 12mm;display:flex;flex-direction:column}
.page-kicker{font-size:3.1mm;letter-spacing:.16em;text-transform:uppercase;color:var(--accent)}
.page-title{font-family:var(--font-head);font-size:10.5mm;line-height:1.05;margin-top:1.5mm}
.page-meta{font-size:3.4mm;color:var(--muted);margin-top:2mm}
.host-grid{flex:1 1 auto;min-height:0;display:grid;grid-template-rows:minmax(0,1fr) auto;gap:5mm;margin-top:5mm}
.route{font-size:calc(var(--s,1) * 4.1mm);line-height:1.28}
.route-row{display:grid;grid-template-columns:8.5mm minmax(0,1.1fr) minmax(0,1.5fr) minmax(0,.8fr);gap:3mm;align-items:start;padding:2.6mm 0;border-bottom:.25mm solid var(--line)}
.route-head{font-size:.78em;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);padding-top:0}
.rnum{width:6.6mm;height:6.6mm;display:grid;place-items:center;font-family:var(--font-head);font-size:1.05em;background:var(--accent);color:var(--on-accent)}
.rstyle{display:block;font-size:.8em;color:var(--muted);text-transform:uppercase;letter-spacing:.08em}
.ranswer{font-weight:700}
.waits{font-size:.84em;opacity:.9}
.route-prize{background:var(--accent2);color:var(--on-accent2);padding:2.2mm 3mm;margin-top:2mm;font-size:1.04em}
.checklist{display:grid;grid-template-columns:1fr 1fr;gap:1.4mm 6mm;font-size:3.3mm;padding:3.4mm 4mm;border:.4mm solid var(--ink)}
.checklist h3{grid-column:1/-1;font-family:var(--font-head);font-size:4.2mm;font-weight:inherit}
.checklist li{list-style:none;display:flex;gap:2mm;align-items:baseline}
.checklist li::before{content:"";flex:none;width:3.2mm;height:3.2mm;border:.4mm solid var(--ink);transform:translateY(.4mm)}

/* Score card */
.score-table{margin-top:6mm;flex:1 1 auto;min-height:0;display:grid;align-content:start;font-size:calc(var(--s,1) * 3.8mm)}
.score-row{display:grid;grid-template-columns:12mm minmax(0,1fr) repeat(var(--teams),minmax(0,.55fr));align-items:center;min-height:11.5mm;border-bottom:.3mm solid var(--line)}
.score-row>*{padding:0 2mm}
.score-head{font-family:var(--font-head);min-height:13mm;border-bottom:.6mm solid var(--ink)}
.score-row .cell{height:7mm;border:.35mm solid var(--ink);margin:0 2mm}
.score-total{min-height:16mm;font-family:var(--font-head)}
.score-total .cell{height:11mm}

/* Certificate */
.cert{align-items:center;justify-content:center;text-align:center;gap:6mm}
.cert-kicker{font-size:4mm;letter-spacing:.3em;text-transform:uppercase;color:var(--accent)}
.cert-title{font-family:var(--font-head);font-size:19mm;line-height:1;max-width:160mm}
.cert-for{font-size:4.2mm;color:var(--muted)}
.cert-line{width:130mm;border-bottom:.5mm solid var(--ink);height:12mm}
.cert-name{font-family:var(--font-hand);font-size:5mm}
.cert-prize{font-family:var(--font-head);font-size:8mm;line-height:1.15;max-width:150mm}
.cert-hunt{font-size:4.6mm;max-width:150mm}
.cert-sign{display:flex;gap:16mm;margin-top:8mm}
.cert-sign div{width:58mm;border-top:.4mm solid var(--ink);padding-top:1.6mm;font-size:3.2mm;color:var(--muted)}

.preview{display:flex;flex-direction:column;align-items:center;gap:12px}
.preview .sheet{zoom:.46}
.preview figcaption{font:500 14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#26282c}
.preview figcaption span{color:#5f6368;font-weight:400}
@media print{
  html,body{margin:0;background:none}
  body{display:block;padding:0;min-height:0}
  .sheet{box-shadow:none;height:calc(var(--ph) - .2mm)}
}`;

// Shrink the text of every .fitbox in small steps until it fits. Runs again after
// web fonts load and before printing. Sets data-fit on <html> for the checks.
const FIT_SCRIPT = `(function(){function fit(){var bad=0;document.querySelectorAll('.fitbox').forEach(function(b){var s=1;b.style.setProperty('--s','1');function over(){return b.scrollHeight>b.clientHeight+1||b.scrollWidth>b.clientWidth+1}while(over()&&s>0.5){s=Math.round((s-0.03)*100)/100;b.style.setProperty('--s',String(s));}b.setAttribute('data-scale',String(s));if(over())bad++;});document.documentElement.setAttribute('data-fit',bad?'overflow':'ok');}
fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);addEventListener('load',fit);addEventListener('beforeprint',fit);})();`;

function pickTheme(id) {
  const theme = THEMES[id];
  if (!theme) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return theme;
}

function pickPaper(id) {
  const paper = PAPERS[id];
  if (!paper) throw new Error(`unknown paper "${id}"; use one of: ${Object.keys(PAPERS).join(', ')}`);
  return paper;
}

function fontLink(themes) {
  const families = [...new Set(themes.flatMap((t) => t.fonts || []))];
  if (!families.length) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

/** The stops in route order, with the defaults filled in. */
export function plan(doc) {
  const stops = Array.isArray(doc.stops) ? doc.stops.filter((s) => s && typeof s === 'object') : [];
  const { order, problems, chained } = route(stops);
  const ordered = chained && !problems.length ? order : stops;
  return ordered.map((s, i) => ({
    ...s,
    n: i + 1,
    style: s.style || 'riddle',
    hide: String(s.hide ?? '').trim() || (i === 0 ? START_HIDE : ''),
    answer: String(s.answer ?? '').trim(),
  }));
}

/** The clue as plain text, for the host sheet. */
export function clueText(stop, seed = 0) {
  const clue = String(stop.clue ?? '').trim();
  switch (stop.style) {
    case 'scrambled': return `${clue ? `${clue} ` : ''}${scramble(stop.answer, seed).join(' · ')}`;
    case 'code': return `${clue ? `${clue} ` : ''}${encodeCode(stop.answer)}`;
    case 'map': return `${clue ? `${clue} ` : ''}${(Array.isArray(stop.steps) ? stop.steps : []).join(' ')}`;
    default: return clue.replace(/\n+/g, ' / ');
  }
}

function mapSvg(steps) {
  const parsed = parseSteps(steps) || [];
  const pts = pathPoints(parsed);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const W = 120;
  const H = 46;
  const pad = 7;
  const unit = Math.min(14, (W - 2 * pad) / Math.max(1, maxX - minX), (H - 2 * pad) / Math.max(1, maxY - minY));
  const ox = (W - (maxX - minX) * unit) / 2 - minX * unit;
  const oy = (H - (maxY - minY) * unit) / 2 - minY * unit;
  const P = pts.map(([x, y]) => [+(ox + x * unit).toFixed(2), +(oy + y * unit).toFixed(2)]);
  const grid = [];
  for (let gx = 4; gx < W; gx += 8) for (let gy = 4; gy < H; gy += 8) grid.push(`<circle cx="${gx}" cy="${gy}" r=".7"/>`);
  const [sx, sy] = P[0];
  const [ex, ey] = P[P.length - 1];
  return `<svg class="map" viewBox="0 0 ${W} ${H}" role="img" aria-label="Map snippet: a dotted path from the start to a cross">
<g class="map-grid">${grid.join('')}</g>
<polyline class="map-path" points="${P.map((p) => p.join(',')).join(' ')}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<circle class="map-start" cx="${sx}" cy="${sy}" r="3"/>
<path class="map-x" d="M${ex - 3.4} ${ey - 3.4}L${ex + 3.4} ${ey + 3.4}M${ex + 3.4} ${ey - 3.4}L${ex - 3.4} ${ey + 3.4}" stroke-linecap="round"/>
</svg>`;
}

/** The clue body of a card. Every user string is escaped here. */
function clueHtml(s, seed) {
  const clue = String(s.clue ?? '').trim();
  const extra = clue ? `<p class="clue small" dir="auto">${esc(clue)}</p>` : '';
  switch (s.style) {
    case 'rhyme':
      return `<p class="clue" dir="auto">${clue.split('\n').map((l) => esc(l.trim())).filter(Boolean).join('<br>')}</p>`;
    case 'picture-word':
      return `<div class="rebus" dir="auto">${pictureParts(clue).map((p) => `<span class="tile">${esc(p)}</span>`).join('<span class="plus">+</span>')}</div>`;
    case 'scrambled':
      return `${extra}<div class="words" dir="auto">${scramble(s.answer, seed).map((w) => `<div class="word">${[...w].map((c) => `<span class="tile">${esc(c)}</span>`).join('')}</div>`).join('')}</div>`;
    case 'code':
      return `${extra}<div dir="ltr">${encodeCode(s.answer).split(' / ').map((w) => `<p class="codeline">${esc(w)}</p>`).join('')}<p class="key">A=1 B=2 C=3 … Y=25 Z=26</p></div>`;
    case 'map':
      return `${extra}${mapSvg(s.steps)}<p class="map-steps" dir="ltr">${esc((Array.isArray(s.steps) ? s.steps : []).join(' · '))}</p>`;
    default:
      return `<p class="clue" dir="auto">${esc(clue).replace(/\n/g, '<br>')}</p>`;
  }
}

function tent(s, total, ages) {
  const next = s.n < total ? `leads to card ${s.n + 1}` : 'leads to the prize';
  const age = AGE_SCALE[ages] || 1;
  return `<section class="tent" style="--age:${age}">
<div class="tent-back"><div class="back-in"><p class="back-label">Hide this card</p><p class="back-hide" dir="auto">${esc(s.hide)}</p><p class="back-meta">Card ${s.n} of ${total} · ${esc(next)}<br>Fold on the dashed line so the clue faces out.</p></div></div>
<div class="tent-face"><div class="face-top"><span class="badge">${s.n}</span><span class="tag">${esc(STYLE_LABEL[s.style] || STYLE_LABEL.riddle)}</span></div>
<div class="face-main fitbox">${clueHtml(s, s.n * 7)}</div></div>
</section>`;
}

function cardSheets(stops, doc, t) {
  const out = [];
  for (let i = 0; i < stops.length; i += CARDS_PER_SHEET) {
    out.push(`<section class="sheet cards theme-${t.id}">
${stops.slice(i, i + CARDS_PER_SHEET).map((s) => tent(s, stops.length, doc.ages)).join('\n')}
<p class="sheet-note">Cut along the outer edge. Fold on the dashed line. Hide each card where its back says.</p>
</section>`);
  }
  return out;
}

function hostSheet(stops, doc, t) {
  const rows = stops
    .map(
      (s) => `<div class="route-row"><span class="rnum">${s.n}</span><div dir="auto">${esc(s.hide)}<span class="rstyle">${esc(STYLE_LABEL[s.style] || '')}</span></div><div dir="auto">${esc(clueText(s, s.n * 7))}</div><div class="ranswer" dir="auto">${esc(s.answer)}</div></div>`,
    )
    .join('\n');
  const prize = doc.prize || {};
  return `<section class="sheet host theme-${t.id}">
<p class="page-kicker">Host sheet</p>
<h1 class="page-title" dir="auto">${esc(doc.title)}</h1>
<p class="page-meta">${esc(doc.ages ? `Ages ${doc.ages}` : 'All ages')} · ${stops.length} card${stops.length === 1 ? '' : 's'}${doc.host ? ` · Host: ${esc(doc.host)}` : ''}</p>
<div class="host-grid">
<div class="route fitbox"><div class="route-row route-head"><span>No.</span><span>Hide the card at</span><span>Clue on the card</span><span>Answer</span></div>
${rows}
<p class="route-prize" dir="auto"><b>Prize:</b> ${esc(prize.line ?? '')}<br><span class="waits">Waits: ${esc(prize.hide ?? '')}</span></p></div>
<div class="checklist"><h3>Before you start</h3>
<ul style="display:contents"><li>Print the cards and cut them out</li><li>Fold each card on its dashed line</li><li>Hide the cards in this order</li><li>Give card 1 to the players</li><li>Keep an eye on progress</li><li>Reveal the prize</li></ul></div>
</div>
</section>`;
}

function scoreSheet(stops, doc, t) {
  const teams = doc.teams.slice(0, 4);
  const cells = (n) => teams.map(() => '<span class="cell"></span>').join('').repeat(n ? 1 : 1);
  const head = `<div class="score-row score-head"><span>No.</span><span>Stop</span>${teams.map((x) => `<span dir="auto">${esc(x)}</span>`).join('')}</div>`;
  const rows = stops
    .map((s) => `<div class="score-row"><span>${s.n}</span><span dir="auto">${esc(s.hide)}</span>${cells()}</div>`)
    .join('\n');
  return `<section class="sheet score theme-${t.id}" style="--teams:${teams.length}">
<p class="page-kicker">Team score card</p>
<h1 class="page-title" dir="auto">${esc(doc.title)}</h1>
<p class="page-meta">Tick each card a team finds. Add one point a card, and the time bonus.</p>
<div class="score-table fitbox">${head}
${rows}
<div class="score-row score-total"><span></span><span>Total</span>${cells()}</div></div>
</section>`;
}

function certSheet(doc, t) {
  const prize = doc.prize || {};
  return `<section class="sheet cert theme-${t.id}">
<p class="cert-kicker">Hunt complete</p>
<h1 class="cert-title" dir="auto">${esc(doc.title)}</h1>
<p class="cert-for">This certificate goes to</p>
<div class="cert-line"></div>
<p class="cert-hunt">for finding every clue and reaching the prize.</p>
<p class="cert-prize" dir="auto">${esc(prize.line ?? '')}</p>
<div class="cert-sign"><div>Date</div><div dir="auto">${doc.host ? esc(doc.host) : 'Host'}</div></div>
</section>`;
}

/** Page count a document prints to. */
export function pageCount(doc) {
  const n = plan(doc).length;
  return Math.ceil(n / CARDS_PER_SHEET) + 1 + (Array.isArray(doc.teams) && doc.teams.length ? 1 : 0) + (doc.certificate === false ? 0 : 1);
}

function sheets(doc, t) {
  const stops = plan(doc);
  const out = [...cardSheets(stops, doc, t), hostSheet(stops, doc, t)];
  if (Array.isArray(doc.teams) && doc.teams.length) out.push(scoreSheet(stops, doc, t));
  if (doc.certificate !== false) out.push(certSheet(doc, t));
  return out;
}

function page({ doc, themes, paper, body, webfonts }) {
  const lang = doc.lang || 'en';
  return `<!doctype html>
<html lang="${esc(lang)}" dir="${langDir(lang)}" data-fit="pending">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(doc.title)}</title>
${webfonts ? fontLink(themes) : ''}
<style>
@page{size:${paper.w}mm ${paper.h}mm;margin:0}
:root{--pw:${paper.w}mm;--ph:${paper.h}mm}
${BASE_CSS}
${themes.map((t) => t.css).join('\n')}
</style>
</head>
<body>
${body}
<script>${FIT_SCRIPT}</script>
</body>
</html>
`;
}

/** Render the whole hunt. Options override the document's theme and paper. */
export function renderHunt(doc, { theme, paper, webfonts = true } = {}) {
  const t = pickTheme(theme || doc.theme || DEFAULT_THEME);
  const p = pickPaper(paper || doc.paper || DEFAULT_PAPER);
  return page({ doc, themes: [t], paper: p, body: sheets(doc, t).join('\n'), webfonts });
}

/** The first clue-card sheet in several themes side by side, for the user to pick one. */
export function renderPreview(doc, { themes = THEME_IDS, paper, webfonts = true } = {}) {
  const list = themes.map(pickTheme);
  const p = pickPaper(paper || doc.paper || DEFAULT_PAPER);
  const body = list
    .map((t) => `<figure class="preview">${cardSheets(plan(doc), doc, t)[0]}<figcaption>${esc(t.id)} <span>· ${esc(t.label)}</span></figcaption></figure>`)
    .join('\n');
  return page({ doc, themes: list, paper: p, body, webfonts });
}
