---
name: cet-presentation-ppt
description: Make English presentation decks (.pptx) and speaker Word files for student group presentations, such as English-language course talks, pair or group presentations, and 2–3 minute persuasive talks. It covers splitting the topic between presenters, researching recent sources and fact-checking them, writing the script in simple English with the Chinese meaning, APA 7 references, real photos with credits, and one designed deck per presenter that shares the group's style but uses a different layout. Use it when someone asks for a presentation, PPT, slides, a speech script, a cue card or 演讲/PPT/讲稿/提词卡 for a class presentation.
---

# CET Presentation PPT Skill

Builds, for each presenter: a designed `.pptx` deck (7 slides) and a Word file that puts the cue card next to the script (English + Chinese meaning). It also makes one summary Word file for the group. Everything is generated from one `content.js` file by the engine in `engine/`.

Reply in the user's language. Slides and script are in English; the Chinese meaning helps the speaker understand their own script and is never shown on slides.

## 0 · Setup (once per machine)

```bash
cd <this skill folder>/engine
npm install
node bin/cetppt.js doctor
```

`doctor` reports what is missing. Building decks needs Node.js 18+ only. Previews also need LibreOffice and Python with `pypdfium2` + `pillow`. Works on Windows and macOS.

Below, `cetppt` means `node <this skill folder>/engine/bin/cetppt.js`.

## 1 · Workflow (keep this order)

1. **Ask what you don't know.** Get the exact task wording (not a paraphrase), the number of presenters and their names, the minutes each (default 2–3), and the structure the teacher wants. Ask whether the user has a style in mind (the gallery at https://github.com/56107263/cet-presentation-ppt-skill/tree/main/docs/gallery shows every style). Don't ask about things you can default.
2. **Split the topic** so each presenter has their own angle or strategy and nobody repeats another. One shared question runs through the whole group; each presenter answers it from their side. See `references/structure.md`.
3. **Research.** Use recent sources, ideally from the last 5 years, and write the year next to every source. Open every source and copy the exact number, the exact words and the date. Never invent facts, quotes, examples or statistics. If you cannot verify something, leave it out and say so. Put each fact in the presenter's `facts` table. See `references/research.md`.
4. **Write `content.js`.** Run `cetppt new <talk-folder>` first. Fill in one person object per presenter: slide content, script, cues, Chinese meaning, pronunciation, Q&A, facts and references. Field guide: `references/content.md`. Talk structure and signpost phrases: `references/structure.md`. APA 7: `references/apa7.md`.
5. **Photos.** Run `cetppt images search "<what>"` and pick freely licensed photos (CC0 / CC BY / CC BY-SA / public domain). Avoid photos where private people can be recognised. Then run `cetppt images get <talk-folder> <key> "File:…"`, which saves the photo, strips its metadata and records the credit. Credits print on the slides automatically.
6. **Build and check.** Run `cetppt all <talk-folder>` to make the decks, the Word files and the checks. Fix every ✗ and read every ! (timing, citations without references, references never cited, old sources, APA slips, missing photos, text that may not fit).
7. **Look at the slides.** Run `cetppt render <talk-folder>`, then open `out/preview/*/sheet.png` and each slide PNG. Look for text that overflows or overlaps, empty areas, wrong photos and repeated photos. Fix the content (usually by shortening text) and build again. **Repeat steps 6–7 until nothing is left to fix.**
8. **Deliver.** List the files in `<talk-folder>/out/`, each presenter's word count and time, and anything the user still has to check. If a script is longer than the target, report it; don't cut content unless the user asks.

## 2 · House rules

- **Slides carry key words, numbers and photos, never script sentences.** Each slide's kicker shows the presenter's name. The engine does this automatically.
- **Deck order:** Context & problem → Solution → Benefits / evidence → Challenges → Conclusion → References → Thank you.
- **Script:** simple words and short sentences. No questions to the audience and no interaction. Exactly one slogan and one new idea per presenter. Use the signposts "That brings me to…", "It is important to note…", "Critics argue…" (plus a rebuttal), "…its ultimate success will depend on…".
- **Timing:** 145 words per minute, so 2–3 minutes is about 290–435 words (aim for ≈ 400). `check` reports the time.
- **Groups:** all presenters share one style and palette, and each presenter gets a different layout (presenter *i* gets layout *i* mod 4). If you make decks for another group for the same user, pick a different style from the last one.
- **Labels are never smaller than the text they introduce.** The themes enforce this, so don't override it.
- **APA 7:**
  - Citations are upright text, with "&" inside brackets and "and" in a sentence.
  - Use "et al." for three or more authors.
  - The reference list is A→Z with a hanging indent.
  - Italicise the journal name and volume, the titles of reports, web pages and media releases, and magazine or newspaper names.
  - In `refs`, write each entry as `[normal, italic, normal]`. Details are in `references/apa7.md`.
- **Privacy:** never put the user's personal details (full name, student ID, email, course code) into files unless they ask. The engine shows no watermark, tool name or link on slides or pages (the only mark is the hidden author property, "Better call Saul"); never add anything visible. Run `cetppt scrub <folder>` before sharing.

## 3 · Commands

| Command | What it does |
|---|---|
| `cetppt new <folder>` | Creates a talk folder with a commented `content.js`. |
| `cetppt build <folder> [--only Name] [--style broadsheet\|lab\|editorial\|swiss] [--palette green\|ocean\|clay\|plum] [--layout 0-3]` | Builds the `.pptx` deck(s) into `out/`. |
| `cetppt docs <folder>` | Builds the Word files: a script + cue card for each presenter, plus a summary. |
| `cetppt check <folder>` | Checks timing, citations ↔ references, APA, source years, photos and signposts. |
| `cetppt all <folder>` | Runs build, docs and check. |
| `cetppt render <folder\|file>` | Makes a PDF, PNGs per slide and `sheet.png` (needs LibreOffice and Python). |
| `cetppt images search "<query>"` / `images get <folder> <key> "File:…"` | Finds and downloads Wikimedia Commons photos and records their credits. |
| `cetppt scrub <folder\|file>` | Removes EXIF and author metadata. |
| `cetppt doctor` | Checks the installation. |

## 4 · Styles

Four styles, each in four palettes. See `references/styles.md`.

| Letter | `style` | Look |
|---|---|---|
| F | `broadsheet` | Newspaper: masthead, double rules, black-and-white photos, serif headlines. |
| B | `lab` | Lab cards: hexagon grid, rounded white cards, petri-dish numbers, pills. |
| C | `editorial` | Magazine: warm white, large serif titles, hairlines, italic captions. |
| D | `swiss` | Swiss grid: heavy sans serif, one colour field, grayscale photos, huge numbers. |

## 5 · When something looks wrong

See `references/pitfalls.md`. The usual fix is **shorter text in `content.js`**, not a smaller font. A slide that needs a smaller font is a slide with too many words.
