# Styles, palettes and layouts

All fourteen styles use the same content and the same 4 layout variants per slide type. Style changes the *look* (type, frames, cards, numbers); layout changes the *arrangement*. Pictures of every style: https://github.com/56107263/cet-presentation-ppt-skill/tree/main/docs/gallery

Photos are always in colour (black-and-white photos look dull on a projector); each style only frames or lightly grades them.

| | Style | Fonts | Photos | Feels like | Good for |
|---|---|---|---|---|---|
| **F** | `broadsheet` | Georgia + Arial small caps | plain edges, italic captions | a quality newspaper front page | policy, society, economics, "news" topics |
| **B** | `lab` | Cambria + Calibri + Consolas | rounded corners with pill captions | a tidy lab bench with sample cards | science, health, technology, environment |
| **C** | `editorial` | Georgia | plain edges, italic captions | a long-read magazine | culture, history, design, people |
| **D** | `swiss` | Arial Black + Arial | plain edges, caps captions | an International Typographic Style poster | data-heavy topics, business, bold statements |
| **E** | `blueprint` | Arial + Courier New | corner ticks, "VIEW —" captions | an engineering drawing | engineering, cities, infrastructure, plans |
| **G** | `riso` | Arial Black + Arial + Courier New | pink offset block behind | a two-colour risograph zine | youth, culture, creative and social topics |
| **H** | `bento` | Trebuchet MS | rounded, dark caption pill | a product page made of tiles | technology, apps, lists of benefits |
| **I** | `gallery` | Georgia + Arial | framed with a white mat and shadow | a museum wall | art, history, places, tourism |
| **J** | `cinema` | Georgia + Arial | colour-graded on a dark screen | a film title sequence | stories, media, strong openings |
| **K** | `glass` | Trebuchet MS | big rounded corners, glass caption chip | a modern app keynote | technology, health, future-looking topics |
| **L** | `comic` | Arial Black + Arial | thick black frame, hard shadow | a pop comic page | lighter topics, younger audiences, food, lifestyle |
| **M** | `bauhaus` | Arial Black + Arial | circles, or an offset colour block | a Bauhaus poster | design, architecture, bold arguments |
| **N** | `zen` | Georgia + Arial | calm colour, italic captions | a quiet Japanese print | wellbeing, nature, culture, reflective talks |
| **O** | `report` | Georgia + Arial | plain, small captions | an annual report | economics, data, policy, business |

Palette: F B C D H I J K follow `--palette`; E G L M N O have fixed colours that are part of the look.

All fonts ship with Windows and macOS, or with Microsoft Office (Cambria, Calibri, Consolas). Keynote substitutes similar fonts if Office is missing.

## Palettes

`green`, `ocean`, `clay`, `plum`. You can also write your own: `palette: { accent: "2E7D4F", deep: "17402A", soft: "E3F0E6", accent2: "E0A43A" }`. Keep `accent` dark enough for white text and `soft` very light.

## Layouts

Each slide type has 4 layouts (0–3). In a group, presenter 1 gets layout 0, presenter 2 gets layout 1, and so on, so decks look like one family but are not copies. Use `layout` in a person object, or `--layout`, to override.

| | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| Cover | text left, two photos right | photo band on top | tall photo on the left | three photos along the bottom |
| Solution | points left, photo right | photo + 3 cards | numbered list right | hub diagram + numbered list |
| Evidence | 3 columns with photos | 3 rows of cards | 1 featured + 2 stacked | photo strip + big numbers |
| Challenges | 3 panels | critic left, stack right | photo left, blocks right | 2 × 2 grid |
| Conclusion | tiles + idea + slogan | photo left half | big slogan centre | steps with arrows |
| Thank you | words left, photo right | photo band | words centre, photo row | slogan + photo |

## Choosing

- Ask the user, or suggest one style based on the topic (table above) and show the gallery image.
- If you are making decks for another group for the same user, use a different style from the last one.
