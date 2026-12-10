# Styles, palettes and layouts

All four styles use the same content and the same 4 layout variants per slide type. Style changes the *look* (type, frames, cards, numbers); layout changes the *arrangement*. Pictures of every style: https://github.com/56107263/cet-presentation-ppt-skill/tree/main/docs/gallery

| | Style | Fonts | Photos | Feels like | Good for |
|---|---|---|---|---|---|
| **F** | `broadsheet` | Georgia + Arial small caps | black & white, italic captions | a quality newspaper front page | policy, society, economics, "news" topics |
| **B** | `lab` | Cambria + Calibri + Consolas | rounded corners with pill captions | a tidy lab bench with sample cards | science, health, technology, environment |
| **C** | `editorial` | Georgia | full colour, plain edges, italic captions | a long-read magazine | culture, history, design, people |
| **D** | `swiss` | Arial Black + Arial | grayscale | an International Typographic Style poster | data-heavy topics, business, bold statements |

All fonts ship with Windows and macOS, or with Microsoft Office (Cambria, Calibri, Consolas). Keynote and LibreOffice substitute similar fonts if Office is missing.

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
