# Hunt JSON

One hunt is one JSON object. The JSON Schema is in [../schema.json](../schema.json).

## Top level

| Field | Required | Type | Limit | What it holds |
| --- | --- | --- | --- | --- |
| `title` | yes | text | 80 characters | The name of the hunt. |
| `stops` | yes | list | 1 to 12 stops | The route, in order. See below. |
| `prize` | yes | object | | `line` (the prize, 100 characters) and `hide` (where it waits, 80 characters). |
| `theme` | no | `birthday`, `office`, `outdoor`, `holiday` or `pirate` | | Default `birthday`. See [themes.md](themes.md). |
| `ages` | no | `4-6`, `7-9`, `10-12`, `teens` or `adults` | | Ages 4-6 get larger clue text. |
| `paper` | no | `a4` or `letter` | | Default `a4`. Portrait. |
| `lang` | no | language tag | | Default `en`. `ar`, `he`, `fa` and `ur` set the page right to left. |
| `host` | no | text | 60 characters | The host's name, for the host sheet and the certificate. |
| `teams` | no | list of text | 4 names, 24 characters each | Adds a team score card. |
| `certificate` | no | `true` or `false` | | Default `true`. |
| `$schema` | no | URL | | Lets editors check the file. |

Any other field is an error.

## A stop

Card N is hidden at stop N. Its clue leads to stop N+1. The last card leads to the prize.

| Field | Required | Limit | What it holds |
| --- | --- | --- | --- |
| `answer` | yes | 30 characters | The word that names the next hiding place. It must appear in the next stop's `hide`, or in `prize.hide` for the last stop. |
| `hide` | stops 2 and up | 80 characters | Where this card is hidden. Stop 1 may leave it out: the host hands that card to the players. |
| `style` | no | | `riddle` (default), `rhyme`, `picture-word`, `scrambled`, `code` or `map`. See [clue-styles.md](clue-styles.md). |
| `clue` | by style | 150 characters | The clue text. |
| `steps` | map only | 12 moves | Moves such as `["N3", "E2", "S1"]`. |
| `id`, `next` | no | | Chain stops by id instead of by list order. See below. |

## Chaining by id

By default the list order is the route. To give the stops in any order, give each stop an `id` and a `next`. The first stop in the list starts the route. The last stop has `"next": "prize"`.

```json
"stops": [
  { "id": "door", "answer": "tree", "clue": "...", "next": "tree" },
  { "id": "tree", "hide": "Up the tree", "answer": "shed", "clue": "...", "next": "prize" }
]
```

Validate then reports a loop (a stop reached twice), an orphan (a stop no route reaches), a `next` that names no stop, and a route that never reaches the prize.

## Example

```json
{
  "title": "Larch Wood Trail Hunt",
  "theme": "outdoor",
  "ages": "10-12",
  "stops": [
    { "answer": "gate", "style": "riddle", "clue": "I swing both ways, but I am never a door." },
    { "hide": "Tied to the kissing gate at the car park", "answer": "oak", "style": "code", "clue": "Count the letters." }
  ],
  "prize": { "line": "Hot chocolate for every walker.", "hide": "Under the old oak by the stream" },
  "teams": ["Foxes", "Owls"]
}
```
