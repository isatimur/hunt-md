// Validate a hunt document. Zero dependencies: this mirrors schema/hunt-md.schema.json,
// and test/engine.test.mjs keeps the two in step.

import { THEME_IDS } from '../themes/index.mjs';
import { PAPER_IDS } from './papers.mjs';
import { charCount } from './text.mjs';
import { codable, parseSteps, pictureSpells, squash, words } from './clues.mjs';

export const STYLES = ['riddle', 'rhyme', 'picture-word', 'scrambled', 'code', 'map'];
export const AGES = ['4-6', '7-9', '10-12', 'teens', 'adults'];
export const LIMITS = { title: 80, host: 60, hide: 80, answer: 30, clue: 150, prizeLine: 100, team: 24, id: 24 };
export const MAX_STOPS = 12;
export const MAX_TEAMS = 4;
export const MAX_STEPS = 12;
export const REQUIRED = ['title', 'stops', 'prize'];
export const START_HIDE = 'Hand this card to the players at the start';

const TOP = ['$schema', 'title', 'theme', 'ages', 'paper', 'lang', 'host', 'stops', 'prize', 'teams', 'certificate'];
const STOP = ['id', 'hide', 'answer', 'style', 'clue', 'steps', 'next'];
const PRIZE = ['line', 'hide'];
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;
const ID = /^[A-Za-z0-9_-]{1,24}$/;

const isText = (v) => typeof v === 'string';
const blank = (v) => !isText(v) || v.trim() === '';
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);

/**
 * The stops in route order. Without any `next`, that is the list order.
 * With `next`, it is the chain from the first stop; the walk stops at a repeat or a dead end.
 * Returns { order, problems } where problems name every broken link.
 */
export function route(stops) {
  const problems = [];
  if (!Array.isArray(stops) || !stops.length) return { order: [], problems };
  const chained = stops.some((s) => isObj(s) && s.next !== undefined);
  if (!chained) return { order: stops.slice(), problems, chained };
  const byId = new Map();
  stops.forEach((s, i) => {
    if (!isObj(s) || blank(s.id)) return problems.push(`stop ${i + 1} needs an "id" because the stops use "next"`);
    if (byId.has(s.id)) return problems.push(`stop id "${s.id}" is used twice`);
    byId.set(s.id, s);
  });
  const order = [];
  const seen = new Set();
  let cur = stops[0];
  let prizeCount = 0;
  while (cur && isObj(cur)) {
    if (seen.has(cur)) {
      problems.push(`the route reaches stop "${cur.id}" twice (a loop)`);
      break;
    }
    seen.add(cur);
    order.push(cur);
    if (cur.next === 'prize') {
      prizeCount++;
      break;
    }
    const nxt = byId.get(cur.next);
    if (!nxt) {
      problems.push(cur.next === undefined ? `stop "${cur.id}" has no "next"; the last stop needs "next": "prize"` : `stop "${cur.id}" points to "${cur.next}", which is not a stop id`);
      break;
    }
    cur = nxt;
  }
  if (!prizeCount && !problems.length) problems.push('the route never reaches the prize');
  for (const s of stops) if (isObj(s) && !blank(s.id) && !seen.has(s) && byId.get(s.id) === s) problems.push(`stop "${s.id}" is never reached (an orphan stop)`);
  return { order, problems, chained };
}

/** Check a document. Returns { errors, warnings }; errors block rendering. */
export function validate(doc) {
  const errors = [];
  const warnings = [];
  if (!isObj(doc)) return { errors: ['the file must hold one JSON object'], warnings };
  for (const key of Object.keys(doc)) {
    if (!TOP.includes(key)) errors.push(`unknown field "${key}" (allowed: ${TOP.slice(1).join(', ')})`);
  }
  if (blank(doc.title)) errors.push('"title" is required and must be non-empty text');
  for (const key of ['$schema', 'theme', 'ages', 'paper', 'lang', 'host']) {
    if (doc[key] !== undefined && !isText(doc[key])) errors.push(`"${key}" must be text`);
  }
  if (isText(doc.title) && charCount(doc.title) > LIMITS.title) errors.push(`"title" has ${charCount(doc.title)} characters; the limit is ${LIMITS.title}`);
  if (isText(doc.host) && charCount(doc.host) > LIMITS.host) errors.push(`"host" has ${charCount(doc.host)} characters; the limit is ${LIMITS.host}`);
  if (isText(doc.theme) && !THEME_IDS.includes(doc.theme)) errors.push(`"theme" is "${doc.theme}"; use one of: ${THEME_IDS.join(', ')}`);
  if (isText(doc.ages) && !AGES.includes(doc.ages)) errors.push(`"ages" is "${doc.ages}"; use one of: ${AGES.join(', ')}`);
  if (isText(doc.paper) && !PAPER_IDS.includes(doc.paper)) errors.push(`"paper" is "${doc.paper}"; use one of: ${PAPER_IDS.join(', ')}`);
  if (isText(doc.lang) && !LANG.test(doc.lang)) errors.push(`"lang" is "${doc.lang}"; use a language tag such as "en", "pt-BR" or "ar"`);
  if (doc.certificate !== undefined && typeof doc.certificate !== 'boolean') errors.push('"certificate" must be true or false');

  if (doc.teams !== undefined) {
    if (!Array.isArray(doc.teams)) errors.push('"teams" must be a list of team names');
    else {
      if (doc.teams.length > MAX_TEAMS) errors.push(`"teams" has ${doc.teams.length} names; the limit is ${MAX_TEAMS}`);
      doc.teams.forEach((t, i) => {
        if (blank(t)) errors.push(`team ${i + 1} must be non-empty text`);
        else if (charCount(t) > LIMITS.team) errors.push(`team ${i + 1} has ${charCount(t)} characters; the limit is ${LIMITS.team}`);
      });
    }
  }

  // The prize.
  const prize = doc.prize;
  if (prize === undefined) errors.push('"prize" is required: { "line": "...", "hide": "where it waits" }');
  else if (!isObj(prize)) errors.push('"prize" must be an object with "line" and "hide"');
  else {
    for (const key of Object.keys(prize)) if (!PRIZE.includes(key)) errors.push(`prize: unknown field "${key}" (allowed: ${PRIZE.join(', ')})`);
    if (blank(prize.line)) errors.push('prize: "line" is required and must be non-empty text');
    else if (charCount(prize.line) > LIMITS.prizeLine) errors.push(`prize: "line" has ${charCount(prize.line)} characters; the limit is ${LIMITS.prizeLine}`);
    if (blank(prize.hide)) errors.push('prize: "hide" is required: where the prize waits');
    else if (charCount(prize.hide) > LIMITS.hide) errors.push(`prize: "hide" has ${charCount(prize.hide)} characters; the limit is ${LIMITS.hide}`);
  }

  // The stops.
  const stops = doc.stops;
  if (!Array.isArray(stops) || stops.length === 0) {
    errors.push('"stops" is required: a list of at least one stop');
    return { errors, warnings };
  }
  if (stops.length > MAX_STOPS) errors.push(`"stops" has ${stops.length} stops; the limit is ${MAX_STOPS}`);
  let shape = true;
  stops.forEach((s, i) => {
    const at = `stop ${i + 1}`;
    if (!isObj(s)) {
      shape = false;
      return errors.push(`${at} must be an object`);
    }
    for (const key of Object.keys(s)) if (!STOP.includes(key)) errors.push(`${at}: unknown field "${key}" (allowed: ${STOP.join(', ')})`);
    for (const key of ['id', 'hide', 'answer', 'style', 'clue', 'next']) if (s[key] !== undefined && !isText(s[key])) errors.push(`${at}: "${key}" must be text`);
    if (isText(s.id) && !ID.test(s.id)) errors.push(`${at}: "id" must be 1 to ${LIMITS.id} letters, digits, "-" or "_"`);
    if (isText(s.style) && !STYLES.includes(s.style)) errors.push(`${at}: "style" is "${s.style}"; use one of: ${STYLES.join(', ')}`);
    if (i > 0 && blank(s.hide)) errors.push(`${at}: "hide" is required: where this card is hidden`);
    if (isText(s.hide) && charCount(s.hide) > LIMITS.hide) errors.push(`${at}: "hide" has ${charCount(s.hide)} characters; the limit is ${LIMITS.hide}`);
    if (blank(s.answer)) errors.push(`${at}: "answer" is required: the word that names the next hiding place`);
    else if (charCount(s.answer) > LIMITS.answer) errors.push(`${at}: "answer" has ${charCount(s.answer)} characters; the limit is ${LIMITS.answer}`);
    if (isText(s.clue) && charCount(s.clue) > LIMITS.clue) errors.push(`${at}: "clue" has ${charCount(s.clue)} characters; the limit is ${LIMITS.clue}`);

    const style = isText(s.style) && STYLES.includes(s.style) ? s.style : 'riddle';
    const clue = isText(s.clue) ? s.clue.trim() : '';
    const answer = isText(s.answer) ? s.answer : '';
    if (['riddle', 'rhyme', 'picture-word'].includes(style) && !clue) errors.push(`${at}: a ${style} clue needs "clue" text`);
    if (style === 'rhyme' && clue && clue.split('\n').filter((l) => l.trim()).length < 2) errors.push(`${at}: a rhyme needs two or more lines; separate them with a line break`);
    if (style === 'picture-word' && clue && answer.trim() && !pictureSpells(clue, answer)) {
      errors.push(`${at}: the picture-word parts must spell the answer when joined: write "door + mat" for "doormat"`);
    }
    if (style === 'code' && answer.trim() && !codable(answer)) errors.push(`${at}: a number code needs an answer in plain letters A to Z; use another style for "${answer}"`);
    if (style === 'scrambled' && answer.trim() && squash(answer).length < 3) errors.push(`${at}: a scrambled word needs an answer of three or more letters`);
    if (style === 'map') {
      const steps = parseSteps(s.steps);
      if (!Array.isArray(s.steps) || !s.steps.length) errors.push(`${at}: a map clue needs "steps", such as ["N3", "E2", "S1"]`);
      else if (!steps) errors.push(`${at}: "steps" must be moves like "N3", "E2", "S1" or "W4" (a direction N, E, S or W and 1 to 99)`);
      else if (steps.length > MAX_STEPS) errors.push(`${at}: "steps" has ${steps.length} moves; the limit is ${MAX_STEPS}`);
    } else if (s.steps !== undefined) errors.push(`${at}: "steps" only works with the map style`);
    if (style === 'riddle' && clue && answer.trim() && words(clue).includes(squash(answer))) {
      warnings.push(`${at}: the riddle says its own answer "${answer.trim()}"; players read it straight off the card`);
    }
    if (['4-6'].includes(doc.ages) && ['code', 'map', 'scrambled'].includes(style)) {
      warnings.push(`${at}: ${style} clues are hard for ages 4-6; picture-word or a short riddle suit them better`);
    }
  });
  if (!shape) return { errors, warnings };

  const { order, problems, chained } = route(stops);
  if (chained) for (const p of problems) errors.push(p);

  // No stop reached twice (same hiding place), and no orphan with a spare answer.
  const hides = new Map();
  stops.forEach((s, i) => {
    if (blank(s.hide)) return;
    const key = squash(s.hide);
    if (hides.has(key)) errors.push(`stop ${i + 1} hides at "${s.hide.trim()}", the same place as stop ${hides.get(key)}; no stop may be reached twice`);
    else hides.set(key, i + 1);
  });
  if (isObj(prize) && !blank(prize.hide) && hides.has(squash(prize.hide))) {
    errors.push(`the prize waits at "${prize.hide.trim()}", the same place as stop ${hides.get(squash(prize.hide))}; the prize needs its own place`);
  }

  // Every clue points at its target: the answer must name the next hiding place.
  if (!chained || !problems.length) {
    order.forEach((s, i) => {
      if (blank(s.answer)) return;
      const next = order[i + 1];
      const target = next ? next.hide : isObj(prize) ? prize.hide : undefined;
      if (blank(target)) return;
      if (!squash(target).includes(squash(s.answer))) {
        errors.push(`stop ${stops.indexOf(s) + 1}: the answer "${s.answer.trim()}" does not appear in ${next ? 'the next hiding place' : 'the prize place'} "${target.trim()}"; the clue must lead there`);
      }
    });
  }
  return { errors, warnings };
}
