# CET Presentation PPT Skill

English · [中文](README.md)

An open-source skill for Claude that takes a student's English class presentation from **splitting the topic → research and fact-checking → script → slides → cue card**, all in one workflow.

- **One designed deck per presenter.** A group shares one style, but every presenter gets a different layout, so the decks look like a family rather than copies.
- **One Word file per presenter.** The cue card is on the left and the English script on the right, with the Chinese meaning under each paragraph. It also covers pronunciation, likely questions and references.
- **One summary Word file for the group.** It shows roles and timing, the structure, the facts used, source years, APA reminders and photo credits.
- **Built-in checks:**
  - timing at 145 words per minute
  - in-text citations ↔ reference list
  - APA 7 slips
  - how recent the sources are
  - photo credits
  - text that may not fit
- **Photos from Wikimedia Commons.** Author and licence are recorded automatically, and credits print at the bottom of each slide.

![Covers in the four styles](docs/gallery/overview.jpg)

## Four styles

| | Style | Look |
|---|---|---|
| F | `broadsheet` | Newspaper: masthead, double rules, black-and-white photos, serif headlines |
| B | `lab` | Lab cards: hexagon grid, rounded white cards, petri-dish numbers |
| C | `editorial` | Magazine: warm white, large serif titles, hairlines, italic captions |
| D | `swiss` | Swiss grid: heavy sans serif, one colour field, grayscale photos, huge numbers |

Each style has 4 palettes (green / ocean / clay / plum) and 4 layouts per slide type. Full samples are in [docs/gallery](docs/gallery).

## Install

**Option 1 — Claude Code plugin marketplace**

```
/plugin marketplace add 56107263/cet-presentation-ppt-skill
/plugin install cet-presentation-ppt-skill@cet-presentation-ppt-skill
```

**Option 2 — by hand.** Copy `skills/cet-presentation-ppt` into `~/.claude/skills/`.

Then install the dependencies once. You need [Node.js](https://nodejs.org) 18 or newer.

```
cd <skill folder>/engine
npm install
node bin/cetppt.js doctor
```

Preview images (PNG) also need [LibreOffice](https://www.libreoffice.org) and `pip install pypdfium2 pillow`. Making the decks and Word files does not.

**Works on Windows and macOS.** The fonts it uses (Georgia, Arial, Cambria, Calibri, …) exist on both.

## Use

Just ask Claude, for example:

> Three of us are giving a group talk on "Should cities ban cars from the centre?", 2–3 minutes each. Split the topic, find sources, write our scripts and make the slides.

Claude will:
1. Ask for the exact task wording and the number of presenters.
2. Give each presenter a different angle.
3. Find recent sources and check every fact.
4. Write `content.js`.
5. Build the decks and Word files.
6. Render and re-check them until nothing is left to fix.

Or use the command line yourself:

```
node bin/cetppt.js new my-talk          # a commented template
node bin/cetppt.js all my-talk          # decks + Word files + checks
node bin/cetppt.js render my-talk       # preview images
```

A complete example is in [examples/four-day-week](examples/four-day-week). It has a fictional presenter, "Alex", and six real sources.

## Default talk structure

Context & problem → Solution ("That brings me to…") → Benefits & evidence → Challenges ("It is important to note…" / "Critics argue…" + rebuttal / major barrier) → Conclusion ("…its ultimate success will depend on…") → References → Thank you.

Script rules:
- Use simple words.
- Don't involve the audience.
- Give each presenter one slogan and one new idea of their own.
- Aim for about 145 words per minute.

## Academic integrity

This tool helps you **prepare your own talk**; it is not a ghost-writing service.

- Check your course's and institution's rules on AI tools, and say that you used one where required.
- Understand what you say and be ready to answer questions. That is what the Chinese meaning and the Q&A section are for.
- Every fact must be traceable to a source. The tool helps you check, but you are responsible.

## Privacy

- **No visible watermark.** Slides and Word files show no tool name, link or logo. The only mark is hidden in the file properties (File → Info), where the author reads "Better call Saul"; the other properties are empty, so your computer's user name never appears. The only small print on a slide is the photo credit, which the photo licences require; your own photos get none.
- `cetppt scrub` removes photo EXIF/GPS data and author fields in Office files.
- The repository includes a pre-commit privacy scan (`scripts/privacy-scan.js`). Enable it with `git config core.hooksPath .githooks`.

## ☕ Support

Free and open source, with every feature available to everyone. If it saved you time, you can buy the author a bubble tea. Tips are entirely optional and unlock nothing.

- 爱发电 (afdian): https://afdian.com/a/cetppt

## Licence

Code: MIT (see [LICENSE](LICENSE)). The licences of the example photos and third-party components are listed in [NOTICE.md](NOTICE.md).
