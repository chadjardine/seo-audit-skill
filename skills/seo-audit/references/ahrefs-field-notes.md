# Ahrefs MCP Field Notes (verified July 2026)

These notes are a CACHE of verified schemas, not the source of truth. `Ahrefs:doc` is always authoritative — if a call fails or these notes conflict with the doc output, the doc wins. When you discover a schema change, tell the user so the skill can be updated.

Hard-won details from live audits. The #1 cause of failed calls is invalid `select` column names — the select-columns differ per endpoint and sometimes differ from the filter/order_by identifiers. When any call fails, call `Ahrefs:doc` with the tool name to get the real schema before retrying. Do not guess twice.

## Universal parameters

- `mode=subdomains` on ALL site-explorer calls (Ahrefs warns `domain` mode can exclude www).
- `date` in YYYY-MM-DD, use today.
- `order_by` uses `field:desc` syntax; sortable traffic/volume fields usually need the `_merged` variant (e.g., `sum_traffic_merged:desc`, NOT `sum_traffic:desc` or `traffic:desc`).
- Tools must be loaded via tool_search before first use. Load in one search: "site explorer metrics domain rating organic keywords backlinks" gets most of Phase 1; "keywords explorer overview search volume" gets Phase 3.

## Verified working calls

### site-explorer-metrics
Params: `date`, `target`, `mode=subdomains`. No select needed.
Returns: org_keywords, org_traffic, org_cost (CENTS — divide by 100 for USD), paid_keywords, paid_traffic, org_keywords_1_3.

### site-explorer-domain-rating
Params: `date`, `target`. Returns domain_rating, ahrefs_rank.

### site-explorer-backlinks-stats
Params: `date`, `target`, `mode`. Returns live, all_time, live_refdomains, all_time_refdomains. Cheapest useful call (~50 units) — use as the connector health check.

### site-explorer-organic-keywords
Params: `date`, `target`, `mode`, `limit`, `select`.
VALID select columns: `keyword,best_position,volume,sum_traffic,best_position_url,keyword_difficulty,cpc,keyword_country,serp_features,is_branded`
GOTCHAS: traffic column is `sum_traffic` (not `traffic`). Adding `country` param + `order_by=traffic:desc` caused failures; omitting both and sorting client-side on the small result set worked. If sorting server-side, use `sum_traffic_merged:desc`.

### site-explorer-referring-domains
Params: `target`, `mode`, `history=live`, `limit`, `order_by=domain_rating:desc`, `select`.
VALID select: `domain,domain_rating,links_to_target,dofollow_links,is_spam,traffic_domain,first_seen`
`is_spam` is the key quality field. `history=live` restricts to live links (default is all_time).

### site-explorer-metrics-history
Params: `date_from`, `target`, `mode`, `history_grouping=monthly`, `select=date,org_traffic`.
13 months back gives a clean year-over-year read.

### site-explorer-keywords-history
Params: `target`, `mode`, `date_from`, `history_grouping=monthly`, `select=date,top3,top4_10,top11_20,top21_50,top51_plus`.
Ranking-keyword counts by position band. ~6 units a row. On small sites this, not traffic, is the trend series.

### site-explorer-refdomains-history
Params: `target`, `mode`, `date_from`, `history_grouping=monthly`. No select; returns `{date, refdomains}`. ~6 units a row.

### site-explorer-anchors
Params: `target`, `mode`, `history=live`, `limit`, `order_by=refdomains:desc`, `select=anchor,refdomains,dofollow_links,top_domain_rating,first_seen`.
~9 units a row. Leave `traffic_*` columns out (extra cost). Read the anchors: vendor-spam sales copy versus exact-match money anchors is the whole finding.

### Historical snapshots
`site-explorer-organic-keywords` and `site-explorer-top-pages` accept a past `date` and return the profile as it stood then, at normal row prices.

### site-explorer-organic-competitors
Params: `country` (REQUIRED), `date`, `target`, `mode`, `limit`, `select`.
VALID select: `competitor_domain,domain_rating,keywords_common,keywords_competitor,traffic`
GOTCHAS: `common_keywords` and `keywords_total`/`traffic_total` are INVALID — the columns are `keywords_common`, `keywords_competitor`, `traffic`. `country` is required here (unlike organic-keywords where it's optional).

### keywords-explorer-overview
Params: `country` (required), `keywords` (comma-separated string, batch the whole list in one call), `select=keyword,volume,difficulty,cpc,traffic_potential`.
Returns null difficulty/traffic_potential for zero-volume keywords — that's data (nobody searches the term as spelled), not an error.
CPC is in cents.

### site-explorer-ai-responses-count
Params: `target`, `mode=subdomains`, `select` = comma-separated platform list. VALID platforms: `chatgpt,perplexity,gemini,copilot,google_ai_overviews,google_ai_mode,grok` (also `google_ai_overviews_keywords`). `ai_overviews` is INVALID — use the full `google_ai_overviews`.
Returns per-platform `{citations, pages}`. ~105 units flat. Zero counts are normal for small sites.

### brand-radar-* tools (mentions, cited domains/pages, share of voice)
These typically FAIL with instant "Tool execution failed" unless a Brand Radar report is configured in the user's Ahrefs account (pass its `report_id`). Two failures = stop; recommend the user set up a Brand Radar report in Ahrefs tracking their brand vs. same-business-model competitors, then retry with report_id. The `claude` data_source only supports custom prompts. Prefer the `*-entities` variants when they are available.

## Render widgets (display results with these, not markdown tables)

- `render-scorecard` — metrics snapshot. `value` is a raw number; monetary values divide by 100 first, then use unit "$". Use `group` when >4 cards.
- `render-data-table` — refdomains, keyword opportunities. Pass `source.tool` as the BARE tool name (e.g. `site-explorer-referring-domains`, no prefix) with the params used, to get an "Open in Ahrefs" link.
- `render-time-series-chart` — only when the trend has a shape worth seeing.
- Never stack two widgets back-to-back; put interpretation between them.

## Error handling

- **4-minute timeout** ("No result received from the Claude Desktop app"): the connector is stuck or the user is signed out of Ahrefs. STOP calling — every retry costs 4 minutes. Signed-out sessions can work for several calls before stalling, so "it was just working" doesn't rule this out. Have the user sign in / restart the app, then re-verify with backlinks-stats before resuming.
- **"Tool execution failed" (instant)**: schema error. Call `Ahrefs:doc` for that tool, fix the select/params, retry once.
- **"has not been loaded yet"**: call tool_search with a matching query first.

## Approximate unit costs (small-site audit)

metrics ~50 · domain-rating ~50 · backlinks-stats ~50 · organic-keywords (25 rows) ~115 · referring-domains (15 rows) ~225 · metrics-history (13 mo) ~143 · competitors (8 rows) ~112 · keywords-overview (20–25 kw) ~600 · keywords-history (24 mo) ~150. Full audit ≈ 1,200–1,500 units; add ~1,000–1,500 when a decline triggers the pre-decline snapshot and anchor pull.
