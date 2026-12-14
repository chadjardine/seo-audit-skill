---
name: "seo-audit"
description: "Run a complete SEO audit for any domain and any size of site using the Ahrefs connector plus a live on-page crawl, then automatically build the client-ready branded report (PDF + editable docx + implementation sheet) without being asked. Use whenever someone asks for an SEO audit, asks \"how is [domain] doing in search\", wants a site's rankings, keywords, backlinks, domain rating or traffic checked, wants keyword opportunities, asks why a site isn't ranking, or wants competitive SEO analysis. Also trigger for AI visibility questions — whether a brand shows up in ChatGPT, Perplexity, Gemini or AI Overviews — when someone names a client site and asks to \"pull the SEO numbers\" or \"find quick wins\", and when someone asks how to connect Ahrefs to Claude (setup included). Always use this skill for SEO diagnostic work: it encodes the Ahrefs call sequence, schema gotchas, claim-verification discipline and analysis framework."
---

# SEO Audit

Runs a structured SEO audit combining Ahrefs data with a direct on-page crawl, synthesizes a diagnosis and prioritized recommendations, then **always builds the client-ready report and implementation sheet** as the final step.

The audit answers one core question: **what is the binding constraint on this site's organic growth — indexing, authority, on-page, content, technical, or greenfield — and what's the highest-leverage fix?**

**This file is self-contained.** Ahrefs schemas, AI-visibility rulings, connector setup, the report design spec, the full report-builder source, and the brand logomarks are all in the appendices. There are no sibling `assets/` or `references/` files, and **no dependency on any other skill**. The only external requirement is the Ahrefs connector, which Phase 0 checks.

**It is also client-agnostic.** Site size, market, business model, property boundaries and delivering agency are all variables — Phase 0b sets them, and getting them wrong is the most common way this skill produces a confident but useless deliverable.

---

## Claim discipline — read before writing a single finding

This becomes a client-facing document that a developer or in-house SEO will read adversarially. Every rule below exists because it was violated on a real engagement and produced a wrong deliverable.

**1. Empty is not absent.** A failed, timed-out, blocked or empty tool response is never evidence that something does not exist. Every negative finding — "there is no robots.txt", "no structured data", "no canonical" — must trace to a *successful* fetch that affirmatively shows the absence. On a real audit a sandboxed shell command returned nothing because the sandbox had no network route to the domain, and that silence was written up as "no robots.txt exists." The file existed and was well configured.

**2. Name the tool behind every number.** Before writing a headline figure, be able to say which call produced it. If it was inferred from an adjacent dataset, either measure it or hedge the wording. "Only two pages rank" survived a full draft as an inference before `site-explorer-top-pages` confirmed it — it happened to be right, which is luck, not method.

**3. One series per delta.** Never compute a change by comparing two endpoints. A year-over-year figure comes from a single history series, same month to same month. Mixing a current snapshot against a historical month produced a "37% decline" that was really 40%.

**4. Verify the rule, not just the data.** Before asserting a search-engine *behaviour* as the reason for a recommendation, check it against primary documentation. "Google treats cross-domain sitemaps as untrusted" was asserted as justification for a Critical action item; Google documents robots.txt cross-submission as the sanctioned mechanism. The recommendation survived, the reasoning didn't, and a client's developer would have found it in a minute.

**5. State n.** Any claim about a set of N items carries its sample size, and a recommendation acting on all N needs a sample sized to the risk. One post is not a basis for characterising 337 — and a proper sample reversed the recommendation from "triage before indexing or you'll hurt yourself" to "safe to index, consolidate the older cohort."

**6. Name the mechanism when the effort estimate depends on it.** "Server-side render every URL — effort: Days" is not credible on a React SPA and will be rejected by whoever builds it. Say *prerender layer*, and say a framework migration is a different order of project. Effort is engineering effort, not calendar time — in an enterprise with change control, "Days" of work is a month elapsed.

**7. Mark provenance when a deliverable mixes verified and inferred rows.** Drafting title tags for 30 pages from URL slugs is useful; presenting them indistinguishably alongside 7 written after reading the page is not. Add a column saying which is which, and say so in the report.

**8. Suspect the tool before the site.** If a browser tool returns an empty document then succeeds on retry, that is evidence about the tool's timing until proven otherwise. Poll for a stable DOM before recording any measurement, and when reporting slow hydration mark it suggestive and point the client at Search Console's URL Inspection.

**9. Re-derive counts, never recall them.** Sitemap totals, page counts and word counts get restated a dozen times across a report and its sheet. Count once from source, then grep the finished data file for stale variants.

**10. Don't fit this client to the last client's shape.** The most seductive failure is producing a report that looks like the previous good one. If the parseability check passes, there is no rendering story. If the links are fine, say so. A healthy site gets an incremental-gains report, not a manufactured crisis.

**11. Test in the renderer that matters.** A layout claim verified in LibreOffice says nothing about Word or Google Docs. When you cannot test the target renderer, say the claim is unverified rather than shipping a fix twice. Two cover-page "fixes" shipped on the strength of a LibreOffice page count that was identical before and after — the client saw the same broken output both times.

**12. Say who can't see it.** Every claim that something is "invisible", "unread" or "unseen" must name the reader. "337 blog posts unread" is ambiguous and arguably false — a human can read them, a crawler cannot. Prefer the measured ranking figure, which cannot be argued with.

**13. Establish what Google holds before explaining why a page doesn't rank.** A page missing from the index cannot rank however good it is, so "thin", "mistargeted" and "under-linked" are all premature until indexing is known. On one audit the first two drafts diagnosed thin content and then a link penalty; the real constraint was that the four deepest pages, 800–2,100 words each, had zero or one internal link and had dropped out of Google. The every-page probe and the index check in Phase 2 answer this in two or three calls. Until Search Console confirms it, call a `site:` result indicative, not definitive.

**14. Date the decline before naming its cause.** Anything that began after rankings started falling cannot have caused the fall. A jump from 57 to 944 referring domains read as a penalty story until `site-explorer-keywords-history` showed rankings had collapsed a year earlier, and the anchors showed generic vendor spam rather than an attack. Pull the keyword-count series, find the month the drop began, and test every candidate cause against that date. On a small site traffic estimates are too coarse for this: a series reading 19, 16, 11, 21 visits a month carries no signal, while ranking keywords falling from 75 to 4 does.

---

## Phase 0 — Preflight

**1. Ahrefs connector — hard blocker.** If Ahrefs tools are missing entirely, walk the user through Appendix C. If they exist, confirm the connection is live with one cheap call: `site-explorer-backlinks-stats` (date = today, mode = subdomains) — ~50 units, seconds when healthy. Ahrefs calls fail *slowly* (4-minute timeouts), so never skip this and never batch it with expensive calls.

On timeout: do NOT retry — each failure burns 4 minutes. Work through, in order: (1) confirm they're **signed in to Ahrefs** — an expired session produces exactly this pattern, including working for a few calls then stalling; (2) fully quit and reopen the desktop app; (3) check API unit balance. Offer to proceed with web-research-only portions meanwhile.

**2. Build toolchain — affects the deliverable, not the audit.** One bash call: `node -v`, `soffice --version`, `pdftoppm -v`, `convert -version`. Check *now*, not in Phase 7 — a failure otherwise surfaces after the Ahrefs units are spent. Degrade: **no Node/registry** → skip the report, deliver chat findings plus the sheet, say so up front; **no soffice** → no PDF; hand over the .docx and say the visual check couldn't run; **no pdftoppm** → build but state you could not visually verify; **no ImageMagick** → the cover loses its full-bleed background and the logomark falls back to a text wordmark. Mention once.

Never ask the user to fix the toolchain — it's a sandbox property. The connector is the only thing worth prompting about.

**3. Browser selection is not optional, and one failure is not a disconnect.** Load `list_connected_browsers` and `select_browser` with the other browser tools. When several Chrome browsers are connected, the first browser call returns an error listing them: ask the user which one with AskUserQuestion, then `select_browser` with that deviceId. If `select_browser` or the next `tabs_context_mcp` fails, call `list_connected_browsers` and retry `select_browser` once with the deviceId from that fresh listing. Only if the retry also fails is the browser unavailable, and then **tell the user and ask them to reconnect** rather than degrading silently to `web_fetch`. The every-page probe, index check and rendered-DOM comparison all need the browser; on one audit a single failed `select_browser` was written off as a disconnect, every one of those checks was skipped, and two report drafts shipped with the wrong diagnosis.

## Phase 0b — Size and shape the audit

Establish four variables before pulling data. All four change the method.

**Site size.** Fetch the sitemap (via robots.txt if it points elsewhere) and cross-check against `org_keywords`. **A `<sitemapindex>` lists child sitemaps, not pages** — counting its `<loc>` entries reports the number of sitemaps as the number of URLs. Follow one or two children to learn the pattern, then estimate above a few thousand rather than counting exhaustively.

| Bucket | URLs | What changes |
|---|---|---|
| Micro | under 50 | Everything here applies as written; inspect most pages individually. |
| Small | 50–500 | As written, but sample per template rather than per page. |
| Mid | 500–5,000 | Raise organic-keywords to 100+; group keywords by section; 2–3 pages per template; prefer Site Audit data if a project exists. |
| Large | 5,000+ | No page-level lists. Work at template and section level. `top-pages` and `site-audit-*` replace manual crawling. Budget triples or worse. **Tell the user the audit is section-level before starting** — a large-site audit promising per-URL detail will either lie or never finish. |

**Market.** Default `country=us` only when the client is US-focused. Confirm the target market early: it drives the `country` parameter on every keyword call, the volume figures, and the report's column header. Set `market` in the report data (e.g. "UK", "DE") or the keyword table reads "US Vol" for a client who doesn't sell there.

**Property boundary — what is in scope.** Establish this before writing a single recommendation, because conflating a marketing site with an application produces advice a developer will reject outright. Check the *rendered* homepage for links to other domains and subdomains (`[...document.querySelectorAll('a')].map(x=>x.href)` — the raw HTML won't have them on a client-rendered site). Then decide explicitly which properties the audit covers, and say so in the report.
- **A marketing site and an authenticated app are different properties with opposite requirements.** "Prerender every URL" is right for the marketing site and wrong for the app — nobody needs an authenticated dashboard in the index. Scope every technical recommendation by name.
- **Watch for the product on its own domain.** A separate product domain competing for the same terms is a strategic finding in its own right, not a footnote: compare DR and refdomains on each, check whether the link between them is reciprocal, and note which is technically healthier. On one audit the company site held DR 30 and 568 refdomains while the product domain held DR 21 and zero keywords, linked one-way, both marketing the same product — a decision the client had to make before any retitling work was worth doing. Frame it as a decision, not a directive: which domain should own the product terms depends on whether the product is being positioned to stand apart from the parent brand, and that is a business question.

**Audit type.** Name it, because it determines which phase carries the audit:
- **Broken** — something technical suppresses an otherwise healthy site. Phase 2 is the audit.
- **Greenfield** — no search-facing content exists. Phase 3 is the audit.
- **Authority-constrained** — good content, correct technical, no links. Backlink and earned-media work is the audit.
- **Plateaued** — ranks well, growth stalled. Striking-distance terms, cannibalisation and refresh are the audit. Do not invent a technical crisis (rule 10).
- **Mostly out of scope** — the growth problem is the local pack, marketplaces or paid. Say so early rather than delivering a tangential document.

## Scope boundaries — state what this audit does not cover

This skill audits organic search for a website. It does not cover the following, and the report should say so explicitly whenever they are material — two sentences that prevent the client assuming these were checked and found healthy:

- **Local / multi-location:** Google Business Profile, NAP consistency, review velocity, map-pack rankings, location-page architecture. For a local-services or multi-location client this is frequently most of the opportunity.
- **Ecommerce architecture:** faceted navigation and URL parameters, collection-versus-product cannibalisation, out-of-stock and discontinued URL policy, pagination, Product/Offer schema at scale. **Word-count analysis is the wrong instrument for templated product pages** — assess the template once, then measure how much genuinely unique content varies between instances and whether near-identical pages compete.
- **Authenticated applications**, including any product app on its own domain or subdomain.
- **Migrations:** redirect mapping and post-migration recovery.
- **Paid search overlap, CRO, and anything downstream of the click.**

## Phase 1 — Core Ahrefs data pull

Use `mode=subdomains` on every site-explorer call (`domain` mode excludes www). Use today's date. Scale limits to the Phase 0b bucket.

1. **`site-explorer-metrics`** — org keywords, traffic, traffic value, paid presence. Frames everything.
2. **`site-explorer-domain-rating`** — DR and Ahrefs rank.
3. **`site-explorer-backlinks-stats`** — live vs all-time backlinks and refdomains (done in Phase 0).
4. **`site-explorer-organic-keywords`** — 25 rows on a small site, 100+ on mid/large. Note the branded/non-branded split, which URLs rank, and **the country breakdown** (Appendix A — the same keyword returns one row per country, and the domestic share is often a finding in itself).
5. **`site-explorer-top-pages`** — how many pages actually rank, and which. Never infer this; measure it. Far fewer than the sitemap declares means an indexing problem — go to the parseability check.
6. **`site-explorer-referring-domains`** — top 15 by `domain_rating:desc`, history=live, with `is_spam` and `dofollow_links`. On a profile with thousands of refdomains the top 15 says nothing about the long tail — raise the limit or sample by DR band, and say which you did.
7. **`site-explorer-metrics-history`** — 12–13 months monthly. All trend claims come from this series alone.
8. **`site-explorer-organic-competitors`** — top 8. Expect noise on small sites (Phase 5).
9. **`site-explorer-keywords-history`** — 24 months, monthly, `select=date,top3,top4_10,top11_20,top21_50,top51_plus`. Ranking-keyword counts by position band. On a small site this is the only trend series with resolution; single-digit traffic estimates are noise (rule 14). Always pull it — ~6 units a row.
10. **Pre-decline snapshot — when step 9 shows a material drop.** Re-run `site-explorer-organic-keywords` (25–40 rows) and `site-explorer-top-pages` with `date` set to the month before the decline began. This shows which pages held which terms at what positions — the evidence that separates a cause from a coincidence, and the list of pages worth restoring. Priced like current pulls (~35/row), so cap the rows.
11. **Link-spike forensics — when refdomains sit far above what DR implies (hundreds of domains at DR 5), or `backlinks-stats` live and all-time counts diverge sharply.** Pull `site-explorer-refdomains-history` over the same 24 months, then `site-explorer-anchors` (live, `order_by=refdomains:desc`, 25 rows) and read the anchors. Auto-generated SEO-vendor sales copy naming the domain, mostly nofollow, with no commercial-keyword anchors aimed at money pages, is noise Google's systems discount. Exact-match money-keyword anchors aimed at money pages are the negative-SEO pattern that justifies a disavow conversation. Characterise a spike by its anchors and by its date against step 9, never by its size.

Run `metrics` and `domain-rating` on any **second property** found in the property-boundary check too (~100 units) — you cannot write the two-domain finding without them.

**Re-verify before you build.** Immediately before writing the report data file, re-pull `site-explorer-metrics`, `backlinks-stats` and `top-pages` (~150 units). Live figures drift across a long audit, and this pass also catches an inferred number that was never measured.

## Phase 1b — Prefer first-party data wherever it exists

Ahrefs traffic figures are third-party estimates and can be off by an order of magnitude (one client audit found GA4 organic traffic ~19x Ahrefs' estimate).

**Check for an Ahrefs project first.** `management-projects` is free (0 units) and tells you what else is available. **When a project exists, these beat anything you can infer from sampling:**

- **`site-audit-issues`** — real crawl data at whole-site scale: duplicate titles, broken links, redirect chains, missing meta. On a mid or large site this replaces page-by-page inspection entirely, and it is the difference between "we sampled 15 pages" and "the crawl found 1,400 pages with duplicate titles." Never hand-sample an issue Site Audit already counted.
- **`site-audit-page-explorer`** — per-URL crawl attributes; the fastest way to build a page-actions list without inspecting each page.
- **`gsc-keywords`, `gsc-pages`, `gsc-performance-history`** — first-party impressions, clicks and positions. *Measured* data; it outranks every Ahrefs estimate in the report. When it exists, stop labelling traffic "Ahrefs estimate" and quote GSC.
- **`rank-tracker-overview`** — tracked-keyword movement over time.

**If an analytics connector is present** (Windsor.ai → GA4/GSC, or direct), pull 12 months of organic sessions and compare. Analytics is authoritative for volume; Ahrefs for keywords, positions and backlinks. State material divergence. Treat broken analytics as a finding — tracking gaps and missing months are billable discoveries.

**If nothing is connected**, label every traffic figure "Ahrefs estimate" in chat and report, and make "verify Search Console and establish the true baseline" an early action item. Setting up an Ahrefs project is itself a recommendation.

## Phase 2 — On-page crawl

Ahrefs tells you *what* ranks; the crawl tells you *why*. Fetch the homepage and 1–2 key money pages.

**Fetch tooling — non-negotiable.** Use only `web_fetch` and the Claude-in-Chrome tools. Never use curl, wget, or any HTTP library via bash to fetch a URL, regardless of whether web_fetch succeeded, timed out, or returned nothing. If `web_fetch` reports a domain cannot be fetched, tell the user and stop. And remember rule 1: a shell command returning nothing has told you about your sandbox, not the site.

Check: titles and meta descriptions (targeting, length, and **entity encoding** — generated titles containing raw `&#038;` or `&#8217;` render literally in results and are a real defect), canonicals, H1s, structured data, hreflang where multilingual, internal linking to money pages, legacy URL patterns.

### The parseability check — run this on every audit

**Compare raw HTML against the rendered DOM on at least two URLs**, one representative of the site's bulk (if 90% of URLs are blog posts, test a blog post, not just the homepage):

1. `web_fetch` the URL — raw HTML, no JavaScript: what a crawler receives.
2. Chrome `navigate` + `get_page_text` — JavaScript executed: what a human sees.
3. Diff them.

If the raw fetch returns only meta tags and an empty body while the browser returns full content, the site is **client-side rendered and blank to crawlers** — a diagnosis-level finding. The most persuasive artifact in the audit is one page quoted twice: what the crawler got, and what the browser got.

**If the check passes, say so in one line and move on.** A server-rendered site has no rendering story, and hunting for one produces exactly the padded technical section rule 10 warns about. Run the check on any second property too — they often differ, and "the product domain is technically healthier than the company site" changes the recommendation.

When it fails, three follow-ups sharpen it:

- **Are titles shared across URLs?** Compare `title` and `meta-description` verbatim across paths. Byte-identical values everywhere means one template is served to crawlers — devastating and trivially fixable.
- **Do per-page titles appear even after rendering?** Some SPAs inject unique titles on some routes but not others. Inconsistency means the fix is needed in two places, and a developer who does only server rendering will think the job is done.
- **Is the canonical client-injected too?** If so, crawlers never see canonicals, so duplicate URLs cannot be de-duplicated even when every canonical is correct — connecting two findings that otherwise look separate.

Also verify money pages and any content index (`/blog`, `/resources`) render their listings, and **confirm on a second attempt before calling an index broken** (rule 8).

**Index management:** review sitemap and robots.txt, both fetched properly. Count URLs per the sitemap-index caution in Phase 0b, and compare against `top-pages`; "N declared vs. M ranking" is one of the most persuasive lines available, so get N right. Check whether robots.txt points at a *different* sitemap than `/sitemap.xml` — two sitemaps that disagree is a real finding, and the reason to fix it is contradiction plus third-party dependency, not distrust (rule 4). Look for topic-diluting indexed content, near-duplicate pairs where one subject lives at two paths, and **numeric-suffixed slugs** (`-2`, `-3`) indicating duplicate publication — while checking whether a `part-1`/`part-2` pattern is a legitimate series before recommending a redirect.

### Every page, one call — inlinks, word counts, schema

On Micro and Small sites (and on Mid sites, for the content pages that matter), do not characterise the site from two or three pages. Rule 5 applies to your own sampling: "the site is thin" was once written from two 350-word pages on a site whose six deepest pages ran 650–2,100 words. This probe fetches every content URL and returns, per page, the main-content word count, H2 count, JSON-LD types, robots directive, and the number of *other* pages linking to it — the inlink count that exposes orphans. Run it with `javascript_tool` from a Chrome tab already on the domain (same-origin `fetch()` returns the raw server response, what a crawler receives); fill `urls` from the page sitemap, skipping legal and thank-you pages.

```js
const urls=[/* every content path from the page sitemap, as pathnames with trailing slash, plus '/contact-us/' as the boilerplate floor */];
const key=p=>p.replace(/\/+$/,'')||'/';   // /page and /page/ are the same page
const inl={}, rows=[], failed=[], offHost=new Set(); urls.forEach(u=>inl[key(u)]=new Set());
const bare=h=>h.replace(/^www\./,'');
for(const u of urls){
  let r,t; try{r=await fetch(u,{cache:'no-store'}); t=await r.text();}catch(e){failed.push(u); continue;}
  const d=new DOMParser().parseFromString(t,'text/html');
  d.querySelectorAll('a[href]').forEach(a=>{const h=a.getAttribute('href'); if(!h||h.startsWith('#'))return;
    try{const x=new URL(h,location.origin); if(bare(x.hostname)!==bare(location.hostname))return;
      if(x.host!==location.host||x.protocol!==location.protocol)offHost.add(x.protocol+'//'+x.host);
      const k=key(x.pathname); if(inl[k]&&k!==key(u))inl[k].add(u);}catch(e){}});
  const ld=[...d.querySelectorAll('script[type="application/ld+json"]')].flatMap(s=>{try{const j=JSON.parse(s.textContent);return [].concat(j['@graph']||j).map(o=>[].concat(o['@type']).join('/'))}catch(e){return['PARSE_ERR']}});
  const c=d.cloneNode(true); c.querySelectorAll('header,footer,nav,script,style,noscript,form').forEach(e=>e.remove());
  rows.push({u,s:r.status,words:(c.body.textContent||'').replace(/\s+/g,' ').trim().split(' ').length,
    h2:d.querySelectorAll('h2').length,ld,
    robots:[...d.querySelectorAll('meta[name="robots" i],meta[name="googlebot" i]')].map(m=>m.content).concat(r.headers.get('x-robots-tag')||'').join(','),title:d.title.slice(0,70)});
}
// path-only output: the browser tool blocks results that contain query strings
rows.map(r=>[r.u,r.s,'w'+r.words,'in'+inl[key(r.u)].size,'h2:'+r.h2,r.ld.join('+')||'no-ld',/\b(noindex|none)\b/i.test(r.robots)?'NOINDEX':'',r.title].join(' | ')).join('\n')+'\n\nOFF-HOST INTERNAL LINK ORIGINS: '+([...offHost].join(', ')||'none')+'\nFAILED TO FETCH: '+(failed.join(', ')||'none')
```

Reading it:
- **Word counts** are main content minus header, footer, nav and forms, but repeated CTA and testimonial blocks remain. Subtract the `/contact-us/` count as the boilerplate floor before calling anything thin, and say that you did.
- **Inlinks 0–1** on a content page is an orphan. Pages in the main navigation show inlinks close to the page count; anything far below that is reachable only through the sitemap and one body link, which on a low-authority site is the first thing Google stops keeping. Feed every orphan into the index check below.
- **JSON-LD types** repeated on one page (`WebSite` three times, `Organization` twice) mean two plugins emitting schema: a consolidation fix, not an absence.
- **Failed to fetch** pages are unmeasured, not broken, and their outgoing links are missing from every other page's inlink count. Retry them before calling anything an orphan. Inlinks count only links from pages in `urls`, so include the homepage and any blog or category index.
- **Off-host origins** are internal links pointing at the non-canonical host (`example.com` when the site lives on `www.`, or `http:`). Each costs a redirect. Do **not** status-check them with `fetch()`: cross-origin requests fail on CORS, not on the site, and once reported 10 healthy links as broken (rule 1). Report them as a redirect finding and confirm one by navigating to it.

### Index check — confirm Google holds the pages before diagnosing them

Run this on every audit, before Phase 5 (rule 13). On Mid and Large sites without Search Console, check the content pages that matter rather than every URL, and state how many you checked. With Search Console (Phase 1b), use it: `gsc-pages` shows which URLs earn impressions, and URL Inspection gives each URL's index status and the reason for any exclusion. That is definitive.

Without Search Console, use Google itself through the browser — **not the `WebSearch` tool**, which ignores the `site:` operator and returns unrelated domains:

1. Navigate to `https://www.google.com/search?q=site%3A<domain>`, read it with `get_page_text`, and page with `&start=10` until results run out. List the URLs returned.
2. For every content page from the every-page probe that is absent from that list, run `site:<domain>/<path>/` and use `find` for the "did not match any documents" message. Chain them all in one `browser_batch`.
3. Cross-reference against the probe. Unindexed **and** 0–1 inlinks **and** an index directive is an orphaned page Google has dropped — a Low-effort, High-impact fix: link it from the navigation and a hub page, then request indexing. Unindexed with `noindex` is a directive problem. Unindexed with healthy inlinks points at quality or duplication — a different finding.

If Google returns a CAPTCHA or an unusual-traffic page, stop the index check and tell the user; never try to get past it. Report `site:` results as indicative and make Search Console URL Inspection the confirming action item. Indexing is the upstream question for Phase 5: a page Google doesn't hold cannot be judged on its targeting, depth or authority.

### Content sampling — method by rendering, sample size by decision

You sample to answer one question, usually "is this library an asset or a liability?" Sample until the answer stops changing, not until the library is covered.

- **Server-rendered:** on Micro and Small sites, don't sample — the every-page probe above measures all of them in one call. On larger sites, `fetch()` from the tab returns body text directly, and 20–30 URLs is comfortable.
- **Client-rendered:** each sample costs a navigation plus a hydration wait. Cap at 12–20, poll for a stable DOM (rule 8), and state the sample size in the finding.
- **Large libraries (500+ items):** do **not** scale the sample with the library. 15–20 chosen across strata answers the cohort question as well as 200 would. If the client needs a per-URL prune list, that is a separate scripted crawl and a separate line item — say so rather than half-doing it.
- **Templated pages** (products, locations, programmatic): word count is the wrong measure. Assess the template once, then measure unique-content variance between instances and whether near-identical pages compete.

Stratify by **date and title pattern**, never at random. Cohorts almost always split on when and how content was produced, and finding a cohort split changes the advice from "prune" to "consolidate the older batch" — materially different guidance. Report the sample size; treat cohort boundaries as the finding and exact averages as indicative.

**Core Web Vitals:** collectible only where the network allows Google's PageSpeed API. Expect 429s — try once or twice, don't loop. When not captured, say so and make it an action item; never silently omit or guess.

## Phase 3 — Keyword opportunity research

**Two different jobs depending on what already ranks.** Choose deliberately:

**A. The site has meaningful non-branded rankings (plateaued or healthy).** Hand-building a 20-keyword list is the wrong exercise; the opportunity is in what already almost works.
- **Striking distance:** filter the organic-keywords pull to positions 4–15. These need a nudge, not a new page, and they are the fastest wins on any established site.
- **Competitor gap:** run `site-explorer-organic-competitors` against real comparables, then pull their organic keywords for terms they hold and the client doesn't.
- **Cannibalisation:** the same keyword ranking via two URLs means two pages split one signal.

**B. Little or no non-branded ranking (greenfield or broken).** Build the target list from the site's actual products and services, taken from the *rendered* DOM, then pull `keywords-explorer-overview` for the whole list in ONE call (comma-separated, `country` = the Phase 0b market, select `keyword,volume,difficulty,cpc,traffic_potential`).

Three rules for the built list:
- **Include spelling and spacing variants.** Sites often target the brand's internal spelling while the market searches differently. Zero volume for the site's spelling next to real volume for the common one is a title-tag fix worth flagging loudly.
- **Include commercial modifiers** relevant to the business model and the category head term.
- **Test the terms the site already built pages for.** A page built on a zero-volume term is a finding: retire it as an SEO target, keep it for sales enablement. Conversely, mark every keyword that already has a page — "page exists" turns a content recommendation into a retitling task, changing both effort and timeline.

**Assign each term to a property, not just a page.** When a second domain exists, "which page should own this term" is preceded by "which domain should own it" — and the keyword map is worthless if that is unresolved. Gate the retitling work behind the decision.

**Winnability check:** for the lead commercial term, pull the live SERP (`serp-overview`). One table of who holds page one, with what DR and how many backlinks. A low-DR or low-backlink page holding page one is the most persuasive artifact in the keyword section. Note the *type* of page ranking — if page one is definitional explainer content, that tells the client what to write. Assign verdicts sized against the client's actual DR.

## Phase 4 — AI visibility sub-audit

Appendix B has the verified bot taxonomy, rulings, citations and caveats. Four layers:

**Layer 1 — Measurement.** Pull `site-explorer-ai-responses-count` (~105 units). Zero-to-low citations is a normal small-site finding — a gap, not a crisis. Then check Bing: ChatGPT Search retrieves from Bing's index, so compare Bing vs. Google indexed pages and, if Bing Webmaster Tools is verified, pull its AI Performance report for free first-party citation data. If BWT isn't verified, that's a finding and a Days-effort action item. Brand Radar tools typically fail without a configured report — don't burn retries.

**Interpreting the count.** Ask *where* citations come from. If the site failed the parseability check, its own pages cannot be the source — the citations came from third-party press, and the referring-domains list shows which outlets. This reframes AI visibility from "our content isn't cited" to "our content has never been readable," which points at a different fix. Zero AI Overviews follows mechanically from few indexed pages — connect the two rather than reporting them separately.

**Layer 2 — Access.** Three checks in order: (1) CDN/WAF — Cloudflare blocks AI bots by default on new domains and its toggle overrides robots.txt, so confirm or list as a verification item; (2) robots.txt against the Appendix B taxonomy — and **if it is already correct, say so plainly**; naming the one thing a client got right buys credibility for everything else, and a wildcard `Allow` means unlisted retrieval bots are permitted, not blocked; (3) parseability — the Phase 2 check. Client-side rendering is an AI-visibility problem as much as an SEO one; when both apply, note one fix solves both.

**Layer 3 — Content readiness.** Apply the Appendix B citability checklist, judging the *rendered* content. When existing content already has TL;DRs, structured subheads and named attributed quotes, say so — the citability work is done and only delivery is broken.

**Layer 4 — Authority & mentions.** The buyer-prompt protocol (Appendix B) is manual and human-run — Claude cannot query other engines. Pair with a third-party vouching inventory on industry-appropriate platforms. Then connect to earned media: AI assistants assemble answers from Reddit, YouTube, trade press and roundups, so search the category's live discourse for angles where the client's differentiation matches what the market already argues about. For persona-level channel work, hand off to watering-hole-analysis if installed.

## Phase 5 — Analysis framework

Synthesize a diagnosis, not a data dump. **Prefer the simplest diagnosis the evidence supports** — if one root cause explains the symptoms, say one cause. Claiming "two faults compound" when the second isn't causing anything is weaker, not more thorough.

**Technical-invisibility check (first).** If parseability failed, the constraint is technical and everything else is downstream. Do not diagnose "thin content" or "weak authority" on a site whose content and links are unreadable. Frame it "a rendering fix, not a rebuild" — good news, because the expensive inputs are already paid for. This changes engagement scope and price, so make it the diagnosis when it applies.

**Indexing check (second).** If the index check found content pages absent from Google, establish why before diagnosing anything about them: orphaned (0–1 inlinks), `noindex`, or excluded despite healthy links. Orphaned deep content is often the binding constraint on a low-authority site, and it is cheap to fix — re-link and resubmit — which makes it the lead finding even when targeting and authority problems also exist. Do not call content "thin" or "mistargeted" until it is in the index; those judgements apply only to pages Google can rank.

**Greenfield check.** A site ranking only for its brand name with no traffic history never entered the game: "a build, not a tune." Distinguish from technical invisibility — greenfield means the content doesn't exist; invisibility means it exists and can't be read.

**Authority vs. on-page.** Strong on-page but absent rankings on winnable terms means authority. Adequate DR but absent rankings means on-page, content or technical. State the DR-to-difficulty comparison as evidence: "DR 30 against a target cluster of KD 6–19 means authority is not the constraint."

**No-constraint case.** If parseability passes, links are decent, content is solid and the site ranks — the honest diagnosis is investment level or competitive intensity, and the deliverable is an incremental-gains report built on striking-distance terms and refresh priorities. "No single binding constraint; here is where the marginal hour goes" is legitimate and sometimes correct.

**Split-property check.** When the same product is marketed on two domains, ask whether effort is being divided. Compare DR, refdomains and organic keywords on each; check link reciprocity; check which is technically healthier. A one-way link from the strong domain to the weak one means the earned authority isn't transferring.

**Refdomain-to-DR ratio.** Many refdomains at low DR means a diluted profile; check `is_spam`. Distinguish from "no links at all" and from a legitimate PR-earned profile. When healthy, say so and use it as evidence rather than manufacturing work; "no remediation required" is a finding. Hundreds of refdomains at single-digit DR is the signature of a spam wave, not a profile: characterise it with Phase 1 step 11 before writing a word about penalties.

**Link destinations.** Note whether strong links hit the homepage or money pages. Authority concentrated on the homepage with orphaned money pages is common and fixable with internal linking plus targeted outreach.

**Geography.** Check the country split on ranking keywords. A single-market B2B site drawing a third of its organic traffic from unrelated markets on a generic-phrase brand name has less addressable traffic than the headline implies — quote the domestic figure as the real baseline and compare in-market keyword targets against it, not a global total.

**Trend.** Read it from `site-explorer-keywords-history`, not traffic, whenever estimated traffic is in double digits or less. Flat for 12+ months is its own finding: not declining, stuck. A decline gets dated: name the month it began and test every candidate cause against that date (rule 14) — link spikes, a core update, a redesign, a migration. A candidate that starts after the decline is not the cause, however dramatic. Check Google's update dates with a web search, not from memory. A single-month step change is different — name the month and make investigating it in GSC an action item rather than speculating. When all traffic is branded, a decline reflects brand-search volume and competition on the name, not content decay.

**Competitor noise filter.** On small sites the competitors report surfaces giants sharing one keyword; ignore anything with 0–1 common keywords and DR > 85. Watch for the stronger failure mode: when the brand name is a common phrase, the entire competitor set can be a **naming collision** rather than a market. Say the report contains no real competitors and the site has no measurable presence in its actual category; don't analyze the noise. A contested generic brand name is worth flagging on its own — a company paying KD 68 to hold its own name has a positioning problem, not just an SEO one.

**Proof-of-concept pages.** If one page ranks while structurally identical siblings don't, that page proves the template works and the gap is authority or competition elsewhere.

## Phase 6 — Deliver findings in chat

Present with the Ahrefs render widgets, interpretation between them, never stacked. Lead with the one-sentence diagnosis before the first widget.

1. `render-scorecard` — DR, live refdomains, live backlinks, org keywords, org traffic, traffic value (monetary values arrive in cents; divide by 100). Add a coverage group (URLs declared vs. ranking) when there's a gap worth showing.
2. **The evidence for the diagnosis** — for technical invisibility, the raw-fetch vs. rendered-DOM comparison as two short quoted blocks. More persuasive than any table, four lines.
3. `render-data-table` — keyword opportunities with "current ranking" and "page exists" merged in.
4. `render-data-table` — the winnability SERP, low-DR page called out in prose.
5. `render-scorecard` — AI citations per platform (grouped), when Phase 4 ran.
6. `render-time-series-chart` — only if the trend has a shape worth seeing.
7. `render-data-table` — top referring domains. Place where it supports the diagnosis; when authority is adequate this table is the *proof* and belongs late, framed as such.

Close with the diagnosis restated, the priority list (quick technical fixes first), a ceiling estimate grounded in traffic-potential numbers and compared against the right baseline, and the API units consumed.

## Phase 7 — Build the report and implementation sheet (always, without being asked)

**Do not ask whether the user wants a report. Build it.** Announce and proceed.

1. **Work in a scratch directory, never the outputs folder** — the outputs mount often disallows deletes, which breaks the rebuild loop. Use `/tmp/<scratch>`, copy only the final files out.
2. Write the findings JSON (Appendix E). Absent keys omit their section, enforcing no-orphan-sections. **`preparedBy` is required — set it to the delivering agency's name, and set `market` when the client isn't US-focused.** The builder exits rather than guessing an attribution, and `market` defaults to US, so a report labelled "US Vol" for a UK client is an obvious tell.
3. Write Appendix D verbatim to `report_builder.js`, and copy the agency's own logo files alongside it as `logo-white.png` and `logo-dark.png` (Appendix F) if they exist — without them the report sets the `preparedBy` name as a text wordmark instead. Then `npm install docx` and `node report_builder.js <data.json> <output.docx>`.
4. Convert to PDF with soffice, **count the pages**, rasterize with `pdftoppm -png -r 60`, and **read every page image**. Check logo proportions, table fit, orphan headings, near-empty final page, and any blank page. Trim copy and rebuild to fix orphans.
5. **Always produce both formats.** Both are now full-fidelity — the cover's full-bleed background works in the .docx as well as the PDF (see the design spec). The PDF is the client-facing deliverable; the .docx ships alongside it because copy almost always needs a late tweak. Keep the findings JSON too: for anything more than a word change, edit the JSON and rebuild both rather than hand-editing the .docx, or the two files drift apart.
6. Build the implementation sheet (below), then present the PDF, the sheet, and the .docx, with two or three sentences.

### The implementation sheet — what earns a tab

The second file exists for exactly one reason: **to carry per-row work the report cannot hold legibly.** Not a companion volume, not a second copy of the findings. Call it an implementation sheet — the name sets the expectation.

Test every candidate tab against three questions; it needs all three:

- **Does this appear nowhere in the report?** If it restates a report table, cut it. The action list in particular does not belong — it is already in the report, priority-ordered, and a client's team tracks work in Jira or Teamwork, not a spreadsheet a consultant emailed them.
- **Is it a list someone works through row by row?** Reference data nobody actions is inventory for its own sake.
- **Would putting it in the report cost pages?** Under roughly ten rows, it belongs in the report body.

Tabs that reliably pass: **page-level actions** (each URL with the change it needs and a draft title tag — usually the single tab that justifies the file, because it is copy-paste source material); **prune/redirect lists**; **keyword-to-page mapping** (the one column the report's keyword table can't carry).

On a large site, page-level tabs stop being viable — 5,000 rows is not a work queue. Switch to **template-level** actions (one row per template with the count of URLs affected) and say in the README that per-URL export is a separate deliverable.

Mechanics: every tab gets a leading empty **Done** column and `auto_filter`. Where rows mix verified and inferred content, add a provenance column (rule 7). The README states the diagnosis, how to use the file, and **what is deliberately not itemised and why** — if one fix resolves N items at once, do not enumerate the N. A 337-row inventory of posts that all become crawlable the moment one config ships is thoroughness theatre, and saying so is more useful than the rows.

### Report design spec — the builder in Appendix D implements this

Section order: **Cover · Executive Summary · Action Items · Impact/Effort Matrix · Domain Health Snapshot · Findings · Keyword Opportunity Map · Winnability Check · 90-Day Sequence · Appendix & Next Steps.** Omit any section whose data wasn't gathered.

Voice: written for a business owner, not an SEO. Define DR on first use. Translate difficulty into verdicts. Every recommendation ties to revenue logic and traces to a finding. The diagnosis appears twice — italic on the cover, opening the Executive Summary.

Layout and language rules that are easy to get wrong:

- **The market eyebrow must use the client's own category language.** Never file a client under a category they position *against*. One audit labelled a client "B2B SaaS" whose entire pitch is that SaaS is the problem their product replaces — it read as if the report hadn't understood the business. Take the framing from their own money pages, not from an analyst taxonomy.
- **Attribute every "invisible" claim to a reader** (rule 12). Prefer the measured ranking figure: "337 → 0 blog posts ranking" parallels "374 → 2 URLs vs. pages ranking" and cannot be argued with. Reserve "not indexed" for when you actually have index-coverage data, which means Search Console.
- **Never open a section with a wall of text.** Every Findings entry leads with a single sentence stating the verdict, then supporting paragraphs follow. This is structural in the builder: `notes` is the one-sentence lead, `detail` is an array of paragraphs after it. The Executive Summary lede is one sentence too, and the paragraphs after the stats band are short. If a reader has to hunt inside a paragraph for the point, the paragraph is wrong.
- **Scope every technical recommendation to a named property.** "Prerender every URL" invites a developer to ask whether you mean the app. Say which domain, and say explicitly what is excluded.
- **Cover eyebrow carries the domain**, not a category label — an eyebrow reading "SEARCH ENGINE OPTIMIZATION" above a headline reading "SEO AUDIT & OPPORTUNITY ASSESSMENT" says the same thing twice. Domain uppercase and letterspaced in the bright accent colour; no separate domain line under "Prepared for {Client}".
- **Interior header separates by whitespace, not a rule.** Logo left, "SEO AUDIT · {CLIENT}" right, no accent rule beneath, generous trailing gap. The accent rule is for section headings only.
- **Footer is two-up:** attribution left, "Page N" right. No "Confidential".
- **Full-bleed cover: use a page-size image anchored behind the text.** This is the one construction that works in a .docx, and it is worth knowing generally — it applies to any full-bleed page in any Word document, not just this cover. Generate a solid page-size PNG at build time (ImageMagick: `convert -size 1632x2112 xc:#<hex> out.png`, i.e. 2x for print crispness), then place it as an `ImageRun` with `floating: { horizontalPosition: {relative: PAGE, offset: 0}, verticalPosition: {relative: PAGE, offset: 0}, behindDocument: true, wrap: {type: NONE} }` and `transformation: { width: 816, height: 1056 }` (8.5x11in at 96px/in). Attach it to the run list of the section's **first paragraph**, keep normal page margins so the text stays inset, and set the text colours for a dark ground. Verified: bleeds on all four edges and all four corners, one page, no blanks, body pages unaffected.
  The three approaches that do **not** work, so nobody re-litigates them: a full-page **table** bleeds correctly but Google Docs inserts empty paragraphs before and after any table on import, which in a zero-margin section become blank pages either side of the cover — and Word separately needs a trailing paragraph the full-page table leaves no room for. **Paragraph shading** follows the paragraph's indents, so indenting the text to inset it also insets the shading and leaves white side strips. **`w:background`** (Design → Page Color) renders a perfect bleed with no table at all, but OOXML scopes it to the whole document, so it tints every page. Degrade gracefully: if ImageMagick is unavailable, omit the background rather than falling back to a table.
- **The Executive Summary must be scannable and fit one page.** Order: market eyebrow → one-sentence lede in larger PRIMARY-coloured type → a stats band of 3–4 headline figures → at most two or three short paragraphs → "The bottom line" arrow bullets with bold lead-ins. Stat labels about three words. A paragraph over five lines belongs in Findings.
- **Choose stats band figures by diagnosis type.** Broken: declared-vs-ranking URLs, the suppressed asset count, authority adequacy, the prize. Greenfield: category volume, competitor DR range, current keyword count, time to first ranking. Plateaued: striking-distance count, top-3 share, YoY change, refresh candidates. Authority-constrained: DR gap to page one, refdomain gap, content pages ready, target term volume. Reusing the broken-site stats on a healthy site produces meaningless numbers.
- **Action Items is the deliverable** for many readers: one row per recommendation, self-contained, priority-ordered, Effort / Impact / Time / Owner (DEV, SEO, Client). Where a recommendation is gated by a client decision, put the decision above it as its own row.
- Tables: PRIMARY header row with bold ACCENT text, white body rows, HAIRLINE-coloured hairlines, bold first column. Bullets use the slash or arrow glyph in ACCENT2. (Token names are from Appendix D's palette block — swap the values for the agency's own.)

## Verification gate — run before delivering anything

**Claim integrity**
- Every negative finding traces to a successful fetch showing absence — not to an empty, blocked or timed-out response.
- Every headline number attributable to the call that produced it; nothing inferred worded as measured.
- No delta computed across two endpoints; trend figures from one history series, same month to same month.
- Every search-engine behaviour cited as a *reason* checked against primary documentation.
- Every set-level claim states its sample size; recommendations acting on all N backed by a sample sized to the risk, with the method matched to rendering.
- Effort estimates that depend on an implementation choice name that choice, framed as engineering effort not calendar time.
- Rows mixing verified and inferred content carry a provenance column, and the report says so.
- Browser-tool emptiness confirmed on retry before being reported as site behaviour.
- Counts re-derived from source; sitemap counts distinguish a sitemap index from a URL set; finished data file grepped for stale variants.
- No finding included merely because a previous audit had one.
- Every claim that something is "invisible", "unread" or "unseen" names the reader, or is replaced by a measured ranking figure.
- Index status established for every content page (on Mid and Large sites, every page a finding relies on) — Search Console, or `site:` lookups through the browser marked indicative — before any finding attributes non-ranking to content, targeting or authority (rule 13).
- Inlinks counted for every content page the probe covered; orphans (0–1) named and fed into the index check.
- On Micro and Small sites, word counts, schema and robots directives measured on every content page, not two or three; word counts net of the boilerplate floor.
- Off-host internal links reported as redirects, never as broken links on the strength of a failed cross-origin `fetch()`.
- Any decline dated from `site-explorer-keywords-history`; every proposed cause starts before the decline (rule 14); any link spike characterised by its anchors, not its size.
- No browser-dependent check skipped on a single failure: `list_connected_browsers` and a `select_browser` retry ran first, and a genuinely unavailable browser was reported to the user.

**Fit to this client**
- Site bucket and audit type named before data collection, and the method matches the bucket.
- `preparedBy` set to the delivering agency's name (required); `market` set when the client isn't US-focused.
- The market eyebrow uses the client's own category language and does not file them under a category they position against.
- Property boundary stated: which domains and which properties the audit covers, and every technical recommendation scoped by name rather than saying "every URL".
- Any separate product or app domain either audited or explicitly declared out of scope — never silently omitted.
- Where an Ahrefs project exists, Site Audit and GSC data used in preference to sampling and inference; where none exists, that is stated and setting one up is a recommendation.
- Adjacent scopes that matter to this client but aren't covered — local pack, ecommerce architecture, migration — named explicitly in the report.
- Stats band figures chosen for this diagnosis type, not inherited from a previous report.
- On a large site, the deliverable promises template-level detail and delivers it, rather than promising per-URL work it can't finish.

**Data integrity**
- Monetary values divided by 100 (Ahrefs returns cents) everywhere.
- Traffic figures either ground-truthed against GSC/analytics or explicitly labeled "Ahrefs estimate".
- Branded vs. non-branded split stated, and the domestic share stated when it materially differs from the total.
- Every widget's `source` params match the call made.

**Diagnosis quality**
- The binding constraint named in one sentence: technical/parseability, indexing, authority, on-page, content, greenfield — or explicitly none, with an incremental-gains framing.
- It is the simplest diagnosis the evidence supports.
- Every recommendation traces to a finding; where a finding needs no action, "no remediation required" rather than invented work.
- Ceiling estimate grounded in the traffic-potential numbers and compared against the right baseline.
- AI-visibility claims carry their evidence level: measured, verified best practice, or directional research with caveats.
- Quick technical fixes sequenced before content and link work, and client decisions sequenced before the work they gate.

**Deliverable completeness**
- Sections without data omitted; anything attempted-but-not-captured stated with a completion action item.
- Diagnosis on the cover (italic) and opening the Executive Summary.
- Executive Summary fits one page, opens with a single sentence, and no section opens with a wall of text.
- Cover eyebrow shows the domain; header has no accent rule; footer shows attribution and page number; cover bleeds to all four edges.
- **Page count checked and every rendered page visually inspected — no blank pages anywhere, especially around the cover.** If the toolchain couldn't render, say so rather than implying it was checked.
- Renderer-specific layout claims were tested in the renderer that matters, or flagged as unverified. LibreOffice agreeing is not evidence about Word or Google Docs.
- Jargon defined on first use; difficulty scores translated to verdicts.
- Implementation sheet has no tab duplicating the report, and its README says what was deliberately not itemised.
- Report and sheet agree: no reference to a tab that doesn't exist, one consistent name for the second file.

## Unit budget

Scale expectations to the Phase 0b bucket and mention the total spent when delivering.

| Bucket | Typical spend |
|---|---|
| Micro / Small | 1,600–2,500 units including the pre-build re-verification and any second-property check; add ~1,000–1,500 when the decline forensics in Phase 1 steps 10–11 trigger |
| Mid | 3,000–6,000 |
| Large | 8,000+ — confirm with the user before starting; on a capped plan this can exhaust a month's allowance |

Expensive calls: keywords-explorer-overview (~30/keyword), organic-keywords (~35/row), serp-overview (~15/row), referring-domains (~15/row), anchors (~9/row), ai-responses-count (~105 flat). keywords-history and refdomains-history are cheap (~6/row); always pull the former. `management-projects` is free — use it early. Site Audit and GSC endpoints are usually cheaper per insight than sampling, a second reason to prefer them when a project exists.

---

# Appendix A — Ahrefs MCP schemas (verified Aug 2026)

A cache, not the source of truth. `Ahrefs:doc` is authoritative — if a call fails or these notes conflict with doc output, doc wins. The #1 cause of failures is invalid `select` column names. On failure, call `Ahrefs:doc` for that tool before retrying. Do not guess twice.

**Universal:** `mode=subdomains` on ALL site-explorer calls. `date` as YYYY-MM-DD, use today. `order_by` uses `field:desc`; sortable traffic/volume fields usually need the `_merged` variant (`sum_traffic_merged:desc`). Load tools via tool search before first use.

**site-explorer-metrics** — params `date`, `target`, `mode`. No select. Returns org_keywords, org_traffic, org_cost (CENTS), paid_keywords, paid_traffic, org_keywords_1_3. A *current snapshot*; it differs slightly from the latest month in metrics-history, so never mix the two in one comparison.

**site-explorer-domain-rating** — params `date`, `target`. Returns domain_rating, ahrefs_rank.

**site-explorer-backlinks-stats** — params `date`, `target`, `mode`. Returns live, all_time, live_refdomains, all_time_refdomains. Cheapest useful call (~50 units) — use as the health check. Live counts drift day to day; re-pull before building so the document is internally consistent.

**site-explorer-organic-keywords** — params `date`, `target`, `mode`, `limit`, `select`. Valid select: `keyword,best_position,volume,sum_traffic,best_position_url,keyword_difficulty,cpc,keyword_country,serp_features,is_branded`. Traffic column is `sum_traffic`, not `traffic`. Adding `country` + `order_by=traffic:desc` has caused failures; omit both and sort client-side.
GOTCHAS worth real money: **the same keyword returns one row per country** — a brand term can produce 13 rows, so reading the first few badly understates the picture. Always sum by country and report the domestic share separately. And `is_branded` is per-country and unreliable when the brand name is a common phrase (the identical keyword can come back branded in one country and not another) — sanity-check it rather than quoting it. For striking-distance analysis, filter `best_position` to 4–15 client-side.

**site-explorer-top-pages** — params `date`, `target`, `mode`, `country`, `limit`, `select=url,sum_traffic,keywords,top_keyword`. The authoritative answer to "how many pages actually rank" — measure it, never infer it. Passing `country=us` returns US-only traffic, so its sum will not match the global figure from site-explorer-metrics; that difference is itself a finding, not an error.

**site-explorer-referring-domains** — params `target`, `mode`, `history=live`, `limit`, `order_by=domain_rating:desc`, `select=domain,domain_rating,links_to_target,dofollow_links,is_spam,traffic_domain,first_seen`. `is_spam` is the key quality field. On a large profile the top 15 tells you nothing about the long tail — raise the limit or sample across DR bands, and say which you did.

**site-explorer-metrics-history** — params `date_from`, `target`, `mode`, `history_grouping=monthly`, `select=date,org_traffic`. 13 months gives a clean year-over-year read. All trend and percentage-change claims come from this series alone.

**site-explorer-keywords-history** — params `target`, `mode`, `date_from`, `history_grouping=monthly`, `select=date,top3,top4_10,top11_20,top21_50,top51_plus` (`top11_plus` also valid). ~6 units a row. The trend series for small sites: ranking-keyword counts by position band; sum the bands for the total.

**site-explorer-refdomains-history** — params `target`, `mode`, `date_from`, `history_grouping=monthly`. No select. Returns `{date, refdomains}`. ~6 units a row.

**site-explorer-anchors** — params `target`, `mode`, `history=live`, `limit`, `order_by=refdomains:desc`, `select=anchor,refdomains,dofollow_links,top_domain_rating,first_seen`. ~9 units a row; `traffic_*` columns cost more, so leave them out. Spam anchors are often whole sentences of SEO-vendor sales copy — read them, don't just count them.

**Historical snapshots** — `site-explorer-organic-keywords` and `site-explorer-top-pages` accept a past `date` and return the profile as it stood then, priced like a current pull. This is how you see what a site lost.

**site-explorer-organic-competitors** — params `country` (REQUIRED here), `date`, `target`, `mode`, `limit`, `select=competitor_domain,domain_rating,keywords_common,keywords_competitor,traffic`. `common_keywords`, `keywords_total`, `traffic_total` are INVALID.

**keywords-explorer-overview** — params `country` (required — use the Phase 0b market), `keywords` (comma-separated, batch the whole list in one call), `select=keyword,volume,difficulty,cpc,traffic_potential`. Returns null difficulty/traffic_potential for zero-volume keywords — data, not an error. CPC in cents.

**serp-overview** — params `keyword`, `country`, `date`, `top_positions`, `select=position,url,title,domain_rating,backlinks,traffic`. Rows with null url/title are SERP features (People Also Ask, AI blocks); skip them when building the table. The same URL can appear at multiple positions.

**site-explorer-ai-responses-count** — params `target`, `mode`, `date`, `select` = comma-separated platform list. Valid: `chatgpt,perplexity,gemini,copilot,google_ai_overviews,google_ai_mode,grok`. `ai_overviews` is INVALID — use the full name. Returns per-platform `{citations, pages}`. ~105 units flat.

**management-projects** — no required params, **0 units**. Returns each project's url, verified flag, keyword_count, web_analytics_data_key. Run early: it determines whether the Site Audit, GSC and Rank Tracker families below are available, which changes the whole method on a mid or large site.

**site-audit-issues / site-audit-page-explorer / site-audit-projects** — require a configured Site Audit project. When present these give real crawl data at whole-site scale and should replace hand-sampling of technical issues. Check `site-audit-projects` first for the project handle.

**gsc-keywords / gsc-pages / gsc-performance-history / gsc-positions-history** — require GSC connected to the Ahrefs project. First-party measured data; outranks every estimate in this skill. When available, quote these for traffic and position rather than Ahrefs estimates.

**rank-tracker-overview / rank-tracker-competitors-overview** — require tracked keywords on the project (`management-projects` reports `keyword_count`).

**brand-radar-\*** — typically fail instantly unless a Brand Radar report is configured (pass its `report_id`). Two failures = stop; recommend the user set one up. Prefer `*-entities` variants.

**Render widgets:** `render-scorecard` (value is a raw number; divide monetary by 100 then set unit "$"; use `group` when >4 cards) · `render-data-table` (pass `source.tool` as the BARE tool name plus params, for an "Open in Ahrefs" link) · `render-time-series-chart` (series names human-readable Title Case). Never stack two widgets back-to-back.

**Errors:** 4-minute timeout ("No result received") = connector stuck or user signed out; STOP calling. Instant "Tool execution failed" = schema error; call `Ahrefs:doc`, fix, retry once. "Has not been loaded yet" = run tool search first.

---

# Appendix B — AI visibility reference

Sourced from research verified August 2026. Where evidence is directional rather than proven, the caveat must survive into client-facing language.

**Citations ≠ mentions.** A brand can be *named* in answers (from training data and third-party coverage) without its pages being *cited*, and vice versa. Measure citations with Ahrefs + Bing Webmaster Tools; measure mentions with the buyer-prompt protocol.

**Why Bing is first-class, not legacy:** ChatGPT Search retrieves from Bing's index (OpenAI's docs name Bing as a search provider), and studies consistently find ~87% of ChatGPT citations match Bing top results. A large Bing-vs-Google indexed-page gap means the site has forfeited most of its ChatGPT retrieval surface. Fixes: verify BWT via one-click GSC import, submit sitemap, enable IndexNow. High impact, low effort.

**Access check 2a — CDN/WAF first, because it overrides robots.txt.** Cloudflare (~20% of the web) blocks AI bots **by default** on newly created domains. An open robots.txt means nothing if the CDN returns blocks. Ask the client/dev to check Cloudflare → Security → Bots → AI Scrapers and Crawlers. If access can't be confirmed, make "verify CDN AI-bot settings" an action item rather than assuming.

**Access check 2b — robots.txt bot taxonomy.** Training vs. retrieval vs. user-fetch is the distinction that matters. Blocking a training bot is a policy choice; blocking a retrieval bot removes the site from AI search answers.

| Vendor | Training | Retrieval (search index) | User-triggered fetch |
|---|---|---|---|
| OpenAI | GPTBot | OAI-SearchBot | ChatGPT-User |
| Anthropic | ClaudeBot | Claude-SearchBot | Claude-User |
| Perplexity | — | PerplexityBot | Perplexity-User |
| Google | Google-Extended (training **and Gemini grounding**) | Googlebot (powers AI Overviews) | — |

Rulings to apply, and to correct clients on:
- The 2023 leftover `User-agent: GPTBot / Disallow: /` blocks training only. The inverse mistake — blocking OAI-SearchBot while allowing GPTBot — gives OpenAI training data while removing the site from ChatGPT Search: the worst of both.
- **AI Overviews eligibility rides on ordinary Googlebot indexing.** Blocking Google-Extended does NOT remove a site from AI Overviews; it opts out of Gemini training and grounding. The controls that keep content out of an Overview are nosnippet / data-nosnippet / max-snippet.
- A wildcard `User-agent: * / Allow: /` means unlisted retrieval bots are **permitted**, not blocked. Naming them explicitly documents intent but changes nothing functionally — don't write it up as a defect.
- B2B marketing sites generally want both training and retrieval allowed, with app/checkout/account paths blocked for all bots.

**Access check 2c — parseability.** Most AI crawlers don't execute JavaScript. The low-tech client-facing demo: View Page Source, then Ctrl-F a visible headline. If it's not in the source, AI can't read it.

**llms.txt — the stock answer, because clients will ask.** Not worth implementing for AI search visibility, and worth rebutting when a vendor sells it. Google has said on the record it does not use llms.txt (Illyes; Mueller compared it to the keywords meta tag). Adoption is ~10% of domains; large-scale log analysis found only ~408 requests for the file across 500M AI bot visits; SE Ranking's citation-prediction model improved when the llms.txt variable was removed. Legitimate narrow use: developer documentation consumed by coding agents. For everyone else: harmless, near-zero value, never a deliverable.

**Content readiness (Layer 3)** — grounded in the Princeton GEO paper (Aggarwal et al., KDD 2024; 10,000 queries, 9 tactics) plus 2026 follow-ups. What worked: relevant statistics, expert quotations, and citations to credible sources boosted visibility in generative-engine responses by up to ~40%; fluency improvements added ~15–30%. What failed: keyword stuffing was among the weakest tactics and sometimes reduced visibility. **Mandatory caveat:** the study used 2023/2024 models in a synthetic pipeline, and 2026 follow-ups found isolated token-level tweaks don't reliably replicate at scale. Present as directional brief guidance — "make pages specific, quotable, and sourced" — never as "this technique adds 40%."

Citability checklist for money/pillar pages: answer-first structure (direct answer in the first ~2 sentences under a question-phrased heading), concrete numbers over vague claims, at least one named expert quote, sources cited inline, headings matching real query phrasing, 800+ words of genuine substance on pages expected to earn citations. Structured data (Organization/Product/FAQPage) remains table stakes.

**Buyer-prompt protocol (Layer 4 — manual, human-run):** (1) Build 8–10 prompts from voice-of-customer language — support tickets, sales-call transcripts, Granola when connected — mixing branded, category and comparison queries. (2) Run them **logged-out/incognito**; personalization flatters the brand. (3) Log per prompt: mentioned y/n · competitors named · description accurate · **which sources the answer cites**. (4) Read through three failure modes: **sentiment** (what sales must defend), **hallucination** (invented pricing/features create false anchors in sales calls), **displacement** (who gets the recommendation instead). (5) The cited-sources column is the actionable output — it names the exact pages and publications to influence.

**Third-party vouching inventory** — models weight independent sources over the brand's own pages. Check industry-appropriate review/directory presence (G2/Capterra for SaaS; Knowde/ThomasNet/trade directories for ingredients and industrial; the map and directory ecosystem for local businesses), at least one independent "best [category]" listicle inclusion, and genuine unprompted community mentions. Seeded threads don't count and are increasingly detectable.

**Report integration:** Findings → "AI Search Presence" carries Layers 1 and 4; "Technical & Core Web Vitals" absorbs Layer 2; Layer 3 lands as recommended actions inside "Content Depth". Typical action items: verify BWT + IndexNow (Low/High/Days/DEV), fix robots.txt taxonomy (Low/High/Days/DEV), confirm CDN AI-bot settings (Low/High/Days/DEV), citability upgrades to pillar pages (Medium/High/1–3mo/SEO), earned-media targets from cited-source analysis (Medium/Medium/ongoing/SEO).

---

# Appendix C — Ahrefs connector setup

Only needed when Ahrefs tools are absent entirely. Walk the user through one path conversationally — don't dump this at them.

**Prerequisites:** an Ahrefs account with API access on the workspace (Enterprise plan or API add-on). The user must be **signed in to Ahrefs in their browser** when authorizing — signed-out sessions cause the 4-minute-timeout pattern, sometimes after a few successful calls. On Claude Team/Enterprise, only an org Owner can add a custom connector for the org; each member then connects and enables it individually.

**Path A — directory connector (check first).** Settings → Connectors → "+" / Browse connectors → search "Ahrefs". If a card appears: Connect, choose the workspace and account, Allow. Enable it in the chat's tools menu, then run the Phase 0 health check.

**Path B — custom connector via Ahrefs' hosted MCP server (the usual path).** No local install; works on web and desktop, and becomes available on mobile once added. Settings → Connectors → Add custom connector. Name `Ahrefs`, remote MCP server URL `https://api.ahrefs.com/mcp/mcp`. Add, then Connect — authentication is OAuth, so a browser window opens to Ahrefs; sign in, pick the workspace, Allow. No API key is pasted anywhere. Enable in the chat's tools menu; set permission mode to "Allow unsupervised" rather than "Always ask", since every call in this skill is read-only. Verify with the Phase 0 health check.

**Path C — local MCP server in Claude Desktop (legacy fallback).** Only if the hosted endpoint is unavailable; desktop only, requires Node.js. Install Node LTS, confirm `node -v` and `npm -v`. Get an API key from Ahrefs → Account settings → API keys (treat it like a password; never paste it into a chat). Settings → Developer → Edit config, and add an `mcpServers.ahrefs` entry with command `npx`, args `["--prefix=~/.global-node-modules", "@ahrefs/mcp"]`, and env `API_KEY`. Save, then fully quit and reopen Claude Desktop — toggling settings doesn't restart local servers.

**Troubleshooting:** tools missing entirely → connector not added or not enabled for this chat. 4-minute timeouts after some successful calls → signed out of Ahrefs, or a stuck local process. Instant "Tool execution failed" → schema error (Appendix A). Only Brand Radar tools failing → needs a Brand Radar report configured. Everything connects but every call errors → check API unit balance and that the authorized workspace has API access.

---

# Appendix D — report_builder.js

Write this to `report_builder.js` in the scratch directory verbatim, alongside Appendix F's two SVGs. Then `npm install docx` and run `node report_builder.js <data.json> <output.docx>`. Market label and delivering-agency attribution are data-driven (`market`, `preparedBy`), so the same builder serves any client and any agency. Only change it for genuine design changes — and when you do, tell the user so this appendix gets updated.

````js
#!/usr/bin/env node
/**
 * SEO Audit — report builder (neutral house style, agency-configurable).
 * Usage: node report_builder.js <data.json> <output.docx>
 * Requires: npm install docx   (ImageMagick optional: full-bleed cover + logomark)
 *
 * Emitted verbatim from Appendix D of the seo-audit SKILL.md. The skill is
 * distributed as a single self-contained file, so the data schema and design
 * spec live there, not in sibling files. Sections render ONLY when their data
 * key is present — the verification gate's "no orphan sections" rule is
 * enforced here, not by convention.
 *
 * The cover's full bleed comes from a page-size image anchored behind the text.
 * Do not replace it with a full-page table (Google Docs adds blank pages either
 * side), paragraph shading (follows indents, leaves white strips) or
 * w:background (document-wide, tints every page). See the skill's design spec.
 */
const fs = require('fs');
const path = require('path');
const {
  Document, Packer, Paragraph, TextRun, AlignmentType, Table, TableRow,
  TableCell, WidthType, ShadingType, BorderStyle, ImageRun,
  Header, Footer, PageNumber, VerticalAlign,
  HorizontalPositionRelativeFrom, VerticalPositionRelativeFrom, TextWrappingType,
} = require('docx');

// ---------- brand tokens (neutral default palette — OVERRIDE THESE) ----------
// These are deliberately generic defaults so the builder runs out of the box.
// Replace the five colour values and FONT with the delivering agency's own
// palette and typeface; the token names are semantic, so nothing else changes.
//   PRIMARY  dark ground: cover bleed, table header fill, section headings
//   ACCENT   bright accent used ON the dark ground: eyebrows, rules, client name
//   ACCENT2  mid accent used on white: eyebrows, sub-heads, bullet glyphs
//   HAIRLINE table borders and footer text
//   TINT     light fill for banded blocks
// FONT should be a font the reader's machine actually has, or a webfont the
// agency installs; declare it even if the build VM lacks it and tell the user
// once that the render fell back.
const PRIMARY = '1F3352', ACCENT = 'F2B441', ACCENT2 = '3E7CB1',
      HAIRLINE = 'C1C1C1', BLACK = '1A1A1A', WHITE = 'FFFFFF',
      TINT = 'F5F5F5', FONT = 'Inter';
const PAGE_W = 9360; // usable width at 1" margins on US Letter

// ---------- logo resolution ----------
// No logo ships with this skill. Supply the delivering agency's own marks and
// the builder picks them up automatically. Resolution order, first hit wins:
//   1. logo-<variant>.png next to this script      (variant: 'white' | 'dark')
//   2. logo-<variant>.svg next to this script, rasterized with ImageMagick
//   3. logo-<variant>.png / .svg in $SEO_AUDIT_LOGO_DIR
//   4. null -> caller renders the preparedBy name as a text wordmark
// Every step is optional. A missing logo is never an error — the report simply
// sets the agency name in type instead of an image.
const { execFileSync } = require('child_process');

const LOGO_DIRS = [__dirname];
if (process.env.SEO_AUDIT_LOGO_DIR) LOGO_DIRS.push(process.env.SEO_AUDIT_LOGO_DIR);

const svgToPng = (svgPath) => {
  const out = path.join(require('os').tmpdir(), `logo-${path.basename(svgPath)}.png`);
  try {
    execFileSync('convert', ['-background', 'none', '-density', '300',
      '-resize', '840x', svgPath, out], { stdio: 'ignore', timeout: 30000 });
    return fs.existsSync(out) ? fs.readFileSync(out) : null;
  } catch { return null; } // ImageMagick absent or failed -> text wordmark
};

const logo = (variant) => {
  for (const dir of LOGO_DIRS) {
    const png = path.join(dir, `logo-${variant}.png`);
    try { if (fs.existsSync(png)) return fs.readFileSync(png); } catch {}
    const svg = path.join(dir, `logo-${variant}.svg`);
    try { if (fs.existsSync(svg)) { const b = svgToPng(svg); if (b) return b; } } catch {}
  }
  return null;
};
const logoWhite = logo('white'); // for the dark cover
const logoDark = logo('dark');   // for the white interior page header

// ---------- full-bleed cover background ----------
// A solid page-size PNG anchored to the page behind the text. This is the only
// construction that gives an edge-to-edge cover in a .docx that also survives
// Google Docs. Generated at build time; absent ImageMagick, the cover simply
// has no background rather than falling back to a table.
const bleedPng = (() => {
  const local = path.join(__dirname, 'cover-bleed.png');
  try { if (fs.existsSync(local)) return fs.readFileSync(local); } catch {}
  const out = path.join(require('os').tmpdir(), `cover-bleed-${PRIMARY}.png`);
  try {
    execFileSync('convert', ['-size', '1632x2112', `xc:#${PRIMARY}`, out],
      { stdio: 'ignore', timeout: 30000 });
    return fs.existsSync(out) ? fs.readFileSync(out) : null;
  } catch { return null; }
})();

const coverBleed = () => bleedPng ? new ImageRun({
  type: 'png', data: bleedPng,
  transformation: { width: 816, height: 1056 }, // 8.5in x 11in at 96px/in
  floating: {
    horizontalPosition: { relative: HorizontalPositionRelativeFrom.PAGE, offset: 0 },
    verticalPosition: { relative: VerticalPositionRelativeFrom.PAGE, offset: 0 },
    behindDocument: true,
    wrap: { type: TextWrappingType.NONE },
    margins: { top: 0, bottom: 0, left: 0, right: 0 },
  },
}) : null;

const logoDims = (buf, w) => { // derive from actual pixel ratio — never eyeball
  if (!buf) return { width: w, height: Math.round(w * 0.1856) };
  const pw = buf.readUInt32BE(16), ph = buf.readUInt32BE(20); // PNG IHDR
  return { width: w, height: Math.round(w * ph / pw) };
};

// ---------- text helpers ----------
const run = (t, o = {}) => new TextRun({ font: FONT, size: 21, color: BLACK, ...o, text: t });
const runs = (arr, base = {}) => (Array.isArray(arr) ? arr : [arr]).map(r =>
  typeof r === 'string' ? run(r, base) : run(r.text, { ...base, ...r }));

const eyebrow = (t, color = ACCENT2) => new Paragraph({
  spacing: { before: 100, after: 60 },
  children: [run(t.toUpperCase(), { bold: true, size: 18, color, characterSpacing: 40 })],
});

const h1 = (t) => new Paragraph({ // accent rule under major headings
  spacing: { before: 260, after: 180 },
  border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: ACCENT, space: 6 } },
  children: [run(t.toUpperCase(), { bold: true, size: 34, color: PRIMARY })],
});

const h2 = (t) => new Paragraph({
  spacing: { before: 260, after: 100 },
  children: [run(t, { bold: true, size: 24, color: ACCENT2 })],
});

const body = (content, opts = {}) => new Paragraph({
  spacing: { after: 160, line: 300 }, ...opts, children: runs(content),
});

const defLine = (t) => new Paragraph({
  spacing: { after: 140 }, children: [run(t, { italics: true, size: 19, color: '555555' })],
});

const arrow = (content) => new Paragraph({
  spacing: { after: 110, line: 290 }, indent: { left: 240, hanging: 240 },
  children: [run('→  ', { bold: true, color: ACCENT2 }), ...runs(content)],
});

const slashBullets = (items) => items.map(t => new Paragraph({
  spacing: { after: 90, line: 280 }, indent: { left: 300, hanging: 220 },
  children: [run('/  ', { bold: true, color: ACCENT2, size: 19 }), ...runs(t, { size: 19 })],
}));

// ---------- table helpers ----------
const borders = { top: { style: BorderStyle.SINGLE, size: 4, color: HAIRLINE },
  bottom: { style: BorderStyle.SINGLE, size: 4, color: HAIRLINE },
  left: { style: BorderStyle.SINGLE, size: 4, color: HAIRLINE },
  right: { style: BorderStyle.SINGLE, size: 4, color: HAIRLINE } };

const cell = (t, { header = false, w, bold = false } = {}) => new TableCell({
  width: w ? { size: w, type: WidthType.DXA } : undefined,
  shading: header ? { type: ShadingType.CLEAR, fill: PRIMARY } : undefined,
  margins: { top: 80, bottom: 80, left: 110, right: 110 }, borders,
  verticalAlign: VerticalAlign.CENTER,
  children: [new Paragraph({ children: [run(String(t), {
    size: 18, bold: header || bold, color: header ? ACCENT : BLACK })] })],
});

const dataTable = (widths, head, rows, boldFirstCol = true) => new Table({
  columnWidths: widths, width: { size: widths.reduce((a, c) => a + c, 0), type: WidthType.DXA },
  rows: [new TableRow({ tableHeader: true, children: head.map((t, i) => cell(t, { header: true, w: widths[i] })) }),
    ...rows.map(r => new TableRow({ children: r.map((t, i) => cell(t, { w: widths[i], bold: boldFirstCol && i === 0 })) }))],
});

const gap = (after = 120) => new Paragraph({ spacing: { after }, children: [] });

// ---------- sections ----------
// Returns an ARRAY of paragraphs (no table). The bleed image rides on the first
// paragraph's run list, so the section already has inline content.
function cover(d) {
  const dims = logoDims(logoWhite, 210);
  const by = d.preparedBy;
  const bleed = coverBleed();
  const firstRun = logoWhite
    ? new ImageRun({ type: 'png', data: logoWhite, transformation: dims })
    : run(by, { bold: true, size: 44, color: WHITE, characterSpacing: 10 });
  return [
    new Paragraph({ children: bleed ? [bleed, firstRun] : [firstRun] }),
    // Eyebrow carries the domain — a "Search Engine Optimization" eyebrow would
    // merely restate the headline below it.
    new Paragraph({ spacing: { before: 2300, after: 90 }, children: [run((d.domain || '').toUpperCase(), { bold: true, size: 20, color: ACCENT, characterSpacing: 60 })] }),
    new Paragraph({ spacing: { after: 220 }, children: [run(d.reportTitle || 'SEO AUDIT & OPPORTUNITY ASSESSMENT', { bold: true, size: 60, color: WHITE })] }),
    new Paragraph({ children: [run('Prepared for ', { size: 26, color: WHITE }), run(d.client, { size: 26, color: ACCENT, bold: true })] }),
    new Paragraph({ spacing: { before: 3400, after: 160 }, children: runs(d.diagnosis, { italics: true, size: 24, color: WHITE }) }),
    new Paragraph({ children: [run('Prepared by ', { size: 19, color: HAIRLINE }), run(by, { size: 19, color: WHITE, bold: true }), run(`  ·  ${d.date}`, { size: 19, color: HAIRLINE })] }),
  ];
}

// Compact stats band — a visual anchor before any prose. 3-4 items read best;
// keep labels to about three words so the cells wrap evenly. Choose the figures
// for the diagnosis type (see the design spec) rather than reusing a template.
function statsBand(stats) {
  const w = Math.floor(PAGE_W / stats.length);
  const statCell = (s) => new TableCell({
    width: { size: w, type: WidthType.DXA },
    shading: { type: ShadingType.CLEAR, fill: TINT },
    borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE },
      left: { style: BorderStyle.SINGLE, size: 2, color: WHITE },
      right: { style: BorderStyle.SINGLE, size: 2, color: WHITE } },
    margins: { top: 180, bottom: 180, left: 140, right: 140 },
    verticalAlign: VerticalAlign.TOP,
    children: [
      new Paragraph({ spacing: { after: 40 }, children: [run(String(s.value), { bold: true, size: 34, color: PRIMARY })] }),
      new Paragraph({ children: [run(s.label.toUpperCase(), { size: 14, color: ACCENT2, bold: true, characterSpacing: 30 })] }),
    ],
  });
  return new Table({
    columnWidths: stats.map(() => w), width: { size: w * stats.length, type: WidthType.DXA },
    rows: [new TableRow({ children: stats.map(statCell) })],
  });
}

function execSummary(d) {
  const out = [h1('Executive Summary')];
  if (d.marketEyebrow) out.push(eyebrow(d.marketEyebrow));
  const paras = (d.summaryParagraphs || []).slice();
  const lede = d.summaryLede || paras.shift();
  if (lede) out.push(new Paragraph({ spacing: { before: 140, after: 260, line: 320 }, children: runs(lede, { size: 25, color: PRIMARY }) }));
  if (d.summaryStats?.length) out.push(statsBand(d.summaryStats), gap(220));
  paras.forEach(p => out.push(body(p)));
  if (d.bottomLine?.length) { out.push(h2('The bottom line')); d.bottomLine.forEach(b => out.push(arrow(b))); }
  return out;
}

const actionItems = (items) => [h1('Action Items'),
  body([{ text: 'Every recommendation as a single row, ordered by priority. Owner: DEV (development), SEO (search team), Client.', italics: true, color: ACCENT2, size: 19 }]),
  dataTable([500, 4160, 1100, 1100, 1300, 1200], ['#', 'Recommendation', 'Effort', 'Impact', 'Time to Impact', 'Owner'],
    items.map((r, i) => [i + 1, r.rec, r.effort, r.impact, r.time, r.owner]), false)];

function matrix(q) {
  const quad = (title, sub, items) => new TableCell({
    width: { size: PAGE_W / 2, type: WidthType.DXA }, borders,
    margins: { top: 120, bottom: 120, left: 140, right: 140 },
    children: [new Paragraph({ spacing: { after: 30 }, children: [run(title.toUpperCase(), { bold: true, size: 19, color: PRIMARY })] }),
      new Paragraph({ spacing: { after: 90 }, children: [run(sub.toUpperCase(), { size: 14, color: ACCENT2, characterSpacing: 30 })] }),
      ...slashBullets(items)],
  });
  return [h1('Impact / Effort Matrix'), body([{ text: 'Where to spend first. Start top-left and work clockwise.', italics: true, size: 19, color: '555555' }]),
    new Table({ columnWidths: [PAGE_W / 2, PAGE_W / 2], width: { size: PAGE_W, type: WidthType.DXA }, rows: [
      new TableRow({ children: [quad('Quick Wins', 'Low effort / high impact', q.quickWins), quad('Large Projects', 'High effort / high impact', q.largeProjects)] }),
      new TableRow({ children: [quad('Fill-ins', 'Low effort / low impact', q.fillIns), quad('Audit Wins', 'High effort / low impact', q.auditWins)] })] })];
}

const snapshot = (d) => [h1('Domain Health Snapshot'),
  body([{ text: d.snapshotIntro || 'Authority, organic footprint, and AI-search presence.', italics: true, size: 19, color: '555555' }]),
  dataTable([3200, 1900, 4260], ['Metric', 'Value', 'Read'], d.snapshot.map(r => [r.metric, r.value, r.read]))];

// `notes` is the one-sentence lead; `detail` (optional array) carries the
// supporting paragraphs. Splitting them structurally is what stops a finding
// from opening with a wall of text.
const findings = (secs) => [h1('Findings'), ...secs.flatMap(s => [h2(s.title), defLine(s.definition),
  body([{ text: 'Notes. ', bold: true }, ...(Array.isArray(s.notes) ? s.notes : [s.notes])]),
  ...(s.detail || []).map(p => body(p)),
  body([{ text: 'Recommended action. ', bold: true }, ...(Array.isArray(s.action) ? s.action : [s.action])])])];

const keywordMap = (d) => [h1('Keyword Opportunity Map'), body(d.keywordIntro),
  dataTable([2700, 1000, 700, 900, 1560, 2500],
    ['Keyword', `${d.market || 'US'} Vol`, 'KD', 'CPC', 'Traffic Pot.', 'Verdict'],
    d.keywords.map(k => [k.keyword, k.vol, k.kd ?? '—', k.cpc || '—', k.tp ?? '—', k.verdict]))];

const winnability = (d) => [h1(`Winnability Check — live SERP for “${d.winnability.term}”`), body(d.winnability.intro),
  dataTable([600, 4760, 800, 1400, 1200], ['Pos', 'Ranking URL', 'DR', 'Backlinks', 'Traffic'],
    d.winnability.rows.map(r => [r.pos, r.url, r.dr, r.backlinks, r.traffic]))];

const ninetyDay = (blocks) => [h1('90-Day Sequence'), ...blocks.flatMap(b => [h2(b.title), ...slashBullets(b.tasks)])];

const appendix = (d) => [h1('Appendix & Next Steps'), ...d.appendixParagraphs.map(p => body(p))];

// ---------- assemble ----------
function build(d) {
  const by = d.preparedBy;
  const kids = [];
  kids.push(...execSummary(d));
  if (d.actionItems?.length) kids.push(...actionItems(d.actionItems), gap());
  if (d.matrix) kids.push(...matrix(d.matrix), gap());
  if (d.snapshot?.length) kids.push(...snapshot(d), gap());
  if (d.findings?.length) kids.push(...findings(d.findings));
  if (d.keywords?.length) kids.push(...keywordMap(d), gap());
  if (d.winnability?.rows?.length) kids.push(...winnability(d), gap());
  if (d.ninetyDay?.length) kids.push(...ninetyDay(d.ninetyDay));
  if (d.appendixParagraphs?.length) kids.push(...appendix(d));

  const darkDims = logoDims(logoDark, 210);
  // Cover logo top edge sits 1300 twips from the page top; the header area
  // starts at the 720-twip header distance, so pad the difference (~580).
  const headerPad = new Paragraph({ spacing: { after: 360 }, children: [run('', { size: 2 })] });
  const noBorders = { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE },
    left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE },
    insideHorizontal: { style: BorderStyle.NONE }, insideVertical: { style: BorderStyle.NONE } };
  // Header reads as a header through whitespace alone — no accent rule.
  const headerRow = new Table({
    columnWidths: [PAGE_W / 2, PAGE_W / 2], width: { size: PAGE_W, type: WidthType.DXA },
    borders: noBorders,
    rows: [new TableRow({ children: [
      new TableCell({ verticalAlign: VerticalAlign.BOTTOM, borders: noBorders, children: [new Paragraph({ children: logoDark ? [new ImageRun({ type: 'png', data: logoDark, transformation: darkDims })] : [run(by, { bold: true, size: 26, color: PRIMARY })] })] }),
      new TableCell({ verticalAlign: VerticalAlign.BOTTOM, borders: noBorders, children: [new Paragraph({ alignment: AlignmentType.RIGHT, spacing: { after: 60 }, children: [run(`SEO AUDIT · ${d.client.toUpperCase()}`, { bold: true, size: 15, color: PRIMARY, characterSpacing: 40 })] })] }),
    ] })],
  });
  // Footer: attribution left, page number right. No "Confidential".
  const footerRow = new Table({
    columnWidths: [PAGE_W / 2, PAGE_W / 2], width: { size: PAGE_W, type: WidthType.DXA },
    borders: noBorders,
    rows: [new TableRow({ children: [
      new TableCell({ borders: noBorders, children: [new Paragraph({ children: [
        run('Prepared by ', { size: 16, color: HAIRLINE }),
        run(by, { size: 16, color: PRIMARY, bold: true })] })] }),
      new TableCell({ borders: noBorders, children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [
        run('Page ', { size: 16, color: HAIRLINE }),
        new TextRun({ font: FONT, size: 16, color: PRIMARY, bold: true, children: [PageNumber.CURRENT] })] })] }),
    ] })],
  });

  return new Document({
    styles: { default: { document: { run: { font: FONT, size: 21 } } } },
    sections: [
      // Cover: normal margins (the bleed image covers the page; the margins keep
      // the text inset). No header/footer objects here — either one, or an
      // explicit trailing paragraph, pushes the cover onto a second page.
      { properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1300, bottom: 1100, left: 1440, right: 1440, header: 0, footer: 0 } } },
        children: cover(d) },
      { properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1000, bottom: 1000, left: 1440, right: 1440 } } },
        headers: { default: new Header({ children: [headerPad, headerRow, gap(300)] }) },
        footers: { default: new Footer({ children: [footerRow] }) },
        children: kids },
    ],
  });
}

// ---------- CLI ----------
const [dataPath, outPath] = process.argv.slice(2);
if (!dataPath || !outPath) { console.error('Usage: node report_builder.js <data.json> <output.docx>'); process.exit(1); }
const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
for (const k of ['client', 'domain', 'diagnosis', 'date', 'preparedBy']) {
  if (!data[k]) { console.error(`Missing required field: ${k}`); process.exit(1); }
}
if (!data.summaryLede && !data.summaryParagraphs?.length) {
  console.error('Missing required field: summaryLede (or summaryParagraphs)'); process.exit(1);
}
Packer.toBuffer(build(data)).then(buf => { fs.writeFileSync(outPath, buf); console.log(`written: ${outPath}`); });
````

---

# Appendix E — findings JSON schema

Required: `client`, `domain`, `diagnosis`, `date`, `preparedBy`, and either `summaryLede` or `summaryParagraphs`. Everything else is optional and its section is omitted when absent.

Required: `client`, `domain`, `diagnosis`, `date`, `preparedBy`, and either `summaryLede` or `summaryParagraphs` — the builder exits if any is missing. One optional field is easy to forget and visibly wrong when missed: **`market`** (the keyword table header reads "US Vol" without it).

**Keep this file with the deliverables.** Late copy tweaks should be made here and both formats rebuilt, not hand-edited into the .docx — otherwise the PDF and the editable copy drift apart.

Rich-text fields (`diagnosis`, `summaryLede`, each `bottomLine` entry, `findings[].notes`, `findings[].action`, `summaryParagraphs[]`, `findings[].detail[]`) accept a plain string or an array mixing strings and `{"text": "...", "bold": true}` objects, which is how bold lead-ins are produced.

```json
{
  "client": "Acme Corp",
  "domain": "acme.com",
  "date": "August 20, 2026",
  "market": "US",
  "preparedBy": "Your Agency Name",
  "reportTitle": "SEO AUDIT & OPPORTUNITY ASSESSMENT",
  "diagnosis": "One sentence naming the binding constraint.",
  "marketEyebrow": "The client's own category language — never a category they position against",
  "summaryLede": "ONE sentence. The diagnosis in plain business terms.",
  "summaryStats": [{ "value": "374 → 2", "label": "Chosen for this diagnosis type" }],
  "summaryParagraphs": ["Two or three short paragraphs."],
  "bottomLine": [
    [{ "text": "Bold lead-in. ", "bold": true }, "Then the supporting clause."]
  ],
  "actionItems": [
    { "rec": "...", "effort": "Low", "impact": "High", "time": "Days", "owner": "DEV" }
  ],
  "matrix": { "quickWins": [], "largeProjects": [], "fillIns": [], "auditWins": [] },
  "snapshotIntro": "One line, including the data-provenance caveat.",
  "snapshot": [{ "metric": "Domain Rating (0–100)", "value": "30", "read": "Interpretation." }],
  "findings": [
    { "title": "Technical & Core Web Vitals", "definition": "One plain-English line.",
      "notes": "ONE sentence stating the verdict. Never a paragraph.",
      "detail": ["Supporting paragraph.", "Another, with sample sizes where relevant."],
      "action": "Imperative and concrete, scoped to a named property." }
  ],
  "keywordIntro": "Sized against the site's actual DR; name the long-term prize.",
  "keywords": [
    { "keyword": "...", "vol": 1500, "kd": 9, "cpc": "$6.00", "tp": 600, "verdict": "Win now — wave 1" }
  ],
  "winnability": {
    "term": "lead commercial term",
    "intro": "Why page one is reachable.",
    "rows": [{ "pos": 9, "url": "...", "dr": 58, "backlinks": 0, "traffic": 1 }]
  },
  "ninetyDay": [{ "title": "Days 1–30 — ...", "tasks": ["...", "..."] }],
  "appendixParagraphs": ["What the implementation sheet holds.", "Scope, provenance, and what wasn't captured.", "The through-line and the ceiling estimate."]
}
```

Verdict vocabulary for `keywords[].verdict`: "Win now — wave 1", "Achievable — wave 2", "Content / AI play", "Long-term hub (content + links)", "Deprioritize". Append "(page exists)" when a written page already targets the term. Owner codes: DEV, SEO, Client.

---

# Appendix F — logo files

No logo ships with this skill. Supply the delivering agency's own marks as image files and the builder picks them up automatically — see the logo-resolution block in Appendix D:

- **`logo-white.png`** — a white (or otherwise light) version of the agency logo, for the dark full-bleed cover.
- **`logo-dark.png`** — a dark version, for the white interior page header.

Put both in the skill's `assets/` folder (or in a directory named by `$SEO_AUDIT_LOGO_DIR`) and copy them into the scratch directory beside `report_builder.js` before running the build; `.svg` versions with the same names work too and are rasterized with ImageMagick at build time. Don't hand-set a height anywhere — the builder derives dimensions from the image's actual pixel ratio.

If no logo file is available, that is not an error: the cover and the interior header set the `preparedBy` name as a text wordmark instead.
