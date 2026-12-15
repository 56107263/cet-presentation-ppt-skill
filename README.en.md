# CET Presentation PPT Skill

English · [中文](README.md)

> ***Better call Saul.***

An open-source skill that works in **both Claude Code and Codex**. It takes a student's English class presentation from **splitting the topic → research and fact-checking → script → slides → cue card**, all in one workflow.

- **One designed deck per presenter.** A group shares one style, but every presenter gets a different layout, so the decks look like a family rather than copies.
- **One Word file per presenter.** The cue card is on the left and the English script on the right, with the Chinese meaning under each paragraph. It also covers pronunciation, likely questions and references.
- **One summary Word file for the group.** It shows roles and timing, the structure, the facts used, source years, APA reminders and photo credits.
- **Built-in checks:**
  - timing at 145 words per minute
  - in-text citations ↔ reference list
  - APA 7 slips
  - how recent the sources are
  - photo credits, and whether each photo shows what the script says on its slide
  - text that may not fit
- **Photos from Wikimedia Commons.** Author and licence are recorded automatically, and credits print at the bottom of each slide. **Every slide except References carries a photo.** Plan about 9 per presenter; photos you don't place yourself fill the empty photo spots, never twice.
- **14 styles**, each with 4 layouts. Photos always stay in colour.

> **Note:** what it generates is a first draft. Check it, revise it and make it your own. The project is not responsible for your exams or grades; see the [Disclaimer](#disclaimer).

![Covers in the fourteen styles](docs/gallery/overview.jpg)

## Every rule below is built in

These rules come from preparing real class presentations: the structure teachers ask for, feedback that sent slides back for another round, and mistakes made along the way. They are part of the skill's workflow and checks, so **you don't have to repeat them every time**.

**Splitting and research**
- Each presenter gets their own angle; the whole group answers one shared question.
- Only recent sources (ideally from the last 5 years), with the year shown for every source.
- Every number, quote and date is checked against the original. Anything that can't be verified is left out. **Nothing is made up.**

**Script**
- Simple words and short sentences. No questions to the audience, no interaction.
- One slogan and one new idea of their own for each presenter.
- The structure teachers usually ask for: Context & problem → Solution & benefits ("That brings me to…") → Challenges ("It is important to note…" / "Critics argue…" plus a rebuttal / the major barrier) → Conclusion ("…its ultimate success will depend on…").
- Timed at 145 words per minute: 2–3 minutes is about 400 words. A long script is reported, **never cut without asking**.

**APA 7**
- In-text citations are upright; "&" inside brackets, "and" in a sentence; "et al." for three or more authors.
- The reference list is A→Z with a hanging indent. Journal names and volumes, and the titles of reports, web pages and press releases, are in italics.

**Slides**
- Designer-level layouts with real photos. **Photos stay in colour**: black-and-white photos look grey and flat on a projector.
- Slides carry key words, numbers and photos, **never script sentences**.
- Each slide's kicker shows the presenter's name. The deck ends with References → Thank you.
- Groups: **one shared style, a different layout for each presenter**. The next group for the same user gets a different style.
- Titles and labels are **never smaller** than the content under them. No overlapping or overflowing text: checked automatically, then rendered and reviewed slide by slide.
- **The slide matches the script.** Each photo shows what the speaker talks about on that slide; a place never appears before the slide that names it. Checked automatically, then reviewed slide by slide.

**Word files**
- One per presenter: cue card on the left, English script on the right with the Chinese meaning under each paragraph, plus pronunciation and likely questions.
- One summary for the group.

**Privacy**
- No watermark, tool name or link anywhere on the pages. See "Privacy" below.

## 14 styles

| | Style | Look | Palettes |
|---|---|---|---|
| F | `broadsheet` | Newspaper: masthead, double rules, serif headlines, data sidebars (default) | ✓ |
| B | `lab` | Lab cards: hexagon grid, rounded white cards, petri-dish numbers | ✓ |
| C | `editorial` | Magazine: warm white, large serif titles, hairlines, italic captions | ✓ |
| D | `swiss` | Swiss grid: heavy sans serif, one colour field, huge numbers | ✓ |
| E | `blueprint` | Blueprint: navy grid paper, white line work, cyan typewriter labels | |
| G | `riso` | Risograph: pink + blue inks off register, offset blocks, round stickers | |
| H | `bento` | Bento: rounded tiles of different sizes, one point per tile | ✓ |
| I | `gallery` | Gallery: framed photos on a warm wall, museum placards, lots of space | ✓ |
| J | `cinema` | Cinema: dark screen, letterbox bars, amber accents, subtitle-style slogans | ✓ |
| K | `glass` | Soft glass: pastel blur, frosted cards, big rounded photos | ✓ |
| L | `comic` | Pop comic: thick outlines, hard shadows, speech bubbles, halftone dots (playful) | |
| M | `bauhaus` | Bauhaus: red / blue / yellow circles, squares and triangles, numbers inside shapes | |
| N | `zen` | Zen: washi paper, vermilion seal, vertical label, hairlines, calm space | |
| O | `report` | Data report: navy + gold rules, big serif numbers, dot charts | |

Styles with ✓ come in 4 palettes (green / ocean / clay / plum); the others have fixed colours. Every slide type has 4 layouts. Just say "use style E" or "use the blueprint style". Full samples are in [docs/gallery](docs/gallery).

## Install

You need [Node.js](https://nodejs.org) 18 or newer.

### Claude Code

**Option 1 — plugin marketplace**

```
/plugin marketplace add 56107263/cet-presentation-ppt-skill
/plugin install cet-presentation-ppt-skill@cet-presentation-ppt-skill
```

**Option 2 — by hand.** Copy the repository's `skills/cet-presentation-ppt` folder into `~/.claude/skills/`.

### Codex

**Option 1 — let Codex install it.** In Codex, type:

```
$skill-installer install https://github.com/56107263/cet-presentation-ppt-skill/tree/main/skills/cet-presentation-ppt
```

Codex asks for network access; allow it. **Restart Codex** afterwards.

**Option 2 — by hand.** Copy the `skills/cet-presentation-ppt` folder into `~/.codex/skills/` (newer Codex versions also read `~/.agents/skills/`), then restart Codex.

Windows (PowerShell):

```powershell
git clone https://github.com/56107263/cet-presentation-ppt-skill; Copy-Item -Recurse cet-presentation-ppt-skill\skills\cet-presentation-ppt "$HOME\.codex\skills\"
```

macOS:

```bash
git clone https://github.com/56107263/cet-presentation-ppt-skill && cp -R cet-presentation-ppt-skill/skills/cet-presentation-ppt ~/.codex/skills/
```

### Dependencies (once, same for both)

```
cd <skill folder>/engine
npm install
node bin/cetppt.js doctor
```

Claude or Codex will also run this the first time.

**Previews are rendered by Microsoft PowerPoint and Word**, so if Office is on your computer there is nothing else to install. Making the decks and Word files doesn't need Office at all. **Works on Windows and macOS.** The fonts it uses (Georgia, Arial, Cambria, Calibri, …) exist on both.

## Use

### In Claude Code

Just ask, for example:

> Three of us are giving a group talk on "Should cities ban cars from the centre?", 2–3 minutes each. Split the topic, find sources, write our scripts and make the slides.

### In Codex

Ask the same way; Codex picks the skill up by itself. To name it explicitly, start with `$cet-presentation-ppt`:

> $cet-presentation-ppt Three of us are giving a group talk on "Should cities ban cars from the centre?", 2–3 minutes each. Use style K (soft glass).

Codex runs in a sandbox by default. **Installing dependencies, downloading photos and research need network access, and previews open PowerPoint / Word.** Allow these when Codex asks.

### What it does

1. Asks for the exact task wording, the number of presenters and the time each.
2. Gives each presenter a different angle.
3. Finds recent sources and checks every fact.
4. Writes `content.js` (everything lives in this one file).
5. Builds the decks and Word files.
6. Renders them with PowerPoint, checks every slide, and fixes what it finds until nothing is left.

Or use the command line yourself:

```
node bin/cetppt.js new my-talk          # a commented template
node bin/cetppt.js all my-talk          # decks + Word files + checks
node bin/cetppt.js render my-talk       # previews (PowerPoint / Word)
node bin/cetppt.js build my-talk --style zen   # another style
```

A complete example is in the repository's [examples/four-day-week](examples/four-day-week). It has a fictional presenter, "Alex", and six real sources. The skill folder carries the same content as `references/example-content.js` (without photos), so a Codex install has it too.

## Academic integrity

This tool helps you **prepare your own talk**; it is not a ghost-writing service.

- Check your course's and institution's rules on AI tools, and say that you used one where required.
- Understand what you say and be ready to answer questions. That is what the Chinese meaning and the Q&A section are for.
- Every fact must be traceable to a source. The tool helps you check, but you are responsible.

## Disclaimer

- This skill is a helper. It sets up the structure, finds sources and lays out the slides. The scripts, slides and Word files it produces are a **first draft**, not a model answer.
- Topics, ideas, course requirements and marking standards differ from person to person. Rewrite the content in your own views and your own words, then polish and rehearse it.
- AI makes mistakes. Facts, numbers, citations, reference formatting and photo captions can be wrong, and web pages change. Check every item yourself before you use it.
- The project is provided "as is". The author and contributors are **not responsible for your exams, assignments, grades or any other academic outcome**, or for any loss caused by using what it generates. By using it, you accept that the final responsibility is yours.

## Privacy

- **No visible watermark.** Slides and Word files show no tool name, link or logo. The only mark is hidden in the file properties (File → Info), where the author reads "Better call Saul"; the other properties are empty, so your computer's user name never appears. The only small print on a slide is the photo credit, which the photo licences require; your own photos get none.
- `cetppt scrub` removes photo EXIF/GPS data and author fields in Office files.
- The repository includes a pre-commit privacy scan (`scripts/privacy-scan.js`). Enable it with `git config core.hooksPath .githooks`.

## ☕ Support

Free and open source, with every feature available to everyone. If it saved you time, you can buy the author a bubble tea. Tips are entirely optional and unlock nothing.

- 爱发电 (afdian): https://afdian.com/a/cetppt

## Licence

Code: MIT (see [LICENSE](LICENSE)). The licences of the example photos and third-party components are listed in [NOTICE.md](NOTICE.md).
