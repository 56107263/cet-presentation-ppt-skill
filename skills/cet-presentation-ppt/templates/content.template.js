// content.js — everything the decks and Word files are built from.
// Fill in the <…> parts. Keep slide text short: slides carry key words and numbers, the script carries sentences.
// Every number needs a citation, and every citation needs a matching reference (run `cetppt check`).
module.exports = {
  topic: "<topic, e.g. The four-day work week>",
  question: "<the group question, e.g. Should Australia move to a four-day work week?>",
  style: "broadsheet", // one style per group, by name or letter: broadsheet F, lab B, editorial C, swiss D, blueprint E, riso G,
  //   bento H, gallery I, cinema J, glass K, comic L, bauhaus M, zen N, report O (pictures: docs/gallery in the repository)
  palette: "green", // green | ocean | clay | plum (blueprint, riso, comic, bauhaus, zen and report keep their own colours)
  wpm: 145, // speaking speed used for timing
  minutes: [2, 3], // target length per presenter
  mode: "each", // each = one deck per presenter (layouts differ automatically) | one = one shared deck

  people: [
    {
      name: "<presenter name shown on every slide>",
      strategy: "<your solution in 3–6 words>",
      slogan: "<one short slogan, said at the end>",
      idea: "<one new idea of your own>",
      // photos: ["<spare-key>", "<spare-key-2>"], // optional spares for empty photo spots (unnamed files in img/raw/ are used too)

      // Slide 1 · context & problem
      cover: {
        title: "<the problem as a headline>",
        photos: [["<photo-key>", "<caption>"], ["<photo-key-2>", "<caption>"]], // files: img/raw/<photo-key>.jpg
        stats: [
          { big: "<31%>", label: "<what the number means>", note: "<who / when>", cite: "(<Author>, <Year>)" },
          { big: "<30%>", label: "<…>", note: "<…>", cite: "(<Author>, <Year>)" },
        ],
        motive: "<one line: why this matters>",
      },

      // Slide 2 · solution ("That brings me to…")
      solution: {
        title: "<your solution as a headline>",
        def: "<one sentence that explains it>",
        points: [ // 3 is best; icons: see references/icons.md
          { verb: "<Redesign>", head: "<the work first>", body: "<one supporting fact>", icon: "office" },
          { verb: "<Keep>", head: "<…>", body: "<…>", icon: "coin" },
          { verb: "<Test>", head: "<…>", body: "<…>", icon: "calendar" },
        ],
        pointsCite: "(<Author>, <Year>)",
        highlight: { big: "<141>", label: "<…>", cite: "(<Author>, <Year>)" }, // optional
        photo: ["<photo-key>", "<caption>"],
        diagram: { center: "<short name>", items: [["calendar", "<…>"], ["coin", "<…>"], ["office", "<…>"], ["heart", "<…>"]] }, // optional
      },

      // Slide 3 · benefits / evidence (2–3 cases)
      evidence: {
        title: "<what the evidence shows>",
        lead: "<optional one-line intro>",
        cases: [
          { photo: "<photo-key>", big: "<2,896>", label: "<…>", note: "<…>", cite: "(<Author>, <Year>)" },
          { photo: "<photo-key>", big: "<>90%>", label: "<…>", note: "<…>", cite: "(<Author>, <Year>)" },
          { photo: "<photo-key>", big: "<…>", label: "<…>", note: "<…>", cite: "(<Author>, <Year>)" },
        ],
      },

      // Slide 4 · challenges ("It is important to note…", "Critics argue…" + your answer, major barrier)
      challenges: {
        title: "It is important to note the limits",
        photo: ["<photo-key>", "<caption>"],
        limitation: { head: "Limits of the evidence", points: [["<limit 1>", "(<Author>, <Year>)"], ["<limit 2>", "(<Author>, <Year>)"]] },
        critic: { claim: "<what critics say, short quote in “ ”>", cite: "(<Author>, <Year>)" },
        answer: "<your answer to the critics, with a citation>",
        barrier: { head: "Major barrier", big: "<2.4 million>", label: "<…>", note: "<…>", cite: "(<Author>, <Year>)" },
      },

      // Slide 5 · conclusion ("…its ultimate success will depend on…")
      conclusion: {
        thesis: "<X can work, but its ultimate success will depend on …>",
        conditions: [["office", "<condition 1>"], ["coin", "<condition 2>"], ["people", "<condition 3>"]],
        photos: [["<photo-key>", "<caption>"]],
      },

      thanks: { photos: [["<photo-key>", "<caption>"]] },

      // Script: one block per slide (cover, solution, evidence, challenges, conclusion).
      // About 400 words in total for 2–3 minutes at 145 wpm. Simple words. No questions to the audience.
      script: [
        { slide: "cover", title: "Context & problem", cue: ["<cue>", "<number>"], paras: ["<what you say>"], zh: ["<中文意思>"] },
        { slide: "solution", title: "Solution", cue: ["That brings me to…"], paras: ["That brings me to <…>"], zh: ["<…>"] },
        { slide: "evidence", title: "Benefits", cue: ["<…>"], paras: ["<…>"], zh: ["<…>"] },
        { slide: "challenges", title: "Challenges", cue: ["It is important to note…", "Critics argue…"], paras: ["It is important to note <…>", "Critics argue <…>"], zh: ["<…>", "<…>"] },
        { slide: "conclusion", title: "Conclusion", cue: ["<…>"], paras: ["To conclude, <…> its ultimate success will depend on <…>"], zh: ["<…>"] },
      ],

      pron: [["<hard word>", "<how to say it>"]],
      qa: [["<likely question>", "<short answer with a citation>"]],
      facts: [["<fact used>", "<Author (Year)>"]],

      // APA 7 references: [normal text, italic part, normal text]. Sorted A→Z automatically.
      refs: [
        ["<Author, A. A.> (<Year>). <Article title>. ", "<Journal Name, volume>", "(<issue>), <pages>. https://doi.org/<…>"],
        ["<Organisation>. (<Year>). ", "<Report or web page title>", ". <https://…>"],
      ],
    },
    // { name: "<presenter 2>", … }  — add one object per presenter
  ],
};
