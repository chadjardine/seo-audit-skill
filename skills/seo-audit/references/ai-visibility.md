# AI Visibility Sub-Audit (Phase 4 reference)

Four layers, in order: **Measurement → Access → Content readiness → Authority.** Each layer produces findings and action items for the report. Everything here is sourced from research verified August 2026; where evidence is directional rather than proven, that caveat is stated and must survive into client-facing language.

## Layer 1 — Measurement (are you cited/mentioned today?)

Two first-party-ish data sources, complementary:

1. **Ahrefs `site-explorer-ai-responses-count`** — passive citation counts across 7 platforms (see ahrefs-field-notes.md for schema). Measures *citations of the site's pages*.
2. **Bing Webmaster Tools AI Performance report** — first-party data on how often the site is cited in ChatGPT and Copilot answers. Free. If the client hasn't verified BWT, that itself is a finding and a Days-effort action item (verification is one click via Google Search Console import).

Citations ≠ mentions. A brand can be *named* in answers (from training data + third-party coverage) without its pages being *cited*, and vice versa. Measure citations with the tools above; measure mentions with the buyer-prompt protocol (Layer 4).

**Why Bing is a first-class check, not a legacy one:** ChatGPT Search retrieves from Bing's index (OpenAI's own docs name Bing as a search provider), and studies consistently find ~87% of ChatGPT citations match Bing top results. Compare Bing indexed pages vs. Google indexed pages — a large gap means the site has silently forfeited most of its ChatGPT retrieval surface. Fixes: verify BWT via GSC import, submit sitemap, enable IndexNow. High impact, low effort, DEV/SEO owner.

## Layer 2 — Access (can AI systems reach and read the site?)

Three checks, in order of how often they're the silent killer:

**2a. CDN/WAF layer — check FIRST, it overrides robots.txt.** Cloudflare (≈20% of the web) blocks AI bots **by default** on newly created domains ("Block on all pages" is the default setting). A perfectly open robots.txt means nothing if the CDN returns blocks. Ask the client/dev: Cloudflare → Security → Bots → AI Scrapers and Crawlers setting; equivalent toggles exist in other WAFs and security plugins. If access can't be confirmed, list "verify CDN AI-bot settings" as an action item rather than assuming.

**2b. robots.txt — with the correct bot taxonomy.** The critical distinction is training vs. retrieval vs. user-fetch. Blocking a training bot is a policy choice; blocking a retrieval bot removes the site from AI search answers.

| Vendor | Training | Retrieval (search index) | User-triggered fetch |
|---|---|---|---|
| OpenAI | GPTBot | OAI-SearchBot | ChatGPT-User |
| Anthropic | ClaudeBot | Claude-SearchBot | Claude-User |
| Perplexity | — | PerplexityBot | Perplexity-User |
| Google | Google-Extended (training **and Gemini grounding**) | Googlebot (powers AI Overviews) | — |

Key rulings to apply (and to correct clients on):
- The classic 2023 leftover `User-agent: GPTBot / Disallow: /` blocks training only — but the inverse mistake (blocking OAI-SearchBot while allowing GPTBot) gives OpenAI training data while removing the site from ChatGPT Search: the worst of both.
- **AI Overviews eligibility rides on ordinary Googlebot indexing.** Blocking Google-Extended does NOT remove a site from AI Overviews; it opts out of Gemini training and grounding (so it can reduce presence in Gemini answers). The controls that actually keep content out of an Overview are nosnippet / data-nosnippet / max-snippet.
- Blocking retrieval bots is a direct trade against AI search presence; blocking training bots trades long-term model familiarity for content-policy control. B2B marketing sites generally want both allowed; app/checkout/account paths blocked for all bots.

**2c. Parseability.** Most AI crawlers don't execute JavaScript. During the Phase 2 crawl, if web_fetch returns near-empty text from a page that visibly has content, the site is client-side rendered and effectively blank to AI parsers — flag it. The low-tech client-facing demo: View Page Source → Ctrl-F a visible headline; if it's not in the source, AI can't read it.

**llms.txt — the stock answer when clients ask (they will):** Not worth implementing for AI search visibility, and worth actively rebutting when a vendor sells it. Google has said on the record it does not use llms.txt (Illyes; Mueller compared it to the keywords meta tag). Adoption is ~10% of domains; large-scale log analysis found only ~408 requests for the file across 500M AI bot visits; SE Ranking's citation-prediction model improved when the llms.txt variable was removed. Legitimate narrow use: developer documentation consumed by coding agents (Cursor, Copilot, Claude Code fetch it). For everyone else: harmless, near-zero value, never a deliverable.

## Layer 3 — Content readiness (is anything worth citing?)

Grounded in the Princeton GEO paper (Aggarwal et al., KDD 2024; 10,000 queries, 9 tactics tested) plus its 2026 follow-ups:

- **What worked:** adding relevant statistics, expert quotations, and citations to credible sources boosted visibility in generative-engine responses by up to ~40%; fluency/readability improvements added ~15–30%.
- **What failed:** keyword stuffing was among the weakest tactics and sometimes reduced visibility.
- **Mandatory caveat for client-facing use:** the study used 2023/2024 models in a synthetic pipeline, and 2026 follow-up research found isolated token-level tweaks don't reliably replicate at scale. Present as *directional brief guidance* — "make pages specific, quotable, and sourced" — never as "this technique adds 40%."

Practical brief checklist for money/pillar pages: answer-first structure (the direct answer in the first ~2 sentences under a question-phrased heading), concrete numbers over vague claims, at least one named expert quote, sources cited inline, headings that match real query phrasing, and 800+ words of genuine substance on pages expected to earn citations. Structured data (Organization/Product/FAQPage) remains table stakes for rich results and machine understanding.

## Layer 4 — Authority & mentions (does anyone else vouch for you?)

**Buyer-prompt protocol (manual, human-run — Claude cannot query other engines):**
1. Build 8–10 prompts from voice-of-customer language (support tickets, sales-call transcripts — Granola is a good source when connected). Mix branded ("is [brand] good for X"), category ("best [category] for [customer type]"), and comparison ("[brand] vs [competitor]") queries.
2. Run them **logged-out/incognito** — personalization contaminates results and flatters the brand.
3. Log per prompt: mentioned? (y/n) · competitors named · description accurate? · **which sources the answer cites**.
4. Read results through three failure modes: **sentiment** (what sales must defend), **hallucination** (invented pricing/features creates false anchors in sales calls), **displacement** (who gets the recommendation instead).
5. The cited-sources column is the actionable output — it names the exact pages/publications to influence, feeding the earned-media playbook.

**Third-party vouching inventory** (models weight independent sources over the brand's own pages): industry-appropriate review/directory presence (G2/Capterra for SaaS; Knowde/ThomasNet/trade directories for ingredients and industrial), at least one independent "best [category]" listicle inclusion, and genuine unprompted community mentions (Reddit/forums). Fake or seeded threads don't count and are increasingly detectable.

## Report integration

Findings section "AI Search Presence" covers Layers 1 and 4 (citation counts, prompt-test results, vouching inventory). Findings section "Technical & Core Web Vitals" absorbs Layer 2 results (access is technical). Layer 3 lands as recommended actions inside "Content Depth". Typical action items produced: verify BWT + IndexNow (Low/High/Days/DEV), fix robots.txt bot taxonomy (Low/High/Days/DEV), confirm CDN AI-bot settings (Low/High/Days/DEV), citability upgrades to pillar pages (Medium/High/1–3mo/SEO), earned-media targets from cited-source analysis (Medium/Medium/ongoing/SEO).
