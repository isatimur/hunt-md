// Clue encoders. The engine only transforms the user's own answer words:
// it scrambles them, turns them into a number code, or draws a path.
// It never writes a clue. Every encoder has a decoder, and the tests round-trip them.

/** Lower-case letters and digits only, accents stripped: "Café Table!" -> "cafetable". */
export function squash(text) {
  return String(text ?? '')
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, '');
}

/** Words of a text, lower-cased, accents stripped. */
export function words(text) {
  return String(text ?? '')
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

/** mulberry32: small, fast, deterministic. */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A stable 32-bit hash of a string. */
export function hash(text) {
  let h = 2166136261;
  for (const ch of String(text)) h = Math.imul(h ^ ch.codePointAt(0), 16777619) >>> 0;
  return h >>> 0;
}

function shuffle(chars, rand) {
  const a = [...chars];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Scramble one word. The result differs from the word whenever that is possible. */
export function scrambleWord(word, seed = 0) {
  const chars = [...word];
  if (new Set(chars).size < 2) return word;
  const rand = rng(hash(word) + seed);
  for (let i = 0; i < 12; i++) {
    const out = shuffle(chars, rand).join('');
    if (out !== word) return out;
  }
  return chars.reverse().join('');
}

/** Scramble an answer word by word. Returns an array of scrambled words, upper case. */
export function scramble(answer, seed = 0) {
  return words(answer).map((w, i) => scrambleWord(w, seed + i).toUpperCase());
}

/** True when `shown` (array or text) holds the same letters as the answer, word by word. */
export function unscrambles(shown, answer) {
  const a = words(answer);
  const s = Array.isArray(shown) ? shown.map((x) => squash(x)) : words(shown);
  if (a.length !== s.length) return false;
  return a.every((w, i) => [...w].sort().join('') === [...s[i]].sort().join(''));
}

/** A=1 ... Z=26. Words are joined with " / ". Letters outside A to Z are skipped. */
export function encodeCode(answer) {
  return words(answer)
    .map((w) => [...w].filter((c) => c >= 'a' && c <= 'z').map((c) => c.charCodeAt(0) - 96).join('-'))
    .filter(Boolean)
    .join(' / ');
}

/** Decode a number code back to words. Returns null when the code is malformed. */
export function decodeCode(code) {
  const parts = String(code).split('/').map((w) => w.trim());
  const out = [];
  for (const part of parts) {
    const nums = part.split('-');
    let word = '';
    for (const n of nums) {
      if (!/^\d{1,2}$/.test(n) || +n < 1 || +n > 26) return null;
      word += String.fromCharCode(96 + +n);
    }
    out.push(word);
  }
  return out.join(' ');
}

/** Whether every character of the answer is a plain Latin letter (a number code needs that). */
export function codable(answer) {
  const w = words(answer);
  return w.length > 0 && w.every((x) => /^[a-z]+$/.test(x));
}

/** Parts of a picture-word clue: "door + mat" -> ["door", "mat"]. */
export function pictureParts(clue) {
  return String(clue ?? '').split('+').map((p) => p.trim()).filter(Boolean);
}

/** A picture-word clue is right when its parts, joined, spell the answer. */
export function pictureSpells(clue, answer) {
  const parts = pictureParts(clue);
  return parts.length >= 2 && squash(parts.join('')) === squash(answer);
}

const STEP = /^([NSEW])([1-9]\d?)$/;

/** Parse map steps such as ["N3", "E2"]. Returns null when one step is malformed. */
export function parseSteps(steps) {
  if (!Array.isArray(steps) || !steps.length) return null;
  const out = [];
  for (const s of steps) {
    const m = STEP.exec(String(s).trim().toUpperCase());
    if (!m) return null;
    out.push({ dir: m[1], n: +m[2] });
  }
  return out;
}

/** Points of a map path, start at (0, 0). y grows downwards, so north is negative. */
export function pathPoints(steps) {
  const pts = [[0, 0]];
  let [x, y] = [0, 0];
  for (const { dir, n } of steps) {
    if (dir === 'N') y -= n;
    if (dir === 'S') y += n;
    if (dir === 'E') x += n;
    if (dir === 'W') x -= n;
    pts.push([x, y]);
  }
  return pts;
}
