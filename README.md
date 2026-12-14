# hunt-md

[![CI](https://github.com/isatimur/hunt-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/hunt-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/hunt-md)](https://github.com/isatimur/hunt-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-17181b)](https://isatimur.github.io/hunt-md/)

Give your agent a list of hiding places, get a printable treasure hunt.

![Four clue cards in the birthday theme: a riddle, a rhyme, an unscramble clue and picture words, on yellow gingham](site/shots/birthday.jpg)

hunt-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/hunt-md/

## What it does

- Turns your list of hiding places into one print-ready HTML file.
- Prints numbered clue cards in a fold-and-hide layout, four to a sheet. The back of each card says where to hide it.
- Prints a host sheet with the full route, every answer and every hiding spot.
- Adds a team score card when you name teams, and a finish certificate.
- Supports six clue styles: riddle, rhyme, picture-word, scrambled word, number code and map snippet.
- Checks the chain: no stop reached twice, no orphan stop, every clue leads to its target. Scrambled words and number codes decode back to the answer.
- Writes no clues of its own. Every riddle, place and prize is yours.
- Ships five themes, escapes all user text, and sets right-to-left pages for Arabic, Hebrew, Persian and Urdu.
- Runs on Node 20 or newer with no dependencies. Playwright is optional, for PDF export.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/hunt-md
/plugin install hunt-md@hunt-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/hunt-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/hunt-md render hunt.json --out hunt.html
```

## Ask your agent

> Make a treasure hunt for Mina's eighth birthday in the garden. Six hiding places: the shoe rack, the fridge, the flowerpot, the armchair, the bookshelf and the shed. The prize is a chocolate coin each.

The skill will:

1. Ask for the details it does not have yet: ages, the clue styles, the prize place.
2. Write a small JSON file next to your notes.
3. Validate it and fix every problem it finds.
4. Show the first sheet of cards in every theme, so you can pick one.
5. Render the pages and open them for you to print.

The skill never invents a hiding place or a prize.

## Themes

| | |
| --- | --- |
| ![Birthday theme](site/shots/birthday.jpg) **birthday**: gingham, teal and sun yellow | ![Office theme](site/shots/office.jpg) **office**: blueprint grid and a case-file stamp |
| ![Outdoor theme](site/shots/outdoor.jpg) **outdoor**: trail markers and forest green | ![Holiday theme](site/shots/holiday.jpg) **holiday**: ivory, berry red and gold |
| ![Pirate theme](site/shots/pirate.jpg) **pirate**: burnt parchment and wax red | |

More in [skills/hunt-md/references/themes.md](skills/hunt-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/hunt-md.mjs <command>`. From anywhere, run `npx github:isatimur/hunt-md <command>`.

```text
hunt-md validate <hunt.json>
hunt-md render   <hunt.json> [--theme birthday|office|outdoor|holiday|pirate] [--paper a4|letter] [--out hunt.html]
hunt-md preview  <hunt.json> [--themes a,b] [--out previews.html]
hunt-md pdf      <hunt.html> [--out hunt.pdf]    # only when Playwright is installed
hunt-md themes
```

The input format is in [skills/hunt-md/references/schema.md](skills/hunt-md/references/schema.md) and [schema/hunt-md.schema.json](schema/hunt-md.schema.json). The clue styles are in [skills/hunt-md/references/clue-styles.md](skills/hunt-md/references/clue-styles.md). The five examples in [examples/](examples/) are fictional.

## Develop

Run `npm install` once. It fetches [skill-kit](https://github.com/isatimur/skill-kit), which runs the checks below.

```bash
npm test             # engine, XSS, CLI and repo tests (node --test)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x paper prints on the expected pages (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
