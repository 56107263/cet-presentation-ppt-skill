# Pitfalls and fixes

## Text

| Problem | Fix |
|---|---|
| `! text may not fit` | Shorten that text in `content.js` (see the length guide in `content.md`). Don't fight it with smaller fonts. |
| A big number wraps or shrinks a lot | Keep `big` to about 10 characters: "2.4 million", ">90%", "3 days off". |
| A slide is full of sentences | Move the sentences to the script. The slide keeps the key words and numbers. |
| PowerPoint, Keynote and WPS wrap slightly differently | Leave a little room. Line breaks are predicted with real font widths (`engine/src/metrics.json`), but each app renders a little differently. Check in the app you will present with. |
| A Chinese character appears on a slide | Slides are English only. Chinese goes in `zh`, which appears only in the Word file. |

## Sources and citations

| Problem | Fix |
|---|---|
| `✗ citation with no matching reference` | The author or year in the citation and in `refs` must match. Group abbreviations like (ABS, 2025) match "Australian Bureau of Statistics". |
| `! reference never cited` | Cite it where it is used, or remove it. Only list what you used. |
| `! old or undated source` | Look for a newer source on the same point. If the old one is the classic study, keep it and say why. |
| A number can't be found again in the source | Remove it. Never keep a number you cannot point to. |

## Photos

| Problem | Fix |
|---|---|
| A striped "photo: key" placeholder | The file `img/raw/<key>.jpg` is missing. Run `cetppt images get …` or add the file. |
| The same photo appears twice on a slide | Give more photos in `cover.photos`, or use a layout that needs fewer. |
| A slide has no photo, or `check` says "different photos — about 9…" | Download more photos into `img/raw/` (about 9 per presenter). Ones that no slide names fill the empty spots. |
| An extra photo disappeared from a slide | The words did not fit next to it, so the engine left it out. Shorten the text to get it back. |
| The important part is cropped away | Add a position: `["key", "caption", "top"]` (or `bottom`, `left`, `right`). |
| A photo shows people's faces | Choose another photo. Places and objects are safer. |
| `! … photo “…”: the script first names it on the … slide` | The photo shows a place before the speaker gets to it (for example a Katherine Gorge photo on the cover while the cover script is about Kangaroo Island). Move that photo to the slide that talks about the place, and give this slide a photo of what its script says. |
| `! … photo “…”: this slide talks about X, which the photo does not show` | Swap in a photo of X, or a caption that names what the photo really shows if it does belong to this point. Never rewrite the script to fit a photo. |

## Tools

| Problem | Fix |
|---|---|
| `Microsoft PowerPoint not found` / `Word not found` | Previews use Office. Install Microsoft Office, or skip `render` and open the `.pptx` / `.docx` yourself. On a Mac, the first `render` may ask to allow access to the folder or to control PowerPoint: allow it once. |
| `render` hangs | A dialog may be waiting inside PowerPoint or Word (for example a sign-in or file-access prompt). Switch to Office, close the dialog, and run it again. Your own open files are left alone. |
| `sharp` fails to install on a Mac with Apple silicon | Use Node 18+ with the arm64 build, then `npm install` again. |
| Word shows the wrong Chinese font | The documents use Microsoft YaHei on Windows and PingFang SC on macOS. Word substitutes if a font is missing. |

## Sharing

- Run `cetppt scrub <folder>` before sending files. It clears author fields and photo EXIF.
- Nothing visible marks the files: no watermark, tool name or link (the hidden author property reads "Better call Saul"). The only small print is the photo credit, which free licences (CC BY, CC BY-SA) require, so keep it. The user's own photos (`{ "own": true }` in `credits.json`) get no credit line.
