// Build the website assets from the real engine. Never hand-draw a sample.
//   site/examples/<example>-<theme>.html  every example in every theme
//   site/shots/<theme>.jpg                 the first clue-card sheet of each theme's own example
//   site/shots/host.jpg, cert.jpg          the host sheet and the certificate of the birthday example
//   site/shots/tent-<n>.png                single card faces of the birthday example, for the hero
//   site/sitemap.xml                       the home page plus every example page
// Run: npm run site            (shots need Playwright and skill-kit; skip them with --no-shots)
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderHunt } from '../skills/hunt-md/scripts/lib/render.mjs';
import { validate } from '../skills/hunt-md/scripts/lib/validate.mjs';
import { THEME_IDS } from '../skills/hunt-md/scripts/themes/index.mjs';

const SITE_URL = 'https://isatimur.github.io/hunt-md/';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const exDir = path.join(site, 'examples');
const shotDir = path.join(site, 'shots');
rmSync(exDir, { recursive: true, force: true });
rmSync(shotDir, { recursive: true, force: true });
for (const d of [exDir, shotDir]) mkdirSync(d, { recursive: true });

const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
const pages = [];
const docs = {};
for (const file of examples) {
  const name = path.basename(file, '.json');
  const doc = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8'));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  docs[name] = doc;
  for (const theme of THEME_IDS) {
    const out = path.join(exDir, `${name}-${theme}.html`);
    writeFileSync(out, renderHunt(doc, { theme }));
    pages.push({ out, name, theme, own: doc.theme === theme });
  }
}
console.log(`rendered ${pages.length} pages into site/examples/`);

const today = new Date().toISOString().slice(0, 10);
const urls = [`  <url><loc>${SITE_URL}</loc><lastmod>${today}</lastmod></url>`]
  .concat(pages.map((p) => `  <url><loc>${SITE_URL}examples/${path.basename(p.out)}</loc></url>`));
writeFileSync(
  path.join(site, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);
console.log(`wrote site/sitemap.xml: ${urls.length} URLs`);

if (!process.argv.includes('--no-shots')) {
  const { withBrowser } = await import('skill-kit');
  await withBrowser(async ({ page, open }) => {
    // One cards sheet per theme, from the example written for that theme.
    for (const p of pages.filter((x) => x.own)) {
      await open(p.out);
      const fit = await page.evaluate(() => document.documentElement.dataset.fit);
      if (fit !== 'ok') throw new Error(`${p.out}: the text does not fit the page`);
      const sheet = (await page.$$('.sheet'))[0];
      await sheet.screenshot({ path: path.join(shotDir, `${p.theme}.jpg`), type: 'jpeg', quality: 84 });
      console.log(`shot site/shots/${p.theme}.jpg`);
      if (p.theme === 'birthday') {
        const all = await page.$$('.sheet');
        const host = await page.$('.sheet.host');
        await host.screenshot({ path: path.join(shotDir, 'host.jpg'), type: 'jpeg', quality: 84 });
        const cert = await page.$('.sheet.cert');
        await cert.screenshot({ path: path.join(shotDir, 'cert.jpg'), type: 'jpeg', quality: 84 });
        const score = await page.$('.sheet.score');
        await score.screenshot({ path: path.join(shotDir, 'score.jpg'), type: 'jpeg', quality: 84 });
        const faces = await page.$$('.tent-face');
        for (const n of [1, 2, 3, 4, 5, 6]) {
          await faces[n - 1].screenshot({ path: path.join(shotDir, `tent-${n}.png`), type: 'png', omitBackground: true });
        }
        console.log(`shot site/shots/host.jpg, cert.jpg, score.jpg and tent-1..6.png (${all.length} sheets)`);
      }
    }
  }, { viewport: { width: 900, height: 1200 }, deviceScaleFactor: 1.5 });
}
