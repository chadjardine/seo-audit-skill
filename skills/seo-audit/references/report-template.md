# SEO Audit — Report Template

Canonical design for the client-ready audit report.

**Build with the bundled builder — do not hand-write the docx.** `assets/report_builder.js` implements this entire design as code; the audit findings are injected as data:

1. Write the findings to a JSON file matching the schema in `assets/sample-data.json` (every key documented there; sections whose keys are absent are omitted automatically, which enforces the verification gate's no-orphan-sections rule).
2. Run `node assets/report_builder.js <data.json> <output.docx>` (requires the `docx` npm package; the builder resolves whatever logo PNGs you supply — `logo-white.png` and `logo-dark.png` — and derives their dimensions from actual pixel ratios).
3. Convert to PDF with the docx skill's soffice script, rasterize with pdftoppm, and visually inspect every page before presenting. Delete the intermediate PDF unless the user wants it.

Only modify the builder itself for genuine design changes — and when you do, tell the user so the skill gets updated. The sections below describe the design the builder implements, so you know what good output looks like and can verify the render.

## Voice and framing

Written for a business owner, not an SEO. Define DR on first use ("Ahrefs' 0–100 measure of backlink strength"). Translate difficulty scores into verdicts ("winnable / contested"). Every recommendation ties to revenue logic and traces to a specific finding. The report's job is a diagnosis with a plan, not a data dump — the one-sentence diagnosis appears twice: italic on the cover, and opening the Executive Summary.

## Section order (canonical)

1. **Cover** — PRIMARY (dark) full-bleed. The agency's white logo top-left, or the `{preparedBy}` name set in type if no logo file was supplied. ACCENT eyebrow ("SEARCH ENGINE OPTIMIZATION"). White display title "SEO AUDIT & OPPORTUNITY ASSESSMENT". "Prepared for {Client}" with client name in ACCENT; domain below in white. Near the bottom: the one-sentence diagnosis in white italic (e.g., "A respected manufacturer with real authority, competing against itself: four near-identical category pages split the rankings that one strong page would win — this is a consolidation, not a rebuild."). Footer line: "Prepared by {preparedBy} · {date}".
2. **Executive Summary** — ACCENT2 eyebrow stating vertical + market ("MANUFACTURING — COMMERCIAL EVENT TENTS · US MARKET"). Two to three prose paragraphs: the diagnosis, then the good news / winnability. Then "The bottom line" — 4–6 arrow-bulleted one-liners, each a finding with its number.
3. **Action Items** — every recommendation as a single table row, grouped by priority. Columns: # / Recommendation / Effort / Impact / Time to Impact / Owner. Owner codes: DEV, SEO, Client. This table IS the deliverable for many readers — keep rows self-contained.
4. **Impact / Effort Matrix** — 2×2: Quick Wins (low effort / high impact), Large Projects (high/high), Fill-ins (low/low), Audit Wins (high/low). Short bullet lists in each quadrant, drawn from the Action Items. Caption: "Where to spend first. Start top-left and work clockwise."
5. **Domain Health Snapshot** — Metric / Value / Read table: DR, referring domains, total backlinks, organic keywords, organic traffic/mo, traffic value/mo, AI citations (7 platforms), and — when checked — Bing indexed pages vs. Google indexed pages (a large gap reads as "forfeited ChatGPT retrieval surface"). The Read column carries the interpretation ("Inflated; mostly spam & aggregators.").
6. **Findings** — one subsection per area, each with a one-line plain-English definition under the heading, then **Notes** (what the data shows, specific and quotable) and **Recommended action** (imperative, concrete). Standard areas: Organic Visibility · Index Management · Backlink Profile · Structured Data · Content Depth · AI Search Presence · Technical & Core Web Vitals. AI Search Presence carries Layers 1 and 4 of the AI visibility sub-audit (citation counts incl. Bing AI Performance data when available, buyer-prompt results, vouching inventory); Technical & CWV absorbs Layer 2 (AI crawler access: CDN toggle, robots.txt taxonomy, parseability); Content Depth carries the Layer 3 citability recommendations. Include only areas actually examined; if something wasn't captured (e.g., CWV rate-limited, CDN settings unverifiable), say so in Notes and make completing it an action item — never silently omit.
7. **Keyword Opportunity Map** — table: Keyword / US Vol / KD / CPC / Traffic Pot. / Verdict. Verdicts are strategy calls: "Win now — wave 1", "Achievable — wave 2", "Content / AI play", "Long-term hub (content + links)", "Deprioritize". Size verdicts against the site's actual DR, and call out the standout long-term prize in the intro line.
8. **Winnability Check** — live SERP table for the lead commercial term: Pos / Ranking URL / DR / Backlinks / Traffic. Purpose: concrete proof the term is winnable ("a DR 29 page with 6 backlinks holds page one"). Only include when SERP data was actually pulled.
9. **90-Day Sequence** — three blocks (Days 1–30 Clean the foundation · 31–60 Build the commercial layer · 61–90 Build the content hub), each with 3–4 concrete tasks. Sequence logic stated: cleanup first because it's fast and free, then build.
10. **Appendix & Next Steps** — reference the companion workbook if produced (one xlsx tab per action item: full action list, keyword map, URL purge lists, disavow list). Close with the recommended next engagement step and a one-paragraph through-line restating the diagnosis.

Sections 3, 4, and 9 are where this template earns its keep — they convert findings into an ownable plan. Never ship findings without them.

## Design tokens (a documented default — override with the agency's own)

The builder defines these as named constants at the top of `assets/report_builder.js`. The values below are a neutral default so the skill works out of the box; swap them for the delivering agency's real palette and typeface and nothing else needs to change.

- Colors: PRIMARY #1F3352 (dark ground: covers, table headers, section headings), ACCENT #F2B441 (bright accent used on the dark ground: eyebrows, header text on PRIMARY, section rules, client name), ACCENT2 #3E7CB1 (mid accent on white: eyebrows, sub-accents, bullet glyphs), WARN #D9534F (sparingly, warnings), TINT #F5F5F5 (light banded fills), HAIRLINE #C1C1C1 (hairlines, footer text), black body text on white.
- Type: one typeface for everything (default: Inter). Declare it in the docx even if the build VM lacks it — it resolves on machines that have it; flag the fallback to the user once.
- Interior pages: white background, small "SEO AUDIT · {CLIENT}" running header left with the dark logo right, an ACCENT horizontal rule under major section headings, page footer with HAIRLINE-coloured attribution and "Page N". The footer label is configurable — set `footerLabel` in the data file if a "Confidential" marking is wanted; it defaults to the `{preparedBy}` attribution.
- Bullets: a slash "/" or arrow "→" glyph in ACCENT2/ACCENT, never default dots.
- Logo: supply `logo-white.png` (for the dark cover) and `logo-dark.png` (for the white interior header); derive dimensions from the image file's actual pixel ratio (open it and read width/height) — never eyeball an aspect ratio. Light logomark on PRIMARY, dark logomark on white. With no logo file present the builder sets the `{preparedBy}` name as a text wordmark instead.

## Build mechanics (docx-js)

- Cover as a single full-width borderless table cell with PRIMARY shading and generous cell margins — reliable full-bleed effect in Word.
- Tables: PRIMARY header row with bold ACCENT text; body rows white with HAIRLINE-coloured borders; first column bold. Effort/Impact cells may use text values — don't rely on color alone to encode meaning.
- Convert to PDF with the docx skill's soffice script and rasterize pages (pdftoppm) to visually verify: logo proportions, table fit, no orphan headings, page count sane. Delete the intermediate PDF from outputs unless the user wants it.
- Companion workbook: if action items reference bulk lists (URLs to purge, domains to disavow), build the xlsx (read the xlsx skill) rather than pasting 35 URLs into the report body.
