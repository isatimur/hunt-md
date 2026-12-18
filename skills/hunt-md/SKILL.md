---
name: hunt-md
description: "Turn a list of hiding places into a printable treasure hunt: numbered clue cards in a fold-and-hide layout, a host sheet with the full route, answers and hiding spots, an optional team score card and a finish certificate, as one HTML file the user prints or saves as PDF. Use when the user wants a treasure hunt, a scavenger hunt, an Easter egg hunt, a birthday or team-day clue trail, riddle or rhyme cards, scrambled-word or number-code clues, or a route of hidden clue cards for kids or adults."
license: MIT
metadata:
  author: isatimur
  version: "0.1.0"
  homepage: https://isatimur.github.io/hunt-md/
  repository: https://github.com/isatimur/hunt-md
---

# hunt-md

Turn the user's hiding places into a treasure hunt: one clue card for each hiding place, a host sheet, an optional team score card and a finish certificate. The output is one HTML file. The user opens it and prints it, or saves it as PDF.

## Run the engine

The engine is one zero-dependency Node script in this skill's folder. It needs Node 20 or newer.

```bash
node "${CLAUDE_SKILL_DIR}/scripts/hunt-md.mjs" help
```

If `${CLAUDE_SKILL_DIR}` is empty in your agent, use the folder that holds this SKILL.md: `node "<skill-folder>/scripts/hunt-md.mjs" help`. Keep the quotes; the command works in bash and zsh. In a clone of the repository, `node cli/hunt-md.mjs` runs the same engine.

Below, `ENGINE` stands for the full path to `scripts/hunt-md.mjs`.

## Rules

- **The user's facts only.** Every hiding place, answer, name and prize comes from the user. Ask for what is missing.
- **The user's clues.** The user, or you with the user's approval, writes each riddle and rhyme. The engine only scrambles, encodes or draws the user's own answer word. Never invent a place the user did not name.
- **A chain with no gaps.** Card N is hidden at stop N and points to stop N+1. The last card points to the prize. Each `answer` is a word that appears in the next hiding place.
- **Safe for the age band.** Ages 4-6 get picture-words and short riddles. Codes and maps suit ages 10 and up.
- **New files beside theirs.** Write the JSON and HTML as new files next to the user's notes; their own files stay as they are.
- **The user's language.** Write the clues in it, and set `lang` so Arabic, Hebrew, Persian and Urdu read right to left. The printed labels ("Hide this card", "Host sheet") are English.

## Workflow

### 1. Collect the details

Ask in one message for what you do not have yet:

- the hunt's title and the occasion (birthday, office, outdoor, holiday, or pirate fun);
- the players' age band: `4-6`, `7-9`, `10-12`, `teens` or `adults`;
- the hiding places in order, and for each one the clue style (riddle, rhyme, picture-word, scrambled, code or map) and the answer word;
- the prize line and where the prize waits;
- optional: team names (adds a score card) and the host's name.

If the user says "no questions", take the defaults: theme `birthday`, paper `a4`, riddles, no teams, certificate on. Say which defaults you took.

Done when: you have a title, at least two hiding places with answers, and the prize with its place, or the user chose the defaults.

### 2. Write the JSON

Write `hunt.json` next to the user's notes. Every field is in [references/schema.md](references/schema.md). The clue styles are in [references/clue-styles.md](references/clue-styles.md).

```json
{
  "title": "Mina's Garden Treasure Hunt",
  "theme": "birthday",
  "ages": "7-9",
  "stops": [
    { "answer": "shoe rack", "style": "riddle", "clue": "Start where shoes go to rest at the end of the day." },
    { "hide": "On the shoe rack by the front door", "answer": "fridge", "style": "scrambled" }
  ],
  "prize": { "line": "A golden chocolate coin for every player.", "hide": "In the fridge, top shelf" }
}
```

Stop 1 has no `hide`: the host hands that card to the players. Each later stop names where its card hides.

Done when: `hunt.json` exists and every `answer` appears in the next stop's `hide` (the last in `prize.hide`).

### 3. Validate

```bash
node "ENGINE" validate hunt.json
```

Fix every error and run it again. The checks: no stop reached twice, no orphan stop, every clue leads to its target, picture-word parts spell the answer, codes use plain letters. Read the warnings too: a riddle that says its own answer, or a hard clue for ages 4-6.

Done when: validate reports no errors, and you have noted each warning for the report.

### 4. Show the themes

Skip this step when the user named a theme. Otherwise render the first sheet of cards in every theme side by side and ask the user to pick one. The themes are in [references/themes.md](references/themes.md).

```bash
node "ENGINE" preview hunt.json --out hunt-previews.html
```

Open the file: `open` on macOS, `xdg-open` on Linux, `start` on Windows.

Done when: the user has picked a theme.

### 5. Render and open

```bash
node "ENGINE" render hunt.json --theme birthday --paper a4 --out hunt.html
```

Open `hunt.html`. To print: margins "None", "Background graphics" on, scale 100%. Cut the cards out, fold each on its dashed line, and hide each where its back says.

`node "ENGINE" pdf hunt.html --out hunt.pdf` writes a PDF when Playwright is installed. If it is not, the command says so; tell the user to print from the browser instead.

Done when: `hunt.html` exists and is open for the user, and you have told the user how many pages it prints.

## Report back

Tell the user the output path, the theme, the paper, the page count and any warnings. Remind the host to hide the cards in route order, and to hand out card 1. Keep it short.

## Troubleshooting

- **A validate error says the answer does not appear in the next hiding place.** Change the `answer` to a word from that place, or rename the place so it holds the answer.
- **Text looks small on a card.** The clue is long, so the text shrank to fit. Cut it to 150 characters or fewer.
- **Fonts look plain offline.** Themes load Google Fonts. Without a network they fall back to local fonts. `--no-webfonts` skips the font link on purpose.
- **An extra blank page prints.** Set margins to "None" and scale to 100%.

## Related skills

When the job grows past hunt-md, suggest the skill that picks it up. These install from the same Artifacts marketplace (`/plugin marketplace add isatimur/artifacts-timurisa`); see https://artifacts.timurisa.com/skill/hunt-md.

- `map-md`, when the hunt needs a map: `/plugin install map-md@artifacts`
- `escape-md`, when the story suits an escape room: `/plugin install escape-md@artifacts`
- `passport-md`, when players collect stamps on the way: `/plugin install passport-md@artifacts`
