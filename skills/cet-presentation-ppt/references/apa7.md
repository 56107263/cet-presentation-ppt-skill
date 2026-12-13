# APA 7 — the parts you need for slides and scripts

## In-text citations

| Case | In brackets | In a sentence |
|---|---|---|
| one author | (Ahart, 2025) | Ahart (2025) |
| two authors | (Brown & Shteyman, 2025) | Brown and Shteyman (2025) |
| three or more | (Fan et al., 2025) | Fan et al. (2025) |
| group author, first time | (Australian Bureau of Statistics [ABS], 2025) | Australian Bureau of Statistics (ABS, 2025) |
| group author, later | (ABS, 2025) | ABS (2025) |
| two sources | (Ahart, 2025; Fan et al., 2025), with authors A→Z | — |
| no date | (Author, n.d.) | Author (n.d.) |
| same author, same year | (Parks Australia, 2026a, 2026b); in the list, `(2026a, June 1)` and `(2026b, June 25)`, a/b by title | Parks Australia (2026a) |
| no author: title first | (Short Title, 2026) | *Short Title* (2026) |

Citations are **upright** text. `check` warns about "and" inside brackets and "&" in a sentence; a group name's own "and" (Department of Biodiversity, Conservation and Attractions) is fine.

## Reference list

- Title: **References**. Entries go **A→Z** by the first author's surname or the group name; for the same author, `(n.d.)` comes first, then the years in order. The engine sorts them.
- **Hanging indent** of 0.5 inch. The engine adds it on the slide and in Word.
- Each entry needs a URL or DOI, and the URL must open.
- In `content.js`, every entry is `[normal text, italic part, normal text]`.

### What is italic

| Source type | Italic part | Example in `content.js` |
|---|---|---|
| journal article | journal name **and volume** | `["Fan, W., Schor, J. B., Kelly, O., & Gu, G. (2025). Work time reduction via a 4-day workweek finds improvements in workers’ well-being. ", "Nature Human Behaviour, 9", "(10), 2153–2168. https://doi.org/10.1038/s41562-025-02259-6"]` |
| magazine / newspaper article | magazine or newspaper name | `["Ahart, J. (2025, July 22). The biggest trial yet confirms four-day workweek makes employees happier. ", "Scientific American", ". https://www.scientificamerican.com/…"]` |
| article on a news website | article title | `["Rudy, G. (2024, December 9). ", "Tokyo government to introduce four-day workweek for its employees", ". NBC News. https://www.nbcnews.com/…"]` |
| report, statistics release, web page | title | `["Australian Bureau of Statistics. (2025). ", "Working arrangements, August 2025", ". https://www.abs.gov.au/…"]` |
| media release | title, then `[Media release]` upright | `["Australian Council of Trade Unions. (2025, August 13). ", "Unions to push for shorter working hours, including a four-day work week", " [Media release]. https://…"]` |

### Dates

- Journals and reports: `(2025).`
- News, magazines, media releases and blog posts: `(2025, July 22).`
- No date on the page: `(n.d.).` If you only know the year from context, use the year and say so in `facts`.

### Authors

- Use `Surname, I. I.` and separate authors with commas. Put `&` before the last author.
- List up to 20 authors.
- If the group is also the publisher, don't repeat it after the title.
