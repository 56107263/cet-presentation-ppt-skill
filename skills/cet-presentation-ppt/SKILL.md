---
name: cet-presentation-ppt
description: Make English presentation decks (.pptx) and speaker Word files for student class talks: split the topic between presenters, research and fact-check recent sources, write a simple-English script with the Chinese meaning and a cue card, APA 7 references, real photos with credits, and one designed deck per presenter (shared style, different layout). Use for a presentation, PPT, slides, speech script or cue card (演讲, PPT, 讲稿, 提词卡).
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

`doctor` reports what is missing. Building decks and Word files needs Node.js 18+ only. Previews (`render`) use Microsoft PowerPoint and Word, which are already on most student laptops; nothing else to install. Works on Windows and macOS, in Claude Code and in Codex.

**Sandboxed agents (Codex and similar):** `npm install`, `images search/get` (Wikimedia Commons) and source research need network access, and `render` starts PowerPoint / Word outside the sandbox. If a command is blocked, ask the user to approve it rather than working around it.

Below, `cetppt` means `node <this skill folder>/engine/bin/cetppt.js`.

## 1 · Workflow (keep this order)

1. **Ask what you don't know.** Get the exact task wording (not a paraphrase), the number of presenters and their names, the minutes each (default 2–3), and the structure the teacher wants. Ask whether the user has a style in mind (the gallery at https://github.com/56107263/cet-presentation-ppt-skill/tree/main/docs/gallery shows every style). Don't ask about things you can default.
2. **Split the topic** so each presenter has their own angle or strategy and nobody repeats another. One shared question runs through the whole group; each presenter answers it from their side. See `references/structure.md`.
3. **Research.** Use recent sources, ideally from the last 5 years, and write the year next to every source. Open every source and copy the exact number, the exact words and the date. Never invent facts, quotes, examples or statistics. If you cannot verify something, leave it out and say so. Put each fact in the presenter's `facts` table. See `references/research.md`.
4. **Write `content.js`.** Run `cetppt new <talk-folder>` first. Fill in one person object per presenter: slide content, script, cues, Chinese meaning, pronunciation, Q&A, facts and references. Field guide: `references/content.md`. Talk structure and signpost phrases: `references/structure.md`. APA 7: `references/apa7.md`.
5. **Photos.** Run `cetppt images search "<what>"` and pick freely licensed photos (CC0 / CC BY / CC BY-SA / public domain). Avoid photos where private people can be recognised. Then run `cetppt images get <talk-folder> <key> "File:…"`, which saves the photo, strips its metadata and records the credit. Credits print on the slides automatically. **Get about 9 different photos per presenter** so every slide carries one: cover 2, solution 1, one per evidence case, challenges 1, conclusion 1, thank you 1. Name them in `content.js`; photos in `img/raw/` that no slide names fill the empty photo spots by themselves, never twice. `check` warns when a presenter has too few.
6. **Build and check.** Run `cetppt all <talk-folder>` to make the decks, the Word files and the checks. Fix every ✗ and read every ! (timing, citations without references, references never cited, old sources, APA slips, missing photos, text that may not fit).
7. **Look at the slides.** Run `cetppt render <talk-folder>`, then open `out/preview/*/sheet.png` and each slide PNG (the Word files become PDFs next to them). Look for text that overflows or overlaps, empty areas, slides without a photo, wrong photos and repeated photos. Fix the content (usually by shortening text) and build again. **Repeat steps 6–7 until nothing is left to fix.**
   - **Photo ↔ script re-check (every slide, every time a photo or a script changes).** Read the script for the slide, then look at its photos. Each photo must show the place or thing the speaker talks about on that slide. A correct caption does not fix a wrong photo: if the script is about Kangaroo Island, a Katherine Gorge photo on that slide is wrong, even when it is labelled "Katherine Gorge". A place may appear on the slide where the script first names it or on a later slide, never earlier: the cover shows only what the cover script talks about. Fix it by swapping the photo, never by changing the script to fit a photo. `check` flags photos that break this, but it only reads captions and file names, so look at every slide yourself as well, including photos with no caption.
8. **Deliver.** List the files in `<talk-folder>/out/`, each presenter's word count and time, and anything the user still has to check. If a script is longer than the target, report it; don't cut content unless the user asks.

## 2 · House rules

- **Slides carry key words, numbers and photos, never script sentences.** Each slide's kicker shows the presenter's name. The engine does this automatically.
- **Deck order:** Context & problem → Solution → Benefits / evidence → Challenges → Conclusion → References → Thank you.
- **Script:** simple words and short sentences. No questions to the audience and no interaction. Exactly one slogan and one new idea per presenter. Use the signposts "That brings me to…", "It is important to note…", "Critics argue…" (plus a rebuttal), "…its ultimate success will depend on…".
- **Timing:** 145 words per minute, so 2–3 minutes is about 290–435 words (aim for ≈ 400). `check` reports the time.
- **Groups:** all presenters share one style and palette, and each presenter gets a different layout (presenter *i* gets layout *i* mod 4). If you make decks for another group for the same user, pick a different style from the last one.
- **Labels are never smaller than the text they introduce.** The themes enforce this, so don't override it.
- **The slide and the script say the same thing.** What the audience sees (photos, captions, numbers, key words) is what the speaker is talking about on that slide. See the re-check in step 7.
- **Photos stay in colour.** No black-and-white or one-colour photos: they look dull on a projector. The style comes from layout, type and colour blocks.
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
| `cetppt build <folder> [--only Name] [--style <name or letter>] [--palette green\|ocean\|clay\|plum] [--layout 0-3]` | Builds the `.pptx` deck(s) into `out/`. |
| `cetppt docs <folder>` | Builds the Word files: a script + cue card for each presenter, plus a summary. |
| `cetppt check <folder>` | Checks timing, citations ↔ references, APA, source years, photos (credits, and whether each photo matches its slide's script) and signposts. |
| `cetppt all <folder>` | Runs build, docs and check. |
| `cetppt render <folder\|file>` | Slide PNGs, `sheet.png` and a PDF per deck (PowerPoint); a PDF per Word file (Word). |
| `cetppt images search "<query>"` / `images get <folder> <key> "File:…"` | Finds and downloads Wikimedia Commons photos and records their credits. |
| `cetppt scrub <folder\|file>` | Removes EXIF and author metadata. |
| `cetppt doctor` | Checks the installation. |

## 4 · Styles

Fourteen styles. Those marked with a palette take `--palette green|ocean|clay|plum`; the others have fixed colours. Pass `--style` the name or the letter. Pictures of every style: `docs/gallery` in the repository. Details: `references/styles.md`.

| Letter | `style` | Look | Palette |
|---|---|---|---|
| F | `broadsheet` | Newspaper: masthead, double rules, serif headlines, data sidebars. Default. | ✓ |
| B | `lab` | Lab cards: hexagon grid, rounded white cards, petri-dish numbers, pills. | ✓ |
| C | `editorial` | Magazine: warm white, large serif titles, hairlines, italic captions. | ✓ |
| D | `swiss` | Swiss grid: heavy sans serif, one colour field, huge numbers. | ✓ |
| E | `blueprint` | Blueprint: navy grid paper, white line work, cyan typewriter labels. | |
| G | `riso` | Risograph: pink + blue inks slightly off register, offset blocks, round stickers. | |
| H | `bento` | Bento: rounded tiles of different sizes, one idea per tile. | ✓ |
| I | `gallery` | Gallery: photos framed and hung on a warm wall, museum placards, lots of space. | ✓ |
| J | `cinema` | Cinema: dark screen, letterbox bars, amber accents, subtitle-style slogans. | ✓ |
| K | `glass` | Soft glass: pastel blur, frosted cards, big rounded photos. | ✓ |
| L | `comic` | Pop comic: thick outlines, hard shadows, speech bubbles, halftone dots. Playful. | |
| M | `bauhaus` | Bauhaus: red / blue / yellow circles, squares and triangles, numbers inside shapes. | |
| N | `zen` | Zen: washi paper, vermilion seal, vertical label, hairlines, calm space. | |
| O | `report` | Data report: navy + gold rules, big serif numbers, dot charts. | |

Pick a style that suits the topic and the audience; for the next group of the same user, pick a different one.

## 5 · When something looks wrong

See `references/pitfalls.md`. The usual fix is **shorter text in `content.js`**, not a smaller font. A slide that needs a smaller font is a slide with too many words.
