// Example talk: one fictional presenter ("Alex"), 2–3 minutes, real sources checked in December 2026.
// Build it with:   node skills/cet-presentation-ppt/engine/bin/cetppt.js all examples/four-day-week
module.exports = {
  topic: "The four-day work week",
  question: "Should Australia move to a four-day work week?",
  style: "broadsheet", // one of 14 styles, by name or letter: broadsheet F, lab B, editorial C, swiss D, blueprint E, riso G, bento H, gallery I, cinema J, glass K, comic L, bauhaus M, zen N, report O
  palette: "green", // green | ocean | clay | plum
  wpm: 145,

  people: [
    {
      name: "Alex",
      strategy: "Trial it where it fits",
      slogan: "Fix the work, then cut the day",
      idea: "Start with one team, run a six-month pilot, then decide with the data.",

      cover: {
        title: "Many Australians already work past their paid hours",
        photos: [["sydney-cbd", "Sydney CBD"], ["flinders", "Flinders Street Station, Melbourne"]],
        stats: [
          { big: "31%", label: "usually work extra hours or overtime", note: "of employed people, August 2025", cite: "(ABS, 2025)" },
          { big: "30%", label: "have a flexible-hours agreement", note: "of employees, August 2025", cite: "(ABS, 2025)" },
        ],
        motive: "Long hours are common, but control over time is not.",
      },

      solution: {
        title: "A four-day week with the same pay",
        def: "Staff work four days instead of five, and their pay does not change — after the work itself is redesigned.",
        points: [
          { verb: "Redesign", head: "the work first", body: "Firms spent about eight weeks planning how to keep output with fewer hours.", icon: "office" },
          { verb: "Keep", head: "pay the same", body: "Hours were cut with no reduction in pay.", icon: "coin" },
          { verb: "Test", head: "for six months", body: "Each company ran a six-month trial before it decided.", icon: "calendar" },
        ],
        pointsCite: "(Ahart, 2025; Fan et al., 2025)",
        highlight: { big: "141", label: "organisations in six countries tried it", cite: "(Fan et al., 2025)" },
        photo: ["cubespace", "Work redesign comes first"],
        diagram: { center: "Four-day week", items: [["calendar", "Four days"], ["coin", "Same pay"], ["office", "Redesigned work"], ["heart", "Better health"]] },
      },

      evidence: {
        title: "The trials show real benefits",
        lead: "Recent studies and policies, 2024–2025",
        cases: [
          { photo: "office", big: "2,896", label: "workers in the largest trial so far", note: "Less burnout and higher job satisfaction than 12 control companies.", cite: "(Fan et al., 2025)" },
          { photo: "city-square", big: ">90%", label: "of trial companies kept the four-day week", note: "Most did not go back to five days.", cite: "(Ahart, 2025)" },
          { photo: "tokyo-gov", big: "3 days off", label: "each week for Tokyo government staff", note: "An option since April 2025, partly to support families.", cite: "(Rudy, 2024)" },
        ],
      },

      challenges: {
        title: "It is important to note the limits",
        photo: ["cafe", "A Melbourne café lane"],
        limitation: {
          head: "Limits of the evidence",
          points: [
            ["Companies chose to join, so results may be too positive.", "(Ahart, 2025)"],
            ["Workers reported their own health and stress.", "(Ahart, 2025)"],
          ],
        },
        critic: { claim: "Cafés call it “a death blow” for city businesses that already struggle.", cite: "(Brown & Shteyman, 2025)" },
        answer: "Use it where it fits, and other options, such as more rostered days off, where it does not (ACTU, 2025).",
        barrier: { head: "Major barrier", big: "2.4 million", label: "casual employees in Australia", note: "19% of employees, with no paid leave — they must not lose income.", cite: "(ABS, 2025)" },
      },

      conclusion: {
        thesis: "The four-day week can work, but its ultimate success will depend on how well the work is redesigned.",
        conditions: [["office", "Redesign the work first"], ["coin", "Keep pay the same"], ["people", "Give shift and casual jobs other options"]],
        photos: [["parliament", "Parliament House, Canberra"]],
      },

      thanks: { photos: [["bondi", "Bondi Beach, Sydney"], ["flinders", "Melbourne"], ["tokyo-gov", "Tokyo"]] },

      // Script: one block per slide. paras = what you say (English). zh = Chinese meaning, one per para.
      // cue = short prompts for the cue card (left column of the Word file).
      script: [
        {
          slide: "cover", title: "Context & problem",
          cue: ["Question: four-day week?", "31% extra hours", "30% flexible hours", "» long hours common"],
          paras: [
            "Good morning. I am Alex. Today’s question is simple: should Australia move to a four-day work week?",
            "Let me start with the problem. Many Australians already work past their paid hours. In August 2025, 31 per cent of employed people usually worked extra hours or overtime (Australian Bureau of Statistics [ABS], 2025). Yet only 30 per cent of employees had an agreement to work flexible hours (ABS, 2025). So long hours are common, but control over time is not.",
          ],
          zh: [
            "大家早上好，我是 Alex。今天的问题很简单：澳大利亚应不应该改成每周工作四天？",
            "先说问题。很多澳大利亚人的实际工作时间已经超过了拿工资的时间。2025 年 8 月，31% 的在职者通常会加班或多干几个小时；同时只有 30% 的雇员签了弹性工时协议。也就是说，长工时很普遍，但能自己安排时间的人并不多。",
          ],
        },
        {
          slide: "solution", title: "Solution",
          cue: ["That brings me to…", "4 days, same pay", "① redesign (8 weeks)", "② same pay", "③ 6-month test", "141 organisations"],
          paras: [
            "That brings me to my solution: a four-day week with the same pay. Staff work four days instead of five, and their pay does not change.",
            "But this is not just about cutting a day. First, the work must be redesigned: in the largest trial so far, firms spent about eight weeks planning how to keep their output (Ahart, 2025). Second, pay stays the same. Third, each company tests it for six months before it decides. In total, 141 organisations in six countries took part (Fan et al., 2025).",
          ],
          zh: [
            "这就引出我的方案：工资不变的四天工作周。员工从每周五天改成四天，工资不降。",
            "但这不只是少上一天班。第一，先重新设计工作。在目前最大规模的试验里，企业花了大约八周规划怎样用更少的时间保持产出。第二，工资不变。第三，每家公司先试六个月再决定。一共有六个国家的 141 家机构参加。",
          ],
        },
        {
          slide: "evidence", title: "Benefits",
          cue: ["2,896 workers", "less burnout, more satisfied", ">90% kept it", "Tokyo: 3 days off"],
          paras: [
            "So, what did the trials find? The study followed 2,896 workers. Compared with 12 companies that did not change, they reported less burnout, higher job satisfaction, and better mental and physical health (Fan et al., 2025). More than 90 per cent of the companies kept the four-day week (Ahart, 2025).",
            "Governments are paying attention, too. In Tokyo, the city government now lets its own staff take three days off each week, partly to support families (Rudy, 2024).",
          ],
          zh: [
            "试验结果怎么样？研究跟踪了 2,896 名员工。和 12 家没有改变的对照公司相比，参加试验的员工倦怠更少、工作满意度更高，身心健康也更好。超过 90% 的公司决定继续实行四天工作周。",
            "政府也在关注。东京都政府现在允许自己的员工每周休三天，部分原因是为了支持家庭。",
          ],
        },
        {
          slide: "challenges", title: "Challenges",
          cue: ["It is important to note…", "chose to join · self-report", "Critics argue: “death blow”", "» where it fits + other options", "Barrier: 2.4 m casuals (19%)"],
          paras: [
            "It is important to note that this evidence has limits. The companies chose to join, so the results may be too positive, and workers reported their own health (Ahart, 2025).",
            "Critics argue that small businesses cannot afford it. One industry leader called it “a death blow” for city cafés (Brown & Shteyman, 2025). But it does not have to fit every job. Unions suggest a four-day week where it fits, and other options, such as more rostered days off, where it does not (Australian Council of Trade Unions [ACTU], 2025).",
            "The major barrier is casual work. Australia has 2.4 million casual employees, about 19 per cent of all employees, with no paid leave (ABS, 2025). A shorter week must not cut their income.",
          ],
          zh: [
            "需要注意，这些证据有局限。公司是自愿参加的，结果可能偏乐观；健康状况也是员工自己报告的。",
            "批评者认为小企业负担不起。一位行业负责人说这对城市里的咖啡馆是“致命一击”。不过这个办法不必适用于所有工作。工会建议：适合的岗位实行四天工作周，不适合的用其他办法，比如增加轮休日。",
            "最大的障碍是临时工。澳大利亚有 240 万临时雇员，约占全部雇员的 19%，他们没有带薪假。缩短工作周不能让他们少拿钱。",
          ],
        },
        {
          slide: "conclusion", title: "Conclusion",
          cue: ["To conclude…", "ultimate success will depend on…", "① redesign ② same pay ③ other options", "New idea: one team, 6 months", "Slogan!"],
          paras: [
            "To conclude, the four-day week can work, but its ultimate success will depend on three things: redesigning the work first, keeping pay the same, and giving shift and casual jobs other options.",
            "My new idea is simple: start with one team, run a six-month pilot, and decide with the data. Remember: fix the work, then cut the day. Thank you.",
          ],
          zh: [
            "总结一下，四天工作周可以行得通，但最终能否成功取决于三点：先重新设计工作、工资保持不变、给轮班和临时岗位其他选择。",
            "我的新想法很简单：先找一个团队试六个月，再根据数据决定。记住：先把工作理顺，再减少一天。谢谢。",
          ],
        },
      ],

      pron: [
        ["burnout", "BURN-out"],
        ["rostered", "ROS-terd"],
        ["casual", "KAZH-oo-ul"],
        ["Shteyman", "SHTAY-man"],
        ["organisations", "or-guh-nai-ZAY-shunz"],
      ],

      qa: [
        ["Won't people just work longer days instead?", "The trial was about reducing work time, not squeezing five days into four. Firms planned the change for about eight weeks first (Ahart, 2025)."],
        ["Is the evidence strong enough?", "It is promising but not final. Companies chose to join and workers reported their own results, so I suggest a pilot with clear data before any national rule."],
        ["What about hospitals or cafés?", "They can use other options, such as more rostered days off or redesigned rosters (ACTU, 2025)."],
      ],

      facts: [
        ["31% of employed people usually worked extra hours or overtime (Aug 2025)", "ABS (2025)"],
        ["30% of employees had an agreement to work flexible hours", "ABS (2025)"],
        ["2.4 million casual employees = 19% of employees", "ABS (2025)"],
        ["2,896 employees, 141 organisations, 6 countries, 6-month trial, no pay cut", "Fan et al. (2025)"],
        ["Improvements not seen in 12 control companies", "Fan et al. (2025)"],
        [">90% of companies kept the four-day week; ~8 weeks of planning", "Ahart (2025)"],
        ["Limits: voluntary sign-up; self-reported outcomes", "Ahart (2025)"],
        ["“a death blow” for CBD cafés (restaurant industry leader)", "Brown & Shteyman (2025)"],
        ["Four-day week where appropriate; sector alternatives such as more rostered days off", "ACTU (2025)"],
        ["Tokyo government staff may take three days off a week from April 2025", "Rudy (2024)"],
      ],

      // APA 7 reference list. Each entry: [roman, italic, roman]. Sorted A→Z automatically.
      refs: [
        ["Ahart, J. (2025, July 22). The biggest trial yet confirms four-day workweek makes employees happier. ", "Scientific American", ". https://www.scientificamerican.com/article/biggest-trial-of-four-day-workweek-finds-workers-are-happier-and-feel-just/"],
        ["Australian Bureau of Statistics. (2025). ", "Working arrangements, August 2025", ". https://www.abs.gov.au/statistics/labour/earnings-and-working-conditions/working-arrangements/aug-2025"],
        ["Australian Council of Trade Unions. (2025, August 13). ", "Unions to push for shorter working hours, including a four-day work week", " [Media release]. https://www.actu.org.au/wp-content/uploads/2025/08/Unions-to-push-for-shorter-working-hours-including-a-four-day-work-week.pdf"],
        ["Brown, A., & Shteyman, J. (2025). ", "Unions, business at loggerheads over four-day work week", ". AAP News. https://aapnews.aap.com.au/news/unions-urge-four-day-work-week-ahead-of-economic-summit"],
        ["Fan, W., Schor, J. B., Kelly, O., & Gu, G. (2025). Work time reduction via a 4-day workweek finds improvements in workers’ well-being. ", "Nature Human Behaviour, 9", "(10), 2153–2168. https://doi.org/10.1038/s41562-025-02259-6"],
        ["Rudy, G. (2024, December 9). ", "Tokyo government to introduce four-day workweek for its employees", ". NBC News. https://www.nbcnews.com/business/business-news/tokyo-government-introduce-four-day-workweek-employees-rcna183442"],
      ],
    },
  ],
};
