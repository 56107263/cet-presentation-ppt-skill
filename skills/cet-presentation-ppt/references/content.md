# content.js field guide

Start from `cetppt new <folder>` (it copies `templates/content.template.js`). A complete, real example (one presenter, six real sources) is `references/example-content.js`; the repository's `examples/four-day-week` has the same file with its photos.

## Group fields

| Field | Meaning | Default |
|---|---|---|
| `topic` | Short topic; used in footers, the Broadsheet masthead and file names | required |
| `question` | The one question the whole group answers | — |
| `style` | `broadsheet` (F) · `lab` (B) · `editorial` (C) · `swiss` (D) · `blueprint` (E) · `riso` (G) · `bento` (H) · `gallery` (I) · `cinema` (J) · `glass` (K) · `comic` (L) · `bauhaus` (M) · `zen` (N) · `report` (O). A letter or Chinese name works too. | `broadsheet` |
| `palette` | `green` · `ocean` · `clay` · `plum`, or `{accent, deep, soft, accent2}` hex colours | `green` |
| `wpm`, `minutes` | Timing check | `145`, `[2, 3]` |
| `mode` | `each` = one deck per presenter; `one` = one shared deck | `each` |
| `masthead` | Broadsheet only: the newspaper name | topic in Title Case |
| `signposts` | Phrases `check` looks for in each script | the four in `structure.md` |
| `recentYears` | `check` flags sources older than this | `5` |

## Per presenter (`people: [ … ]`)

| Field | Used on |
|---|---|
| `name`, `strategy`, `slogan`, `idea` | Kicker on every slide, cover, conclusion, thanks |
| `layout` | Force a layout 0–3 (default: the presenter's position in the list, mod 4) |
| `cover` `{title, photos[], stats[2], motive}` | Slide 1 |
| `solution` `{title, def, points[3], pointsCite, highlight?, photo, diagram?}` | Slide 2 |
| `evidence` `{title, lead?, cases[2–3]}` | Slide 3 |
| `challenges` `{title, photo, limitation{head, points}, critic{claim, cite}, answer, barrier{head, big, label, note, cite}}` | Slide 4 |
| `conclusion` `{thesis, conditions[3], photos}` | Slide 5 |
| `thanks` `{photos}` | Slide 7 |
| `script[]` `{slide, title, cue[], paras[], zh[]}` | Word file (also becomes the slide notes) |
| `pron[[word, how]]`, `qa[[q, a]]`, `facts[[fact, source]]` | Word files |
| `refs[[normal, italic, normal]]` | Slide 6 and Word files |

**Photos** are written as `"key"` or `["key", "caption", "position"]`. The file is `img/raw/<key>.jpg` and the credit comes from `img/credits.json`. For a photo the user took themselves, add `"<key>": { "own": true }` to `credits.json`: no credit line is printed for it. Position is `centre` (default), `top`, `bottom`, `left` or `right`, and sets which part survives the crop. Name the place in the caption ("Seal Bay, Kangaroo Island"): `check` compares it with the script for that slide, and each photo must show what the speaker talks about on its slide (cover photos only what the cover script names).

Every slide except References has a photo spot, so plan about 9 different photos per presenter (cover 2, solution 1, one per evidence case, challenges 1, conclusion 1, thank you 1). A spot that `content.js` leaves empty takes a **spare**: first the presenter's own `photos: ["key", …]` list (next to `name`), then any photo in `img/raw/` that no slide names, shared out between presenters. A spare is used once only. When the words on a slide would not fit next to an extra photo, the engine leaves that photo out: the text always comes first.

**Stats and cases** use `{ big: "31%", label: "what it means", note: "who / when", cite: "(ABS, 2025)" }`. Keep `big` short: one line, about 10 characters or fewer.

## Icons

Use these names in `points[].icon`, `diagram.items` and `conditions`:

share, factory, cap, bolt, anchor, pylon, coin, clock, people, person, quote, bulb, calendar, home, heart, leaf, sun, wind, water, recycle, globe, chart, trend, target, check, warning, shield, scale, building, book, chat, phone, laptop, car, bus, plane, tree, hand, search, key, lock, arrow, plus, star, family, sleep, battery, office, coffee

## Length guide (fits every layout)

| Text | Aim for |
|---|---|
| slide titles | ≤ 8 words |
| `def`, `motive`, `answer`, `idea` | ≤ 20 words |
| point `body`, case `note`, stat `note` | ≤ 14 words |
| `label` | ≤ 7 words |
| limitation points | ≤ 12 words each, 2 points |
| conditions | ≤ 7 words each |
