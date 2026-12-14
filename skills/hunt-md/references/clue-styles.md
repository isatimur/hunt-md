# Clue styles

Each stop has a `style`. The `answer` is the word that names the next hiding place. The engine never writes a clue. It only transforms the user's own answer word.

| Style | You write | The engine prints | Validate checks |
| --- | --- | --- | --- |
| `riddle` | `clue`: the riddle. | The riddle in the theme's hand-lettered type. | The clue is not empty. Warns when the clue says the answer. |
| `rhyme` | `clue`: two or more lines, split with `\n`. | The lines as written. | At least two lines. |
| `picture-word` | `clue`: parts joined by `+`, such as `"door + mat"`. | One tile for each part with a plus between. | The parts, joined, spell the answer. |
| `scrambled` | `clue`: an optional hint. | The answer's letters in a fixed, scrambled order, one tile for each letter. | The answer has three or more letters. |
| `code` | `clue`: an optional hint. | The answer as numbers, A=1 to Z=26, and a key line. | The answer uses plain letters A to Z. |
| `map` | `steps`, such as `["N3", "E2", "S1"]`, and an optional `clue`. | A small dotted map: a start dot, the path and an X. | Each step is N, E, S or W and 1 to 99. At most 12 steps. |

## Round trips

The scramble is the same every time for the same answer. The letters always match the answer, word by word. The number code decodes back to the answer. The tests check both for every example. The host sheet prints the decoded form of each clue beside its answer.

## Choosing a style

- Ages 4-6: `picture-word` or a short `riddle`. Validate warns about `code`, `map` and `scrambled`.
- Ages 7-9: any style. Keep scrambled answers to one word of eight letters or fewer.
- Ages 10 and up: `code` and `map` work well, and a two-word answer makes a longer puzzle.
- Mix the styles. Six cards in six styles make a better hunt than six riddles.
